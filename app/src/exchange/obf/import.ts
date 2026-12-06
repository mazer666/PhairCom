/**
 * The import of an OBF file or an OBZ package into the application.
 *
 * The import runs in two steps, so that nothing is written before the
 * person has seen what the package holds (INT-02, INT-03):
 *
 * 1. "planObzImport" reads the container, checks it completely and names
 *    every field that the profile cannot carry.
 * 2. "applyObzPlan" puts the boards into the state. It is the only step
 *    that changes something.
 *
 * A refused package changes nothing at all: the plan is not created and
 * the state stays as it was.
 */

import { readMetadata } from "./document.js";
import type { ObfDocument } from "./document.js";
import { mapDocuments } from "./mapping.js";
import type { NamedDocument } from "./mapping.js";
import { checkDeclaredType, checkPicture, checkPictureSafety } from "./picture.js";
import { DOCUMENTS_DIR, METADATA_NAME, SYMBOLS_DIR } from "./profile.js";
import { emptyReport } from "./report.js";
import { refusal } from "./refusal.js";
import type { ObfPlanResult, ObfRefusalCode } from "./refusal.js";
import type { SymbolResolver } from "../validate.js";
import { readZip } from "./zip.js";
import type { ZipFailureCode } from "./zip.js";

/** The largest container the import reads (INT-03). */
export const OBF_MAX_PACKAGE_BYTES = 8 * 1024 * 1024;

/** The largest number of documents a package may hold. */
export const OBF_MAX_DOCUMENTS = 64;

/** The options of the import. */
export interface ObfImportOptions {
  /**
   * Resolves a symbol reference against the installation. Without it the
   * symbols of the package are not checked, because the package carries
   * only the reference and not the picture.
   */
  resolver?: SymbolResolver;
}

/** The reason of a refusal of the container reader. */
function zipRefusal(code: ZipFailureCode, reason: string): ObfPlanResult {
  const mapped: ObfRefusalCode =
    code === "NOT_A_ZIP"
      ? "NOT_A_ZIP"
      : code === "PACKAGE_TOO_LARGE"
        ? "PACKAGE_TOO_LARGE"
        : code === "UNSUPPORTED_COMPRESSION"
          ? "UNSUPPORTED_COMPRESSION"
          : code === "UNSAFE_NAME"
            ? "UNSAFE_NAME"
            : "DAMAGED_CONTAINER";
  return refusal(mapped, reason, emptyReport());
}

/** The names of the documents of the container, the root one first. */
function documentNames(entries: Map<string, Uint8Array>): string[] {
  const names = [...entries.keys()]
    .filter((name) => name.startsWith(DOCUMENTS_DIR + "/") && name.endsWith("/" + METADATA_NAME))
    .sort();
  return [METADATA_NAME, ...names];
}

/** The result of parsing one metadata document. */
type MetadataParse =
  | { ok: true; document: ObfDocument }
  | { ok: false; code: ObfRefusalCode; reason: string };

/** Parses the JSON of a metadata document. */
function parseMetadata(name: string, data: Uint8Array): MetadataParse {
  let parsed: unknown;
  try {
    parsed = JSON.parse(new TextDecoder("utf-8", { fatal: false }).decode(data)) as unknown;
  } catch {
    return { ok: false, code: "MALFORMED_METADATA", reason: `Die Datei "${name}" ist kein gültiges JSON.` };
  }
  const result = readMetadata(parsed);
  if (!result.ok) {
    const code: ObfRefusalCode =
      result.code === "UNSUPPORTED_FORMAT_VERSION" ? "UNSUPPORTED_FORMAT_VERSION" : "MALFORMED_METADATA";
    return { ok: false, code, reason: result.reason };
  }
  return { ok: true, document: result.document };
}

/** Checks that every button of the page fits into the grid of the page. */
function checkGrid(document: ObfDocument): ObfPlanResult | null {
  for (const page of document.pages) {
    const seen = new Set<string>();
    for (const button of page.buttons) {
      const outside =
        button.row < 0 ||
        button.column < 0 ||
        button.row >= page.rows ||
        button.column >= page.columns;
      if (outside) {
        return refusal(
          "CELL_OUTSIDE_GRID",
          `Das Feld "${button.id}" der Seite "${page.id}" liegt außerhalb des Rasters.`,
          emptyReport(),
        );
      }
      const key = `${button.row}:${button.column}`;
      if (seen.has(key)) {
        return refusal(
          "DUPLICATE_CELL",
          `Die Seite "${page.id}" hält zwei Felder an derselben Stelle.`,
          emptyReport(),
        );
      }
      seen.add(key);
    }
  }
  return null;
}

