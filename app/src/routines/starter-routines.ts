/**
 * The starter routines of a template (EDU-02).
 *
 * Every call builds fresh routines with the domain, so the caller may edit
 * them without changing the library.
 */

import { insertStep } from "../core/routine.js";
import { CORE_INTENT_STEPS } from "../core/core-intents.js";
import { ARTWORK_VERSION, variantId } from "../symbols/artwork.js";
import type { Routine } from "../core/types.js";
import { buildRoutine } from "./blueprint.js";
import { blueprintsFor } from "./blueprints/index.js";

/**
 * The starter routines of a template. Every call builds fresh routines with
 * the domain, so the caller may edit them without changing the library.
 *
 * Every routine of a template starts with the four core utterances, so the
 * person can say no, stop, help and pause while the routine runs (COM-01,
 * #33). The steps carry the symbol of the core intent, so the meaning does
 * not depend on the word.
 */
export function starterRoutinesFor(templateId: string): Routine[] {
  const blueprints = blueprintsFor(templateId);
  return blueprints.map((blueprint) => {
    const routine = buildRoutine(blueprint);
    return CORE_INTENT_STEPS.reduce(
      (current, step, index) => insertStep(current, {
        text: step.text,
        artwork: { id: variantId(step.conceptId, "fill"), version: ARTWORK_VERSION },
      }, index),
      routine,
    );
  });
}
