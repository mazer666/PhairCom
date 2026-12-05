/**
 * Navigation between the boards of a state (COM-05, COM-02, GEN-04).
 *
 * The module is pure: no DOM, no storage, no timers. It answers the
 * questions the board view has when a cell is activated: may this cell
 * open a board (COM-05), which boards were opened before the shown one
 * (COM-05), can the shown board reach the home board (GEN-04) and does
 * the vocabulary still fit without moving a familiar cell (COM-02).
 *
 * The home board is the first board of the state, the definition of
 * `core/board.ts` (`homeBoardId`). The rules of the domain are reused
 * from there, so the navigation cannot drift away from the board rules.
 *
 * Nothing is mutated. Every function returns new values, so the caller can
 * keep the old navigation state for an undo.
 */

import {
  hasReturnPathToHome as coreHasReturnPathToHome,
  homeBoardId as coreHomeBoardId,
  missingCoreUtterances as coreMissingCoreUtterances,
  resolveReturnPathTo as coreResolveReturnPathTo,
} from "../core/board.js";
import { ANNOUNCEMENTS, visibleTiles } from "./accessibility.js";
import type { AppState, Board, CoreUtterance } from "../core/types.js";

/**
 * Maximum number of boards kept in the path. The path is a breadcrumb, not
 * a history of every board, so it cannot grow without limit.
 */
export const MAX_NAVIGATION_PATH = 10;

/** The shown board and the boards that were opened before it. */
export interface NavigationState {
  /** Id of the board that is shown. */
  boardId: string;
  /** Ids of the boards that were opened before, oldest first. */
  path: string[];
}

/** A refused action with a reason that is read out to the user. */
export interface NavigationRefusal {
  ok: false;
  /** German text in plain words, read out by the screen reader. */
  reason: string;
}

/** A permitted action with the new navigation state. */
export interface NavigationSuccess {
  ok: true;
  navigation: NavigationState;
}

export type NavigationResult = NavigationSuccess | NavigationRefusal;

/** The German texts of the refusals; one place for the wording. */
export const NAVIGATION_REASONS = {
  noBoards: "Es gibt keine Tafel.",
  unknownCell: "Diese Zelle gibt es auf dieser Tafel nicht.",
  hiddenCell: "Diese Zelle ist verborgen und lässt sich nicht öffnen.",
  noDestination: "Diese Zelle öffnet keine Tafel. Sie spricht nur ein Wort.",
  unknownBoard: "Diese Tafel gibt es nicht.",
  noReturnPath: "Diese Tafel hat keinen Rückweg zur Haupttafel.",
  noParent: "Du bist auf der Haupttafel. Es gibt keine übergeordnete Tafel.",
} as const;

function refuse(reason: string): NavigationRefusal {
  return { ok: false, reason };
}

function succeed(navigation: NavigationState): NavigationSuccess {
  return { ok: true, navigation };
}

/** The board with the given id, if the state holds it. */
function findBoard(state: AppState, boardId: string): Board | null {
  return state.boards.find((board) => board.id === boardId) ?? null;
}

/** The board that is shown by the navigation state. */
export function currentBoard(state: AppState, navigation: NavigationState): Board | null {
  return findBoard(state, navigation.boardId);
}

/** The navigation that starts on the home board with an empty path. */
export function startNavigation(state: AppState): NavigationResult {
  const home = coreHomeBoardId(state);
  if (home === null) {
    return refuse(NAVIGATION_REASONS.noBoards);
  }
  return succeed({ boardId: home, path: [] });
}

/**
 * Opens the board a cell points to.
 *
 * Only a cell with a destination may open a board, the destination must
 * exist in the state, and the destination must be able to reach the home
 * board. The last rule keeps the way back available (COM-05, GEN-04).
 */
export function openSubBoard(
  state: AppState,
  navigation: NavigationState,
  cellId: string,
): NavigationResult {
  const board = currentBoard(state, navigation);
  if (board === null) {
    return refuse(NAVIGATION_REASONS.unknownBoard);
  }
  const tile = board.tiles.find((entry) => entry.id === cellId);
  if (tile === undefined) {
    return refuse(NAVIGATION_REASONS.unknownCell);
  }
  if (tile.hidden === true) {
    return refuse(NAVIGATION_REASONS.hiddenCell);
  }
  if (tile.destinationBoardId === undefined) {
    return refuse(NAVIGATION_REASONS.noDestination);
  }
  const target = findBoard(state, tile.destinationBoardId);
  if (target === null) {
    return refuse(NAVIGATION_REASONS.unknownBoard);
  }
  if (!hasReturnPathToHome(state, target.id)) {
    return refuse(NAVIGATION_REASONS.noReturnPath);
  }
  const path = [...navigation.path, board.id].slice(-MAX_NAVIGATION_PATH);
  return succeed({ boardId: target.id, path });
}

