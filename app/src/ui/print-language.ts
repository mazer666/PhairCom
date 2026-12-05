/**
 * The language warning of the print preview (LAN-01).
 *
 * The requirement says that a missing translation is flagged before
 * printing and that no language is mixed silently. Two things can go wrong:
 *
 * 1. The content language asks for a language the content does not exist in.
 *    The preview names that the content is only available in its own
 *    language.
 * 2. The interface language and the content language differ. The preview
 *    names both, so the sheet is not a mixture nobody agreed to.
 *
 * Plain data in, plain text out: no DOM, no storage, no network.
 */

import { contentTranslationWarning, interfaceText, languageName } from "./texts.js";

/** What the warning needs to know about the content. */
export interface PrintLanguageContext {
  /** The interface language of the person. */
  interfaceLocale: string;
  /** The content language that is chosen. */
  contentLocale: string;
  /** The language the content is actually written in. */
  routineLocale: string;
}

/** The language part of a locale code, in lower case. */
function baseLanguage(locale: string): string {
  return locale.trim().toLowerCase().split(/[-_]/)[0] ?? "";
}

/**
 * The warning for the print preview, or null when nothing is missing.
 *
 * The warning about a missing translation comes first, because it is the one
 * that changes what the person can do: the content has to be translated
 * before the sheet can be handed out.
 */
export function printLanguageWarning(context: PrintLanguageContext): string | null {
  const missing = missingTranslationWarning(context);
  if (missing !== null) {
    return missing;
  }
  return contentTranslationWarning(context.interfaceLocale, context.contentLocale);
}

/**
 * The warning that the content is not available in the chosen content
 * language, or null when it is.
 */
export function missingTranslationWarning(context: PrintLanguageContext): string | null {
  if (baseLanguage(context.contentLocale) === baseLanguage(context.routineLocale)) {
    return null;
  }
  const available = languageName(context.routineLocale, context.interfaceLocale);
  const wanted = languageName(context.contentLocale, context.interfaceLocale);
  const short = interfaceText(context.interfaceLocale);
  if (baseLanguage(context.interfaceLocale) === "en") {
    return short + " The content is in " + available + ", not in " + wanted + ".";
  }
  return short + " Die Inhalte sind auf " + available + ", nicht auf " + wanted + ".";
}
