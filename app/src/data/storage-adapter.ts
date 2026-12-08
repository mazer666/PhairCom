/**
 * The local persistence adapter (LOC-01, LOC-03).
 *
 * The adapter works on the injected KeyValueStore and writes strings to it.
 * It never touches a platform API, so the browser adapter and the tests use
 * the same code.
 *
 * Write protocol (LOC-03): the new state goes into a temporary key first,
 * the previous valid state is copied into a snapshot key and only then the
 * main key is replaced. An interruption leaves the previous valid board
 * startable and never stores a partial state as valid.
 *
 * Revision check (LOC-03): the write carries the revision the application
 * believes it is writing. Before the write the revision of the device is
 * compared with it. Independent records are merged, so that both saves
 * survive; a record that both sides changed differently is never overwritten
 * silently, the write is refused and the person decides.
 *
 * The payload carries the version of the data. A payload of a newer version
 * is never read and never overwritten (REL-07).
 *
 * User visible messages are German (default locale de-AT).
 */

import type { KeyValueStore, StorageEntry, StoragePort, StorageResult, WriteOptions } from "../core/ports.js";
import type { AppState, Preferences } from "../core/types.js";
import { storageKeyNames, type StorageKeyNames } from "./inventory.js";
import { estimateUsageBytes, inventoryEntries, removeByPrefix, removeKey } from "./storage-inventory.js";
import {
  NEXT_STEP_NEWER_STATE,
  REASON_INVALID_STATE,
  REASON_NEWER_STATE,
} from "./storage-messages.js";
import type {
  ClearOptions,
  LocalStateStorageOptions,
  ResetOptions,
  StorageNotice,
  StorageNoticeCode,
} from "./storage-notices.js";
import { isPreferences, readPreferences } from "./storage-preferences.js";
import {
  failureNotice,
  failureResult,
  noticeSink,
  readRecoveredState,
  reportInterruptedWrite,
} from "./storage-recovery.js";
import { buildStatePayload, hasStateShape, parseStatePayload, payloadVersion } from "./state-payload.js";
import type { StatePayload } from "./state-payload.js";
import { decideWrite } from "./storage-decision.js";
import { guardNewerSchema, readStoredState, staleWriteResult } from "./storage-guard.js";
import { writeStatePhases } from "./storage-write.js";

/**
 * Local persistence adapter. Pure until a method writes; every write method
 * documents its side effect in the comment above it.
 */
export class LocalStateStorage implements StoragePort {
  private readonly store: KeyValueStore;
  private readonly keys: StorageKeyNames;
  private readonly onNotice: (notice: StorageNotice) => void;
  /** The state the application read; the base of a merge (LOC-03). */
  private base: AppState | null = null;
  /** The revision the application believes it is writing (LOC-03). */
  private revision = 0;
  /**
   * True when the adapter has read the store.
   *
   * Only an installation that has read the state knows which revision it is
   * writing; only then can a newer revision of the device be recognised.
   */
  private known = false;

  constructor(store: KeyValueStore, options: LocalStateStorageOptions = {}) {
    this.store = store;
    this.keys = storageKeyNames(options.namespace);
    this.onNotice = options.onNotice ?? ((): void => undefined);
  }

  /** Reads the stored state. Side effect: none; a visible condition is reported through the notice callback. */
  read(): AppState | null {
    reportInterruptedWrite(this.store, this.keys, noticeSink(this.onNotice));
    this.known = true;
    const raw = this.store.get(this.keys.state);
    if (raw === null) {
      this.remember(null);
      return null;
    }
    const outcome = parseStatePayload(raw);
    if (outcome.kind === "ok") {
      return this.remember(outcome.payload);
    }
    if (outcome.kind === "newer") {
      this.notify("newer-state", REASON_NEWER_STATE, NEXT_STEP_NEWER_STATE);
      this.remember(null);
      return null;
    }
    const recovered = readRecoveredState(
      this.store,
      this.keys,
      () => this.readSettings(),
      noticeSink(this.onNotice),
    );
    this.base = recovered;
    this.revision = recovered?.revision ?? 0;
    return recovered;
  }

  /**
   * Stores the state. Side effect: writes to the local store, see the write
   * protocol above.
   *
   * A write over data of a newer version is refused, and a write over newer
   * data of the same version is merged or refused with a conflict
   * (LOC-03, REL-07).
   */
  write(state: AppState, options: WriteOptions = {}): StorageResult {
    if (!hasStateShape(state) || !isPreferences(state.preferences)) {
      return { ok: false, reason: REASON_INVALID_STATE };
    }
    const guard = guardNewerSchema(this.store, this.keys);
    if (guard !== null) {
      return guard;
    }
    const stored = readStoredState(this.store, this.keys, () => this.readSettings());
    const decision = decideWrite({
      base: this.base,
      own: state,
      ownRevision: this.ownRevision(state),
      stored,
      check: this.known,
      force: options.force === true,
    });
    if (decision.kind === "refuse") {
      return decision.result;
    }
    try {
      return this.writeState(decision.state, decision.revision);
    } catch (error) {
      this.discardPendingWrite();
      return this.failureResult(error);
    }
  }

