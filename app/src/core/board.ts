/**
 * Board domain (COM-02, COM-05).
 *
 * Invariants of every function in this module:
 * - A cell has a stable id derived from row and column ("K-01".."K-16" on a
 *   4x4 grid). Cell ids never change and cells never move (COM-02).
 * - The tile list keeps insertion order. Nothing sorts, compacts or reorders
 *   tiles; a layout change is a deliberate user action only (COM-02).
 * - Functions never mutate their input. A deliberate change returns a new
 *   board whose `revision` is one higher, which lets an adapter detect a
 *   stale write later on (COM-02, EDU-04).
 */

import { CORE_UTTERANCES } from "./types.js";
import type { AppState, ArtworkRef, Board, CoreUtterance, Lifecycle, Locale, Tile } from "./types.js";

/** Raised when a board operation is not allowed by the domain rules. */
export class BoardError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BoardError";
  }
}

/** Grid position of a cell. */
export interface Position {
  row: number;
  column: number;
}

/** Content of a cell; the id and the position belong to the cell (COM-02). */
export interface TileDraft {
  label: string;
  speechText?: string;
  artwork?: ArtworkRef;
  destinationBoardId?: string;
  /** Target cell; the first free cell is used when omitted. */
  position?: Position;
}

export interface BoardInit {
  id: string;
  title: string;
  locale: Locale;
  columns: number;
  rows: number;
  tiles?: TileDraft[];
  /** The state of the board; a new board is in use (EDU-04). */
  status?: Lifecycle;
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
function placeTile(board: Board, draft: TileDraft): Board {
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

/** Creates a board. The initial revision is zero: the board is not yet changed. */
export function createBoard(init: BoardInit): Board {
  if (init.id.trim() === "" || init.title.trim() === "") {
    throw new BoardError("a board needs an id and a title");
  }
  const sizeOk = Number.isInteger(init.columns) && init.columns >= 1
    && Number.isInteger(init.rows) && init.rows >= 1;
  if (!sizeOk) {
    throw new BoardError("a board needs at least one row and one column");
  }
  let board: Board = {
    id: init.id,
    title: init.title,
    locale: init.locale,
    columns: init.columns,
    rows: init.rows,
    tiles: [],
    revision: 0,
    // A board that exists is in use; a copy starts as a draft (EDU-04).
    status: init.status ?? "active",
  };
  for (const draft of init.tiles ?? []) {
    board = placeTile(board, draft);
  }
  return board;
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

/**
 * Core utterances that are not reachable on a board. A hidden tile does not
 * count, because a hidden cell cannot be triggered (COM-01).
 */
export function missingCoreUtterances(board: Board): CoreUtterance[] {
  const reachable = new Set<string>();
  for (const tile of board.tiles) {
    if (tile.hidden !== true) {
      reachable.add(tile.label.trim());
    }
  }
  return CORE_UTTERANCES.filter((utterance) => !reachable.has(utterance));
}

/** True when all four core utterances are reachable on the board (COM-01). */
export function hasAllCoreUtterances(board: Board): boolean {
  return missingCoreUtterances(board).length === 0;
}

/**
 * Id of the always reachable board. `AppState` has no dedicated home field,
 * so the domain defines the home board as the first board of the state; an
 * adapter keeps that order stable when it writes the state (GEN-04).
 */
export function homeBoardId(state: AppState): string | null {
  const first = state.boards[0];
  return first === undefined ? null : first.id;
}

/** True when the board can reach the home board, directly or by being it (GEN-04). */
export function hasReturnPathToHome(board: Board, homeId: string): boolean {
  if (board.id === homeId) {
    return true;
  }
  return board.tiles.some((tile) => tile.hidden !== true && tile.destinationBoardId === homeId);
}

/** The board id that leads home from the given board (GEN-04). */
export function resolveReturnPathTo(board: Board, homeId: string): string {
  if (board.id === homeId) {
    return board.id;
  }
  const link = board.tiles.find((tile) => tile.hidden !== true && tile.destinationBoardId === homeId);
  if (link === undefined || link.destinationBoardId === undefined) {
    throw new BoardError(`board "${board.id}" has no return path to the home board "${homeId}"`);
  }
  return link.destinationBoardId;
}

/**
 * Resolves the return path from a board inside a state. The resolution does
 * not depend on a pending edit, so it also holds while a save fails (GEN-04).
 */
export function resolveReturnPath(board: Board, state: AppState): string {
  const homeId = homeBoardId(state);
  if (homeId === null) {
    throw new BoardError("the state holds no board to return to");
  }
  return resolveReturnPathTo(board, homeId);
}
