/**
 * The pictures of the symbol artwork in the DOCX export (SYM-01, EDU-03).
 *
 * A Word file carries pictures as separate parts of the package. This
 * module writes those parts: the media file, the relationship that points
 * at it and the drawing that places it in the text.
 *
 * Every picture carries an alternative text, because a picture alone tells
 * a screen reader nothing (ACC-01).
 *
 * Pure module: it writes bytes and markup, and never touches the DOM.
 */

import { escapeXml } from "./docx-text.js";
import type { ZipEntry } from "./zip.js";

/** The relationship namespace of the package. */
const OFFICE_REL_NS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";

/** The namespace of the drawing markup. */
const DRAWING_NS = "http://schemas.openxmlformats.org/drawingml/2006/main";

/** The namespace of the picture markup. */
const PICTURE_NS = "http://schemas.openxmlformats.org/drawingml/2006/picture";

/** The width of a symbol on the page, in EMU; 762000 EMU are about 2.1 cm. */
export const PICTURE_SIZE_EMU = 762000;

/** One picture of the document. */
export interface DocxPicture {
  /** The step the picture belongs to. */
  stepId: string;
  /** The concept the picture shows. */
  conceptId: string;
  /** The bytes of the picture. */
  bytes: Uint8Array;
  /** The text a screen reader reads instead of the picture (ACC-01). */
  alt: string;
}

/** The name of the media part of one picture. */
export function mediaName(index: number): string {
  return `word/media/image${index + 1}.png`;
}

/** The relationship id of one picture; the numbering part keeps rId1. */
export function relationshipId(index: number): string {
  return `rId${index + 2}`;
}

/** The media part of one picture. */
export function mediaEntry(picture: DocxPicture, index: number): ZipEntry {
  return { name: mediaName(index), data: picture.bytes };
}

/** The relationship that points at the media part of one picture. */
export function relationshipXml(index: number): string {
  return (
    `<Relationship Id="${relationshipId(index)}" Type="${OFFICE_REL_NS}/image" ` +
    `Target="media/image${index + 1}.png"/>`
  );
}
/**
 * The run that places one picture in the text.
 *
 * The drawing is inline, so the picture stays in the line of the step and
 * the list keeps its numbering.
 */
export function pictureRun(picture: DocxPicture, index: number): string {
  const id = index + 1;
  const name = "Symbol " + id;
  const alt = escapeXml(picture.alt);
  return [
    "<w:r><w:drawing>",
    "<wp:inline distT=\"0\" distB=\"0\" distL=\"0\" distR=\"0\">",
    "<wp:extent cx=\"" + PICTURE_SIZE_EMU + "\" cy=\"" + PICTURE_SIZE_EMU + "\"/>",
    "<wp:docPr id=\"" + id + "\" name=\"" + name + "\" descr=\"" + alt + "\"/>",
    "<a:graphic>",
    "<a:graphicData uri=\"" + PICTURE_NS + "\">",
    "<pic:pic>",
    "<pic:nvPicPr><pic:cNvPr id=\"" + id + "\" name=\"" + name + "\" descr=\"" + alt + "\"/>" +
      "<pic:cNvPicPr/></pic:nvPicPr>",
    "<pic:blipFill><a:blip r:embed=\"" + relationshipId(index) + "\"/>" +
      "<a:stretch><a:fillRect/></a:stretch></pic:blipFill>",
    "<pic:spPr><a:xfrm><a:off x=\"0\" y=\"0\"/><a:ext cx=\"" + PICTURE_SIZE_EMU + "\" cy=\"" +
      PICTURE_SIZE_EMU + "\"/></a:xfrm><a:prstGeom prst=\"rect\"><a:avLst/></a:prstGeom></pic:spPr>",
    "</pic:pic>",
    "</a:graphicData></a:graphic>",
    "</wp:inline>",
    "</w:drawing></w:r>",
  ].join("");
}

/** The namespaces of the drawing markup, for the root of the document. */
export const DRAWING_NAMESPACES =
  " xmlns:wp=\"http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing\" " +
  " xmlns:a=\"" + DRAWING_NS + "\" xmlns:pic=\"" + PICTURE_NS + "\" " +
  " xmlns:r=\"" + OFFICE_REL_NS + "\"";
