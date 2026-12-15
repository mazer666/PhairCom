/**
 * Interface language: the resolver and the translation report (LAN-01).
 *
 * The keys of the catalogue live in `texts-keys.ts` and are re-exported
 * here, so that every module keeps the one import path it had.
 *
 * The interface language, the content language and the voice are separate
 * settings with their own change path. This module only answers two
 * questions and never touches saved content:
 *
 * 1. Which text does the interface show for a key in a given language?
 * 2. What is not translated yet, so the print preview can say it out loud?
 *
 * The German text (de-AT) is the primary one and the fallback, so a language
 * without a catalogue never shows an empty label (F-03).
 *
 * Plain data only: no runtime dependency, no network, no DOM.
 */

import { DE_AT, EN, ES, FR, IT } from "./texts-catalog.js";
import { TEXT_KEYS } from "./texts-keys.js";
import type { TextKey } from "./texts-keys.js";

export { DE_AT, EN, ES, FR, IT };
export { TEXT_KEYS };
export type { TextKey };

/** The catalogues that exist; every other language uses the German one. */
const CATALOGUES: Readonly<Record<string, Readonly<Record<TextKey, string>>>> = {
  "de-at": DE_AT,
  en: EN,
  fr: FR,
  it: IT,
  es: ES,
};

/**
 * The interface languages that have a text catalogue (D-020).
 *
 * The interface is offered in German, English, French, Italian and Spanish.
 * A language without a catalogue is not offered, because a person would not
 * get the language they chose (LAN-01). The content language stays separate
 * and offers every language of the product.
 *
 * The texts of French, Italian and Spanish are a draft until a fluent
 * speaker has read them (F-03, #29).
 */
export const INTERFACE_LOCALES = ["de-AT", "en", "fr", "it", "es"] as const;

/** A piece of content that is translated into a list of languages. */
export interface ContentTranslationSource {
  /** The language the content is written in. */
  readonly locale: string;
  /** The languages the content is available in. */
  readonly availableLocales: readonly string[];
  /** The names of the content paths, for example the routines of a library. */
  readonly paths?: readonly string[];
}

/** The short texts the interface shows when the content is not translated. */
export const interfaceTexts = {
  de: "Die Inhalte sind nur auf Deutsch vorhanden.",
  en: "The content is only available in German.",
  fr: "Les contenus ne sont disponibles qu’en allemand.",
  it: "I contenuti sono disponibili solo in tedesco.",
  es: "Los contenidos solo están disponibles en alemán.",
} as const;

/** The names of the languages in plain words, in every interface language. */
const LANGUAGE_NAMES: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  de: { de: "Deutsch", en: "German", fr: "Allemand", it: "Tedesco", es: "Alemán" },
  en: { de: "Englisch", en: "English", fr: "Anglais", it: "Inglese", es: "Inglés" },
  fr: { de: "Französisch", en: "French", fr: "Français", it: "Francese", es: "Francés" },
  it: { de: "Italienisch", en: "Italian", fr: "Italien", it: "Italiano", es: "Italiano" },
  es: { de: "Spanisch", en: "Spanish", fr: "Espagnol", it: "Spagnolo", es: "Español" },
};

/**
 * The sentences that name a language, in every interface language.
 *
 * The sentences live here, so that every place that names a language speaks
 * the language of the person and not the language of the developer.
 */
const SENTENCES = {
  de: {
    missing: "Die Inhalte sind auf {available}, nicht auf {wanted}.",
    mixed: "Die Inhalte sind auf {content}, die Oberfläche ist auf {interface}.",
  },
  en: {
    missing: "The content is in {available}, not in {wanted}.",
    mixed: "The content is in {content}, the interface is in {interface}.",
  },
  fr: {
    missing: "Les contenus sont en {available}, pas en {wanted}.",
    mixed: "Les contenus sont en {content}, l’interface est en {interface}.",
  },
  it: {
    missing: "I contenuti sono in {available}, non in {wanted}.",
    mixed: "I contenuti sono in {content}, l’interfaccia è in {interface}.",
  },
  es: {
    missing: "Los contenidos están en {available}, no en {wanted}.",
    mixed: "Los contenidos están en {content}, la interfaz está en {interface}.",
  },
} as const;

/** The language part of a locale code, in lower case. */
function baseLanguage(locale: string): string {
  return locale.trim().toLowerCase().split(/[-_]/)[0] ?? "";
}

/** The text of a key in the requested language, German as the fallback. */
export function text(key: TextKey, locale: string): string {
  const catalogue = CATALOGUES[locale.trim().toLowerCase()];
  return (catalogue ?? DE_AT)[key];
}

/** The keys that have no text in the requested language, sorted. */
export function missingTranslations(locale: string): TextKey[] {
  if (CATALOGUES[locale.trim().toLowerCase()]) {
    return [];
  }
  return [...TEXT_KEYS].sort();
}

/** The number of keys that are translated in the requested language. */
export function textKeysFor(locale: string): number {
  return CATALOGUES[locale.trim().toLowerCase()] ? TEXT_KEYS.length : 0;
}

/** The text for the interface, in the language of the interface. */
export function interfaceText(locale: string): string {
  const key = baseLanguage(locale) as keyof typeof interfaceTexts;
  return interfaceTexts[key] ?? interfaceTexts.de;
}

/**
 * The sentence that names the language of the content and the language that
 * was asked for, in the language of the interface.
 */
export function missingTranslationText(
  interfaceLocale: string,
  availableLocale: string,
  wantedLocale: string,
): string {
  const key = baseLanguage(interfaceLocale) as keyof typeof SENTENCES;
  const sentence = SENTENCES[key] ?? SENTENCES.de;
  return sentence.missing
    .replace("{available}", languageName(availableLocale, interfaceLocale))
    .replace("{wanted}", languageName(wantedLocale, interfaceLocale));
}

/** The name of a language in plain words, in the language of the interface. */
export function languageName(locale: string, interfaceLocale: string): string {
  const names = LANGUAGE_NAMES[baseLanguage(locale)];
  if (!names) {
    return locale.trim();
  }
  const key = baseLanguage(interfaceLocale);
  return names[key] ?? names["de"] ?? locale.trim();
}

/** The content paths that have no translation in the requested language. */
export function missingContentTranslations(
  locale: string,
  content: ContentTranslationSource,
): string[] {
  const available = new Set([content.locale, ...content.availableLocales].map((entry) =>
    entry.trim().toLowerCase(),
  ));
  if (available.has(locale.trim().toLowerCase())) {
    return [];
  }
  const names =
    content.paths && content.paths.length > 0
      ? [...content.paths]
      : [languageName(content.locale, locale)];
  return names.sort();
}

/** The warning for the print preview, or null when nothing is missing. */
export function contentTranslationWarning(locale: string, contentLocale: string): string | null {
  if (baseLanguage(locale) === baseLanguage(contentLocale)) {
    return null;
  }
  const key = baseLanguage(locale) as keyof typeof SENTENCES;
  const sentence = SENTENCES[key] ?? SENTENCES.de;
  return sentence.mixed
    .replace("{content}", languageName(contentLocale, locale))
    .replace("{interface}", languageName(locale, locale));
}
