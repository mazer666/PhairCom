import assert from "node:assert/strict";
import { test } from "node:test";
import {
  MAX_NAVIGATION_PATH,
  NAVIGATION_REASONS,
  announceNavigation,
  announceNavigationBoard,
  closeSubBoard,
  coreUtteranceGaps,
  currentBoard,
  goHome,
  hasReturnPathToHome,
  homeBoardOf,
  missingCoreUtterances,
  openBoardById,
  openSubBoard,
  resolveReturnPathTo,
  returnPathStatus,
  startNavigation,
} from "../../src/ui/board-navigation.js";
import { movedSlots, slotsUnchanged, slotSnapshot } from "../../src/ui/board-layout.js";
import type { NavigationResult, NavigationState } from "../../src/ui/board-navigation.js";
import type { AppState, Board, Tile } from "../../src/core/types.js";

const HOME_ID = "board.start";
const SUB_ID = "board.sub";

function tile(id: string, label: string, row: number, column: number, extra: Partial<Tile> = {}): Tile {
  return { id, label, position: { row, column }, ...extra };
}

function board(id: string, title: string, tiles: Tile[]): Board {
  return { id, title, locale: "de-AT", columns: 4, rows: 4, tiles, revision: 0 };
}

/** The four core words plus a cell that opens the sub-board. */
function homeBoard(): Board {
  return board(HOME_ID, "Start", [
    tile("K-01", "Nein", 0, 0),
    tile("K-02", "Stopp", 0, 1),
    tile("K-03", "Hilfe", 0, 2),
    tile("K-04", "Pause", 0, 3),
    tile("K-05", "Mehr", 1, 0, { destinationBoardId: SUB_ID }),
  ]);
}

/** New words plus a cell that leads back to the home board. */
function subBoard(): Board {
  return board(SUB_ID, "Mehr Wörter", [
    tile("K-01", "Nein", 0, 0),
    tile("K-02", "Stopp", 0, 1),
    tile("K-03", "Hilfe", 0, 2),
    tile("K-04", "Pause", 0, 3),
    tile("K-05", "Zurück", 1, 0, { destinationBoardId: HOME_ID }),
  ]);
}

function state(...boards: Board[]): AppState {
  return {
    boards,
    routines: [],
    packs: [],
    preferences: {
      locale: "de-AT",
      contentLocale: "de-AT",
      theme: "hell",
      protectedEditor: false,
    },
  };
}

function defaultState(): AppState {
  return state(homeBoard(), subBoard());
}

/** The navigation of a successful action. */
function allowed(result: NavigationResult): NavigationState {
  if (!result.ok) {
    assert.fail(result.reason);
  }
  return result.navigation;
}

/** The German reason of a refused action. */
function refused(result: NavigationResult): string {
  if (result.ok) {
    assert.fail("the action must be refused");
  }
  return result.reason;
}

/** The navigation that shows the home board. */
function homeNavigation(): NavigationState {
  return allowed(startNavigation(defaultState()));
}

test("the navigation starts on the home board with an empty path", () => {
  const navigation = allowed(startNavigation(defaultState()));
  assert.equal(navigation.boardId, HOME_ID);
  assert.deepEqual(navigation.path, []);
  assert.equal(homeBoardOf(defaultState()), HOME_ID);
});

test("a state without a board is refused (negative case)", () => {
  assert.equal(refused(startNavigation(state())), NAVIGATION_REASONS.noBoards);
});

test("a cell with a destination opens the sub-board", () => {
  const navigation = allowed(openSubBoard(defaultState(), homeNavigation(), "K-05"));
  assert.equal(navigation.boardId, SUB_ID);
  assert.deepEqual(navigation.path, [HOME_ID]);
});

test("a cell without a destination opens no board (negative case)", () => {
  const reason = refused(openSubBoard(defaultState(), homeNavigation(), "K-01"));
  assert.equal(reason, NAVIGATION_REASONS.noDestination);
  assert.match(reason, /öffnet keine Tafel/);
});

test("an unknown cell is refused (negative case)", () => {
  assert.equal(refused(openSubBoard(defaultState(), homeNavigation(), "K-99")),
    NAVIGATION_REASONS.unknownCell);
});

