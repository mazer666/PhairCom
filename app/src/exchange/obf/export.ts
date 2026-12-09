/**
 * The export of a board as an OBF file or as an OBZ package (INT-02).
 *
 * The writer gives back the bytes of the file, the name of the file and the
 * report of the fields that the profile cannot carry, so that the interface
 * can name them after the file is written (INT-02, INT-03).
 *
 * The module is pure: it writes no file and reaches into no network. The
 * caller decides what happens with the bytes (SEC-01).
 */

import type { Board } from "../../core/types.js";
import { containerBytes, metadataBytes } from "./container.js";
import type { ContainerEntry } from "./container.js";
import type { ObfDocument } from "./document.js";
import { buildExportReport } from "./export-report.js";
import type { UnsupportedFieldReport } from "./report.js";
import { pictureOfArtwork } from "./pictures.js";
import { METADATA_NAME } from "./profile.js";
import { ZIP_LIMITS } from "./zip.js";
import { boardToDocument, documentNameOf, packageBoards, symbolFileName } from "./write.js";
import type { ObfWriteOptions } from "./write.js";

/** The options of the export. */
export interface ObfExportOptions extends ObfWriteOptions {
  /** The day of the file name; today when it is not given. */
  now?: Date;
}

/** The file the writer produced. */
export interface ObfExportFile {
  /** The bytes of the file; empty when the file is over the limit. */
  bytes: Uint8Array;
  /** The name of the file. */
  fileName: string;
  /** The fields that the profile cannot carry. */
  report: UnsupportedFieldReport;
  /** The ids of the boards that are in the file. */
  boardIds: string[];
  /**
   * True when the container is bigger than the limits of the reader.
   *
   * Then no file is written: a file that the application cannot read back
   * has no use (INT-02, INT-03).
   */
  overLimit: boolean;
}

/** The total size of the entries of a container, in bytes. */
function totalBytes(entries: readonly ContainerEntry[]): number {
  return entries.reduce((sum, entry) => sum + entry.data.byteLength, 0);
}

/**
 * True when the container stays inside the limits of the reader.
 *
 * The limits of the reader are not weakened; a file that the application
 * writes keeps the number of entries and the total size that the reader
 * accepts (INT-02, INT-03).
 */
function withinLimits(entries: readonly ContainerEntry[]): boolean {
  return (
    entries.length <= ZIP_LIMITS.maxEntries &&
    totalBytes(entries) <= ZIP_LIMITS.maxTotalBytes
  );
}

/** The day of the file name. */
function dayOf(now: Date): string {
  return now.toISOString().slice(0, 10);
}

/** The name of an OBF file of a board. */
export function obfFileName(board: Board, now: Date = new Date()): string {
  return "phaircom-tafel-" + board.id + "-" + dayOf(now) + ".obf";
}

/** The name of an OBZ package of a board. */
export function obzFileName(board: Board, now: Date = new Date()): string {
  return "phaircom-tafel-" + board.id + "-" + dayOf(now) + ".obz";
}

/** The pictures of the symbols of the documents and the symbols without one. */
function picturesOf(documents: readonly ObfDocument[]): {
  entries: ContainerEntry[];
  missing: string[];
} {
  const entries: ContainerEntry[] = [];
  const missing: string[] = [];
  const written = new Set<string>();
  for (const document of documents) {
    for (const symbol of document.symbols) {
      if (written.has(symbol.file)) {
        continue;
      }
      written.add(symbol.file);
      const picture = pictureOfArtwork(
        { id: symbol.id, version: symbol.version },
        symbol.file,
        symbol.id,
      );
      if (picture === null) {
        missing.push(symbol.id);
        continue;
      }
      entries.push({ name: symbol.file, data: picture });
    }
  }
  return { entries, missing };
}

/** The documents of a package with the path of every navigation target. */
function documentsOfPackage(boards: readonly Board[], options: ObfWriteOptions): ObfDocument[] {
  const documents = boards.map((board) => boardToDocument(board, options));
  const indexById = new Map(boards.map((board, index) => [board.id, index]));
  documents.forEach((document) => {
    const page = document.pages[0];
    if (page === undefined) {
      return;
    }
    for (const button of page.buttons) {
      const target = button.loadBoard;
      if (target === null) {
        continue;
      }
      const targetIndex = indexById.get(target.id);
      if (targetIndex === undefined) {
        continue;
      }
      target.path = documentNameOf(target.id, targetIndex === 0);
    }
  });
  return documents;
}

/**
 * Writes the board as an OBF file: one board and the pictures of its
 * symbols.
 *
 * A target to another board cannot be carried by a single board file, so
 * the report names it (INT-02).
 */
export function writeObfFile(board: Board, options: ObfExportOptions = {}): ObfExportFile {
  const document = boardToDocument(board, options);
  const pictures = picturesOf([document]);
  const entries: ContainerEntry[] = [
    { name: METADATA_NAME, data: metadataBytes(document) },
    ...pictures.entries,
  ];
  const report = buildExportReport({
    boards: [board],
    documents: [document],
    packageIds: new Set([board.id]),
    missingPictures: pictures.missing,
  });
  const fileName = obfFileName(board, options.now ?? new Date());
  if (!withinLimits(entries)) {
    return { bytes: new Uint8Array(0), fileName, report, boardIds: [board.id], overLimit: true };
  }
  return {
    bytes: containerBytes(entries),
    fileName,
    report,
    boardIds: [board.id],
    overLimit: false,
  };
}

/**
 * Writes the board as an OBZ package: the board, the boards it opens and the
 * pictures of their symbols.
 *
 * Every navigation target that is part of the package keeps the path of its
 * document, so the reader can find the board again (INT-02).
 */
export function writeObzFile(
  board: Board,
  boards: readonly Board[],
  options: ObfExportOptions = {},
): ObfExportFile {
  const packageBoardsList = packageBoards(board, boards);
  const documents = documentsOfPackage(packageBoardsList, options);
  const pictures = picturesOf(documents);
  const entries: ContainerEntry[] = [
    { name: METADATA_NAME, data: metadataBytes(documents[0] as ObfDocument) },
  ];
  documents.slice(1).forEach((document, index) => {
    entries.push({
      name: documentNameOf(packageBoardsList[index + 1]?.id ?? "", false),
      data: metadataBytes(document),
    });
  });
  entries.push(...pictures.entries);
  const report = buildExportReport({
    boards: packageBoardsList,
    documents,
    packageIds: new Set(packageBoardsList.map((entry) => entry.id)),
    missingPictures: pictures.missing,
  });
  const fileName = obzFileName(board, options.now ?? new Date());
  if (!withinLimits(entries)) {
    return {
      bytes: new Uint8Array(0),
      fileName,
      report,
      boardIds: packageBoardsList.map((entry) => entry.id),
      overLimit: true,
    };
  }
  return {
    bytes: containerBytes(entries),
    fileName,
    report,
    boardIds: packageBoardsList.map((entry) => entry.id),
    overLimit: false,
  };
}

/** The name of the picture file of a symbol, for the caller of the writer. */
export { symbolFileName };
