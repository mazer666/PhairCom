/**
 * The names of the symbols in one language (SYM-01, LAN-01).
 *
 * The German name of a concept is the base of the catalogue. Every other
 * language has its own name for every concept, so a person finds a symbol
 * with a word of their language and reads the name in that language.
 *
 * The catalogue holds plain text: no ids of symbols, no drawings, no state.
 */

import type { Locale } from "../../core/types.js";

/** The names of the concepts, addressed by the id of the concept. */
export type ConceptLabels = Readonly<Record<string, string>>;

/** The locale of the base of the catalogue. */
export const BASE_LABEL_LOCALE: Locale = "de-AT";
