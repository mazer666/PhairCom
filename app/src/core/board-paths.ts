/**
 * The way back to the home board (GEN-04).
 *
 * The home board is the first board of the state, because `AppState` has no
 * dedicated home field. An adapter keeps that order stable when it writes
 * the state (GEN-04).
 */

import { BoardError } from "./board-error.js";
import type { AppState, Board } from "./types.js";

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