/** Checks the pictures of the symbols that the document names. */
function checkSymbolPictures(
  document: ObfDocument,
  entries: Map<string, Uint8Array>,
): ObfPlanResult | null {
  for (const symbol of document.symbols) {
    if (symbol.file === "") {
      continue;
    }
    const data = entries.get(symbol.file);
    if (data === undefined) {
      const named = checkDeclaredType(symbol.contentType, symbol.file);
      if (named !== null) {
        return refusal("UNSUPPORTED_CONTENT_TYPE", named, emptyReport());
      }
      continue;
    }
    const problem = checkOnePicture(symbol.contentType, symbol.file, data);
    if (problem !== null) {
      return problem;
    }
  }
  return null;
}

/** Checks every picture of the container, also the ones nothing refers to. */
function checkPictureFolder(entries: Map<string, Uint8Array>): ObfPlanResult | null {
  for (const name of entries.keys()) {
    if (!name.startsWith(SYMBOLS_DIR + "/")) {
      continue;
    }
    const data = entries.get(name);
    if (data === undefined) {
      continue;
    }
    const problem = checkOnePicture("", name, data);
    if (problem !== null) {
      return problem;
    }
  }
  return null;
}

/** Checks one picture of the container. */
function checkOnePicture(
  declared: string,
  name: string,
  data: Uint8Array,
): ObfPlanResult | null {
  const check = checkPicture(declared, name, data);
  if (!check.ok) {
    return refusal("UNSUPPORTED_CONTENT_TYPE", check.reason, emptyReport());
  }
  const unsafe = checkPictureSafety(name, data);
  if (unsafe !== null) {
    return refusal("ACTIVE_CONTENT", unsafe, emptyReport());
  }
  return null;
}

/** Checks the pictures of the symbols that the container holds. */
function checkPictures(
  document: ObfDocument,
  entries: Map<string, Uint8Array>,
): ObfPlanResult | null {
  const named = checkSymbolPictures(document, entries);
  if (named !== null) {
    return named;
  }
  return checkPictureFolder(entries);
}

/** Reads the documents of the container. */
function readDocuments(entries: Map<string, Uint8Array>): NamedDocument[] | ObfPlanResult {
  const names = documentNames(entries);
  if (names.length > OBF_MAX_DOCUMENTS) {
    return refusal("PACKAGE_TOO_LARGE", "Der Container hält mehr Tafeln als erlaubt.", emptyReport());
  }
  const documents: NamedDocument[] = [];
  for (const name of names) {
    const data = entries.get(name);
    if (data === undefined) {
      return refusal("MISSING_METADATA", `Der Container hält keine "${name}".`, emptyReport());
    }
    const parsed = parseMetadata(name, data);
    if (!parsed.ok) {
      return refusal(parsed.code, parsed.reason, emptyReport());
    }
    const grid = checkGrid(parsed.document);
    if (grid !== null) {
      return grid;
    }
    const pictures = checkPictures(parsed.document, entries);
    if (pictures !== null) {
      return pictures;
    }
    documents.push({ name, document: parsed.document });
  }
  return documents;
}

/**
 * Reads an OBF file or an OBZ package and prepares the import.
 *
 * The plan holds the boards of the package and the report of the fields
 * that the profile cannot carry. Nothing is written (INT-03).
 */
export function planObzImport(bytes: Uint8Array, options: ObfImportOptions = {}): ObfPlanResult {
  if (bytes.length > OBF_MAX_PACKAGE_BYTES) {
    return refusal(
      "PACKAGE_TOO_LARGE",
      `Die Datei ist größer als die erlaubten ${OBF_MAX_PACKAGE_BYTES} Bytes.`,
      emptyReport(),
    );
  }
  const archive = readZip(bytes);
  if (!archive.ok) {
    return zipRefusal(archive.code, archive.reason);
  }
  const entries = archive.entries;
  if (!entries.has(METADATA_NAME)) {
    return refusal("MISSING_METADATA", `Der Container hält keine "${METADATA_NAME}".`, emptyReport());
  }
  const documents = readDocuments(entries);
  if (!Array.isArray(documents)) {
    return documents;
  }
  const mapped = mapDocuments(documents, options.resolver);
  return { ok: true, boards: mapped.boards, report: mapped.report };
}
