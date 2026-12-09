/**
 * The pictures of a routine for files that carry pictures (SYM-01, EDU-03).
 *
 * The pictures are rastered in the browser from the vector form, so the file
 * and the screen always show the same motif (SYM-01). The picture is the
 * only form a Word file can show, and it carries the alternative text of
 * the symbol (ACC-01).
 *
 * The module needs the browser, so it lives in the interface layer.
 */

import { conceptOfVariant } from "../symbols/artwork.js";
import { symbolPngBytes } from "./symbol-image.js";
import type { ArtworkStyle } from "../symbols/geometry/svg.js";
import type { DocxPicture } from "../export/docx-media.js";
import type { Concept, Routine } from "../core/types.js";

/** The pictures of the steps of a routine, in the order of the steps. */
/**
 * The total size of the pictures, in bytes.
 *
 * The export of a Word file carries the pictures of the steps; the total is
 * checked against the budget of the export (INT-03, SYM-01).
 */
export function totalPictureBytes(pictures: readonly DocxPicture[]): number {
  return pictures.reduce((sum, picture) => sum + picture.bytes.length, 0);
}

export async function routinePictures(
  routine: Routine,
  concepts: readonly Concept[] = [],
  style: ArtworkStyle = "fill",
): Promise<DocxPicture[]> {
  const pictures: DocxPicture[] = [];
  for (const step of routine.steps) {
    if (step.artwork === undefined) {
      continue;
    }
    const conceptId = conceptOfVariant(step.artwork.id);
    if (conceptId === undefined) {
      continue;
    }
    const label = concepts.find((concept) => concept.id === conceptId)?.label ?? step.text;
    const bytes = await symbolPngBytes(conceptId, label, style);
    if (bytes === undefined) {
      continue;
    }
    pictures.push({ stepId: step.id, conceptId, bytes, alt: label });
  }
  return pictures;
}
