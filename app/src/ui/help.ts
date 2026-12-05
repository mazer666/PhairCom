/**
 * Offline help of the browser profile (DOC-01).
 *
 * The help is part of the application file, so it opens without a network.
 * The texts are short, in plain words and without school terms, because the
 * help is read by people who did not write the application (GEN-01).
 *
 * The topics are data, so the roles and the steps can be checked without a
 * browser. The rendering lives in `help-view.ts`.
 */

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

export const HELP_ROLES: readonly { id: HelpRole; title: string }[] = [
  { id: "self", title: "Ich kommuniziere selbst" },
  { id: "support", title: "Ich begleite jemanden" },
  { id: "family", title: "Familie und Gäste" },
];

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
 * The topics for one role, with the topics for everyone at the end.
 *
 * The topics for everyone come last, so a person reads what concerns the
 * role first and the shared knowledge afterwards.
 */
export function helpForRole(role: HelpRole): HelpTopic[] {
  return [
    ...HELP_TOPICS.filter((topic) => topic.role === role),
    ...HELP_TOPICS.filter((topic) => topic.role === "all"),
  ];
}

/** One topic by its id, or undefined when the id is unknown. */
export function helpTopic(id: string): HelpTopic | undefined {
  return HELP_TOPICS.find((topic) => topic.id === id);
}

/** The title of a role, or a neutral text when the role is unknown. */
export function helpRoleTitle(role: string): string {
  return HELP_ROLES.find((entry) => entry.id === role)?.title ?? "Hilfe";
}

/**
 * The catalogue key of the title of a role (LAN-01).
 *
 * The chrome of the help follows the interface language, while the topics
 * stay in the content language.
 */
export function helpRoleKey(role: string): TextKey {
  if (role === "support") {
    return "help.support";
  }
  if (role === "family") {
    return "help.family";
  }
  return "help.self";
}