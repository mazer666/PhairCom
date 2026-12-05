/**
 * Editable DOCX export of a routine (EDU-03, EDU-05, SEC-01, SYM-01).
 *
 * A DOCX file is a ZIP container that holds OOXML parts. This module writes
 * the smallest package that Word and LibreOffice open as an editable
 * document: the routine title, the content language and the steps as a
 * native numbered list that can be changed in the word processor.
 *
 * Format decisions:
 * - The symbol of a step is named in the text. When pictures are given, the
 *   picture is embedded as a media part with an alternative text, so the
 *   sheet carries the same drawing as the screen (SYM-01, ACC-01).
 * - No external relationships. The package never points to a network
 *   resource, an external template or active content.
 * - Routine content only: no communication history, no settings, no
 *   telemetry (COM-03, EDU-03).
 * - The module is platform free. It returns bytes; saving the file is the
 *   caller's decision, so no file dialog and no DOM call lives here.
 */

import { LOCALES } from "../core/types.js";
import type { Routine } from "../core/types.js";
import {
  contentTypesXml,
  documentRelationshipsXml,
  documentXml,
  numberingXml,
  rootRelationshipsXml,
} from "./docx-xml.js";
import { mediaEntry } from "./docx-media.js";
import type { DocxPicture } from "./docx-media.js";
import { NO_STEPS_NOTICE, stepText } from "./docx-text.js";
import { encodeUtf8, zipStore } from "./zip.js";
import type { ZipEntry } from "./zip.js";

export { NO_STEPS_NOTICE };

/** Description of the export format, so the documentation can be generated from the code. */
export const DOCX_FORMAT_DESCRIPTION = [
  "PhairCom routine DOCX export (EDU-03, EDU-05).",
  "A ZIP container with the OOXML parts [Content_Types].xml, _rels/.rels, word/document.xml,",
  "word/_rels/document.xml.rels and word/numbering.xml, written with the store method.",
  "The document holds the routine title, the content language and the steps as a native Word",
  "numbered list. The symbol of a step is named in the text; when pictures are given, the",
  "picture is embedded as a media part with an alternative text.",
  "It contains no external references, no active content and no communication history.",
].join(" ");

/** Raised when the export is asked to work with data that is not a routine. */
export class DocxExportError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DocxExportError";
  }
}
/**
 * Checks the routine before anything is written.
 *
 * The export fails with a clear reason instead of producing a document with
 * a missing title or a half written step list (INT-03).
 */
function assertRoutine(routine: Routine): void {
  const candidate = routine as unknown as Record<string, unknown>;
  if (typeof candidate !== "object" || candidate === null) {
    throw new DocxExportError("a routine is needed for the export");
  }
  requireText(candidate.id, "routine id");
  requireText(candidate.title, "routine title");
  const locale = candidate.locale;
  if (typeof locale !== "string" || !(LOCALES as readonly string[]).includes(locale)) {
    throw new DocxExportError(`routine locale "${String(locale)}" is not supported`);
  }
  if (typeof candidate.revision !== "number" || !Number.isFinite(candidate.revision)) {
    throw new DocxExportError("routine revision must be a number");
  }
  if (!Array.isArray(candidate.steps)) {
    throw new DocxExportError("routine steps must be a list");
  }
  for (const step of candidate.steps as unknown[]) {
    const record = step as Record<string, unknown>;
    requireText(record?.id, "step id");
    requireText(record?.text, "step text");
    if (record?.artwork !== undefined) {
      const artwork = record.artwork as Record<string, unknown>;
      requireText(artwork?.id, "symbol id");
      requireText(artwork?.version, "symbol version");
    }
  }
}

/** Reads a required non-empty text field of the routine. */
function requireText(value: unknown, label: string): string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new DocxExportError(`${label} must be a non-empty text`);
  }
  return value;
}

/**
 * The plain lines that end up in the document, so the caller can show the
 * user what will be exported before the file is written (PRV-02).
 */
export function routineText(routine: Routine): string[] {
  assertRoutine(routine);
  const lines = [routine.title, `Content language: ${routine.locale}`];
  if (routine.steps.length === 0) {
    lines.push(NO_STEPS_NOTICE);
    return lines;
  }
  routine.steps.forEach((step, index) => {
    lines.push(`${index + 1}. ${stepText(step)}`);
  });
  return lines;
}

/** File name of the export: the routine identifies it, the date separates exports. */
export function docxFileName(routine: Routine, now: Date = new Date()): string {
  assertRoutine(routine);
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    throw new DocxExportError("the export date must be a valid date");
  }
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  const day = String(now.getUTCDate()).padStart(2, "0");
  const id = routine.id.replace(/[^A-Za-z0-9._-]+/g, "-");
  return `phaircom-routine-${id}-${now.getUTCFullYear()}-${month}-${day}.docx`;
}

/**
 * Builds the editable DOCX file for a routine.
 *
 * The pictures are optional: a routine without symbols produces a file
 * without media parts, so the package stays as small as before (EDU-03).
 */
export function buildDocx(routine: Routine, pictures: readonly DocxPicture[] = []): Uint8Array {
  assertRoutine(routine);
  const entries: ZipEntry[] = [
    { name: "[Content_Types].xml", data: encodeUtf8(contentTypesXml(pictures.length > 0)) },
    { name: "_rels/.rels", data: encodeUtf8(rootRelationshipsXml()) },
    { name: "word/document.xml", data: encodeUtf8(documentXml(routine, pictures)) },
    { name: "word/_rels/document.xml.rels", data: encodeUtf8(documentRelationshipsXml(pictures)) },
    { name: "word/numbering.xml", data: encodeUtf8(numberingXml()) },
  ];
  pictures.forEach((picture, index) => {
    entries.push(mediaEntry(picture, index));
  });
  return zipStore(entries);
}
