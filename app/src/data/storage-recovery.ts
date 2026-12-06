/**
 * The recovery of the last valid state (LOC-03).
 *
 * When the stored payload is broken, the snapshot of the last valid state
 * takes over, and the condition is named in every step, so the person
 * knows what happened and what to do (LOC-03, REL-07).
 */

import type { KeyValueStore } from "../core/ports.js";
import type { AppState } from "../core/types.js";
import type { StorageKeyNames } from "./inventory.js";
import type { StorageNotice, StorageNoticeCode } from "./storage-notices.js";
import { parseStatePayload } from "./state-payload.js";

/** Names a condition and hands it to the notice callback. */
export type NoticeSink = (code: StorageNoticeCode, message: string, nextStep?: string) => void;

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
