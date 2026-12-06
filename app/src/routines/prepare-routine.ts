/**
 * Preparing a routine for use (EDU-04, GEN-02).
 *
 * A prepared routine is either the routine itself or an editable copy with
 * new step ids. The original always stays unchanged.
 */

import { RoutineError, duplicateRoutine } from "../core/routine.js";
import type { Routine } from "../core/types.js";

/** A routine that is ready to be worked on, and the kind of that routine. */
export interface PreparedRoutine {
  routine: Routine;
  /** True when the routine is a copy; the original stays unchanged (EDU-04). */
  isCopy: boolean;
}

/**
 * Prepares a routine for use.
 *
 * A different target id yields a copy that the person may edit, with new
 * step ids as the duplication of the domain guarantees (EDU-04, GEN-02).
 * The same id yields the routine itself, because a routine that already
 * carries the target id is the copy the person works on.
 */
export function prepareRoutine(routine: Routine, targetId: string): PreparedRoutine {
  const target = targetId.trim();
  if (target === "") {
    throw new RoutineError("a prepared routine needs an id");
  }
  if (target === routine.id) {
    return { routine, isCopy: false };
  }
  return { routine: duplicateRoutine(routine, target), isCopy: true };
}
