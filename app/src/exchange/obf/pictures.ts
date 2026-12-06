/**
 * The pictures of the symbols in the container (INT-02, SYM-01).
 *
 * The picture of a symbol comes from the drawing of the installation, so
 * the file carries the same motif as the board. The drawing is the vector
 * form of the project, so no raster step and no platform API are needed
 * (SEC-01).
 *
 * The writer uses the picture handling of the reader, so that a file it
 * writes can be read back: a picture whose bytes are not an image or that
 * holds active content is not written at all (SEC-01).
 *
 * A symbol that the installation does not hold has no picture; the file
 * then carries the reference only, and the report names the symbol
 * (INT-02, INT-03).
 */

import { encodeUtf8 } from "../../export/zip.js";
import { conceptOfVariant, conceptSvg, styleOfVariant } from "../../symbols/artwork.js";
import type { ArtworkRef } from "../../core/types.js";
import { checkPictureSafety, sniffContentType } from "./picture.js";
import { OBF_PICTURE_TYPE } from "./write.js";

/** The edge length of the written picture, in pixels. */
const PICTURE_SIZE = 256;

/** The style the writer uses when the reference names no style. */
const FALLBACK_STYLE = "fill";

/**
 * The picture of a symbol reference, or nothing when the installation has no
 * drawing for it or when the drawing cannot be written safely.
 *
 * The title of the picture carries the name of the symbol, so a screen
 * reader and a printing program know what the picture means.
 */
export function pictureOfArtwork(
  artwork: ArtworkRef,
  fileName: string,
  title?: string,
): Uint8Array | null {
  const concept = conceptOfVariant(artwork.id);
  if (concept === undefined) {
    return null;
  }
  const style = styleOfVariant(artwork.id) ?? FALLBACK_STYLE;
  const document = conceptSvg(concept, style, title ?? concept, PICTURE_SIZE);
  if (document === undefined) {
    return null;
  }
  const bytes = encodeUtf8(document);
  if (sniffContentType(bytes) !== OBF_PICTURE_TYPE) {
    return null;
  }
  if (checkPictureSafety(fileName, bytes) !== null) {
    return null;
  }
  return bytes;
}
