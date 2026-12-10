import assert from "node:assert/strict";
import { test } from "node:test";
import { createBoard } from "../../src/core/board.js";
import { missingCoreIntents } from "../../src/core/core-intents.js";
import { starterPack } from "../../src/symbols/starter-pack.js";
import { ARTWORK_VERSION, variantId } from "../../src/symbols/artwork.js";
import {
  addBoardCell,
  hideBoardCell,
  moveBoardCell,
  removeBoardCell,
  replaceBoardCell,
} from "../../src/ui/board-editor.js";
import type { BoardEditDone, BoardEditResult } from "../../src/ui/board-editor.js";
import type { AppState, Board } from "../../src/core/types.js";

const BOARD_ID = "board.test";

/**
 * A board with the four core cells and one free cell.
 *
 * The core cells carry their symbol, so the meaning is named by the symbol
 * and not by the German word (COM-01, #33).
 */
function testBoard(): Board {
  return createBoard({
    id: BOARD_ID,
    title: "Testbrett",
    locale: "de-AT",
    columns: 4,
    rows: 4,
    tiles: [
      {
        label: "Nein",
        artwork: { id: variantId("cross.nein", "fill"), version: ARTWORK_VERSION },
        position: { row: 0, column: 0 },
      },
      {
        label: "Stopp",
        artwork: { id: variantId("cross.stopp", "fill"), version: ARTWORK_VERSION },
        position: { row: 0, column: 1 },
      },
      {
        label: "Hilfe",
        artwork: { id: variantId("cross.hilfe", "fill"), version: ARTWORK_VERSION },
        position: { row: 0, column: 2 },
      },
      {
        label: "Pause",
        artwork: { id: variantId("cross.pause", "fill"), version: ARTWORK_VERSION },
        position: { row: 0, column: 3 },
      },
      { label: "Ja", position: { row: 1, column: 0 } },
    ],
  });
}

/**
 * A board whose core cells carry no symbol.
 *
 * On such a board the word of the pilot content names the meaning, so a
 * change of the word would take the meaning away (#33).
 */
function textBoard(): Board {
  return createBoard({
    id: "board.text",
    title: "Textbrett",
    locale: "de-AT",
    columns: 4,
    rows: 2,
    tiles: [
      { label: "Nein", position: { row: 0, column: 0 } },
      { label: "Stopp", position: { row: 0, column: 1 } },
      { label: "Hilfe", position: { row: 0, column: 2 } },
      { label: "Pause", position: { row: 0, column: 3 } },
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

test("a change of the symbol that would take a core meaning away is refused (#33)", () => {
  const state = testState();
  const result = replaceBoardCell(state, BOARD_ID, "K-03", { symbolId: "situation.essen" });

  assert.equal(result.ok, false);
  if (result.ok) {
    return;
  }
  assert.match(result.reason, /Hilfe/, "the reason names the core meaning");
});

test("a wording change on a core cell keeps the meaning (#33)", () => {
  const state = testState();
  const result = replaceBoardCell(state, BOARD_ID, "K-03", { label: "Ich brauche Hilfe" });

  expectOk(result);
  assert.deepEqual(missingCoreIntents(result.state.boards[0]!), [], "every core meaning stays");
  const tile = result.state.boards[0]!.tiles.find((entry) => entry.id === "K-03");
  assert.equal(tile?.label, "Ich brauche Hilfe");
  assert.ok(tile?.artwork !== undefined, "the symbol stays with the cell");
});

test("a wording change on a cell without a symbol is refused and offers a new cell", () => {
  const state: AppState = { ...testState(), boards: [textBoard()] };
  const result = replaceBoardCell(state, "board.text", "K-03", {
    label: "Wasser",
    speechText: "Wasser",
  });

  assert.equal(result.ok, false);
  if (result.ok) {
    return;
  }
  assert.match(result.reason, /Hilfe/, "the reason names the core meaning");
  assert.equal(result.alternative?.kind, "add-cell", "the refusal offers a way out");
  assert.match(result.alternative?.question ?? "", /neue Zelle/);
});

test("the draft of the person survives the refusal", () => {
  const state: AppState = { ...testState(), boards: [textBoard()] };
  const before = JSON.stringify(state);
  replaceBoardCell(state, "board.text", "K-03", { label: "Wasser", speechText: "Wasser" });
  assert.equal(JSON.stringify(state), before, "the state stays as it was");
});

test("hiding and removing a core cell are refused", () => {
  const state = testState();
  const hidden = hideBoardCell(state, BOARD_ID, "K-03");
  const removed = removeBoardCell(state, BOARD_ID, "K-03", { confirmed: true });

  assert.equal(hidden.ok, false);
  assert.equal(removed.ok, false);
  if (!hidden.ok && !removed.ok) {
    assert.match(hidden.reason, /Hilfe/);
    assert.match(removed.reason, /Hilfe/);
  }
});

test("a move keeps every core meaning on the board", () => {
  const state = testState();
  const result = moveBoardCell(state, BOARD_ID, "K-03", { row: 1, column: 1 });

  expectOk(result);
  assert.deepEqual(missingCoreIntents(result.state.boards[0]!), []);
});

test("a new cell with the draft keeps the core cell (#33)", () => {
  const state = testState();
  const result = addBoardCell(state, BOARD_ID, { label: "Wasser" });

  expectOk(result);
  const board = result.state.boards[0]!;
  assert.deepEqual(missingCoreIntents(board), [], "every core meaning stays");
  assert.ok(board.tiles.some((tile) => tile.label === "Wasser"), "the draft became a cell");
  assert.ok(board.tiles.some((tile) => tile.label === "Hilfe"), "the core cell stayed");
});
