/**
 * The name and the description of a cell (ACC-01).
 *
 * A cell shows a visible label and may speak another text. The visible
 * label belongs in the accessible name of the cell, because a screen
 * reader has to name the thing that is on the screen (ACC-01). The spoken
 * text is longer and is spoken by the application, so it is described next
 * to the name and never replaces the label in it.
 *
 * Pure module: no DOM, no storage, no network.
 */

import { text } from "./texts.js";
import type { Tile } from "../core/types.js";

/**
 * The accessible name of a cell: the visible label.
 *
 * The label is the text the person sees on the cell, so the name always
 * contains it, also when the cell speaks another text (ACC-01).
 */
export function cellAccessibleName(tile: Tile): string {
  return tile.label;
}

/**
 * The description of a cell: the spoken text, when it is another one.
 *
 * The text is only described when it really differs, so a screen reader
 * does not read the same words twice (ACC-01).
 */
export function cellSpokenDescription(tile: Tile, locale: string): string | undefined {
  const spoken = tile.speechText;
  if (spoken === undefined || spoken.trim() === "") {
    return undefined;
  }
  if (spoken.trim() === tile.label.trim()) {
    return undefined;
  }
  return text("cell.spokenLabel", locale) + ": " + spoken;
}
