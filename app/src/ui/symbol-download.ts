/**
 * Saves the picture of one symbol as a file (SYM-01).
 *
 * The vector form is saved as an SVG document, the raster form as a PNG.
 * Both come from the same drawing, so the two files always show the same
 * motif. The file name carries the variant and its version, so a file that
 * leaves the device names the artwork it shows (F-04).
 *
 * The module needs the browser, so it lives in the interface layer.
 */

import { ARTWORK_VERSION, conceptSvg, variantId } from "../symbols/artwork.js";
import type { ArtworkStyle } from "../symbols/geometry/svg.js";
import { downloadFile } from "./package-transfer.js";
import { symbolPngBytes } from "./symbol-image.js";
import type { SymbolFileFormat } from "./session-settings.js";

/** The edge length of the saved picture, in pixels. */
const SAVE_SIZE = 256;

/**
 * Saves the picture of one symbol and returns the name of the file.
 *
 * An empty name means the picture could not be built, for example because
 * the browser refused to raster the drawing.
 */
export async function saveSymbolPicture(
  conceptId: string,
  label: string,
  style: ArtworkStyle,
  format: SymbolFileFormat,
): Promise<string> {
  const id = variantId(conceptId, style);
  if (format === "svg") {
    const document = conceptSvg(conceptId, style, label, SAVE_SIZE);
    if (document === undefined) {
      return "";
    }
    const name = `${id}.${ARTWORK_VERSION}.svg`;
    downloadFile(name, document, "image/svg+xml");
    return name;
  }
  const bytes = await symbolPngBytes(conceptId, label, style, SAVE_SIZE);
  if (bytes === undefined) {
    return "";
  }
  const name = `${id}.${ARTWORK_VERSION}.png`;
  downloadFile(name, bytes, "image/png");
  return name;
}
