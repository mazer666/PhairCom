/**
 * Local persistence for the pilot profile (LOC-01, LOC-03).
 *
 * The class never touches a platform API: it receives a KeyValueStore and
 * writes strings to it. The browser adapter that really uses localStorage
 * belongs to a later work package, so the domain stays testable.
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
 * User visible messages are German (default locale de-AT). */
import { LOCALES, THEMES } from "../core/types.js";
import type { AppState, Preferences } from "../core/types.js";
import type { KeyValueStore, StorageEntry, StoragePort, StorageResult } from "../core/ports.js";
import { describeKey, ownsKey, storageKeyNames, type StorageKeyNames } from "./inventory.js";
import { buildStatePayload, hasStateShape, parseStatePayload, payloadVersion } from "./state-payload.js";

/** Safe defaults of the settings key (LOC-01, PRV-02). */
export const DEFAULT_PREFERENCES: Preferences = {
  locale: "de-AT",
  contentLocale: "de-AT",
  theme: "hell",
  protectedEditor: false,
};

export type StorageNoticeCode =
  | "interrupted-write" | "corrupt-state" | "recovered-from-snapshot"
  | "no-valid-state" | "invalid-settings" | "storage-full" | "write-failed"
  | "newer-state";

export interface StorageNotice {
  code: StorageNoticeCode;
  /** Message shown to the user. */
  message: string;
  /** The concrete next step the user can take. */
  nextStep?: string;
}

export interface LocalStateStorageOptions {
  /** Prefix of every key the app owns. */
  namespace?: string;
  /** Called for every condition the user has to see (LOC-03). */
  onNotice?: (notice: StorageNotice) => void;
}

export interface ClearOptions {
  keepBackups?: boolean; // keeps the local copies of exported backup files
}

export interface ResetOptions {
  keepSettings?: boolean; // by default a reset removes the settings too
}

const REASON_INVALID_STATE =
  "Speichern nicht möglich: Die übergebenen Daten sind unvollständig. Es wurde nichts verändert.";
const REASON_STORAGE_FULL =
  "Speichern nicht möglich: Der Speicher des Geräts ist voll. Die letzte gespeicherte Tafel bleibt verfügbar.";
const REASON_WRITE_FAILED =
  "Speichern nicht möglich: Der lokale Speicher meldet einen Fehler. Die letzte gespeicherte Tafel bleibt verfügbar.";
const NEXT_STEP_STORAGE =
  "Speicher freigeben: eine Tafel löschen oder ein Gerät mit mehr Speicher verwenden, dann erneut speichern.";
const REASON_NEWER_STATE =
  "Die gespeicherten Daten stammen aus einer neueren Version. Sie wurden nicht gelesen und nicht verändert.";
const NEXT_STEP_NEWER_STATE =
  "Rohdaten in den Einstellungen sichern, dann die Installation zurücksetzen und die Seite neu laden.";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPreferences(value: unknown): value is Preferences {
  if (!isRecord(value)) {
    return false;
  }
  const locales: readonly string[] = LOCALES;
  const themes: readonly string[] = THEMES;
  const ok = locales.includes(String(value.locale)) && locales.includes(String(value.contentLocale));
  const shortcuts = value.shortcuts;
  const keysOk =
    shortcuts === undefined ||
    (isRecord(shortcuts) && Object.values(shortcuts).every((entry) => typeof entry === "string"));
  return (
    ok &&
    themes.includes(String(value.theme)) &&
    typeof value.protectedEditor === "boolean" &&
    keysOk
  );
}

