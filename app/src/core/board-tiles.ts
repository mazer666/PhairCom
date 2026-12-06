/**
 * The tiles of a board: placing, changing, hiding and removing them
 * (COM-02, COM-05).
 *
 * Invariants of every function in this module:
 * - The tile list keeps insertion order. Nothing sorts, compacts or reorders
 *   tiles; a layout change is a deliberate user action only (COM-02).
 * - Functions never mutate their input. A deliberate change returns a new
 *   board whose `revision` is one higher, which lets an adapter detect a
 *   stale write later on (COM-02, EDU-04).
 */

import { BoardError } from "./board-error.js";
import { slotId } from "./board-slots.js";
import type { Position } from "./board-slots.js";
import type { ArtworkRef, Board, Tile } from "./types.js";

/** Content of a cell; the id and the position belong to the cell (COM-02). */
export interface TileDraft {
  label: string;
  speechText?: string;
  artwork?: ArtworkRef;
  destinationBoardId?: string;
  /** Target cell; the first free cell is used when omitted. */
  position?: Position;
}

/** The tile of a board with the given id. */
export function tileById(board: Board, tileId: string): Tile | undefined {
  return board.tiles.find((tile) => tile.id === tileId);
}

/** The tile of a board with the given id; a missing tile is an error. */
function requireTile(board: Board, tileId: string): Tile {
  const tile = tileById(board, tileId);
  if (tile === undefined) {
    throw new BoardError(`tile "${tileId}" is not on board "${board.id}"`);
  }
  return tile;
}

/** The tile that occupies a cell, if any. */
function tileAt(board: Board, position: Position): Tile | undefined {
  return board.tiles.find(
    (tile) => tile.position.row === position.row && tile.position.column === position.column);
}

/** First free cell in row-major order; the order is fixed so placement is reproducible. */
function firstFreePosition(board: Board): Position | null {
  for (let row = 0; row < board.rows; row += 1) {
    for (let column = 0; column < board.columns; column += 1) {
      if (tileAt(board, { row, column }) === undefined) {
        return { row, column };
      }
    }
  }
  return null;
}

/**
 * Places a tile without touching the revision. Shared by board creation and
 * by `addTile`, so a cell is built the same way in both cases (COM-02).
 */
export function placeTile(board: Board, draft: TileDraft): Board {
  const label = draft.label.trim();
  if (label === "") {
    throw new BoardError("a tile needs a label");
  }
  const position = draft.position ?? firstFreePosition(board);
  if (position === null) {
    throw new BoardError(`board "${board.id}" has no free cell`);
  }
  const id = slotId(position.row, position.column, board.columns);
  if (tileAt(board, position) !== undefined) {
    throw new BoardError(`cell ${id} is already occupied`);
  }
  const tile: Tile = {
    id,
    label,
    speechText: draft.speechText ?? label,
    position: { row: position.row, column: position.column },
    ...(draft.artwork === undefined ? {} : { artwork: draft.artwork }),
    ...(draft.destinationBoardId === undefined ? {} : { destinationBoardId: draft.destinationBoardId }),
  };
  return { ...board, tiles: [...board.tiles, tile] };
}

/**
 * Adds a tile to the first free cell, or to the cell named by the draft.
 * Existing tiles keep their id, their position and their order (COM-02, COM-05).
 */
export function addTile(board: Board, draft: TileDraft): Board {
  const placed = placeTile(board, draft);
  return { ...placed, revision: board.revision + 1 };
}

/** Sets the hidden state of a cell; the cell keeps its id and position (COM-02). */
function setHidden(board: Board, tileId: string, hidden: boolean): Board {
  requireTile(board, tileId);
  return {
    ...board,
    tiles: board.tiles.map((entry) => (entry.id === tileId ? { ...entry, hidden } : entry)),
    revision: board.revision + 1,
  };
}

/** Hides a tile in place. */
export function hideTile(board: Board, tileId: string): Board {
  if (requireTile(board, tileId).hidden === true) {
    throw new BoardError(`tile "${tileId}" is already hidden`);
  }
  return setHidden(board, tileId, true);
}

/** Shows a hidden tile in place. */
export function showTile(board: Board, tileId: string): Board {
  if (requireTile(board, tileId).hidden !== true) {
    throw new BoardError(`tile "${tileId}" is already visible`);
  }
  return setHidden(board, tileId, false);
}

/**
 * Replaces the content of a cell. The cell id, the cell position and the
 * hidden state stay as they are, and no other cell is touched (COM-02).
 */
export function replaceTile(board: Board, tileId: string, draft: TileDraft): Board {
  const tile = requireTile(board, tileId);
  const label = draft.label.trim();
  if (label === "") {
    throw new BoardError("a tile needs a label");
  }
  // A cell keeps the board it opens: a change of the text or a new symbol
  // never removes the way into another board (COM-02, COM-05).
  const destination = draft.destinationBoardId ?? tile.destinationBoardId;
  const replacement: Tile = {
    id: tile.id,
    label,
    speechText: draft.speechText ?? label,
    position: { row: tile.position.row, column: tile.position.column },
    ...(tile.hidden === undefined ? {} : { hidden: tile.hidden }),
    ...(draft.artwork === undefined ? {} : { artwork: draft.artwork }),
    ...(destination === undefined ? {} : { destinationBoardId: destination }),
  };
  return {
    ...board,
    tiles: board.tiles.map((entry) => (entry.id === tileId ? replacement : entry)),
    revision: board.revision + 1,
  };
}

/** Removes a tile. The remaining tiles keep their id, position and order (COM-02). */
export function removeTile(board: Board, tileId: string): Board {
  requireTile(board, tileId);
  return {
    ...board,
    tiles: board.tiles.filter((tile) => tile.id !== tileId),
    revision: board.revision + 1,
  };
}