  /**
   * The revision the application believes it is writing (LOC-03).
   *
   * The state carries the revision it was read with, and the adapter keeps
   * the revision of its last write. The larger of the two is the truth, so
   * that a state without a revision does not look older than it is.
   */
  private ownRevision(state: AppState): number {
    return Math.max(this.revision, state.revision ?? 0);
  }

  /**
   * Removes the user data and keeps the settings. Side effect: deletes keys. A
   * local backup copy holds user data too and goes unless keepBackups is set.
   *
   * The removal is refused when the device holds newer data of the same
   * version, so that a second tab does not lose its work (LOC-03).
   */
  clear(options: ClearOptions = {}): StorageResult {
    const stored = readStoredState(this.store, this.keys, () => this.readSettings());
    if (stored !== null && stored.revision > this.revision) {
      return staleWriteResult(this.revision, stored.revision, []);
    }
    removeKey(this.store, this.keys.state);
    removeKey(this.store, this.keys.snapshot);
    removeKey(this.store, this.keys.pending);
    removeByPrefix(this.store, this.keys.sessionPrefix);
    removeByPrefix(this.store, this.keys.cachePrefix);
    if (options.keepBackups !== true) {
      removeByPrefix(this.store, this.keys.backupPrefix);
    }
    this.remember(null);
    this.known = true;
    return { ok: true };
  }

  /** Removes user data and settings (PRV-02). Side effect: deletes keys; nothing is re-created. */
  reset(options: ResetOptions = {}): StorageResult {
    const result = this.clear();
    if (!result.ok) {
      return result;
    }
    if (options.keepSettings !== true) {
      removeKey(this.store, this.keys.settings);
    }
    return { ok: true };
  }

  /** Lists the stored keys of the app with data class, purpose and retention. */
  inventory(): StorageEntry[] { return inventoryEntries(this.store, this.keys); }

  /** Bytes currently used by the values the app owns. */
  estimateUsage(): number { return estimateUsageBytes(this.store, this.keys); }

  /** Reads the settings, falling back to the safe defaults. */
  readSettings(): Preferences {
    const found = readPreferences(this.store, this.keys.settings);
    if (found.invalid) {
      this.notify("invalid-settings", "Die gespeicherten Einstellungen sind unlesbar. Es gelten die Standardwerte.");
    }
    return found.preferences;
  }

  /**
   * The version of the stored data, or null when nothing is stored.
   * A payload of a newer version reports its own version (REL-07).
   */
  storedVersion(): number | null {
    return payloadVersion(this.store.get(this.keys.state));
  }

  /**
   * The stored payload as it is, without reading it.
   *
   * The raw data is the way out of a repair (REL-07).
   */
  rawState(): string | null {
    return this.store.get(this.keys.state);
  }

  /** Removes the write buffer of an interrupted write. Side effect: deletes one key. */
  discardPendingWrite(): void {
    removeKey(this.store, this.keys.pending);
  }

  /**
   * True when the installation has nothing stored yet.
   *
   * The application starts with the pilot boards in that case, and both
   * tabs start from the same content (LOC-03).
   */
  isEmpty(): boolean {
    return this.store.get(this.keys.state) === null;
  }

  /**
   * Takes the state as the base of the merge.
   *
   * The application uses it when the store was empty: the pilot boards it
   * starts with are then the content both tabs share, so that a change of
   * one tab does not overwrite the change of the other one (LOC-03).
   */
  setBase(state: AppState): void {
    this.base = state;
    this.revision = state.revision ?? 0;
    this.known = true;
  }

  /**
   * Writes the state and remembers the revision that was written.
   *
   * The base of the next merge is the state that was written, so that a
   * second tab is compared with the truth of the device (LOC-03).
   */
  private writeState(state: AppState, revision: number): StorageResult {
    const payload = buildStatePayload(state, revision);
    writeStatePhases(this.store, this.keys, payload, state.preferences);
    const written: AppState = { ...state, revision };
    this.base = written;
    this.revision = revision;
    this.known = true;
    return { ok: true, revision, state: written };
  }

  /** Keeps the state that was read as the base of the next merge. */
  private remember(payload: StatePayload | null): AppState | null {
    if (payload === null) {
      this.base = null;
      this.revision = 0;
      return null;
    }
    const state: AppState = {
      boards: payload.boards,
      routines: payload.routines,
      packs: payload.packs,
      preferences: this.readSettings(),
      revision: payload.revision,
    };
    this.base = state;
    this.revision = payload.revision;
    return state;
  }

  private failureResult(error: unknown): StorageResult {
    const result = failureResult(error);
    this.onNotice(failureNotice(result.storagePressure === true, result.reason ?? "", result.nextStep ?? ""));
    return result;
  }

  private notify(code: StorageNoticeCode, message: string, nextStep?: string): void {
    this.onNotice({ code, message, nextStep });
  }

}
