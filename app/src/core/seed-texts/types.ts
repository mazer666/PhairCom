/**
 * The texts of the pilot content in one language (COM-01, EDU-02, LAN-01).
 *
 * The German seed is the base of the pilot content. Every other language is
 * a catalogue of texts for the same boards and the same routines, so the
 * structure of a board and the order of the steps stay the same in every
 * language.
 *
 * The four core utterances of a board are not in the catalogue: their word
 * comes from the core intents, so the meaning and the word stay together.
 *
 * The catalogue holds plain text: no ids of steps, no state.
 */

import type { Locale } from "../types.js";

/** The texts of one board in one language. */
export interface BoardTexts {
  /** The title of the board. */
  title: string;
  /** The labels of the cells, addressed by their slot. */
  tiles: Readonly<Record<string, string>>;
}

/** The texts of one starter routine in one language. */
export interface RoutineTexts {
  /** The title of the routine. */
  title: string;
  /** The texts of the steps, in the order of the seed. */
  steps: readonly string[];
}

/** The texts of the pilot content in one language. */
export interface SeedTexts {
  /** The texts of the boards, addressed by the id of the board. */
  boards: Readonly<Record<string, BoardTexts>>;
  /** The texts of the starter routines, addressed by the id of the routine. */
  routines: Readonly<Record<string, RoutineTexts>>;
}

/** The locale of the base of the pilot content. */
export const BASE_CONTENT_LOCALE: Locale = "de-AT";
