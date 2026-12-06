/**
 * The core utterances of a board.
 *
 * Every board must carry the four core words; a board that misses one is
 * reported, so that the editor can name the gap.
 */

import assert from "node:assert/strict";
import { test } from "node:test";
import {
  coreUtteranceGaps,
  missingCoreUtterances,
} from "../../src/ui/board-navigation.js";
import {
  HOME_ID,
  board,
  defaultState,
  homeBoard,
  tile,
} from "./board-navigation-fixtures.js";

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
