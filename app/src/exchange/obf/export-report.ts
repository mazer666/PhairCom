/**
 * The report of the fields that the profile cannot carry, seen from the
 * writing side (INT-02, INT-03).
 *
 * The report uses the names of the report of the import, so that both
 * directions of the exchange name a field the same way. The wording
 * differs, because the direction differs: the import says what happens to
 * a field that is read, the export says what happens to a field that is
 * written.
 *
 * Nothing is dropped silently: every field that the format cannot carry
 * appears here, and the interface shows the report after the file is
 * written.
 */

import { slotId } from "../../core/board.js";
import { LOCALES } from "../../core/types.js";
import type { Board } from "../../core/types.js";
import type { ObfDocument } from "./document.js";
import { emptyReport } from "./report.js";
import type { UnsupportedCode, UnsupportedFieldReport } from "./report.js";

/** What the report of the export needs to know. */
export interface ExportReportInput {
  /** The boards of the application that were written. */
  boards: readonly Board[];
  /** The documents of the profile that were written, in the same order. */
  documents: readonly ObfDocument[];
  /** The ids of the boards that are part of the package. */
  packageIds: ReadonlySet<string>;
  /** The symbols of the cells whose picture the installation does not hold. */
  missingPictures: readonly string[];
}

/**
 * The German sentence of a field that the format cannot carry.
 *
 * The wording names the field and says what happens to it when the file is
 * read back.
 */
export function exportUnsupportedMessage(code: UnsupportedCode, detail: string): string {
  const messages: Record<UnsupportedCode, string> = {
    REVISION: "Die Fassungsnummer der Tafel steht nicht im Format; eine zurückgelesene Tafel beginnt bei 1.",
    STATUS: "Der Lebenszyklus der Tafel steht nicht im Format; eine zurückgelesene Tafel startet als Entwurf.",
    TILE_ID: `Die Kennung des Feldes "${detail}" folgt nicht dem Schema der App; zurückgelesen bekommt das Feld die Kennung seiner Zelle.`,
    LOCALE: `Die Sprache "${detail}" steht nicht zur Auswahl der App; eine zurückgelesene Tafel nimmt die Sprache der App.`,
    FURTHER_PAGES: "Das Dokument hält weitere Seiten; zurückgelesen wird nur die erste Seite.",
    SYMBOL_PICTURE: `Die Bilder der Symbole (${detail}) stehen in der Datei, werden aber nicht in die Symbolsammlung übernommen; die App merkt sich nur die Symbolnummer.`,
    SYMBOL_METADATA: "Suchvarianten, Lizenz, Herkunft und Prüfstatus der Symbole stehen nicht im Format.",
    ARTWORK_MISSING: `Das Symbol "${detail}" ist in dieser Installation nicht vorhanden; die Datei hält nur die Symbolnummer, das Feld zeigt vorerst nur seinen Text.`,
    NAVIGATION_TARGET: `Die Zieltafel "${detail}" ist nicht Teil der Datei; der Sprung bleibt erhalten, führt aber ins Leere.`,
  };
  return messages[code];
}

/** The English sentence of a field that the format cannot carry. */
export function exportUnsupportedMessageEn(code: UnsupportedCode, detail: string): string {
  const messages: Record<UnsupportedCode, string> = {
    REVISION: "The revision of the board is not part of the format; a board that is read back starts at 1.",
    STATUS: "The lifecycle of the board is not part of the format; a board that is read back starts as a draft.",
    TILE_ID: `The id of the cell "${detail}" does not follow the scheme of the app; when it is read back the cell gets the id of its position.`,
    LOCALE: `The language "${detail}" is not offered by the app; a board that is read back takes the language of the app.`,
    FURTHER_PAGES: "The document holds further pages; when it is read back only the first page is used.",
    SYMBOL_PICTURE: `The pictures of the symbols (${detail}) are in the file but are not taken over into the symbol catalogue; the app keeps the symbol reference only.`,
    SYMBOL_METADATA: "Search variants, licence, provenance and review state of the symbols are not part of the format.",
    ARTWORK_MISSING: `The symbol "${detail}" is not part of this installation; the file holds the symbol reference only, the cell shows its text for now.`,
    NAVIGATION_TARGET: `The target board "${detail}" is not part of the file; the link is kept but leads nowhere.`,
  };
  return messages[code];
}

