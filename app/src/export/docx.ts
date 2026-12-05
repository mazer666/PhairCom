/**
 * Editable DOCX export of a routine (EDU-03, EDU-05, SEC-01).
 *
 * A DOCX file is a ZIP container that holds OOXML parts. This module writes
 * the smallest package that Word and LibreOffice open as an editable
 * document: the routine title, the content language and the steps as a
 * native numbered list that can be changed in the word processor.
 *
 * Format decisions:
 * - No images. The domain carries a symbol reference, not image data, so the
 *   export names the symbol in text instead of embedding a picture that has
 *   no accessible description (SEC-01, ACC-01).
 * - No external relationships. The package never points to a network
 *   resource, an external template or active content.
 * - Routine content only: no communication history, no settings, no
 *   telemetry (COM-03, EDU-03).
 * - The module is platform free. It returns bytes; saving the file is the
 *   caller's decision, so no file dialog and no DOM call lives here.
 */

import { LOCALES } from "../core/types.js";
import type { Routine, RoutineStep } from "../core/types.js";
import { encodeUtf8, zipStore } from "./zip.js";
import type { ZipEntry } from "./zip.js";

/** Description of the export format, so the documentation can be generated from the code. */
export const DOCX_FORMAT_DESCRIPTION = [
  "PhairCom routine DOCX export (EDU-03, EDU-05).",
  "A ZIP container with the OOXML parts [Content_Types].xml, _rels/.rels, word/document.xml,",
  "word/_rels/document.xml.rels and word/numbering.xml, written with the store method.",
  "The document holds the routine title, the content language and the steps as a native Word",
  "numbered list. It contains no images, no external references, no active content and no",
  "communication history.",
].join(" ");

/** Shown instead of an empty body when a routine has no steps. */
export const NO_STEPS_NOTICE = "This routine has no steps.";

/** Raised when the export is asked to work with data that is not a routine. */
export class DocxExportError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DocxExportError";
  }
}

const WORD_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
const PACKAGE_REL_NS = "http://schemas.openxmlformats.org/package/2006/relationships";
const OFFICE_REL_NS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const XML_DECLARATION = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';

