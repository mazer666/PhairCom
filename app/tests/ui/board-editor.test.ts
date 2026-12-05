import assert from "node:assert/strict";
import { test } from "node:test";
import { createBoard, tileById } from "../../src/core/board.js";
import { CHANGE_LABELS } from "../../src/core/history.js";
import { starterPack } from "../../src/symbols/starter-pack.js";
import {
  addBoardCell,
  findSymbol,
  hideBoardCell,
  moveBoardCell,
  removeBoardCell,
  replaceBoardCell,
  searchSymbols,
  showBoardCell,
} from "../../src/ui/board-editor.js";
import type { BoardEditDone, BoardEditResult } from "../../src/ui/board-editor.js";
import type { AppState, Board, Tile } from "../../src/core/types.js";

const BOARD_ID = "board.test";

/**
 * A board with the four core utterances and one free cell for every test.
 * The core utterances stand on the first four slots (COM-01, COM-02).
 */
function testBoard(): Board {
  return createBoard({
    id: BOARD_ID,
    title: "Testbrett",
    locale: "de-AT",
    columns: 4,
    rows: 4,
    tiles: [
      { label: "Nein", position: { row: 0, column: 0 } },
      { label: "Stopp", position: { row: 0, column: 1 } },
      { label: "Hilfe", position: { row: 0, column: 2 } },
      { label: "Pause", position: { row: 0, column: 3 } },
      { label: "Ja", position: { row: 1, column: 0 } },
    ],
  });
}

/** The state the editor works on. */
function testState(): AppState {
  return {
    boards: [testBoard()],
    routines: [],
    packs: [starterPack()],
    preferences: {
      locale: "de-AT",
      contentLocale: "de-AT",
      theme: "leinen-petrol",
      protectedEditor: false,
    },
  };
}

/** Fails the test when a change was refused. */
function expectOk(result: BoardEditResult): asserts result is BoardEditDone {
  if (!result.ok) {
    assert.fail(result.reason);
  }
}

/** The board of a result; the test fails when the change was refused. */
function boardOf(result: BoardEditResult): Board {
  expectOk(result);
  const board = result.state.boards.find((entry) => entry.id === BOARD_ID);
  assert.ok(board !== undefined);
  return board;
}

/** The tile of a board with the given id. */
function tileOf(board: Board, tileId: string): Tile {
  const tile = tileById(board, tileId);
  assert.ok(tile !== undefined);
  return tile;
}

test("the replacement keeps the cell id and the position", () => {
  const state = testState();
  const result = replaceBoardCell(state, BOARD_ID, "K-05", {
    label: "Danke",
    speechText: "Danke schön.",
  });

  const board = boardOf(result);
  const tile = tileOf(board, "K-05");
  assert.equal(tile.label, "Danke");
  assert.equal(tile.speechText, "Danke schön.");
  assert.deepEqual(tile.position, { row: 1, column: 0 });
  assert.equal(tileOf(board, "K-01").label, "Nein");
  expectOk(result);
  assert.equal(result.label, CHANGE_LABELS.cellReplaced);
});

test("a chosen symbol changes only the picture of the cell", () => {
  const state = testState();
  const result = replaceBoardCell(state, BOARD_ID, "K-05", { symbolId: "cross.danke" });

  const tile = tileOf(boardOf(result), "K-05");
  assert.equal(tile.label, "Ja", "the label of the cell stays");
  assert.equal(tile.speechText, "Ja", "the spoken text of the cell stays");
  assert.equal(tile.artwork?.id, "art.phaircom.cross.danke.fill", "the cell shows the chosen symbol");
});

test("a new cell with a symbol takes the text of the symbol", () => {
  const state = testState();
  const result = addBoardCell(state, BOARD_ID, { symbolId: "cross.danke" });

  const tile = tileOf(boardOf(result), "K-06");
  assert.equal(tile.label, "Danke", "the label comes from the catalogue");
  assert.equal(tile.speechText, "Danke.");
  assert.equal(tile.artwork?.id, "art.phaircom.cross.danke.fill");
});

test("the replacement refuses a symbol that does not exist", () => {
  const state = testState();
  const result = replaceBoardCell(state, BOARD_ID, "K-05", { symbolId: "gibt.es.nicht" });

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.reason, "Dieses Symbol gibt es im Katalog nicht.");
  }
});

test("the replacement refuses a cell that does not exist", () => {
  const state = testState();
  const result = replaceBoardCell(state, BOARD_ID, "K-99", { label: "Test" });

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.reason, "Diese Zelle gibt es auf dem Board nicht.");
  }
});

test("the move refuses an occupied target", () => {
  const state = testState();
  const result = moveBoardCell(state, BOARD_ID, "K-01", { row: 0, column: 1 });

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.reason, "Diese Zelle ist schon belegt. Bitte eine freie Zelle wählen.");
  }
});

test("the move refuses a target outside the grid", () => {
  const state = testState();
  const result = moveBoardCell(state, BOARD_ID, "K-01", { row: 9, column: 9 });

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.reason, "Diese Zelle liegt außerhalb des Rasters.");
  }
});