test("a hidden cell is refused (negative case)", () => {
  const hidden = board(HOME_ID, "Start", [
    tile("K-05", "Mehr", 1, 0, { destinationBoardId: SUB_ID, hidden: true }),
  ]);
  const result = openSubBoard(state(hidden, subBoard()), homeNavigation(), "K-05");
  assert.equal(refused(result), NAVIGATION_REASONS.hiddenCell);
});

test("an unknown board id is refused (negative case)", () => {
  const broken = board(HOME_ID, "Start", [
    tile("K-05", "Mehr", 1, 0, { destinationBoardId: "board.ghost" }),
  ]);
  const result = openSubBoard(state(broken, subBoard()), homeNavigation(), "K-05");
  assert.equal(refused(result), NAVIGATION_REASONS.unknownBoard);
});

test("a board without a return path is refused and reported (negative case)", () => {
  const trap = board(SUB_ID, "Mehr Wörter", [tile("K-01", "Nein", 0, 0)]);
  const boards = state(homeBoard(), trap);
  assert.equal(refused(openSubBoard(boards, homeNavigation(), "K-05")),
    NAVIGATION_REASONS.noReturnPath);
  assert.equal(hasReturnPathToHome(boards, SUB_ID), false);
  assert.equal(resolveReturnPathTo(boards, SUB_ID), null);
  assert.equal(returnPathStatus(boards, SUB_ID).available, false);
});

test("a board with a return path is reported as such", () => {
  assert.equal(hasReturnPathToHome(defaultState(), SUB_ID), true);
  assert.equal(resolveReturnPathTo(defaultState(), SUB_ID), HOME_ID);
  assert.equal(returnPathStatus(defaultState(), SUB_ID).available, true);
  assert.match(returnPathStatus(defaultState(), SUB_ID).reason, /Rückweg/);
});

test("an unknown board has no return path (negative case)", () => {
  assert.equal(hasReturnPathToHome(defaultState(), "board.ghost"), false);
  assert.equal(resolveReturnPathTo(defaultState(), "board.ghost"), null);
});

test("a board is opened by its id and the path keeps the board it came from", () => {
  const navigation = allowed(openBoardById(defaultState(), homeNavigation(), SUB_ID));
  assert.equal(navigation.boardId, SUB_ID);
  assert.deepEqual(navigation.path, [HOME_ID], "the way back leads to the home board");
});

test("an unknown board id is refused when it is opened by its id (negative case)", () => {
  const reason = refused(openBoardById(defaultState(), homeNavigation(), "board.unknown"));
  assert.equal(reason, NAVIGATION_REASONS.unknownBoard);
});

test("a board without a return path is refused when it is opened by its id (negative case)", () => {
  const trap = board("board.trap", "Falle", [tile("K-01", "Nein", 0, 0)]);
  const reason = refused(openBoardById(state(homeBoard(), trap), homeNavigation(), "board.trap"));
  assert.equal(reason, NAVIGATION_REASONS.noReturnPath);
});

test("closing a sub-board shows the board it was opened from", () => {
  const opened = allowed(openSubBoard(defaultState(), homeNavigation(), "K-05"));
  const closed = allowed(closeSubBoard(defaultState(), opened));
  assert.equal(closed.boardId, HOME_ID);
  assert.deepEqual(closed.path, []);
});

test("closing on the home board is refused (negative case)", () => {
  assert.equal(refused(closeSubBoard(defaultState(), homeNavigation())),
    NAVIGATION_REASONS.noParent);
});

test("the way home is always available", () => {
  const opened = allowed(openSubBoard(defaultState(), homeNavigation(), "K-05"));
  const home = allowed(goHome(defaultState(), opened));
  assert.equal(home.boardId, HOME_ID);
  assert.deepEqual(home.path, []);
});

/** A chain of boards, every one with a way home and a way deeper. */
function chainState(depth: number): AppState {
  const boards: Board[] = [];
  for (let index = 0; index < depth; index += 1) {
    const next = index + 1 < depth ? `board.level-${index + 1}` : undefined;
    const tiles: Tile[] = [
      tile("K-01", "Nein", 0, 0),
      tile("K-02", "Stopp", 0, 1),
      tile("K-03", "Hilfe", 0, 2),
      tile("K-04", "Pause", 0, 3),
      tile("K-05", "Zurück", 1, 0, { destinationBoardId: "board.level-0" }),
    ];
    if (next !== undefined) {
      tiles.push(tile("K-06", "Tiefer", 1, 1, { destinationBoardId: next }));
    }
    boards.push(board(`board.level-${index}`, `Ebene ${index}`, tiles));
  }
  return state(...boards);
}

