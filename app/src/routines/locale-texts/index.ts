/**
 * The catalogues of the starter content in every language (EDU-02, LAN-01).
 *
 * The German blueprints are the base. Every other language lives in its own
 * file, so a catalogue can be read line by line and reviewed by a fluent
 * speaker before it is used.
 *
 * A language without a catalogue for a blueprint falls back to the base
 * language, and the routine then carries the base locale, so the preview
 * names the language the content really is in (F-03).
 */

import type { Locale } from "../../core/types.js";
import { EN_TEXTS } from "./en.js";
import { ES_TEXTS } from "./es.js";
import { FR_TEXTS } from "./fr.js";
import { IT_TEXTS } from "./it.js";
import { BASE_CONTENT_LOCALE } from "./types.js";
import type { LocaleTexts } from "./types.js";

export { BASE_CONTENT_LOCALE };
export type { BlueprintText, LocaleTexts, StepText } from "./types.js";

/** The catalogue of every language that has one. */
export const LOCALE_TEXTS: Readonly<Record<Locale, LocaleTexts>> = {
  "de-AT": {},
  en: EN_TEXTS,
  fr: FR_TEXTS,
  it: IT_TEXTS,
  es: ES_TEXTS,
};

/** The catalogue of a language, or an empty one when it has none. */
export function textsOf(locale: Locale): LocaleTexts {
  return LOCALE_TEXTS[locale] ?? {};
}