test("the move places the cell on the free slot and keeps the other cells", () => {
  const state = testState();
  const result = moveBoardCell(state, BOARD_ID, "K-01", { row: 2, column: 3 });

  const board = boardOf(result);
  assert.equal(tileOf(board, "K-12").label, "Nein");
  assert.deepEqual(tileOf(board, "K-12").position, { row: 2, column: 3 });
  assert.equal(tileById(board, "K-01"), undefined);
  assert.equal(tileOf(board, "K-02").label, "Stopp");
  assert.deepEqual(tileOf(board, "K-02").position, { row: 0, column: 1 });
  expectOk(result);
  assert.equal(result.label, CHANGE_LABELS.cellMoved);
});

test("hiding keeps the positions of the other cells", () => {
  const state = testState();
  const result = hideBoardCell(state, BOARD_ID, "K-05");

  const board = boardOf(result);
  assert.equal(tileOf(board, "K-05").hidden, true);
  assert.deepEqual(tileOf(board, "K-05").position, { row: 1, column: 0 });
  assert.deepEqual(tileOf(board, "K-01").position, { row: 0, column: 0 });
  assert.deepEqual(tileOf(board, "K-04").position, { row: 0, column: 3 });
  expectOk(result);
  assert.equal(result.label, CHANGE_LABELS.cellHidden);
});

test("hiding a core utterance is refused", () => {
  const state = testState();
  const result = hideBoardCell(state, BOARD_ID, "K-01");

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.match(result.reason, /Kern-Aussage/);
    assert.match(result.reason, /Nein/);
  }
});

test("showing a cell that is visible is refused", () => {
  const state = testState();
  const result = showBoardCell(state, BOARD_ID, "K-05");

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.reason, "Diese Zelle ist schon sichtbar.");
  }
});

test("removing a core utterance is refused", () => {
  const state = testState();
  const result = removeBoardCell(state, BOARD_ID, "K-01", { confirmed: true });

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.match(result.reason, /Kern-Aussage/);
    assert.match(result.reason, /Nein/);
  }
});

test("removing a copy is allowed", () => {
  const state = testState();
  const result = removeBoardCell(state, BOARD_ID, "K-05", { confirmed: true });

  const board = boardOf(result);
  assert.equal(tileById(board, "K-05"), undefined);
  assert.equal(tileOf(board, "K-01").label, "Nein");
  assert.deepEqual(tileOf(board, "K-01").position, { row: 0, column: 0 });
  expectOk(result);
  assert.equal(result.label, CHANGE_LABELS.cellRemoved);
});

test("removing without a confirmation is refused", () => {
  const state = testState();
  const result = removeBoardCell(state, BOARD_ID, "K-05", { confirmed: false });

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.reason, "Das Entfernen muss erst bestätigt werden.");
  }
});

test("a cell is added to a free cell of the board", () => {
  const state = testState();
  const result = addBoardCell(state, BOARD_ID, { label: "Bitte" });

  const board = boardOf(result);
  assert.equal(board.tiles.length, 6);
  assert.equal(boardOf(result).tiles[5]?.label, "Bitte");
  expectOk(result);
  assert.equal(result.label, CHANGE_LABELS.cellAdded);
});

test("a change never changes the state it came from", () => {
  const state = testState();
  replaceBoardCell(state, BOARD_ID, "K-05", { label: "Danke" });

  assert.equal(state.boards[0]?.tiles.length, 5);
  assert.equal(tileOf(state.boards[0] as Board, "K-05").label, "Ja");
});

test("the labels and the reasons are written in German", () => {
  const state = testState();
  const replaced = replaceBoardCell(state, BOARD_ID, "K-05", { label: "Danke" });
  expectOk(replaced);
  const moved = moveBoardCell(replaced.state, BOARD_ID, "K-05", { row: 2, column: 2 });
  expectOk(moved);
  const hidden = hideBoardCell(moved.state, BOARD_ID, "K-11");
  expectOk(hidden);
  const shown = showBoardCell(hidden.state, BOARD_ID, "K-11");
  expectOk(shown);
  const added = addBoardCell(shown.state, BOARD_ID, { label: "Bitte" });
  expectOk(added);
  const removed = removeBoardCell(added.state, BOARD_ID, "K-05", { confirmed: true });
  expectOk(removed);

  const known: readonly string[] = Object.values(CHANGE_LABELS);
  for (const result of [replaced, moved, hidden, shown, added, removed]) {
    assert.match(result.label, /Zelle|Schritt|Routine/);
    assert.ok(known.includes(result.label));
  }
  const refused = moveBoardCell(state, BOARD_ID, "K-05", { row: 0, column: 1 });
  assert.equal(refused.ok, false);
  if (!refused.ok) {
    assert.match(refused.reason, /belegt/);
  }
});

test("the catalogue is searched by the editor", () => {
  const state = testState();
  const matches = searchSymbols(state, "Pause");

  assert.equal(matches.length, 1);
  assert.equal(matches[0]?.id, "cross.pause");
  assert.equal(matches[0]?.label, "Pause");
  assert.equal(findSymbol(state, "cross.pause")?.label, "Pause");
  assert.equal(findSymbol(state, "gibt.es.nicht"), null);
});
