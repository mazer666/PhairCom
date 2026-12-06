/**
 * The communication intentions of the utterances (COM-05).
 *
 * The map is the single place that knows what an utterance expresses, so
 * the check of the coverage cannot drift away from the content. The five
 * intentions are named in the order the requirement names them.
 */

import type { CommunicationIntent } from "../core/seed.js";

/**
 * The intentions of the utterances of the templates (COM-05).
 *
 * The map is the single place that knows what an utterance expresses, so
 * the check of the coverage cannot drift away from the content.
 */
export const TEXT_INTENTS: Readonly<Record<string, CommunicationIntent>> = {
  "Nein": "rejecting",
  "Stopp": "rejecting",
  "Danke": "commenting",
  "Ich finde das gut": "commenting",
  "Bitte": "asking",
  "Bitte hilf mir": "asking",
  "Bitte warte": "asking",
  "Bitte sprich langsamer": "asking",
  "Bitte wiederhole": "asking",
  "Ich möchte": "wishing",
  "Ich möchte das": "wishing",
  "Ich möchte mehr": "wishing",
  "Ich möchte weniger": "wishing",
  "Ich möchte es anders": "wishing",
  "Ich meine das anders": "correcting",
};

/** The five intentions, in the order the requirement names them (COM-05). */
export const COMMUNICATION_INTENTS: readonly CommunicationIntent[] = [
  "rejecting",
  "asking",
  "commenting",
  "wishing",
  "correcting",
];

/** The four core utterances lead the board, so help is always one step away (COM-01). */
export const CORE_UTTERANCE_STEPS = ["Nein", "Stopp", "Hilfe", "Pause"];
