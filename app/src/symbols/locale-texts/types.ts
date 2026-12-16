/**
 * The names and the spoken texts of the symbols in one language
 * (SYM-01, LAN-01).
 *
 * The German name and the German sentence of a concept are the base of the
 * catalogue and live in the pack itself. Every other language has its own
 * name and its own sentence for every concept, so a person finds a symbol
 * with a word of their language and the symbol speaks the language of the
 * content.
 *
 * The catalogue holds plain text: no ids of symbols, no drawings, no state.
 */

import type { Locale } from "../../core/types.js";

/** The texts of the concepts, addressed by the id of the concept. */
export type ConceptTexts = Readonly<Record<string, string>>;

/** The names and the spoken texts of one language. */
export interface LanguageTexts {
  /** The name of every concept, addressed by the id of the concept. */
  labels: ConceptTexts;
  /** The spoken text of every concept, addressed by the id of the concept. */
  speech: ConceptTexts;
}

/** The locale of the base of the catalogue. */
export const BASE_TEXT_LOCALE: Locale = "de-AT";
