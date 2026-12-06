/**
 * The intentions a template covers (COM-05).
 *
 * The answer is read from the blueprints, so the check of the coverage
 * cannot drift away from the content that is built.
 */

import type { CommunicationIntent } from "../core/seed.js";
import { blueprintsFor } from "./blueprints/index.js";
import { CORE_UTTERANCE_STEPS, COMMUNICATION_INTENTS, TEXT_INTENTS } from "./communication-intents.js";

/** The intentions a template covers, in the order of the requirement. */
export function templateIntents(templateId: string): CommunicationIntent[] {
  const covered = new Set<CommunicationIntent>();
  for (const blueprint of blueprintsFor(templateId)) {
    for (const step of blueprint.steps) {
      const intent = TEXT_INTENTS[step.text];
      if (intent !== undefined) {
        covered.add(intent);
      }
    }
    if (blueprint.coreFirst === true) {
      for (const text of CORE_UTTERANCE_STEPS) {
        const intent = TEXT_INTENTS[text];
        if (intent !== undefined) {
          covered.add(intent);
        }
      }
    }
  }
  return COMMUNICATION_INTENTS.filter((intent) => covered.has(intent));
}
