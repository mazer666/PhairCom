/**
 * Switching the template while a routine is open (EDU-02).
 *
 * The open routine keeps its content, its steps and its step ids, so the
 * current step stays identifiable when the person switches back. The new
 * template is added as separate routines; a template routine that already
 * exists in the list is not added twice and never changed.
 */

import { RoutineError, findRoutine } from "../core/routine.js";
import { PILOT_LOCALE } from "../core/seed.js";
import type { Locale, Routine } from "../core/types.js";
import { starterRoutinesFor } from "./starter-routines.js";

/**
 * Switches the template while a routine is open.
 *
 * The open routine keeps its content, its steps and its step ids, so the
 * current step stays identifiable when the person switches back (EDU-02).
 * The new template is added as separate routines; a template routine that
 * already exists in the list is not added twice and never changed.
 */
export function switchTemplate(
  routines: Routine[],
  fromRoutineId: string,
  toTemplateId: string,
  locale: Locale = PILOT_LOCALE,
): Routine[] {
  if (findRoutine(routines, fromRoutineId) === undefined) {
    throw new RoutineError("routine \"" + fromRoutineId + "\" is not in the list");
  }
  const starters = starterRoutinesFor(toTemplateId, locale);
  const known = new Set(routines.map((routine) => routine.id));
  const missing = starters.filter((routine) => !known.has(routine.id));
  return [...routines, ...missing];
}
