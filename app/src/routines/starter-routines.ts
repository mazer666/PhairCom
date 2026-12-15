/**
 * The starter routines of a template (EDU-02).
 *
 * Every call builds fresh routines with the domain, so the caller may edit
 * them without changing the library.
 *
 * The language of the content is a parameter: the words come from the
 * catalogue of that language, the structure of the routine stays the same
 * (LAN-01).
 */

import { insertStep } from "../core/routine.js";
import { CORE_INTENT_STEPS } from "../core/core-intents.js";
import { coreIntentLabel } from "../core/core-intent-labels.js";
import { PILOT_LOCALE } from "../core/seed.js";
import { ARTWORK_VERSION, variantId } from "../symbols/artwork.js";
import type { Locale, Routine } from "../core/types.js";
import { buildRoutine } from "./blueprint.js";
import { localizedBlueprintsFor } from "./locale-resolver.js";

/**
 * The starter routines of a template. Every call builds fresh routines with
 * the domain, so the caller may edit them without changing the library.
 *
 * Every routine of a template starts with the four core utterances, so the
 * person can say no, stop, help and pause while the routine runs (COM-01,
 * #33). The steps carry the symbol of the core intent, so the meaning does
 * not depend on the word.
 *
 * The four core utterances carry the word of the content language, so a
 * routine in another language does not mix two languages (LAN-01).
 */
export function starterRoutinesFor(
  templateId: string,
  locale: Locale = PILOT_LOCALE,
): Routine[] {
  const blueprints = localizedBlueprintsFor(templateId, locale);
  return blueprints.map((blueprint) => {
    const routine = buildRoutine(blueprint);
    return CORE_INTENT_STEPS.reduce(
      (current, step, index) => insertStep(current, {
        text: coreIntentLabel(step.intent, blueprint.locale),
        artwork: { id: variantId(step.conceptId, "fill"), version: ARTWORK_VERSION },
      }, index),
      routine,
    );
  });
}
