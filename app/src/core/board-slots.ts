/**
 * The cells of a board and their stable ids (COM-02).
 *
 * Invariants of every function in this module:
 * - A cell has a stable id derived from row and column ("K-01".."K-16" on a
 *   4x4 grid). Cell ids never change and cells never move (COM-02).
 */

import { BoardError } from "./board-error.js";

/** Grid position of a cell. */
export interface Position {
  row: number;
  column: number;
}

/**
 * Stable cell id. The index counts the grid row by row, so the id of a cell
 * is the same on every board of the same shape and can be printed on a paper
 * board (COM-02).
 */
export function slotId(row: number, column: number, columns: number): string {
  if (!Number.isInteger(row) || !Number.isInteger(column) || !Number.isInteger(columns)) {
    throw new BoardError("slot coordinates and column count must be integers");
  }
  if (columns < 1 || row < 0 || column < 0 || column >= columns) {
    throw new BoardError(`cell (${row},${column}) is outside a grid with ${columns} columns`);
  }
  const index = row * columns + column + 1;
  return `K-${String(index).padStart(2, "0")}`;
}

/** Grid position of a slot id. The inverse of `slotId`. */
export function slotPosition(slot: string, columns: number, rows: number): Position {
  const digits = /^K-(\d{2,})$/.exec(slot)?.[1];
  if (digits === undefined) {
    throw new BoardError(`"${slot}" is not a slot id`);
  }
  const index = Number.parseInt(digits, 10) - 1;
  const row = Math.floor(index / columns);
  const column = index % columns;
  if (row < 0 || row >= rows || column < 0 || column >= columns) {
    throw new BoardError(`slot "${slot}" is outside a ${rows}x${columns} grid`);
  }
  return { row, column };
}
