import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CORE_INTENT_CONCEPTS,
  CORE_INTENT_IDS,
  CORE_INTENT_LABELS,
  CORE_INTENTS,
  coreIntentOfTile,
  hasAllCoreIntents,
  missingCoreIntents,
} from "../../src/core/core-intents.js";
import { createPilotBoards } from "../../src/core/seed.js";
import { ARTWORK_VERSION, variantId } from "../../src/symbols/artwork.js";
import type { Board, Tile } from "../../src/core/types.js";

/** A cell of a board; a concept makes the cell carry a symbol. */
function cell(id: string, label: string, conceptId?: string, row = 0, column = 0): Tile {
  return {
    id,
    label,
    position: { row, column },
    ...(conceptId === undefined
      ? {}
      : { artwork: { id: variantId(conceptId, "fill"), version: ARTWORK_VERSION } }),
  };
}

/** A board with the given cells. */
function boardWith(tiles: Tile[]): Board {
  return { id: "b1", title: "Tafel", locale: "de-AT", columns: 4, rows: 4, tiles, revision: 1 };
}

/** The four core cells with their symbols. */
function coreCells(): Tile[] {
  return [
    cell("K-01", "Nein", "cross.nein", 0, 0),
    cell("K-02", "Stopp", "cross.stopp", 0, 1),
    cell("K-03", "Hilfe", "cross.hilfe", 0, 2),
    cell("K-04", "Pause", "cross.pause", 0, 3),
  ];
}

test("the core intents have a stable id, a concept and a word each", () => {
  assert.deepEqual([...CORE_INTENTS], ["no", "stop", "help", "pause"]);
  assert.equal(CORE_INTENT_IDS.help, "core.intent.help");
  assert.equal(CORE_INTENT_CONCEPTS.help, "cross.hilfe");
  assert.equal(CORE_INTENT_LABELS.help, "Hilfe");
});

test("the symbol of a cell names the meaning and not the word (#33)", () => {
  const own = cell("K-03", "Ich brauche Hilfe", "cross.hilfe");
  assert.equal(coreIntentOfTile(own), "help");
});

test("a cell without a symbol falls back to the word of the pilot content", () => {
  assert.equal(coreIntentOfTile(cell("K-04", "Pause")), "pause");
});

test("a cell with another symbol carries no core intent", () => {
  assert.equal(coreIntentOfTile(cell("K-05", "Wasser", "situation.essen")), undefined);
});

test("the symbol of a cell decides, also against the word (#33)", () => {
  const other = cell("K-06", "Hilfe", "situation.essen");
  assert.equal(coreIntentOfTile(other), undefined, "the symbol names the meaning");
});

test("a board with the four core meanings offers all of them", () => {
  const board = boardWith(coreCells());
  assert.deepEqual(missingCoreIntents(board), []);
  assert.equal(hasAllCoreIntents(board), true);
});

test("a board without a core meaning names the missing one", () => {
  const board = boardWith(coreCells().slice(0, 2));
  assert.deepEqual(missingCoreIntents(board), ["help", "pause"]);
});

test("a hidden cell does not count, because it cannot be triggered", () => {
  const hidden = { ...coreCells()[2]!, hidden: true };
  const board = boardWith([...coreCells().slice(0, 2), hidden, coreCells()[3]!]);
  assert.deepEqual(missingCoreIntents(board), ["help"]);
});

test("the prepared boards of the pilot offer the four core meanings", () => {
  for (const board of createPilotBoards()) {
    assert.equal(hasAllCoreIntents(board), true, board.id + " offers every core meaning");
  }
});