/** Adds one entry to the report of the export. */
export function addExportUnsupported(
  report: UnsupportedFieldReport,
  code: UnsupportedCode,
  scope: string,
  detail: string,
): void {
  report.entries.push({
    code,
    scope,
    message: exportUnsupportedMessage(code, detail),
    messageEn: exportUnsupportedMessageEn(code, detail),
  });
  report.lossy = true;
}

/** The cell id of the application for a position. */
function derivedCellId(row: number, column: number, columns: number): string {
  try {
    return slotId(row, column, columns);
  } catch {
    return `K-${String(row * columns + column + 1).padStart(2, "0")}`;
  }
}

/** Reports the cells whose id does not follow the scheme of the positions. */
function reportTileIds(board: Board, report: UnsupportedFieldReport): void {
  for (const tile of board.tiles) {
    const derived = derivedCellId(tile.position.row, tile.position.column, board.columns);
    if (tile.id !== derived) {
      addExportUnsupported(report, "TILE_ID", `board.${board.id}`, `${tile.id} -> ${derived}`);
    }
  }
}

/** Reports the boards whose language the app does not know. */
function reportLocales(boards: readonly Board[], report: UnsupportedFieldReport): void {
  for (const board of boards) {
    if (!(LOCALES as readonly string[]).includes(board.locale)) {
      addExportUnsupported(report, "LOCALE", `board.${board.id}`, board.locale);
    }
  }
}

/** Reports the navigation targets that leave the package. */
function reportNavigation(
  boards: readonly Board[],
  packageIds: ReadonlySet<string>,
  report: UnsupportedFieldReport,
): void {
  for (const board of boards) {
    for (const tile of board.tiles) {
      const target = tile.destinationBoardId;
      if (target === undefined || target === "" || packageIds.has(target)) {
        continue;
      }
      addExportUnsupported(report, "NAVIGATION_TARGET", `board.${board.id}`, target);
    }
  }
}

/** Reports the symbols of the cells and the pictures that are missing. */
function reportSymbols(
  boards: readonly Board[],
  missingPictures: readonly string[],
  report: UnsupportedFieldReport,
): void {
  for (const board of boards) {
    const symbols = board.tiles.filter((tile) => tile.artwork !== undefined);
    if (symbols.length > 0) {
      addExportUnsupported(report, "SYMBOL_PICTURE", `board.${board.id}`, String(symbols.length));
      addExportUnsupported(report, "SYMBOL_METADATA", `board.${board.id}`, "");
    }
  }
  for (const artworkId of missingPictures) {
    addExportUnsupported(report, "ARTWORK_MISSING", `symbol.${artworkId}`, artworkId);
  }
}

/** Reports the documents that hold more than one page. */
function reportPages(documents: readonly ObfDocument[], report: UnsupportedFieldReport): void {
  for (const document of documents) {
    if (document.pages.length > 1) {
      addExportUnsupported(report, "FURTHER_PAGES", `board.${document.pages[0]?.id ?? ""}`, "");
    }
  }
}

/**
 * The report of the fields that the format cannot carry, seen from the
 * writing side.
 *
 * The report is built before the file is written, so the interface can
 * show it together with the name of the file (INT-02, INT-03).
 */
export function buildExportReport(input: ExportReportInput): UnsupportedFieldReport {
  const report = emptyReport();
  addExportUnsupported(report, "REVISION", "board", "");
  addExportUnsupported(report, "STATUS", "board", "");
  reportLocales(input.boards, report);
  for (const board of input.boards) {
    reportTileIds(board, report);
  }
  reportPages(input.documents, report);
  reportSymbols(input.boards, input.missingPictures, report);
  reportNavigation(input.boards, input.packageIds, report);
  return report;
}
