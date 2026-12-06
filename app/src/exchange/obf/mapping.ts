/**
 * The mapping of the profile into the native model of the application.
 *
 * The mapping follows "docs/02-architecture/OBF-OBZ-MAPPING.md" and the
 * writer of the independent program, so that a round trip compares field
 * by field. Every field that the profile cannot carry is named in the
 * report, so that nothing is dropped silently (INT-02, INT-03).
 */

import { slotId } from "../../core/board.js";
import { LOCALES } from "../../core/types.js";
import type { ArtworkRef, Board, Locale, Tile } from "../../core/types.js";
import type { SymbolResolver } from "../validate.js";
import type { ObfButton, ObfDocument, ObfPage, ObfSymbol } from "./document.js";
import { addUnsupported, emptyReport } from "./report.js";
import type { UnsupportedFieldReport } from "./report.js";

/** One document of the package with the name of its file. */
export interface NamedDocument {
  /** Name of the document inside the container. */
  name: string;
  document: ObfDocument;
}

/** The result of the mapping. */
export interface MappingResult {
  boards: Board[];
  report: UnsupportedFieldReport;
}

/** The locale of the application that fits a locale of the format. */
function localeOf(value: string): { locale: Locale; exact: boolean } {
  if ((LOCALES as readonly string[]).includes(value)) {
    return { locale: value as Locale, exact: true };
  }
  const language = value.split("-")[0] ?? "";
  const known = LOCALES.find((entry) => entry === language);
  if (known !== undefined) {
    return { locale: known, exact: false };
  }
  return { locale: "de-AT", exact: false };
}

/** The symbol reference of a button, taken from the document. */
function artworkOf(button: ObfButton, symbols: ObfSymbol[]): ArtworkRef | undefined {
  if (button.artwork !== null) {
    return { id: button.artwork.id, version: button.artwork.version };
  }
  if (button.symbol === "") {
    return undefined;
  }
  const symbol = symbols.find((entry) => entry.file === button.symbol);
  if (symbol === undefined) {
    return undefined;
  }
  return { id: symbol.id, version: symbol.version };
}

/**
 * The board id a navigation target names.
 *
 * The path of the target is stronger than its id, because the path names
 * the document of the board inside the package; the id alone cannot be
 * resolved when the board is not part of the package.
 */
function targetOf(button: ObfButton, boardsByPath: Map<string, string>): string {
  if (button.loadBoard === null) {
    return "";
  }
  const byPath = boardsByPath.get(button.loadBoard.path);
  if (byPath !== undefined) {
    return byPath;
  }
  if (button.loadBoard.id !== "") {
    return button.loadBoard.id;
  }
  const parts = button.loadBoard.path.split("/");
  return parts[parts.length - 2] ?? "";
}

/** The board id of every document of the package, by the name of its file. */
function boardsByPath(documents: NamedDocument[]): Map<string, string> {
  const map = new Map<string, string>();
  for (const entry of documents) {
    const page = firstPage(entry.document);
    if (page !== undefined) {
      map.set(entry.name, page.id);
    }
  }
  return map;
}

/**
 * The cell id of the application for a position.
 *
 * The id of a cell is derived from its row and its column, so that the
 * cell keeps its place when the board changes (COM-02). A position
 * outside the grid cannot happen here, because the import checks the
 * grid before it maps; the fallback keeps the module free of exceptions.
 */
function cellId(row: number, column: number, columns: number): string {
  try {
    return slotId(row, column, columns);
  } catch {
    const index = row * columns + column + 1;
    return `K-${String(index).padStart(2, "0")}`;
  }
}

/** One cell of the grid of the application. */
function tileOf(
  button: ObfButton,
  columns: number,
  symbols: ObfSymbol[],
  destinationBoardId: string,
  missing: ArtworkRef[],
): Tile {
  const artwork = artworkOf(button, symbols);
  if (artwork !== undefined && missing !== undefined) {
    missing.push(artwork);
  }
  return {
    id: cellId(button.row, button.column, columns),
    label: button.label,
    speechText: button.vocalization === "" ? button.label : button.vocalization,
    position: { row: button.row, column: button.column },
    ...(artwork === undefined ? {} : { artwork }),
    ...(destinationBoardId === "" ? {} : { destinationBoardId }),
    ...(button.visible ? {} : { hidden: true }),
  };
}

/** The first page of a document; a document without a page is not mapped. */
function firstPage(document: ObfDocument): ObfPage | undefined {
  return document.pages[0];
}

