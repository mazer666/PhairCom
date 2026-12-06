/**
 * The document model of the profile and the reader of "metadata.json".
 *
 * The model follows the published vocabulary of the Open Board Format for
 * the board, the buttons, the grid and the pictures, and the container of
 * this project (see "profile.ts"). The reader is strict: a field that is
 * missing or has the wrong type is a refusal with a named reason, never a
 * guess (INT-03).
 */

import { EXTENSION_KEY, SUPPORTED_FORMAT_VERSIONS } from "./profile.js";

/** The reasons why a metadata document is refused. */
export type MetadataFailureCode = "MALFORMED_METADATA" | "UNSUPPORTED_FORMAT_VERSION";

/** The result of reading a metadata document. */
export type MetadataResult =
  | { ok: true; document: ObfDocument }
  | { ok: false; code: MetadataFailureCode; reason: string; field: string };

/** A picture of a symbol that a button can show. */
export interface ObfSymbol {
  id: string;
  version: string;
  /** Name of the file inside the container, empty when the picture is not part of it. */
  file: string;
  /** Content type of the picture as the document names it. */
  contentType: string;
}

/** The target of a navigation button. */
export interface ObfNavigation {
  /** Id of the board that is opened. */
  id: string;
  /** Path of the document of the board inside the package, if it is part of it. */
  path: string;
}

/** A cell of the grid with its text, its speech text and its picture. */
export interface ObfButton {
  id: string;
  label: string;
  vocalization: string;
  column: number;
  row: number;
  visible: boolean;
  /** Name of the picture file the button shows. */
  symbol: string;
  loadBoard: ObfNavigation | null;
  /** Symbol reference of the profile of this project. */
  artwork: { id: string; version: string } | null;
}

/** A page of a document with its grid and its buttons. */
export interface ObfPage {
  id: string;
  name: string;
  columns: number;
  rows: number;
  buttons: ObfButton[];
}

/** A board document: the pages of a board and the symbols they use. */
export interface ObfDocument {
  name: string;
  locale: string;
  created: string;
  generator: string;
  pages: ObfPage[];
  symbols: ObfSymbol[];
}

/** True when the value is a plain object. */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** A refusal of the metadata reader. */
function refused(code: MetadataFailureCode, reason: string, field: string): MetadataResult {
  return { ok: false, code, reason, field };
}

/** Reads a string field, or the fallback when the field is missing. */
function readString(source: Record<string, unknown>, key: string, fallback: string): string {
  const value = source[key];
  return typeof value === "string" ? value : fallback;
}

