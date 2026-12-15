/**
 * The catalogues of the pilot content in every language (COM-01, EDU-02).
 *
 * The German seed is the base of the pilot content. Every other language
 * lives in its own file, so a catalogue can be read line by line and
 * reviewed by a fluent speaker before it is used.
 *
 * A language without a text for a cell or a step falls back to the base, and
 * the board or the routine then carries the base locale, so the preview
 * names the language the content really is in (F-03).
 */

import { EN_TEXTS } from "./en.js";
import { ES_TEXTS } from "./es.js";
import { FR_TEXTS } from "./fr.js";
import { IT_TEXTS } from "./it.js";
import type { Locale } from "../types.js";
import { BASE_CONTENT_LOCALE } from "./types.js";
import type { SeedTexts } from "./types.js";

export { BASE_CONTENT_LOCALE };
export type { BoardTexts, RoutineTexts, SeedTexts } from "./types.js";

/** The catalogue of every language that has one. */
export const SEED_TEXTS: Readonly<Record<Locale, SeedTexts | undefined>> = {
  "de-AT": undefined,
  en: EN_TEXTS,
  fr: FR_TEXTS,
  it: IT_TEXTS,
  es: ES_TEXTS,
};

/** The catalogue of a language, or nothing when it has none. */
export function seedTextsOf(locale: Locale): SeedTexts | undefined {
  return SEED_TEXTS[locale];
}
