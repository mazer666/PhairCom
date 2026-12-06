/**
 * The announcement of the board that is shown.
 *
 * The announcement names the board, the visible cells and the way back; it
 * never speaks a hidden cell.
 */

import assert from "node:assert/strict";
import { test } from "node:test";
import {
  announceNavigation,
  announceNavigationBoard,
} from "../../src/ui/board-navigation.js";
import {
  HOME_ID,
  SUB_ID,
  board,
  defaultState,
  homeBoard,
  homeNavigation,
  state,
  subBoard,
  tile,
} from "./board-navigation-fixtures.js";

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