/** Reads a whole number field, or the fallback when the field is missing. */
function readNumber(source: Record<string, unknown>, key: string, fallback: number): number {
  const value = source[key];
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

/** Reads the symbol reference of the project extension of a button. */
function readArtwork(button: Record<string, unknown>): { id: string; version: string } | null {
  const extension = button[EXTENSION_KEY];
  if (!isRecord(extension)) {
    return null;
  }
  const artwork = extension.artwork;
  if (!isRecord(artwork)) {
    return null;
  }
  const id = readString(artwork, "id", "");
  const version = readString(artwork, "version", "");
  if (id === "") {
    return null;
  }
  return { id, version };
}

/** Reads the navigation target of a button. */
function readNavigation(button: Record<string, unknown>): ObfNavigation | null {
  const target = button.load_board;
  if (!isRecord(target)) {
    return null;
  }
  return { id: readString(target, "id", ""), path: readString(target, "path", "") };
}

/** Reads one button of a page. */
function readButton(entry: unknown, where: string): ObfButton | MetadataResult {
  if (!isRecord(entry)) {
    return refused("MALFORMED_METADATA", `${where} ist kein Objekt.`, where);
  }
  const id = readString(entry, "id", "");
  if (id === "") {
    return refused("MALFORMED_METADATA", `${where} hat keine Kennung.`, `${where}.id`);
  }
  const grid = isRecord(entry.grid) ? entry.grid : {};
  const column = readNumber(grid, "column", 0);
  const row = readNumber(grid, "row", 0);
  return {
    id,
    label: readString(entry, "label", ""),
    vocalization: readString(entry, "vocalization", ""),
    column: Math.trunc(column),
    row: Math.trunc(row),
    visible: entry.visible !== false,
    symbol: readString(entry, "symbol", ""),
    loadBoard: readNavigation(entry),
    artwork: readArtwork(entry),
  };
}

/** Reads one page of a document. */
function readPage(entry: unknown, where: string): ObfPage | MetadataResult {
  if (!isRecord(entry)) {
    return refused("MALFORMED_METADATA", `${where} ist kein Objekt.`, where);
  }
  const id = readString(entry, "id", "");
  if (id === "") {
    return refused("MALFORMED_METADATA", `${where} hat keine Kennung.`, `${where}.id`);
  }
  const grid = isRecord(entry.grid) ? entry.grid : {};
  const columns = Math.trunc(readNumber(grid, "columns", 0));
  const rows = Math.trunc(readNumber(grid, "rows", 0));
  if (columns < 1 || rows < 1) {
    return refused("MALFORMED_METADATA", `${where} hält kein gültiges Raster.`, `${where}.grid`);
  }
  const buttons = Array.isArray(entry.buttons) ? entry.buttons : [];
  const parsed = buttons.map((button, index) => readButton(button, `${where}.buttons[${index}]`));
  const failed = parsed.find((item): item is MetadataResult => !isObfButton(item));
  if (failed !== undefined) {
    return failed;
  }
  return {
    id,
    name: readString(entry, "name", ""),
    columns,
    rows,
    buttons: parsed.map((button) => button as ObfButton),
  };
}

/** True when the value is a button and not a refusal. */
function isObfButton(value: ObfButton | MetadataResult): value is ObfButton {
  return !("ok" in value);
}

/** Reads one symbol of a document. */
function readSymbol(entry: unknown, where: string): ObfSymbol | MetadataResult {
  if (!isRecord(entry)) {
    return refused("MALFORMED_METADATA", `${where} ist kein Objekt.`, where);
  }
  const id = readString(entry, "id", "");
  if (id === "") {
    return refused("MALFORMED_METADATA", `${where} hat keine Kennung.`, `${where}.id`);
  }
  return {
    id,
    version: readString(entry, "version", ""),
    file: readString(entry, "file", ""),
    contentType: readString(entry, "content_type", ""),
  };
}

/** Reads the metadata document of the container. */
export function readMetadata(input: unknown): MetadataResult {
  if (!isRecord(input)) {
    return refused("MALFORMED_METADATA", "Das metadata.json ist kein Objekt.", "metadata.json");
  }
  const format = input.format;
  if (typeof format !== "number" || !SUPPORTED_FORMAT_VERSIONS.includes(format)) {
    return refused(
      "UNSUPPORTED_FORMAT_VERSION",
      `Die Formatversion "${String(format)}" wird nicht unterstützt.`,
      "metadata.json.format",
    );
  }
  const pages = Array.isArray(input.pages) ? input.pages : [];
  if (pages.length === 0) {
    return refused("MALFORMED_METADATA", "Das metadata.json hält keine Seite.", "metadata.json.pages");
  }
  const parsedPages = pages.map((page, index) => readPage(page, `pages[${index}]`));
  const failedPage = parsedPages.find((page): page is MetadataResult => !isObfPage(page));
  if (failedPage !== undefined) {
    return failedPage;
  }
  const symbols = Array.isArray(input.symbols) ? input.symbols : [];
  const parsedSymbols = symbols.map((symbol, index) => readSymbol(symbol, `symbols[${index}]`));
  const failedSymbol = parsedSymbols.find((symbol): symbol is MetadataResult => !isObfSymbol(symbol));
  if (failedSymbol !== undefined) {
    return failedSymbol;
  }
  return {
    ok: true,
    document: {
      name: readString(input, "name", ""),
      locale: readString(input, "locale", ""),
      created: readString(input, "created", ""),
      generator: readString(input, "generator", ""),
      pages: parsedPages.map((page) => page as ObfPage),
      symbols: parsedSymbols.map((symbol) => symbol as ObfSymbol),
    },
  };
}

/** True when the value is a page and not a refusal. */
function isObfPage(value: ObfPage | MetadataResult): value is ObfPage {
  return !("ok" in value);
}

/** True when the value is a symbol and not a refusal. */
function isObfSymbol(value: ObfSymbol | MetadataResult): value is ObfSymbol {
  return !("ok" in value);
}
