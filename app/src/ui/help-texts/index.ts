/**
 * The topics of the help in every language (DOC-01, LAN-01).
 *
 * The German text is the base and lives in "help.ts". Every other language
 * has its own file, so a catalogue can be read line by line and reviewed by
 * a fluent speaker before it is used.
 *
 * The help speaks the language of the interface (D-053): every step names a
 * control of the interface, so a help in another language would name buttons
 * that are not on the screen.
 */

import type { Locale } from "../../core/types.js";
import { EN_HELP } from "./en.js";
import { ES_HELP } from "./es.js";
import { FR_HELP } from "./fr.js";
import { IT_HELP } from "./it.js";
import { BASE_HELP_LOCALE } from "./types.js";
import type { HelpTexts, HelpTopicText } from "./types.js";

export { BASE_HELP_LOCALE };
export type { HelpTexts, HelpTopicText } from "./types.js";

/** The catalogue of every language that has one. */
export const HELP_TEXTS: Readonly<Record<Locale, HelpTexts | undefined>> = {
  "de-AT": undefined,
  en: EN_HELP,
  fr: FR_HELP,
  it: IT_HELP,
  es: ES_HELP,
};

/**
 * The text of a topic in a language.
 *
 * A language without a text for the topic falls back to the German base, so
 * a topic is never empty (F-03). A catalogue whose steps do not fit the
 * base falls back as a whole, so a topic never mixes two languages.
 */
export function helpTextOf(
  topicId: string,
  locale: Locale,
  fallback: HelpTopicText,
): HelpTopicText {
  const text = HELP_TEXTS[locale]?.[topicId];
  if (text === undefined) {
    return fallback;
  }
  if (text.steps.length !== fallback.steps.length) {
    return fallback;
  }
  return {
    title: text.title,
    steps: text.steps,
  };
}
