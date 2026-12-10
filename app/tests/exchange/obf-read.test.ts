/**
 * The reading of the metadata document and the mapping of a package.
 *
 * The tests read the binary fixtures of the repository, so that the reader
 * is tested against real deflate data and against the package that the
 * independent program of the repository wrote.
 */

import assert from "node:assert/strict";
import { test } from "node:test";
import type { Tile } from "../../src/core/types.js";
import {
  applyObzPlan,
  planObzImport,
} from "../../src/exchange/obf/index.js";
import {
  emptyState,
  fixture,
  nativeFixture,
} from "./obf-fixtures.js";

test("a valid OBF file is read into a board", () => {
  const result = planObzImport(fixture("pilot-board.obf"));

  assert.equal(result.ok, true);
  if (!result.ok) {
    return;
  }
  assert.equal(result.boards.length, 1);
  const board = result.boards[0];
  assert.equal(board?.id, "board.pilot.start");
  assert.equal(board?.title, "Start");
  assert.equal(board?.locale, "de-AT");
  assert.equal(board?.columns, 4);
  assert.equal(board?.rows, 4);
  assert.equal(board?.tiles.length, 16);
  assert.equal(board?.tiles[0]?.label, "Nein");
  assert.equal(board?.tiles[0]?.speechText, "Nein");
  assert.deepEqual(board?.tiles[0]?.position, { row: 0, column: 0 });
  assert.deepEqual(board?.tiles[0]?.artwork, {
    id: "art.phaircom.cross.nein.fill",
    version: "2.1.0",
  });
});

test("the imported board is the board the package was written from", () => {
  const result = planObzImport(fixture("pilot-board.obf"));
  assert.equal(result.ok, true);
  if (!result.ok) {
    return;
  }
  const native = nativeFixture().payload;
  const board = result.boards[0];
  assert.ok(board !== undefined);

  // The fields the profile carries must be the same after the round trip.
  assert.equal(board.id, native.id);
  assert.equal(board.title, native.title);
  assert.equal(board.locale, native.locale);
  assert.equal(board.columns, native.columns);
  assert.equal(board.rows, native.rows);
  assert.equal(board.tiles.length, native.tiles.length);
  for (const tile of native.tiles) {
    const found: Tile | undefined = board.tiles.find((entry) => entry.id === tile.id);
    assert.ok(found !== undefined, "the tile " + tile.id + " is missing");
    assert.equal(found?.label, tile.label);
    assert.equal(found?.speechText ?? "", tile.speechText ?? "");
    assert.deepEqual(found?.position, tile.position);
    assert.deepEqual(found?.artwork ?? undefined, tile.artwork ?? undefined);
    assert.equal(found?.destinationBoardId ?? "", tile.destinationBoardId ?? "");
    assert.equal(found?.hidden ?? false, tile.hidden ?? false);
  }
});

test("a valid OBZ package is read into the boards it holds", () => {
  const result = planObzImport(fixture("pilot-boards.obz"));

  assert.equal(result.ok, true);
  if (!result.ok) {
    return;
  }
  assert.deepEqual(
    result.boards.map((board) => board.id),
    ["board.pilot.start", "board.pilot.auswahl"],
  );
});

test("a navigation target inside the package becomes the board it opens", () => {
  const result = planObzImport(fixture("pilot-boards.obz"));

  assert.equal(result.ok, true);
  if (!result.ok) {
    return;
  }
  const choice = result.boards[1];
  const home = choice?.tiles.find((tile) => tile.id === "K-09");
  assert.equal(home?.destinationBoardId, "board.pilot.start");
  const daily = choice?.tiles.find((tile) => tile.id === "K-08");
  assert.equal(daily?.destinationBoardId, "board.pilot.alltag");
});

test("a plan is applied to the state only after it was read", () => {
  const result = planObzImport(fixture("pilot-boards.obz"));
  assert.equal(result.ok, true);
  if (!result.ok) {
    return;
  }

  const application = applyObzPlan(emptyState, result.boards);

  assert.equal(application.state.boards.length, 2);
  assert.deepEqual(emptyState.boards, []);
});

test("a board with a known id replaces the board of the state", () => {
  const result = planObzImport(fixture("pilot-board.obf"));
  assert.equal(result.ok, true);
  if (!result.ok) {
    return;
  }
  const application = applyObzPlan(emptyState, result.boards);
  const again = applyObzPlan(application.state, result.boards);

  assert.equal(again.state.boards.length, 1);
  assert.equal(again.state.boards[0]?.id, "board.pilot.start");
});
