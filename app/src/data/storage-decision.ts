/**
 * The decision of a write (LOC-03).
 *
 * The module takes what the adapter knows about the installation and what
 * the device holds in the meantime, and decides what is written: the own
 * state, the merged state of two tabs, or nothing at all, because the
 * person has to decide.
 *
 * Plain data: no DOM, no storage, no network.
 */

import type { StorageResult } from "../core/ports.js";
import type { AppState } from "../core/types.js";
import { staleWriteResult, type StoredState } from "./storage-guard.js";
import { mergeStates } from "./storage-merge.js";
import { nextRevision } from "./storage-revision.js";

/** What the decision of a write is. */
export type WriteDecision =
  | { kind: "write"; state: AppState; revision: number }
  | { kind: "refuse"; result: StorageResult };

/** What the decision needs to know. */
export interface WriteDecisionInput {
  /** The state the application read; the base of the merge. */
  base: AppState | null;
  /** The state the application wants to write. */
  own: AppState;
  /** The revision the application believes it is writing. */
  ownRevision: number;
  /** The state of the device, or null when nothing is stored. */
  stored: StoredState | null;
  /**
   * True when the revision of the device is compared with the own one.
   *
   * An installation that has not read the store does not know which
   * revision it is writing, so it writes without the check (LOC-03).
   */
  check: boolean;
  /** True when the person decided to write over the newer data. */
  force: boolean;
}

/**
 * Decides what a write does.
 *
 * A newer revision of the device leads to the merge of the independent
 * records. A record that both sides changed differently is named and the
 * write is refused, so that nothing is overwritten silently (LOC-03).
 */
export function decideWrite(input: WriteDecisionInput): WriteDecision {
  const { base, own, ownRevision, stored, check, force } = input;
  if (check && stored !== null && stored.revision > ownRevision && !force) {
    const outcome = mergeStates({ base, own, stored: stored.state });
    if (outcome.kind === "conflict") {
      return {
        kind: "refuse",
        result: staleWriteResult(ownRevision, stored.revision, outcome.records),
      };
    }
    return {
      kind: "write",
      state: outcome.state,
      revision: nextRevision(ownRevision, stored.revision),
    };
  }
  return {
    kind: "write",
    state: own,
    revision: nextRevision(ownRevision, stored?.revision ?? 0),
  };
}
