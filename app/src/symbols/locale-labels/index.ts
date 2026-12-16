/**
 * The names of the symbols in every language (SYM-01, LAN-01).
 *
 * The German name of a concept is the base of the catalogue and lives in the
 * pack itself. Every other language has its own file, so a catalogue can be
 * read line by line and reviewed by a fluent speaker before it is used.
 */

import type { Locale } from "../../core/types.js";
import { EN_LABELS } from "./en.js";
import { ES_LABELS } from "./es.js";
import { FR_LABELS } from "./fr.js";
import { IT_LABELS } from "./it.js";
import { BASE_LABEL_LOCALE } from "./types.js";
import type { ConceptLabels } from "./types.js";

export { BASE_LABEL_LOCALE };
export type { ConceptLabels } from "./types.js";

/** The catalogue of every language that has one. */
export const CONCEPT_LABELS: Readonly<Record<Locale, ConceptLabels | undefined>> = {
  "de-AT": undefined,
  en: EN_LABELS,
  fr: FR_LABELS,
  it: IT_LABELS,
  es: ES_LABELS,
};

/**
 * The name of a concept in a language.
 *
 * A language without a name for the concept falls back to the name of the
 * concept itself, so a result is never nameless.
 */
export function labelOf(conceptId: string, locale: Locale, fallback: string): string {
  return CONCEPT_LABELS[locale]?.[conceptId] ?? fallback;
}

/** The names of every language, so a search finds a symbol in any of them. */
export function labelsOfConcept(conceptId: string): string[] {
  const names: string[] = [];
  for (const catalogue of Object.values(CONCEPT_LABELS)) {
    const name = catalogue?.[conceptId];
    if (name !== undefined) {
      names.push(name);
    }
  }
  return names;
}
