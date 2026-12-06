/**
 * The places of the cells of a board (COM-02).
 *
 * A new word may be added, but a cell that a person knows must never move.
 */

import assert from "node:assert/strict";
import { test } from "node:test";
import { movedSlots, slotsUnchanged, slotSnapshot } from "../../src/ui/board-layout.js";
import type { Board } from "../../src/core/types.js";
import { homeBoard, tile } from "./board-navigation-fixtures.js";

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
