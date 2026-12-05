/**
 * The raster form of the symbol artwork (SYM-01, F-04).
 *
 * The application works with the vector form, because a symbol has to stay
 * sharp at every size and on paper. Some places need a picture instead of
 * a drawing: a Word file carries pictures, and a person may want to use a
 * symbol somewhere else.
 *
 * The module turns the vector form into a PNG. It does that in the browser
 * with a canvas, so no second copy of the artwork is kept in the repository
 * and the two forms can never drift apart.
 *
 * The browser adapter lives in `ui/symbol-image.ts`; this module only
 * describes what a picture needs.
 */

import type { Shape } from "./shapes.js";
import { artworkSvg } from "./svg.js";
import type { ArtworkStyle } from "./svg.js";

/** The formats a symbol can be used in. */
export const SYMBOL_FORMATS = ["svg", "png"] as const;
export type SymbolFormat = (typeof SYMBOL_FORMATS)[number];

/** The edge length of the raster form in pixels. */
export const PNG_SIZE = 256;

/**
 * The vector form of one motif as a document.
 *
 * The document is the single source of both forms: the picture is rastered
 * from it, so a picture always shows the same motif as the drawing.
 */
export function motifDocument(
  shapes: readonly Shape[],
  style: ArtworkStyle,
  title: string,
  size: number,
): string {
  return artworkSvg(shapes, style, title, size);
}

/**
 * The name of the file of a picture.
 *
 * The name carries the id and the version of the variant, so a file that
 * leaves the device names the artwork it shows (F-04, #21).
 */
export function pngFileName(variantId: string, version: string): string {
  return `${variantId}.${version}.png`;
}
