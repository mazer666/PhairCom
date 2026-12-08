/**
 * Rendering of the communication board (COM-01, COM-02, ACC-01, SYM-01).
 *
 * The grid position of a cell comes from the domain model, not from the
 * order of the tiles, so hiding a cell leaves the remaining cells where they
 * were (COM-02). Every cell is a native button with an accessible name, so
 * touch, keyboard and screen reader reach the same control (ACC-01).
 *
 * A cell with a symbol shows the drawing above its text. The drawing is
 * decorative, because the name of the cell is always written next to it, so
 * a screen reader reads the name once and not the picture twice (ACC-01).
 *
 * The name of a cell is the label that is visible on the cell, also when the
 * cell speaks another text. The spoken text is described next to the name,
 * so a screen reader learns both without the label disappearing from the
 * name (ACC-01).
 */

import { artworkElement } from "./symbol-image.js";
import { cellAccessibleName, cellSpokenDescription } from "./cell-name.js";
import type { ArtworkStyle } from "../symbols/geometry/svg.js";
import type { Board, Tile } from "../core/types.js";

export interface BoardViewOptions {
  /** Called when a cell is activated, once per intentional gesture (COM-09). */
  onActivate: (tile: Tile) => void;
  /** Called when a cell leads to another board. */
  onOpenBoard: (boardId: string) => void;
  /** The style of the drawings; the setting of the page wins over the variant. */
  symbolStyle?: ArtworkStyle;
  /** The size of the drawings on the board, in pixels. */
  symbolSize?: number;
  /** The language of the interface; the description of a cell follows it. */
  locale?: string;
}

/**
 * Describes the spoken text of a cell next to its name.
 *
 * The description is only written when the cell really speaks another text,
 * so a screen reader does not read the same words twice (ACC-01).
 */
function describeSpokenText(
  button: HTMLButtonElement,
  tile: Tile,
  locale: string,
): void {
  const spoken = cellSpokenDescription(tile, locale);
  if (spoken === undefined) {
    return;
  }
  const description = document.createElement("span");
  description.className = "visually-hidden";
  description.id = "speech-" + tile.id;
  description.textContent = spoken;
  button.append(description);
  button.setAttribute("aria-describedby", description.id);
  button.dataset.speechText = spoken;
}

/** One cell of the board. */
export function renderTile(tile: Tile, options: BoardViewOptions): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "tile";
  button.id = "tile-" + tile.id;
  button.dataset.slot = tile.id;
  button.style.gridRow = String(tile.position.row + 1);
  button.style.gridColumn = String(tile.position.column + 1);
  // The name is the label that is visible on the cell. The spoken text may
  // be another one, but it never replaces the label in the name (ACC-01).
  button.setAttribute("aria-label", cellAccessibleName(tile));

  const drawing = artworkElement(tile.artwork, options.symbolSize ?? 40, options.symbolStyle);
  if (drawing !== undefined) {
    button.classList.add("tile-with-symbol");
    button.append(drawing);
  }
  const text = document.createElement("span");
  text.className = "tile-label";
  text.textContent = tile.label;
  button.append(text);
  describeSpokenText(button, tile, options.locale ?? "de-AT");

  button.addEventListener("click", () => {
    if (tile.destinationBoardId !== undefined) {
      options.onOpenBoard(tile.destinationBoardId);
      return;
    }
    options.onActivate(tile);
  });
  return button;
}

/**
 * Draws the board into the container.
 *
 * Hidden cells are not drawn, but the remaining cells keep their grid
 * position, because the position comes from the model (COM-02).
 */
export function renderBoard(container: HTMLElement, board: Board, options: BoardViewOptions): void {
  container.replaceChildren();
  container.setAttribute("aria-label", board.title);
  for (const tile of board.tiles) {
    if (tile.hidden === true) {
      continue;
    }
    container.append(renderTile(tile, options));
  }
}
