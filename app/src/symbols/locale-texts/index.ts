/**
 * The names and the spoken texts of the symbols in every language
 * (SYM-01, LAN-01).
 *
 * The German name and the German sentence of a concept are the base of the
 * catalogue and live in the pack itself. Every other language has its own
 * file, so a catalogue can be read line by line and reviewed by a fluent
 * speaker before it is used.
 */

import type { Locale } from "../../core/types.js";
import { EN_TEXTS } from "./en.js";
import { ES_TEXTS } from "./es.js";
import { FR_TEXTS } from "./fr.js";
import { IT_TEXTS } from "./it.js";
import { BASE_TEXT_LOCALE } from "./types.js";
import type { LanguageTexts } from "./types.js";

export { BASE_TEXT_LOCALE };
export type { ConceptTexts, LanguageTexts } from "./types.js";

/** The catalogue of every language that has one. */
export const CONCEPT_TEXTS: Readonly<Record<Locale, LanguageTexts | undefined>> = {
  "de-AT": undefined,
  en: EN_TEXTS,
  fr: FR_TEXTS,
  it: IT_TEXTS,
  es: ES_TEXTS,
};

/**
 * The name of a concept in a language.
 *
 * A language without a name for the concept falls back to the name of the
 * concept itself, so a result is never nameless.
 */
export function labelOf(conceptId: string, locale: Locale, fallback: string): string {
  return CONCEPT_TEXTS[locale]?.labels[conceptId] ?? fallback;
}

/**
 * The spoken text of a concept in a language.
 *
 * A language without a sentence for the concept falls back to the sentence
 * of the concept itself, so a symbol always has something to say.
 */
export function speechOf(conceptId: string, locale: Locale, fallback: string): string {
  return CONCEPT_TEXTS[locale]?.speech[conceptId] ?? fallback;
}

/** The names of every language, so a search finds a symbol in any of them. */
export function labelsOfConcept(conceptId: string): string[] {
  const names: string[] = [];
  for (const catalogue of Object.values(CONCEPT_TEXTS)) {
    const name = catalogue?.labels[conceptId];
    if (name !== undefined) {
      names.push(name);
    }
  }
  return names;
}
