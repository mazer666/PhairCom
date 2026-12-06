/**
 * The descriptors of the four templates of EDU-02.
 *
 * A descriptor tells the interface what a template is: its id, its title,
 * its one line description and the locale of the starter content. The
 * starter content itself lives in the blueprint modules, so the interface
 * can show the templates without loading every utterance.
 *
 * The order of the list is the order the interface offers the templates.
 */

import { PILOT_LOCALE } from "../core/seed.js";
import type { Locale } from "../core/types.js";

/** Identifiers of the four templates of EDU-02. */
export type TemplateId =
  | "communication"
  | "now-next"
  | "visual-daily-schedule"
  | "choice-board";

/** Everything the interface needs to show a template. */
export interface TemplateDescriptor {
  id: TemplateId;
  /** Title of the template in the interface language. */
  title: string;
  /** One line that tells the person what the template is for. */
  description: string;
  /** Locale of the starter content that belongs to the template. */
  locale: Locale;
}

/** The four templates of EDU-02, in the order the interface offers them. */
export const TEMPLATES: readonly TemplateDescriptor[] = [
  {
    id: "communication",
    title: "Kommunikation im Alltag",
    description: "Äußerungen für zu Hause, unterwegs und am Telefon.",
    locale: PILOT_LOCALE,
  },
  {
    id: "now-next",
    title: "Jetzt–Danach",
    description: "Zwei Schritte auf einmal: was jetzt ist und was danach kommt.",
    locale: PILOT_LOCALE,
  },
  {
    id: "visual-daily-schedule",
    title: "Visueller Tagesablauf",
    description: "Der Tag als Folge kurzer Schritte, von morgens bis abends.",
    locale: PILOT_LOCALE,
  },
  {
    id: "choice-board",
    title: "Auswahltafel",
    description: "Eine Auswahl häufiger Antworten, mit Hilfe immer in Reichweite.",
    locale: PILOT_LOCALE,
  },
];

/** The identifiers of all templates, in the order the interface. */
export function templateIds(): string[] {
  return TEMPLATES.map((template) => template.id);
}
