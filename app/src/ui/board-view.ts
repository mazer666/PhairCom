/**
 * Rendering of the communication board (COM-01, COM-02, ACC-01).
 *
 * The grid position of a cell comes from the domain model, not from the
 * order of the tiles, so hiding a cell leaves the remaining cells where they
 * were (COM-02). Every cell is a native button with an accessible name, so
 * touch, keyboard and screen reader reach the same control (ACC-01).
 */

import type { Board, Tile } from "../core/types.js";

export interface BoardViewOptions {
  /** Called when a cell is activated, once per intentional gesture (COM-09). */
  onActivate: (tile: Tile) => void;
  /** Called when a cell leads to another board. */
  onOpenBoard: (boardId: string) => void;
}

function label(tile: Tile): string {
  return tile.speechText ?? tile.label;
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
  button.setAttribute("aria-label", label(tile));
  button.textContent = tile.label;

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
