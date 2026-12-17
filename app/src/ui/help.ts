/**
 * Offline help of the browser profile (DOC-01).
 *
 * The help is part of the application file, so it opens without a network.
 * The texts are short, in plain words and without school terms, because the
 * help is read by people who did not write the application (GEN-01).
 *
 * The topics are data, so the roles and the steps can be checked without a
 * browser. The rendering lives in `help-view.ts`.
 *
 * The German text below is the base of the help and the fallback of every
 * language. The other languages live in `help-texts/`, one file per language,
 * so a fluent speaker can read them line by line.
 *
 * The help speaks the language of the interface (D-053): every step names a
 * control of the interface - "Rückgängig", "Kopie anlegen" - and a person can
 * only find a control that is on the screen. The content language stays with
 * the content of the board (LAN-01).
 */

import type { Locale } from "../core/types.js";
import { helpTextOf } from "./help-texts/index.js";
import type { HelpTopicText } from "./help-texts/types.js";
import { text } from "./texts.js";
import type { TextKey } from "./texts.js";

/** The role a person reads the help for. */
export type HelpRole = "self" | "support" | "family";

/** One topic of the help. */
export interface HelpTopic {
  /** Stable id, used by the interface and by the tests. */
  id: string;
  /** The role the topic belongs to, or "all" when it belongs to everyone. */
  role: HelpRole | "all";
  /** The title as it is shown. */
  title: string;
  /** The steps, in the order they are carried out. */
  steps: readonly string[];
}

/** The roles the help offers. */
export const HELP_ROLES: readonly HelpRole[] = ["self", "support", "family"];

/** The topics of the help in the base language (de-AT). */
export const HELP_TOPICS: readonly HelpTopic[] = [
  {
    id: "help.self.board",
    role: "self",
    title: "Meine Tafel",
    steps: [
      "Tippe oder klicke auf ein Feld. Das Feld wird gesprochen.",
      "Der Satz steht unten. Er bleibt stehen, bis du ihn löschst.",
      "Mit \"Rückgängig\" nimmst du das letzte Feld zurück.",
      "Mit \"Leeren\" leerst du den ganzen Satz.",
    ],
  },
  {
    id: "help.keyboard",
    role: "all",
    title: "Mit der Tastatur",
    steps: [
      "Tab wechselt von Feld zu Feld.",
      "Enter oder die Leertaste aktiviert das Feld, das den Fokus hat.",
      "Der Weg zurück zur Haupttafel ist immer erreichbar.",
    ],
  },
  {
    id: "help.support.prepare",
    role: "support",
    title: "Eine Routine vorbereiten",
    steps: [
      "Öffne \"Vorbereiten\" und wähle eine Vorlage.",
      "Mit \"Kopie anlegen\" entsteht eine Kopie. Die Vorlage bleibt unverändert.",
      "Schritte lassen sich hinzufügen, umsortieren, umbenennen und entfernen.",
      "Die Tafel auf dem Bildschirm ändert sich dadurch nicht.",
    ],
  },
  {
    id: "help.support.protection",
    role: "support",
    title: "Editor schützen",
    steps: [
      "Mit \"Editor schützen\" kann niemand versehentlich etwas ändern.",
      "Kommunizieren und der Weg zurück zur Haupttafel bleiben trotzdem möglich.",
      "Du siehst immer einen Grund, wenn eine Änderung abgelehnt wird.",
    ],
  },
  {
    id: "help.family.local",
    role: "family",
    title: "Was auf diesem Gerät bleibt",
    steps: [
      "Tafeln, Routinen und Einstellungen bleiben auf diesem Gerät.",
      "Es gibt kein Konto, keine Werbung und keine Verbindung nach außen.",
      "Wenn du ein Gerät gemeinsam nutzt, kannst du den Editor schützen.",
    ],
  },
  {
    id: "help.restore",
    role: "all",
    title: "Sicherung wiederherstellen",
    steps: [
      "Mit \"Sicherung exportieren\" schreibst du eine Datei auf das Gerät.",
      "Mit \"Sicherung importieren\" liest du sie wieder ein.",
      "Vorher siehst du, was ersetzt würde. Mit Abbrechen bleibt alles unverändert.",
    ],
  },
  {
    id: "help.offline",
    role: "all",
    title: "Ohne Netz arbeiten",
    steps: [
      "Nach der Offline-Vorbereitung startet die Anwendung ohne Verbindung.",
      "Der Vorrat enthält nur die Anwendung selbst, nicht deine Tafeln.",
      "Deine Tafeln bleiben im Speicher der Seite und gehen nirgendwohin.",
    ],
  },
];

/**
 * The topics for one role, in one language (D-053).
 *
 * The topics for everyone come last, so a person reads what concerns the
 * role first and the shared knowledge afterwards. A language without a text
 * for a topic falls back to the German base, so a topic is never empty.
 */
export function helpForRole(role: HelpRole, locale: Locale = "de-AT"): HelpTopic[] {
  return [
    ...HELP_TOPICS.filter((topic) => topic.role === role),
    ...HELP_TOPICS.filter((topic) => topic.role === "all"),
  ].map((topic) => inLocale(topic, locale));
}

/** One topic by its id, or undefined when the id is unknown. */
export function helpTopic(id: string, locale: Locale = "de-AT"): HelpTopic | undefined {
  const topic = HELP_TOPICS.find((entry) => entry.id === id);
  return topic === undefined ? undefined : inLocale(topic, locale);
}

/**
 * The title of a role in the language of the interface, or a neutral text
 * when the role is unknown (D-053).
 */
export function helpRoleTitle(role: string, locale: string = "de-AT"): string {
  if (!HELP_ROLES.includes(role as HelpRole)) {
    return text("help.title", locale);
  }
  return text(helpRoleKey(role as HelpRole), locale);
}

/**
 * The catalogue key of the title of a role (LAN-01).
 *
 * The chrome of the help and its topics speak the same language, because a
 * step names a control of the interface (D-053).
 */
export function helpRoleKey(role: HelpRole): TextKey {
  if (role === "support") {
    return "help.support";
  }
  if (role === "family") {
    return "help.family";
  }
  return "help.self";
}

/** The topic with the title and the steps of one language (D-053). */
function inLocale(topic: HelpTopic, locale: Locale): HelpTopic {
  const base: HelpTopicText = { title: topic.title, steps: topic.steps };
  const translated = helpTextOf(topic.id, locale, base);
  return { ...topic, title: translated.title, steps: translated.steps };
}
