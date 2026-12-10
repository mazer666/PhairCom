import assert from "node:assert/strict";
import { test } from "node:test";
import { applyObzPlan } from "../../src/exchange/obf/index.js";
import { adoptPackage, exportBoard } from "../../src/exchange/index.js";
import { ARTWORK_VERSION, variantId } from "../../src/symbols/artwork.js";
import type { AppState, Board, Tile } from "../../src/core/types.js";

/** A cell with the symbol of a core intent. */
function coreCell(id: string, label: string, conceptId: string, column: number): Tile {
  return {
    id,
    label,
    artwork: { id: variantId(conceptId, "fill"), version: ARTWORK_VERSION },
    position: { row: 0, column },
  };
}

/** A board with the four core meanings. */
function coreBoard(id: string, title: string): Board {
  return {
    id,
    title,
    locale: "de-AT",
    columns: 4,
    rows: 1,
    revision: 1,
    tiles: [
      coreCell(id + "-1", "Nein", "cross.nein", 0),
      coreCell(id + "-2", "Stopp", "cross.stopp", 1),
      coreCell(id + "-3", "Hilfe", "cross.hilfe", 2),
      coreCell(id + "-4", "Pause", "cross.pause", 3),
    ],
  };
}

/** A board without a core meaning. */
function partialBoard(id: string, title: string): Board {
  return {
    id,
    title,
    locale: "de-AT",
    columns: 4,
    rows: 1,
    revision: 1,
    tiles: [coreCell(id + "-1", "Nein", "cross.nein", 0)],
  };
}

/** The state of the installation. */
function emptyState(): AppState {
  return {
    boards: [],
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

test("an import does not take over a board without the core meanings (#33)", () => {
  const application = applyObzPlan(emptyState(), [partialBoard("b2", "Tafel 2")]);

  assert.equal(application.state.boards.length, 0, "the board stays out of the state");
  assert.equal(application.refused.length, 1);
  assert.equal(application.refused[0]?.id, "b2");
  assert.deepEqual(application.refused[0]?.missing, ["stop", "help", "pause"]);
});

test("an import takes over a board that offers the core meanings", () => {
  const application = applyObzPlan(emptyState(), [coreBoard("b1", "Tafel 1")]);

  assert.equal(application.state.boards.length, 1);
  assert.equal(application.refused.length, 0);
});

test("a package of a board without the core meanings is refused (#33)", () => {
  const result = adoptPackage(emptyState(), exportBoard(partialBoard("b2", "Tafel 2")));

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.match(result.reason, /Kern-Aussagen/, "the reason names the rule");
  }
  assert.deepEqual(emptyState().boards, []);
});

test("a package of a board with the core meanings is taken over", () => {
  const result = adoptPackage(emptyState(), exportBoard(coreBoard("b1", "Tafel 1")));

  assert.equal(result.ok, true);
});
