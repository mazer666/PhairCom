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
 * The payload carries the version of the data. A payload of a newer version
 * is never read and never overwritten; the condition is named and the person
 * decides (REL-07).
 *
 * User visible messages are German (default locale de-AT).
 */

import type { KeyValueStore, StorageEntry, StoragePort, StorageResult } from "../core/ports.js";
import type { AppState, Preferences } from "../core/types.js";
import { storageKeyNames, type StorageKeyNames } from "./inventory.js";
import { estimateUsageBytes, inventoryEntries } from "./storage-inventory.js";
import {
  NEXT_STEP_NEWER_STATE,
  NEXT_STEP_STORAGE,
  REASON_INVALID_STATE,
  REASON_NEWER_STATE,
  REASON_STORAGE_FULL,
  REASON_WRITE_FAILED,
} from "./storage-messages.js";
import type {
  ClearOptions,
  LocalStateStorageOptions,
  ResetOptions,
  StorageNotice,
  StorageNoticeCode,
} from "./storage-notices.js";
import { DEFAULT_PREFERENCES, isPreferences } from "./storage-preferences.js";
import { isQuotaError } from "./storage-quota.js";
import {
  failureNotice,
  readRecoveredState,
  reportInterruptedWrite,
  type NoticeSink,
} from "./storage-recovery.js";
import { buildStatePayload, hasStateShape, parseStatePayload, payloadVersion } from "./state-payload.js";
import { writeStatePhases } from "./storage-write.js";

/**
 * Local persistence adapter. Pure until a method writes; every write method
 * documents its side effect in the comment above it.
 */
export class LocalStateStorage implements StoragePort {
  private readonly store: KeyValueStore;
  private readonly keys: StorageKeyNames;
  private readonly onNotice: (notice: StorageNotice) => void;

  constructor(store: KeyValueStore, options: LocalStateStorageOptions = {}) {
    this.store = store;
    this.keys = storageKeyNames(options.namespace);
    this.onNotice = options.onNotice ?? ((): void => undefined);
  }

  /** Reads the stored state. Side effect: none; a visible condition is reported through the notice callback. */
  read(): AppState | null {
    reportInterruptedWrite(this.store, this.keys, this.sink());
    const raw = this.store.get(this.keys.state);
    if (raw === null) {
      return null;
    }
    const outcome = parseStatePayload(raw);
    if (outcome.kind === "ok") {
      return this.stateFromPayload(outcome.payload.boards, outcome.payload.routines, outcome.payload.packs);
    }
    if (outcome.kind === "newer") {
      this.notify("newer-state", REASON_NEWER_STATE, NEXT_STEP_NEWER_STATE);
      return null;
    }
    return readRecoveredState(this.store, this.keys, () => this.readSettings(), this.sink());
  }

  /** Stores the state. Side effect: writes to the local store, see the write protocol above. */
  write(state: AppState): StorageResult {
    if (!hasStateShape(state)) {
      return { ok: false, reason: REASON_INVALID_STATE };
    }
    if (!isPreferences(state.preferences)) {
      return { ok: false, reason: REASON_INVALID_STATE };
    }
    try {
      writeStatePhases(this.store, this.keys, buildStatePayload(state), state.preferences);
      return { ok: true };
    } catch (error) {
      this.discardPendingWrite();
      return this.failureResult(error);
    }
  }

  /** Removes the user data and keeps the settings. Side effect: deletes keys. A
   * local backup copy holds user data too and goes unless keepBackups is set. */
  clear(options: ClearOptions = {}): void {
    this.remove(this.keys.state);
    this.remove(this.keys.snapshot);
    this.remove(this.keys.pending);
    this.removeByPrefix(this.keys.sessionPrefix);
    this.removeByPrefix(this.keys.cachePrefix);
    if (options.keepBackups !== true) {
      this.removeByPrefix(this.keys.backupPrefix);
    }
  }

  /** Removes user data and settings (PRV-02). Side effect: deletes keys; nothing is re-created. */
  reset(options: ResetOptions = {}): void {
    this.clear();
    if (options.keepSettings !== true) {
      this.remove(this.keys.settings);
    }
  }

  /** Lists the stored keys of the app with data class, purpose and retention. */
  inventory(): StorageEntry[] {
    return inventoryEntries(this.store, this.keys);
  }

  /** Bytes currently used by the values the app owns. */
  estimateUsage(): number {
    return estimateUsageBytes(this.store, this.keys);
  }

  /** Reads the settings, falling back to the safe defaults. */
  readSettings(): Preferences {
    const raw = this.store.get(this.keys.settings);
    if (raw === null) {
      return DEFAULT_PREFERENCES;
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      parsed = null;
    }
    if (!isPreferences(parsed)) {
      this.notify("invalid-settings", "Die gespeicherten Einstellungen sind unlesbar. Es gelten die Standardwerte.");
      return DEFAULT_PREFERENCES;
    }
    return parsed;
  }

  /**
   * The version of the stored data, or null when nothing is stored.
   *
   * A payload of a newer version reports its own version, so the interface
   * can name it (REL-07).
   */
  storedVersion(): number | null {
    return payloadVersion(this.store.get(this.keys.state));
  }

  /**
   * The stored payload as it is, without reading it.
   *
   * The raw data is the way out of a repair: a payload of a newer version
   * can be written to a file, although this version cannot read it (REL-07).
   */
  rawState(): string | null {
    return this.store.get(this.keys.state);
  }

  /** Removes the write buffer of an interrupted write. Side effect: deletes one key. */
  discardPendingWrite(): void {
    this.remove(this.keys.pending);
  }

  /** The state of the app with the settings that are stored beside it. */
  private stateFromPayload(
    boards: AppState["boards"],
    routines: AppState["routines"],
    packs: AppState["packs"],
  ): AppState {
    return { boards, routines, packs, preferences: this.readSettings() };
  }

  private failureResult(error: unknown): StorageResult {
    const quota = isQuotaError(error);
    const reason = quota ? REASON_STORAGE_FULL : REASON_WRITE_FAILED;
    this.onNotice(failureNotice(quota, reason, NEXT_STEP_STORAGE));
    return {
      ok: false,
      reason,
      nextStep: NEXT_STEP_STORAGE,
      storagePressure: quota ? true : undefined,
    };
  }

  /** The sink that names a condition without the next step of the adapter. */
  private sink(): NoticeSink {
    return (code: StorageNoticeCode, message: string, nextStep?: string): void => {
      this.notify(code, message, nextStep);
    };
  }

  private notify(code: StorageNoticeCode, message: string, nextStep?: string): void {
    this.onNotice({ code, message, nextStep });
  }

  private remove(key: string): void {
    this.store.remove(key);
  }

  private removeByPrefix(prefix: string): void {
    for (const key of this.store.keys()) {
      if (key.startsWith(prefix)) {
        this.store.remove(key);
      }
    }
  }
}
