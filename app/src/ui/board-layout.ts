/**
 * The places of the cells of a board (COM-02, COM-05).
 *
 * The module answers one question: did a cell change its place? A new cell
 * may be added and it gets its own place, but a cell that a person knows
 * must never move (COM-02).
 *
 * The functions are pure: they take two versions of a board and compare
 * them, and they never change anything.
 */

import type { Board } from "../core/types.js";

/** One cell of a board with its fixed place. */
export interface SlotSnapshot {
  id: string;
  row: number;
  column: number;
}

/** The cells of a board with their places; the order follows the board. */
export function slotSnapshot(board: Board): SlotSnapshot[] {
  return board.tiles.map((tile) => ({
    id: tile.id,
    row: tile.position.row,
    column: tile.position.column,
  }));
}

/** The cells that changed their place between two versions of a board. */
export function movedSlots(before: Board, after: Board): SlotSnapshot[] {
  const moved: SlotSnapshot[] = [];
  for (const tile of before.tiles) {
    const other = after.tiles.find((entry) => entry.id === tile.id);
    if (other === undefined) {
      continue;
    }
    if (other.position.row !== tile.position.row || other.position.column !== tile.position.column) {
      moved.push({ id: tile.id, row: tile.position.row, column: tile.position.column });
    }
  }
  return moved;
}

/**
 * True when no cell changed its place. New cells may be added, they get
 * their own place and never move a familiar cell (COM-02, COM-05).
 */
export function slotsUnchanged(before: Board, after: Board): boolean {
  return movedSlots(before, after).length === 0;
}
