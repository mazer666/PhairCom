/**
 * The free cells of the board and the list of the targets of a move (COM-02).
 *
 * Small module: the rules of the free cells are pure, the list is drawn from
 * them. A cell that is occupied cannot be the target of a move, because a
 * move changes the place of the cell and nothing else (COM-02).
 */

import type { Board } from "../core/types.js";

/** A place on the board. */
export type Slot = { row: number; column: number };

/** The slot id of a place on the board, for example "K-07". */
export function slotIdOf(board: Board, position: Slot): string {
  return "K-" + String(position.row * board.columns + position.column + 1).padStart(2, "0");
}

/**
 * The free cells of the board, in the order of the grid.
 *
 * The cell of the selected tile is not free: it is occupied by itself, so it
 * never appears in the list.
 */
export function freeCells(board: Board): Slot[] {
  const free: Slot[] = [];
  for (let row = 0; row < board.rows; row += 1) {
    for (let column = 0; column < board.columns; column += 1) {
      const occupied = board.tiles.some(
        (entry) => entry.position.row === row && entry.position.column === column,
      );
      if (!occupied) {
        free.push({ row, column });
      }
    }
  }
  return free;
}

/** The free cell that the person chose, or the first one. */
export function chosenTarget(board: Board, value: string): Slot | null {
  const free = freeCells(board);
  const chosen = free.find((position) => slotIdOf(board, position) === value);
  return chosen ?? free[0] ?? null;
}

/**
 * Fills the list of the free cells of the board.
 *
 * Only free cells are offered, because a cell that is occupied cannot be
 * the target of a move (COM-02).
 */
export function renderTargets(
  select: HTMLSelectElement,
  board: Board | undefined,
): void {
  const previous = select.value;
  select.replaceChildren();
  if (board === undefined) {
    return;
  }
  for (const position of freeCells(board)) {
    const option = document.createElement("option");
    option.value = slotIdOf(board, position);
    option.textContent = option.value;
    select.append(option);
  }
  if (select.querySelector('[value="' + previous + '"]') !== null) {
    select.value = previous;
  }
}
