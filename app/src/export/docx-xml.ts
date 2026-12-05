/**
 * The XML parts of the DOCX export (EDU-03, EDU-05).
 *
 * The module writes the parts of the package that carry the text: the
 * document itself, the numbering of the list, the relationships and the
 * content types. The bytes of the package are written in `docx.ts`.
 *
 * Pure module: it writes markup and never touches the DOM.
 */

import type { Routine, RoutineStep } from "../core/types.js";
import { DRAWING_NAMESPACES, pictureRun, relationshipXml } from "./docx-media.js";
import type { DocxPicture } from "./docx-media.js";
import { NO_STEPS_NOTICE, escapeXml, stepText } from "./docx-text.js";

/** The namespace of the word processing markup. */
export const WORD_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";

/** The namespace of the package relationships. */
export const PACKAGE_REL_NS = "http://schemas.openxmlformats.org/package/2006/relationships";

/** The namespace of the office relationships. */
export const OFFICE_REL_NS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";

/** The declaration every part of the package starts with. */
export const XML_DECLARATION = "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>";

/** One text run with its run properties. */
function textRun(text: string, properties: string): string {
  return "<w:r><w:rPr>" + properties + "</w:rPr><w:t xml:space=\"preserve\">" +
    escapeXml(text) + "</w:t></w:r>";
}

/** Title paragraph; the outline level makes it a heading in Word. */
function titleParagraph(routine: Routine): string {
  const properties = "<w:b/><w:sz w:val=\"44\"/><w:szCs w:val=\"44\"/>";
  return (
    "<w:p><w:pPr><w:spacing w:after=\"160\"/><w:outlineLvl w:val=\"0\"/></w:pPr>" +
    textRun(routine.title, properties) +
    "</w:p>"
  );
}

/** Paragraph that names the content language of the routine (LAN-01). */
function languageParagraph(routine: Routine): string {
  const properties = "<w:sz w:val=\"32\"/><w:szCs w:val=\"32\"/><w:lang w:val=\"" +
    routine.locale + "\"/>";
  return (
    "<w:p><w:pPr><w:spacing w:after=\"160\"/></w:pPr>" +
    textRun("Content language: " + routine.locale, properties) +
    "</w:p>"
  );
}

/**
 * One step as a numbered list item.
 *
 * `keepLines` keeps a step together, so a step is never split across a
 * page break (EDU-05). A step that carries a picture shows it above the
 * text, with the alternative text of the symbol (SYM-01, ACC-01).
 */
function stepParagraph(
  step: RoutineStep,
  locale: string,
  picture: DocxPicture | undefined,
  pictureIndex: number,
): string {
  const properties = "<w:sz w:val=\"32\"/><w:szCs w:val=\"32\"/><w:lang w:val=\"" +
    locale + "\"/>";
  const drawing = picture === undefined ? "" : pictureRun(picture, pictureIndex);
  return (
    "<w:p><w:pPr><w:numPr><w:ilvl w:val=\"0\"/><w:numId w:val=\"1\"/></w:numPr>" +
    "<w:keepLines/><w:spacing w:after=\"220\"/></w:pPr>" +
    drawing +
    textRun(stepText(step), properties) +
    "</w:p>"
  );
}

/** Paragraph that replaces an empty step list, so the document is never blank. */
function noticeParagraph(): string {
  const properties = "<w:sz w:val=\"32\"/><w:szCs w:val=\"32\"/>";
  return (
    "<w:p><w:pPr><w:spacing w:after=\"220\"/></w:pPr>" +
    textRun(NO_STEPS_NOTICE, properties) +
    "</w:p>"
  );
}
/** The body of the document: title, content language and the steps in order. */
export function documentXml(routine: Routine, pictures: readonly DocxPicture[] = []): string {
  const paragraphs = [titleParagraph(routine), languageParagraph(routine)];
  if (routine.steps.length === 0) {
    paragraphs.push(noticeParagraph());
  } else {
    for (const step of routine.steps) {
      const index = pictures.findIndex((picture) => picture.stepId === step.id);
      const picture = index < 0 ? undefined : pictures[index];
      paragraphs.push(stepParagraph(step, routine.locale, picture, index));
    }
  }
  const page =
    "<w:sectPr><w:pgSz w:w=\"11906\" w:h=\"16838\" w:orient=\"portrait\"/>" +
    "<w:pgMar w:top=\"1440\" w:right=\"1440\" w:bottom=\"1440\" w:left=\"1440\" " +
    "w:header=\"708\" w:footer=\"708\" w:gutter=\"0\"/>" +
    "<w:cols w:space=\"708\"/><w:docGrid w:linePitch=\"360\"/></w:sectPr>";
  return XML_DECLARATION + "<w:document xmlns:w=\"" + WORD_NS + "\"" + DRAWING_NAMESPACES +
    "><w:body>" + paragraphs.join("") + page + "</w:body></w:document>";
}

/** Content types of the package; no other part type is declared. */
export function contentTypesXml(withPictures: boolean): string {
  const picture = withPictures
    ? "<Default Extension=\"png\" ContentType=\"image/png\"/>"
    : "";
  return (
    XML_DECLARATION + "<Types xmlns=\"http://schemas.openxmlformats.org/package/2006/content-types\">" +
    "<Default Extension=\"rels\" ContentType=\"application/vnd.openxmlformats-package.relationships+xml\"/>" +
    "<Default Extension=\"xml\" ContentType=\"application/xml\"/>" +
    picture +
    "<Override PartName=\"/word/document.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml\"/>" +
    "<Override PartName=\"/word/numbering.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml\"/>" +
    "</Types>"
  );
}

/** Package relationships; the only target is the document itself. */
export function rootRelationshipsXml(): string {
  return (
    XML_DECLARATION + "<Relationships xmlns=\"" + PACKAGE_REL_NS + "\">" +
    "<Relationship Id=\"rId1\" Type=\"" + OFFICE_REL_NS + "/officeDocument\" Target=\"word/document.xml\"/>" +
    "</Relationships>"
  );
}

/** Document relationships; the numbering part and the pictures are the references. */
export function documentRelationshipsXml(pictures: readonly DocxPicture[] = []): string {
  const media = pictures.map((_picture, index) => relationshipXml(index)).join("");
  return (
    XML_DECLARATION + "<Relationships xmlns=\"" + PACKAGE_REL_NS + "\">" +
    "<Relationship Id=\"rId1\" Type=\"" + OFFICE_REL_NS + "/numbering\" Target=\"numbering.xml\"/>" +
    media +
    "</Relationships>"
  );
}

/** The numbering definition that turns the step paragraphs into a Word list. */
export function numberingXml(): string {
  return (
    XML_DECLARATION + "<w:numbering xmlns:w=\"" + WORD_NS + "\">" +
    "<w:abstractNum w:abstractNumId=\"0\"><w:multiLevelType w:val=\"singleLevel\"/>" +
    "<w:lvl w:ilvl=\"0\"><w:start w:val=\"1\"/><w:numFmt w:val=\"decimal\"/>" +
    "<w:lvlText w:val=\"%1.\"/><w:lvlJc w:val=\"left\"/>" +
    "<w:pPr><w:ind w:left=\"720\" w:hanging=\"360\"/></w:pPr>" +
    "<w:rPr><w:sz w:val=\"32\"/><w:szCs w:val=\"32\"/></w:rPr>" +
    "</w:lvl></w:abstractNum>" +
    "<w:num w:numId=\"1\"><w:abstractNumId w:val=\"0\"/></w:num>" +
    "</w:numbering>"
  );
}
