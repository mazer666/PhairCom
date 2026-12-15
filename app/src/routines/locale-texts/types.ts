/**
 * The text of the starter content in one language (EDU-02, LAN-01).
 *
 * The German blueprints are the base of the library. Every other language
 * is a catalogue of texts that belongs to the same blueprints, so the
 * structure of a template stays the same in every language and only the
 * words change.
 *
 * The catalogue holds plain text: no ids of steps, no intents, no state.
 * The intents stay in the base, because a meaning is the same in every
 * language and only the word for it changes.
 */

import type { Locale } from "../../core/types.js";

/** The text of one step in one language. */
export interface StepText {
  /** The text the person reads and hears. */
  text: string;
  /** A prefix that tells the order on paper, for example "Jetzt". */
  prefix?: string;
}

/** The text of one blueprint in one language. */
export interface BlueprintText {
  /** The title of the routine. */
  title: string;
  /** The texts of the steps, in the order of the blueprint. */
  steps: StepText[];
  /** The text of the step that is appended deliberately. */
  appended?: { text: string };
}

/** The texts of one language, addressed by the id of the blueprint. */
export type LocaleTexts = Readonly<Record<string, BlueprintText>>;

/** The locale of the base catalogue, the one every other language falls back to. */
export const BASE_CONTENT_LOCALE: Locale = "de-AT";
