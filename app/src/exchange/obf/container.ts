/**
 * The container of the profile: the metadata document and the ZIP file
 * (INT-02).
 *
 * The container is the part this project defines: a ZIP file with a
 * "metadata.json" whose "format" is the number 1, the pages of a board, the
 * pictures of the symbols under "symbols/" and, for a package, the further
 * board documents under "documents/<id>/metadata.json".
 *
 * The writer uses the ZIP writer of the export module, so the container
 * holds no dependency and no platform API (SEC-01). The entries are stored
 * without compression, which every reader of the ZIP format understands.
 */

import { encodeUtf8, zipStore } from "../../export/zip.js";
import type { ZipEntry } from "../../export/zip.js";
import type { ObfButton, ObfDocument, ObfPage, ObfSymbol } from "./document.js";
import { EXTENSION_KEY, OBF_FORMAT_VERSION } from "./profile.js";

/** One part of the container. */
export interface ContainerEntry {
  name: string;
  data: Uint8Array;
}

/** The button of a page as the plain object of the metadata document. */
function buttonObject(button: ObfButton): Record<string, unknown> {
  const entry: Record<string, unknown> = {
    id: button.id,
    label: button.label,
    vocalization: button.vocalization,
    grid: { column: button.column, row: button.row },
    visible: button.visible,
  };
  if (button.symbol !== "") {
    entry.symbol = button.symbol;
  }
  if (button.loadBoard !== null) {
    entry.load_board = { id: button.loadBoard.id, path: button.loadBoard.path };
  }
  if (button.artwork !== null) {
    entry[EXTENSION_KEY] = { artwork: { id: button.artwork.id, version: button.artwork.version } };
  }
  return entry;
}

/** The page of a document as the plain object of the metadata document. */
function pageObject(page: ObfPage): Record<string, unknown> {
  return {
    id: page.id,
    name: page.name,
    grid: { columns: page.columns, rows: page.rows },
    buttons: page.buttons.map((button) => buttonObject(button)),
  };
}

/** The symbol of a document as the plain object of the metadata document. */
function symbolObject(symbol: ObfSymbol): Record<string, unknown> {
  return {
    id: symbol.id,
    version: symbol.version,
    file: symbol.file,
    content_type: symbol.contentType,
  };
}

/**
 * The document of the profile as the metadata document of the container.
 *
 * The field names are the ones of the reader, so a round trip compares
 * field by field.
 */
export function metadataObject(document: ObfDocument): Record<string, unknown> {
  return {
    format: OBF_FORMAT_VERSION,
    generator: document.generator,
    created: document.created,
    locale: document.locale,
    name: document.name,
    pages: document.pages.map((page) => pageObject(page)),
    symbols: document.symbols.map((symbol) => symbolObject(symbol)),
  };
}

/** The bytes of the metadata document. */
export function metadataBytes(document: ObfDocument): Uint8Array {
  return encodeUtf8(JSON.stringify(metadataObject(document), null, 2));
}

/**
 * The bytes of the container.
 *
 * The entries are written in the order they are given, so the file of the
 * same board is the same file every time.
 */
export function containerBytes(entries: readonly ContainerEntry[]): Uint8Array {
  const zipEntries: ZipEntry[] = entries.map((entry) => ({ name: entry.name, data: entry.data }));
  return zipStore(zipEntries);
}