/** The board of one document of the package. */
function boardOf(
  entry: NamedDocument,
  report: UnsupportedFieldReport,
  boardsByDocument: Map<string, string>,
  missing: ArtworkRef[],
): Board | null {
  const page = firstPage(entry.document);
  if (page === undefined) {
    return null;
  }
  const locale = localeOf(entry.document.locale);
  if (!locale.exact) {
    addUnsupported(report, "LOCALE", `board.${page.id}`, `${entry.document.locale} -> ${locale.locale}`);
  }
  const tiles = page.buttons.map((button) =>
    tileOf(button, page.columns, entry.document.symbols, targetOf(button, boardsByDocument), missing),
  );
  return {
    id: page.id,
    title: page.name === "" ? entry.document.name : page.name,
    locale: locale.locale,
    columns: page.columns,
    rows: page.rows,
    tiles,
    revision: 1,
    status: "draft",
  };
}

/** Reports the fields of the native model that the profile cannot carry. */
function reportPackageLosses(documents: NamedDocument[], report: UnsupportedFieldReport): void {
  addUnsupported(report, "REVISION", "board", "");
  addUnsupported(report, "STATUS", "board", "");
  for (const entry of documents) {
    if (entry.document.symbols.length > 0) {
      addUnsupported(report, "SYMBOL_METADATA", "symbols", "");
    }
    if (entry.document.pages.length > 1) {
      addUnsupported(report, "FURTHER_PAGES", `board.${entry.document.pages[0]?.id ?? ""}`, "");
    }
    const withPicture = entry.document.symbols.filter((symbol) => symbol.file !== "");
    if (withPicture.length > 0) {
      addUnsupported(report, "SYMBOL_PICTURE", "symbols", String(withPicture.length));
    }
  }
}

/** Reports the cell ids of the package that the app cannot keep. */
function reportTileIds(documents: NamedDocument[], report: UnsupportedFieldReport): void {
  for (const entry of documents) {
    const page = firstPage(entry.document);
    if (page === undefined) {
      continue;
    }
    for (const button of page.buttons) {
      const derived = cellId(button.row, button.column, page.columns);
      if (button.id !== derived) {
        addUnsupported(report, "TILE_ID", `board.${page.id}`, `${button.id} -> ${derived}`);
      }
    }
  }
}

/** Reports the navigation targets that leave the package. */
function reportNavigation(
  documents: NamedDocument[],
  report: UnsupportedFieldReport,
  boardsByDocument: Map<string, string>,
): void {
  const boardIds = new Set<string>();
  for (const entry of documents) {
    const page = firstPage(entry.document);
    if (page !== undefined) {
      boardIds.add(page.id);
    }
  }
  for (const entry of documents) {
    const page = firstPage(entry.document);
    if (page === undefined) {
      continue;
    }
    for (const button of page.buttons) {
      const destination = targetOf(button, boardsByDocument);
      if (destination === "" || boardIds.has(destination)) {
        continue;
      }
      addUnsupported(report, "NAVIGATION_TARGET", `board.${page.id}`, destination);
    }
  }
}

/**
 * Maps the documents of a package into the boards of the application.
 *
 * The report names every field that the profile cannot carry, so that the
 * interface can show it before anything is imported (INT-02, INT-03).
 */
export function mapDocuments(
  documents: NamedDocument[],
  resolver?: SymbolResolver,
): MappingResult {
  const report = emptyReport();
  const boardsByDocument = boardsByPath(documents);
  const missing: ArtworkRef[] = [];
  const boards = documents
    .map((entry) => boardOf(entry, report, boardsByDocument, missing))
    .filter((board): board is Board => board !== null);
  reportPackageLosses(documents, report);
  reportTileIds(documents, report);
  reportNavigation(documents, report, boardsByDocument);
  reportMissingArtwork(missing, report, resolver);
  return { boards, report };
}

/** Reports the symbol references that the installation cannot resolve. */
function reportMissingArtwork(
  missing: ArtworkRef[],
  report: UnsupportedFieldReport,
  resolver: SymbolResolver | undefined,
): void {
  if (resolver === undefined) {
    return;
  }
  const seen = new Set<string>();
  for (const artwork of missing) {
    if (seen.has(artwork.id) || resolver(artwork)) {
      continue;
    }
    seen.add(artwork.id);
    addUnsupported(report, "ARTWORK_MISSING", `symbol.${artwork.id}`, artwork.id);
  }
}
