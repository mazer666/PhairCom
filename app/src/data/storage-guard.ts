/**
 * The guard of the final write (LOC-03, REL-07).
 *
 * Two conditions are checked before the state is written:
 *
 * - The bytes of a newer data format are never overwritten. A write is
 *   refused, the raw data can still be exported and the installation can
 *   still be reset (REL-07).
 * - The state of the device is read with its revision, so that the adapter
 *   can compare it with the revision the application knows (LOC-03).
 *
 * Plain data: no DOM, no network.
 */

import type { KeyValueStore, StorageResult } from "../core/ports.js";
import type { AppState, ConflictingRecord, Preferences } from "../core/types.js";
import type { StorageKeyNames } from "./inventory.js";
import { parseStatePayload } from "./state-payload.js";
import { NEXT_STEP_CONFLICT, NEXT_STEP_NEWER_STATE, REASON_NEWER_STATE_WRITE, REASON_STALE_WRITE } from "./storage-messages.js";

/** The state that is stored on the device. */
export interface StoredState {
  /** The revision of the stored state. */
  revision: number;
  /** The state as the device holds it. */
  state: AppState;
}

/**
 * Reads the state of the device.
 *
 * Returns null when nothing is stored or when the stored data cannot be
 * read; the recovery of the last valid state answers that case.
 */
export function readStoredState(
  store: KeyValueStore,
  keys: StorageKeyNames,
  readSettings: () => Preferences,
): StoredState | null {
  const raw = store.get(keys.state);
  if (raw === null) {
    return null;
  }
  const outcome = parseStatePayload(raw);
  if (outcome.kind !== "ok") {
    return null;
  }
  return {
    revision: outcome.payload.revision,
    state: {
      boards: outcome.payload.boards,
      routines: outcome.payload.routines,
      packs: outcome.payload.packs,
      preferences: readSettings(),
    },
  };
}

/**
 * The result of a write that would overwrite newer data of the device.
 *
 * The records that both sides changed differently are named, so that the
 * person can decide which version survives (LOC-03).
 */
export function staleWriteResult(
  ownRevision: number,
  storedRevision: number,
  records: ConflictingRecord[],
): StorageResult {
  return {
    ok: false,
    reason: REASON_STALE_WRITE,
    nextStep: NEXT_STEP_CONFLICT,
    conflict: { ownRevision, storedRevision, records },
  };
}

/**
 * The refusal of a write that would overwrite data of a newer format.
 *
 * Returns null when the stored data can be written over, so that a normal
 * save is not held back (REL-07).
 */
export function guardNewerSchema(store: KeyValueStore, keys: StorageKeyNames): StorageResult | null {
  const raw = store.get(keys.state);
  if (raw === null) {
    return null;
  }
  if (parseStatePayload(raw).kind !== "newer") {
    return null;
  }
  return {
    ok: false,
    reason: REASON_NEWER_STATE_WRITE,
    nextStep: NEXT_STEP_NEWER_STATE,
  };
}
