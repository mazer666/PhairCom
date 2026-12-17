/**
 * The topics of the help in one language (DOC-01, LAN-01).
 *
 * Every language has its own file, so the help can be read line by line and
 * reviewed by a fluent speaker before it is used. The German text is the base
 * and lives in "help.ts"; the other languages live next to it.
 *
 * The help speaks the language of the interface (D-053): every step names a
 * control of the interface, so a help in another language would name buttons
 * that are not on the screen.
 */

import type { Locale } from "../../core/types.js";

/** The title and the steps of one topic. */
export interface HelpTopicText {
  /** The title of the topic. */
  title: string;
  /** The steps, in the order they are carried out. */
  steps: readonly string[];
}

/** The topics of one language, addressed by the id of the topic. */
export type HelpTexts = Readonly<Record<string, HelpTopicText>>;

/** The locale of the base of the help. */
export const BASE_HELP_LOCALE: Locale = "de-AT";
