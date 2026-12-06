/**
 * The starter routines of a template (EDU-02).
 *
 * Every call builds fresh routines with the domain, so the caller may edit
 * them without changing the library.
 */

import { insertStep } from "../core/routine.js";
import type { Routine } from "../core/types.js";
import { buildRoutine } from "./blueprint.js";
import { blueprintsFor } from "./blueprints/index.js";
import { CORE_UTTERANCE_STEPS } from "./communication-intents.js";

/**
 * The starter routines of a template. Every call builds fresh routines with
 * the domain, so the caller may edit them without changing the library.
 */
export function starterRoutinesFor(templateId: string): Routine[] {
  const blueprints = blueprintsFor(templateId);
  return blueprints.map((blueprint) => {
    const routine = buildRoutine(blueprint);
    if (blueprint.coreFirst !== true) {
      return routine;
    }
    return CORE_UTTERANCE_STEPS.reduce(
      (current, text, index) => insertStep(current, { text }, index),
      routine,
    );
  });
}
