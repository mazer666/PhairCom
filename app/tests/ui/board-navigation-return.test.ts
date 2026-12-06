/**
 * The way back from a board to the home board.
 *
 * The tests check the return path of a board, the closing of a sub-board
 * and the way home, which is always available.
 */

import assert from "node:assert/strict";
import { test } from "node:test";
import {
  NAVIGATION_REASONS,
  closeSubBoard,
  goHome,
  hasReturnPathToHome,
  openSubBoard,
  resolveReturnPathTo,
  returnPathStatus,
} from "../../src/ui/board-navigation.js";
import {
  HOME_ID,
  SUB_ID,
  allowed,
  board,
  defaultState,
  homeBoard,
  homeNavigation,
  refused,
  state,
  tile,
} from "./board-navigation-fixtures.js";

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