/** Closes the shown sub-board and shows the board it was opened from (COM-05). */
export function closeSubBoard(state: AppState, navigation: NavigationState): NavigationResult {
  const parentId = navigation.path[navigation.path.length - 1];
  if (parentId === undefined) {
    return refuse(NAVIGATION_REASONS.noParent);
  }
  const parent = findBoard(state, parentId);
  if (parent === null) {
    return refuse(NAVIGATION_REASONS.unknownBoard);
  }
  return succeed({ boardId: parent.id, path: navigation.path.slice(0, -1) });
}

/**
 * Returns to the home board. The way home is always available, so this
 * action never refuses while a board exists (GEN-04).
 */
export function goHome(state: AppState, _navigation: NavigationState): NavigationResult {
  const home = coreHomeBoardId(state);
  if (home === null) {
    return refuse(NAVIGATION_REASONS.noBoards);
  }
  return succeed({ boardId: home, path: [] });
}

/** The id of the home board, the first board of the state. */
export function homeBoardOf(state: AppState): string | null {
  return coreHomeBoardId(state);
}

/** True when the board can reach the home board, directly or by being it (GEN-04). */
export function hasReturnPathToHome(state: AppState, boardId: string): boolean {
  const board = findBoard(state, boardId);
  const home = coreHomeBoardId(state);
  if (board === null || home === null) {
    return false;
  }
  return coreHasReturnPathToHome(board, home);
}

/** The board id that leads home from a board, or null when there is no such cell (GEN-04). */
export function resolveReturnPathTo(state: AppState, boardId: string): string | null {
  const board = findBoard(state, boardId);
  const home = coreHomeBoardId(state);
  if (board === null || home === null) {
    return null;
  }
  try {
    return coreResolveReturnPathTo(board, home);
  } catch {
    return null;
  }
}

/** The state of the way back from a board (GEN-04). */
export interface ReturnPathStatus {
  /** Id of the board the status belongs to. */
  boardId: string | null;
  /** Id of the home board. */
  homeBoardId: string | null;
  /** True when the board can reach the home board. */
  available: boolean;
  /** German text for the screen reader. */
  reason: string;
}

/** Describes the way back from a board in plain words (GEN-04). */
export function returnPathStatus(state: AppState, boardId: string): ReturnPathStatus {
  const home = coreHomeBoardId(state);
  const board = findBoard(state, boardId);
  const available = board !== null && home !== null && coreHasReturnPathToHome(board, home);
  return {
    boardId: board?.id ?? null,
    homeBoardId: home,
    available,
    reason: available ? ANNOUNCEMENTS.returnPath : NAVIGATION_REASONS.noReturnPath,
  };
}

/** Replaces the placeholders of a template; an unknown placeholder stays. */
function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = values[key];
    return value === undefined ? match : String(value);
  });
}

/**
 * The announcement of a board: the board, the number of visible cells and
 * the way back. The wording comes from the accessibility helpers (ACC-01).
 */
export function announceNavigationBoard(state: AppState, boardId: string): string {
  const board = findBoard(state, boardId);
  if (board === null) {
    return NAVIGATION_REASONS.unknownBoard;
  }
  const status = returnPathStatus(state, boardId);
  return fill(ANNOUNCEMENTS.board, {
    board: board.title,
    cells: visibleTiles(board).length,
    returnPath: status.reason,
  });
}

/** The announcement of the board that is shown. */
export function announceNavigation(state: AppState, navigation: NavigationState): string {
  return announceNavigationBoard(state, navigation.boardId);
}

/** The core utterances that are missing on a board (COM-01, COM-05). */
export function missingCoreUtterances(board: Board): CoreUtterance[] {
  return coreMissingCoreUtterances(board);
}

/** The missing core utterances of every board of the state. */
export interface CoreUtteranceGap {
  boardId: string;
  missing: CoreUtterance[];
}

/** The gaps of the whole state, so a check can cover every board. */
export function coreUtteranceGaps(state: AppState): CoreUtteranceGap[] {
  return state.boards.map((board) => ({
    boardId: board.id,
    missing: coreMissingCoreUtterances(board),
  }));
}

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
