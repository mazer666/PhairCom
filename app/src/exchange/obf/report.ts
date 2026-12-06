/**
 * The report of the fields that the profile cannot carry (INT-02, INT-03).
 *
 * The report is data, not a sentence: the interface shows it before
 * anything is imported, so that no data disappears silently. Every entry
 * names the field, the reason and where it was found.
 *
 * The German text is the primary one, the English text the translation.
 * Both live here, because the report is a text of the exchange module and
 * not of the chrome of the interface; the interface owner may move the
 * wording into the text catalogue of the interface.
 */

/** The names of the fields that the profile cannot carry. */
export type UnsupportedCode =
  | "REVISION"
  | "STATUS"
  | "TILE_ID"
  | "LOCALE"
  | "FURTHER_PAGES"
  | "SYMBOL_PICTURE"
  | "SYMBOL_METADATA"
  | "ARTWORK_MISSING"
  | "NAVIGATION_TARGET";

/** One field of the import that the profile cannot carry. */
export interface UnsupportedField {
  /** The name of the field. */
  code: UnsupportedCode;
  /** Where the field was found, for example "board.auswahl". */
  scope: string;
  /** German sentence for the person. */
  message: string;
  /** English sentence for the person. */
  messageEn: string;
}

/** The report of one import. */
export interface UnsupportedFieldReport {
  entries: UnsupportedField[];
  /** True when the report holds at least one entry. */
  lossy: boolean;
}

/** A report without any entry. */
export function emptyReport(): UnsupportedFieldReport {
  return { entries: [], lossy: false };
}

/** Adds one entry to the report. */
export function addUnsupported(
  report: UnsupportedFieldReport,
  code: UnsupportedCode,
  scope: string,
  detail: string,
): UnsupportedFieldReport {
  report.entries.push({
    code,
    scope,
    message: unsupportedMessage(code, detail),
    messageEn: unsupportedMessageEn(code, detail),
  });
  report.lossy = true;
  return report;
}

/** The report as lines for the confirmation bar. */
export function reportLines(report: UnsupportedFieldReport, locale: "de" | "en"): string[] {
  return report.entries.map((entry) => (locale === "en" ? entry.messageEn : entry.message));
}

/**
 * The German sentence of a field that cannot be carried.
 *
 * The wording is plain: it names the field and says what happens to it.
 */
export function unsupportedMessage(code: UnsupportedCode, detail: string): string {
  const messages: Record<UnsupportedCode, string> = {
    REVISION: "Die Fassungsnummer der Tafel steht nicht im Format; die importierte Tafel beginnt bei 1.",
    STATUS: "Der Lebenszyklus der Tafel steht nicht im Format; die importierte Tafel startet als Entwurf.",
    TILE_ID: `Die Kennung des Feldes "${detail}" folgt nicht dem Schema der App; das Feld bekommt die Kennung seiner Zelle.`,
    LOCALE: `Die Sprache "${detail}" steht nicht zur Auswahl; die importierte Tafel nimmt die Sprache der App.`,
    FURTHER_PAGES: "Das Dokument hält weitere Seiten; nur die erste Seite wird importiert.",
    SYMBOL_PICTURE: `Die Bilder der Symbole (${detail}) werden nicht übernommen; die App merkt sich nur die Symbolnummer.`,
    SYMBOL_METADATA: "Suchvarianten, Lizenz, Herkunft und Prüfstatus der Symbole stehen nicht im Format.",
    ARTWORK_MISSING: `Das Symbol "${detail}" ist in dieser Installation nicht vorhanden; die Zelle zeigt vorerst nur ihren Text.`,
    NAVIGATION_TARGET: `Die Zieltafel "${detail}" liegt nicht im Paket; der Sprung bleibt erhalten, führt aber ins Leere.`,
  };
  return messages[code];
}

/** The English sentence of a field that cannot be carried. */
export function unsupportedMessageEn(code: UnsupportedCode, detail: string): string {
  const messages: Record<UnsupportedCode, string> = {
    REVISION: "The revision of the board is not part of the format; the imported board starts at 1.",
    STATUS: "The lifecycle of the board is not part of the format; the imported board starts as a draft.",
    TILE_ID: `The id of the cell "${detail}" does not follow the scheme of the app; the cell gets the id of its position.`,
    LOCALE: `The language "${detail}" is not offered; the imported board takes the language of the app.`,
    FURTHER_PAGES: "The document holds further pages; only the first page is imported.",
    SYMBOL_PICTURE: `The pictures of the symbols (${detail}) are not taken over; the app keeps the symbol reference only.`,
    SYMBOL_METADATA: "Search variants, licence, provenance and review state of the symbols are not part of the format.",
    ARTWORK_MISSING: `The symbol "${detail}" is not part of this installation; the cell shows its text for now.`,
    NAVIGATION_TARGET: `The target board "${detail}" is not part of the package; the link is kept but leads nowhere.`,
  };
  return messages[code];
}
