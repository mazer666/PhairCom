/**
 * The symbol pictures in the browser (SYM-01, F-04).
 *
 * The module draws the artwork of a concept into the page and turns it into
 * a picture when a place needs one, for example a Word file.
 *
 * The drawing is the vector form, so a symbol stays sharp at every size and
 * on paper. The picture is made from the same drawing, so the two forms can
 * never show different motifs.
 *
 * The module never reaches for the network and never stores anything.
 */

import { conceptOfVariant, conceptSvg, styleOfVariant } from "../symbols/artwork.js";
import { artworkMarkup } from "../symbols/geometry/svg.js";
import type { ArtworkStyle } from "../symbols/geometry/svg.js";
import { PNG_SIZE } from "../symbols/geometry/png.js";
import { VIEW_BOX_SIZE } from "../symbols/geometry/shapes.js";
import { CONCEPT_ART } from "../symbols/geometry/concepts.js";
import type { ArtworkRef } from "../core/types.js";

/** The style of the artwork that is drawn by default. */
export const DEFAULT_STYLE: ArtworkStyle = "fill";

/**
 * The drawing of one concept as an SVG element.
 *
 * The element is marked as decorative, because the name of the concept is
 * always written next to it. A screen reader therefore reads the name and
 * not the picture twice (ACC-01).
 */
export function symbolElement(
  conceptId: string,
  style: ArtworkStyle = DEFAULT_STYLE,
  size = VIEW_BOX_SIZE,
): SVGElement | undefined {
  const art = CONCEPT_ART.find((entry) => entry.id === conceptId);
  if (art === undefined) {
    return undefined;
  }
  const element = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  element.setAttribute("viewBox", `0 0 ${VIEW_BOX_SIZE} ${VIEW_BOX_SIZE}`);
  element.setAttribute("width", String(size));
  element.setAttribute("height", String(size));
  element.setAttribute("aria-hidden", "true");
  element.setAttribute("focusable", "false");
  element.setAttribute("class", "symbol-image");
  element.innerHTML = artworkMarkup(art.shapes, style);
  return element;
}

/**
 * The drawing of the symbol of a cell, a step or a tile.
 *
 * The artwork reference of the cell names the concept and the style of the
 * drawing, so the same drawing appears everywhere the cell appears. A
 * reference that names no known concept draws nothing (SYM-01).
 */
export function artworkElement(
  artwork: ArtworkRef | undefined,
  size = VIEW_BOX_SIZE,
  style?: ArtworkStyle,
): SVGElement | undefined {
  if (artwork === undefined) {
    return undefined;
  }
  const concept = conceptOfVariant(artwork.id);
  if (concept === undefined) {
    return undefined;
  }
  return symbolElement(concept, style ?? styleOfVariant(artwork.id) ?? DEFAULT_STYLE, size);
}

/**
 * The picture of one concept as a PNG data address.
 *
 * The drawing is drawn onto a canvas and read back as a PNG. The picture has
 * no background, so it can be placed on paper and on any surface.
 */
export async function symbolPngDataUrl(
  conceptId: string,
  title: string,
  style: ArtworkStyle = DEFAULT_STYLE,
  size = PNG_SIZE,
): Promise<string | undefined> {
  const art = CONCEPT_ART.find((entry) => entry.id === conceptId);
  if (art === undefined) {
    return undefined;
  }
  const source = conceptSvg(conceptId, style, title, size);
  if (source === undefined) {
    return undefined;
  }
  const image = await loadImage(source);
  if (image === null) {
    return undefined;
  }
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (context === null) {
    return undefined;
  }
  context.drawImage(image, 0, 0, size, size);
  return canvas.toDataURL("image/png");
}

/** The bytes of a picture of one concept, for a file that carries pictures. */
export async function symbolPngBytes(
  conceptId: string,
  title: string,
  style: ArtworkStyle = DEFAULT_STYLE,
  size = PNG_SIZE,
): Promise<Uint8Array | undefined> {
  const dataUrl = await symbolPngDataUrl(conceptId, title, style, size);
  if (dataUrl === undefined) {
    return undefined;
  }
  const base64 = dataUrl.split(",")[1] ?? "";
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

/** Loads an SVG document as an image, or null when the browser refuses it. */
function loadImage(source: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(source);
  });
}
