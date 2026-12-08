/**
 * The recovery of the last valid state (LOC-03).
 *
 * When the stored payload is broken, the snapshot of the last valid state
 * takes over, and the condition is named in every step, so the person
 * knows what happened and what to do (LOC-03, REL-07).
 */

import type { KeyValueStore, StorageResult } from "../core/ports.js";
import type { AppState } from "../core/types.js";
import type { StorageKeyNames } from "./inventory.js";
import { NEXT_STEP_STORAGE, REASON_STORAGE_FULL, REASON_WRITE_FAILED } from "./storage-messages.js";
import type { StorageNotice, StorageNoticeCode } from "./storage-notices.js";
import { isQuotaError } from "./storage-quota.js";
import { parseStatePayload } from "./state-payload.js";

/** Names a condition and hands it to the notice callback. */
export type NoticeSink = (code: StorageNoticeCode, message: string, nextStep?: string) => void;

/** The sink of a storage that reports its conditions to the interface. */
export function noticeSink(onNotice: (notice: StorageNotice) => void): NoticeSink {
  return (code, message, nextStep): void => {
    onNotice({ code, message, nextStep });
  };
}

/**
 * Reports a write buffer that was left over by an interrupted write.
 *
 * The last valid board stays usable, so the condition only names itself.
 */
export function reportInterruptedWrite(store: KeyValueStore, keys: StorageKeyNames, notify: NoticeSink): void {
  if (store.get(keys.pending) !== null) {
    notify(
      "interrupted-write",
      "Der letzte Speichervorgang wurde unterbrochen. Es wird die letzte gültige Tafel verwendet.",
      "Bitte erneut speichern. Die gültige Tafel bleibt erhalten.",
    );
  }
}

/**
 * Reads the last valid state from the snapshot.
 *
 * Returns null when even the snapshot is broken, so the interface can ask
 * for a backup or for a new board.
 */
export function readRecoveredState(
  store: KeyValueStore,
  keys: StorageKeyNames,
  readSettings: () => AppState["preferences"],
  notify: NoticeSink,
): AppState | null {
  notify("corrupt-state", "Die gespeicherten Daten sind beschädigt. Es wird die letzte gültige Version geladen.");
  const snapshot = store.get(keys.snapshot);
  const outcome = snapshot === null ? { kind: "broken" as const } : parseStatePayload(snapshot);
  if (outcome.kind !== "ok") {
    notify("no-valid-state", "Es ist keine gültige Version vorhanden. Bitte eine Sicherung einspielen oder eine Tafel neu anlegen.");
    return null;
  }
  notify("recovered-from-snapshot", "Die letzte gültige Version wurde wiederhergestellt.");
  return {
    boards: outcome.payload.boards,
    routines: outcome.payload.routines,
    packs: outcome.payload.packs,
    preferences: readSettings(),
    revision: outcome.payload.revision,
  };
}

/**
 * The result of a failed write.
 *
 * A full device and a broken store are named differently, so that the
 * interface can show the next step (LOC-03).
 */
export function failureResult(error: unknown): StorageResult {
  const quota = isQuotaError(error);
  const reason = quota ? REASON_STORAGE_FULL : REASON_WRITE_FAILED;
  return {
    ok: false,
    reason,
    nextStep: NEXT_STEP_STORAGE,
    storagePressure: quota ? true : undefined,
  };
}

/** Builds the notice of a failed write, with the reason and the next step. */
export function failureNotice(
  quota: boolean,
  reason: string,
  nextStep: string,
): StorageNotice {
  return {
    code: quota ? "storage-full" : "write-failed",
    message: reason,
    nextStep,
  };
}
