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
 *
 * The domain is split into small modules: the cells, the tiles, the way back
 * to the home board and the error of the domain. This file stays the entry
 * point of the domain and keeps the public names unchanged.
 */

import { CORE_INTENT_LABELS, missingCoreIntents } from "./core-intents.js";
import type { Board, CoreUtterance, Lifecycle, Locale } from "./types.js";
import { BoardError } from "./board-error.js";
import { placeTile } from "./board-tiles.js";
import type { TileDraft } from "./board-tiles.js";

export { BoardError };
export { slotId, slotPosition } from "./board-slots.js";
export type { Position } from "./board-slots.js";
export {
  addTile,
  hideTile,
  removeTile,
  replaceTile,
  showTile,
  tileById,
} from "./board-tiles.js";
export type { TileDraft };
export {
  hasReturnPathToHome,
  homeBoardId,
  resolveReturnPath,
  resolveReturnPathTo,
} from "./board-paths.js";
export {
  CORE_INTENTS,
  CORE_INTENT_CONCEPTS,
  CORE_INTENT_IDS,
  CORE_INTENT_LABELS,
  CORE_INTENT_STEPS,
  coreIntentOfConcept,
  coreIntentOfStep,
  coreIntentOfTile,
  coreIntentsOf,
  hasAllCoreIntents,
  missingCoreIntentLabels,
  missingCoreIntents,
  missingCoreIntentsOfRoutine,
} from "./core-intents.js";
export type { CoreIntent, CoreIntentStep } from "./core-intents.js";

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
 * Core utterances that are not reachable on a board. A hidden tile does not
 * count, because a hidden cell cannot be triggered (COM-01).
 *
 * The check follows the meaning of a cell and not its German label: a cell
 * that carries the symbol of a core intent keeps its meaning, also when the
 * person wrote her own word on it (#33).
 */
export function missingCoreUtterances(board: Board): CoreUtterance[] {
  return missingCoreIntents(board).map((intent) => CORE_INTENT_LABELS[intent]);
}

/** True when all four core utterances are reachable on the board (COM-01). */
export function hasAllCoreUtterances(board: Board): boolean {
  return missingCoreIntents(board).length === 0;
}
