/**
 * The navigation between the boards.
 *
 * The tests open the sub-board, open a board by its id and check the path
 * of the navigation, the refusals with their reason and that the state of
 * the application is never changed.
 */

import assert from "node:assert/strict";
import { test } from "node:test";
import {
  MAX_NAVIGATION_PATH,
  NAVIGATION_REASONS,
  closeSubBoard,
  currentBoard,
  goHome,
  homeBoardOf,
  openBoardById,
  openSubBoard,
  startNavigation,
} from "../../src/ui/board-navigation.js";
import {
  HOME_ID,
  SUB_ID,
  allowed,
  board,
  chainState,
  defaultState,
  homeBoard,
  homeNavigation,
  refused,
  state,
  subBoard,
  tile,
} from "./board-navigation-fixtures.js";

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