/** True when the error reports an exhausted quota, in any of the known shapes. */
export function isQuotaError(error: unknown): boolean {
  if (!isRecord(error) && !(error instanceof Error)) {
    return false;
  }
  const name = String((error as { name?: unknown }).name ?? "");
  const code = (error as { code?: unknown }).code;
  const message = String((error as { message?: unknown }).message ?? "");
  const known = name === "QuotaExceededError" || name === "NS_ERROR_DOM_QUOTA_REACHED";
  return known || code === 22 || code === 1014 || /quota/i.test(message);
}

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
    this.reportInterruptedWrite();
    const raw = this.store.get(this.keys.state);
    if (raw === null) {
      return null;
    }
    const outcome = parseStatePayload(raw);
    if (outcome.kind === "ok") {
      return {
        boards: outcome.payload.boards,
        routines: outcome.payload.routines,
        packs: outcome.payload.packs,
        preferences: this.readSettings(),
      };
    }
    if (outcome.kind === "newer") {
      this.notify("newer-state", REASON_NEWER_STATE, NEXT_STEP_NEWER_STATE);
      return null;
    }
    return this.readRecoveredState();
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
      this.writePhases(buildStatePayload(state), state.preferences);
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
    const entries: StorageEntry[] = [];
    for (const key of this.store.keys()) {
      if (!ownsKey(key, this.keys.namespace)) {
        continue;
      }
      const described = describeKey(key, this.keys.namespace);
      if (described !== null) {
        entries.push(described);
      }
    }
    return entries.sort((left, right) => left.key.localeCompare(right.key));
  }

  /** Bytes currently used by the values the app owns. */
  estimateUsage(): number {
    const encoder = new TextEncoder();
    let total = 0;
    for (const key of this.store.keys()) {
      if (!ownsKey(key, this.keys.namespace)) {
        continue;
      }
      const value = this.store.get(key);
      if (value !== null) {
        total += encoder.encode(value).length;
      }
    }
    return total;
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

  private writePhases(payload: string, preferences: Preferences): void {
    // Phase 1: the new state goes into the buffer, so an interruption cannot
    // leave a half written main key.
    this.store.set(this.keys.pending, payload);
    // Phase 2: the settings are small and independent of the board data.
    this.store.set(this.keys.settings, JSON.stringify(preferences));
    // Phase 3: the previous valid state becomes the recovery snapshot.
    const current = this.store.get(this.keys.state);
    if (current !== null && parseStatePayload(current).kind === "ok") {
      this.store.set(this.keys.snapshot, current);
    }
    // Phase 4: the swap. Only now does the new state become the valid one.
    this.store.set(this.keys.state, payload);
    // Phase 5: the buffer has served its purpose.
    this.store.remove(this.keys.pending);
  }

  private readRecoveredState(): AppState | null {
    this.notify("corrupt-state", "Die gespeicherten Daten sind beschädigt. Es wird die letzte gültige Version geladen.");
    const snapshot = this.store.get(this.keys.snapshot);
    const outcome = snapshot === null ? { kind: "broken" as const } : parseStatePayload(snapshot);
    if (outcome.kind === "ok") {
      this.notify("recovered-from-snapshot", "Die letzte gültige Version wurde wiederhergestellt.");
      return {
        boards: outcome.payload.boards,
        routines: outcome.payload.routines,
        packs: outcome.payload.packs,
        preferences: this.readSettings(),
      };
    }
    this.notify("no-valid-state", "Es ist keine gültige Version vorhanden. Bitte eine Sicherung einspielen oder eine Tafel neu anlegen.");
    return null;
  }

  private reportInterruptedWrite(): void {
    if (this.store.get(this.keys.pending) !== null) {
      this.notify(
        "interrupted-write",
        "Der letzte Speichervorgang wurde unterbrochen. Es wird die letzte gültige Tafel verwendet.",
        "Bitte erneut speichern. Die gültige Tafel bleibt erhalten.",
      );
    }
  }

  private failureResult(error: unknown): StorageResult {
    const quota = isQuotaError(error);
    const reason = quota ? REASON_STORAGE_FULL : REASON_WRITE_FAILED;
    this.notify(quota ? "storage-full" : "write-failed", reason, NEXT_STEP_STORAGE);
    return {
      ok: false,
      reason,
      nextStep: NEXT_STEP_STORAGE,
      storagePressure: quota ? true : undefined,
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
