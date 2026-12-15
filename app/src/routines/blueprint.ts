/**
 * The blueprint of a routine: the content before the domain builds it.
 *
 * A blueprint holds plain text, never ids of steps. The build in this
 * module is the only place that turns a blueprint into a routine, so step
 * ids and revisions always follow the rules of the domain (EDU-02).
 *
 * The German blueprints are the base of the library. A blueprint in another
 * language carries the same structure and its own words, and says which
 * language the words are really in (LAN-01).
 */

import { addStep, createRoutine, renameStep } from "../core/routine.js";
import type { CommunicationIntent } from "../core/seed.js";
import type { Locale, Routine } from "../core/types.js";

/** One step of a template before it is built by the domain. */
export interface BlueprintStep {
  /** The text of the step. */
  text: string;
  /** A prefix that tells the order on paper, for example "Jetzt". */
  prefix?: string;
  /** The intention the step expresses, when it expresses one (COM-05). */
  intent?: CommunicationIntent;
}

/** A routine of a template before it is built by the domain. */
export interface RoutineBlueprint {
  id: string;
  title: string;
  steps: readonly BlueprintStep[];
  /** A step that is appended deliberately, so the order reads from the first to the last one. */
  appended?: { text: string };
  /** True when the four core utterances lead the routine (COM-01). */
  coreFirst?: boolean;
}

/** A blueprint with the language of its words (LAN-01). */
export interface LocalizedBlueprint extends RoutineBlueprint {
  steps: BlueprintStep[];
  /** The language the words are really written in. */
  locale: Locale;
  /** False when the base language was used because a translation is missing. */
  translated: boolean;
}

/**
 * Builds a routine through the domain, so the step ids and the revision follow
 * the domain rules instead of a hand written object.
 */
export function buildRoutine(blueprint: LocalizedBlueprint): Routine {
  const built = createRoutine({
    id: blueprint.id,
    title: blueprint.title,
    locale: blueprint.locale,
    steps: blueprint.steps.map((step) => ({ text: step.text })),
  });
  const withPrefix = blueprint.steps.reduce((current, step, index) => {
    const target = current.steps[index];
    if (step.prefix === undefined || target === undefined) {
      return current;
    }
    return renameStep(current, target.id, step.prefix + ": " + target.text);
  }, built);
  return blueprint.appended === undefined
    ? withPrefix
    : addStep(withPrefix, { text: blueprint.appended.text });
}
