/**
 * The drawing settings of the symbols (SYM-01, ACC-01).
 *
 * The settings say which style and which size the drawings use. The board,
 * the search, the print and the Word file all read them, so one setting
 * changes the whole app and never only one place.
 */

import type { ArtworkStyle } from "../symbols/geometry/svg.js";
import type { Preferences, SymbolSize } from "../core/types.js";

/** The edge length of the drawing on the board, in pixels. */
const SIZES: Record<SymbolSize, number> = { small: 32, medium: 40, large: 48 };

/**
 * The style of the drawings; the line drawing is the default (D-034).
 *
 * The flat style with the quiet colour areas stays available for every
 * person who wants the filled picture.
 */
export function symbolStyleOf(preferences: Preferences): ArtworkStyle {
  return preferences.symbolStyle ?? "outline";
}

/** The size of the drawings on the board, in pixels. */
export function symbolSizeOf(preferences: Preferences): number {
  return SIZES[preferences.symbolSize ?? "medium"];
}