/**
 * Checks the routine before anything is written. The export fails with a
 * clear reason instead of producing a document with a missing title or a
 * half written step list (INT-03).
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

/** Text of one step, including the symbol reference when the step carries one. */
function stepText(step: RoutineStep): string {
  if (step.artwork === undefined) {
    return step.text;
  }
  return `${step.text} (Symbol: ${step.artwork.id}, version ${step.artwork.version})`;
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

/** Builds the editable DOCX file for a routine. */
export function buildDocx(routine: Routine): Uint8Array {
  assertRoutine(routine);
  const entries: ZipEntry[] = [
    { name: "[Content_Types].xml", data: encodeUtf8(contentTypesXml()) },
    { name: "_rels/.rels", data: encodeUtf8(rootRelationshipsXml()) },
    { name: "word/document.xml", data: encodeUtf8(documentXml(routine)) },
    { name: "word/_rels/document.xml.rels", data: encodeUtf8(documentRelationshipsXml()) },
    { name: "word/numbering.xml", data: encodeUtf8(numberingXml()) },
  ];
  return zipStore(entries);
}

/** Removes code points that XML 1.0 does not allow, so Word never sees broken text. */
function sanitizeXmlText(text: string): string {
  let out = "";
  for (const character of text) {
    const code = character.codePointAt(0) ?? 0;
    if (code === 0x9 || code === 0xa || code === 0xd) {
      out += character;
      continue;
    }
    if (code < 0x20 || code === 0xfffe || code === 0xffff) {
      continue;
    }
    if (code >= 0xd800 && code <= 0xdfff) {
      continue; // lone surrogate
    }
    out += character;
  }
  return out;
}

/** Escapes the five characters that carry a meaning in XML. */
function escapeXml(text: string): string {
  return sanitizeXmlText(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** One text run with its run properties. */
function textRun(text: string, properties: string): string {
  return `<w:r><w:rPr>${properties}</w:rPr><w:t xml:space="preserve">${escapeXml(text)}</w:t></w:r>`;
}

/** Title paragraph; the outline level makes it a heading in Word. */
function titleParagraph(routine: Routine): string {
  const properties = '<w:b/><w:sz w:val="44"/><w:szCs w:val="44"/>';
  return (
    '<w:p><w:pPr><w:spacing w:after="160"/><w:outlineLvl w:val="0"/></w:pPr>' +
    textRun(routine.title, properties) +
    "</w:p>"
  );
}

/** Paragraph that names the content language of the routine (LAN-01). */
function languageParagraph(routine: Routine): string {
  const properties = `<w:sz w:val="32"/><w:szCs w:val="32"/><w:lang w:val="${routine.locale}"/>`;
  return (
    '<w:p><w:pPr><w:spacing w:after="160"/></w:pPr>' +
    textRun(`Content language: ${routine.locale}`, properties) +
    "</w:p>"
  );
}

/**
 * One step as a numbered list item. `keepLines` keeps a step together, so a
 * step is never split across a page break (EDU-05).
 */
function stepParagraph(step: RoutineStep, locale: string): string {
  const properties = `<w:sz w:val="32"/><w:szCs w:val="32"/><w:lang w:val="${locale}"/>`;
  return (
    '<w:p><w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr>' +
    '<w:keepLines/><w:spacing w:after="220"/></w:pPr>' +
    textRun(stepText(step), properties) +
    "</w:p>"
  );
}

/** Paragraph that replaces an empty step list, so the document is never blank. */
function noticeParagraph(): string {
  const properties = '<w:sz w:val="32"/><w:szCs w:val="32"/>';
  return (
    '<w:p><w:pPr><w:spacing w:after="220"/></w:pPr>' +
    textRun(NO_STEPS_NOTICE, properties) +
    "</w:p>"
  );
}

/** The body of the document: title, content language and the steps in order. */
function documentXml(routine: Routine): string {
  const paragraphs = [titleParagraph(routine), languageParagraph(routine)];
  if (routine.steps.length === 0) {
    paragraphs.push(noticeParagraph());
  } else {
    for (const step of routine.steps) {
      paragraphs.push(stepParagraph(step, routine.locale));
    }
  }
  const page =
    '<w:sectPr><w:pgSz w:w="11906" w:h="16838" w:orient="portrait"/>' +
    '<w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" ' +
    'w:header="708" w:footer="708" w:gutter="0"/>' +
    '<w:cols w:space="708"/><w:docGrid w:linePitch="360"/></w:sectPr>';
  return `${XML_DECLARATION}<w:document xmlns:w="${WORD_NS}"><w:body>${paragraphs.join("")}${page}</w:body></w:document>`;
}

/** Content types of the package; no other part type is declared. */
function contentTypesXml(): string {
  return (
    `${XML_DECLARATION}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' +
    '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
    '<Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/>' +
    "</Types>"
  );
}

/** Package relationships; the only target is the document itself. */
function rootRelationshipsXml(): string {
  return (
    `${XML_DECLARATION}<Relationships xmlns="${PACKAGE_REL_NS}">` +
    `<Relationship Id="rId1" Type="${OFFICE_REL_NS}/officeDocument" Target="word/document.xml"/>` +
    "</Relationships>"
  );
}

/** Document relationships; the numbering part is the only reference. */
function documentRelationshipsXml(): string {
  return (
    `${XML_DECLARATION}<Relationships xmlns="${PACKAGE_REL_NS}">` +
    `<Relationship Id="rId1" Type="${OFFICE_REL_NS}/numbering" Target="numbering.xml"/>` +
    "</Relationships>"
  );
}

/** The numbering definition that turns the step paragraphs into a Word list. */
function numberingXml(): string {
  return (
    `${XML_DECLARATION}<w:numbering xmlns:w="${WORD_NS}">` +
    '<w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="singleLevel"/>' +
    '<w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="decimal"/>' +
    '<w:lvlText w:val="%1."/><w:lvlJc w:val="left"/>' +
    '<w:pPr><w:ind w:left="720" w:hanging="360"/></w:pPr>' +
    '<w:rPr><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr>' +
    "</w:lvl></w:abstractNum>" +
    '<w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>' +
    "</w:numbering>"
  );
}