test("the path is bounded and keeps the last boards", () => {
  const boards = chainState(14);
  let navigation = allowed(startNavigation(boards));
  for (let step = 0; step < 12; step += 1) {
    navigation = allowed(openSubBoard(boards, navigation, "K-06"));
  }
  assert.equal(navigation.path.length, MAX_NAVIGATION_PATH);
  assert.equal(navigation.path[navigation.path.length - 1], "board.level-11");
  assert.equal(navigation.boardId, "board.level-12");
});

test("the shown board is the one of the navigation state", () => {
  assert.equal(currentBoard(defaultState(), homeNavigation())?.title, "Start");
  assert.equal(currentBoard(defaultState(), { boardId: "board.ghost", path: [] }), null);
});

test("the announcement names the board, the visible cells and the way back", () => {
  const text = announceNavigationBoard(defaultState(), HOME_ID);
  assert.match(text, /Start/);
  assert.match(text, /5 sichtbare Zellen/);
  assert.match(text, /Rückweg zur Haupttafel/);
});

test("the announcement never speaks a hidden cell", () => {
  const withHidden = board(HOME_ID, "Start", [
    tile("K-01", "Nein", 0, 0),
    tile("K-05", "Versteckt", 1, 0, { hidden: true }),
  ]);
  const text = announceNavigationBoard(state(withHidden, subBoard()), HOME_ID);
  assert.match(text, /1 sichtbare Zellen/);
  assert.equal(text.includes("Versteckt"), false);
});

test("the announcement names the missing way back (negative case)", () => {
  const trap = board(SUB_ID, "Mehr Wörter", [tile("K-01", "Nein", 0, 0)]);
  const text = announceNavigationBoard(state(homeBoard(), trap), SUB_ID);
  assert.match(text, /keinen Rückweg/);
});

test("the announcement of the shown board is used", () => {
  assert.equal(announceNavigation(defaultState(), homeNavigation()),
    announceNavigationBoard(defaultState(), HOME_ID));
});

test("the missing core utterances are reported", () => {
  const small = board(HOME_ID, "Start", [
    tile("K-01", "Nein", 0, 0),
    tile("K-02", "Stopp", 0, 1),
  ]);
  assert.deepEqual(missingCoreUtterances(small), ["Hilfe", "Pause"]);
});

test("a board with all core utterances reports nothing missing", () => {
  assert.deepEqual(missingCoreUtterances(homeBoard()), []);
  assert.deepEqual(coreUtteranceGaps(defaultState()).map((gap) => gap.missing), [[], []]);
});

test("adding words keeps the place of the familiar cells (COM-02)", () => {
  const before = homeBoard();
  const after: Board = { ...before, tiles: [...before.tiles, tile("K-09", "Später", 2, 0)] };
  assert.equal(slotsUnchanged(before, after), true);
  assert.deepEqual(movedSlots(before, after), []);
  assert.equal(slotSnapshot(after).length, 6);
});

test("a cell that changed its place is reported (negative case)", () => {
  const before = homeBoard();
  const after: Board = {
    ...before,
    tiles: before.tiles.map((entry) =>
      entry.id === "K-01" ? { ...entry, position: { row: 3, column: 3 } } : entry),
  };
  assert.equal(slotsUnchanged(before, after), false);
  assert.deepEqual(movedSlots(before, after), [{ id: "K-01", row: 0, column: 0 }]);
});

test("the state is never mutated", () => {
  const boards = defaultState();
  const navigation = homeNavigation();
  const before = JSON.stringify(boards);
  const navigationBefore = JSON.stringify(navigation);
  openSubBoard(boards, navigation, "K-05");
  goHome(boards, navigation);
  closeSubBoard(boards, navigation);
  assert.equal(JSON.stringify(boards), before);
  assert.equal(JSON.stringify(navigation), navigationBefore);
});
