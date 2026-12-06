import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BoardError,
  addTile,
  createBoard,
  hasAllCoreUtterances,
  hasReturnPathToHome,
  hideTile,
  homeBoardId,
  missingCoreUtterances,
  removeTile,
  replaceTile,
  resolveReturnPath,
  resolveReturnPathTo,
  showTile,
  slotId,
  slotPosition,
} from "../../src/core/board.js";
import type { AppState, Board, Preferences, Tile } from "../../src/core/types.js";

const preferences: Preferences = {
  locale: "de-AT",
  contentLocale: "de-AT",
  theme: "hell",
  protectedEditor: false,
};

function boardWithFourTiles(): Board {
  return createBoard({
    id: "board.test",
    title: "Test",
    locale: "de-AT",
    columns: 4,
    rows: 4,
    tiles: [
      { label: "Nein" },
      { label: "Stopp" },
      { label: "Hilfe" },
      { label: "Pause" },
    ],
  });
}

function tileAt(board: Board, index: number): Tile {
  const tile = board.tiles[index];
  assert.ok(tile !== undefined, `tile at index ${index} is missing`);
  return tile;
}

test("slot ids are derived from row and column in a fixed order (COM-02)", () => {
  assert.equal(slotId(0, 0, 4), "K-01");
  assert.equal(slotId(0, 3, 4), "K-04");
  assert.equal(slotId(1, 0, 4), "K-05");
  assert.equal(slotId(3, 3, 4), "K-16");
  assert.deepEqual(slotPosition("K-01", 4, 4), { row: 0, column: 0 });
  assert.deepEqual(slotPosition("K-16", 4, 4), { row: 3, column: 3 });
  assert.deepEqual(slotPosition("K-05", 4, 4), { row: 1, column: 0 });
});

test("adding a tile keeps the id, the position and the order of the existing tiles (COM-02, COM-05)", () => {
  const before = boardWithFourTiles();
  const snapshot = structuredClone(before);
  const after = addTile(before, { label: "Danke" });

  assert.equal(after.tiles.length, 5);
  for (const original of before.tiles) {
    const kept = after.tiles.find((tile) => tile.id === original.id);
    assert.ok(kept !== undefined, `tile ${original.id} disappeared`);
    assert.deepEqual(kept.position, original.position);
  }
  assert.deepEqual(
    after.tiles.map((tile) => tile.id),
    ["K-01", "K-02", "K-03", "K-04", "K-05"],
  );
  assert.deepEqual(before, snapshot, "the input board must not be mutated");
});

test("hiding, showing and replacing keep every other cell in place (COM-02)", () => {
  const board = boardWithFourTiles();
  const hidden = hideTile(board, "K-02");
  const shown = showTile(hidden, "K-02");
  const replaced = replaceTile(shown, "K-03", { label: "Hilfe!" });

  for (const step of [hidden, shown, replaced]) {
    assert.deepEqual(
      step.tiles.map((tile) => tile.id),
      ["K-01", "K-02", "K-03", "K-04"],
    );
    assert.deepEqual(
      step.tiles.map((tile) => `${tile.id}:${tile.position.row}.${tile.position.column}`),
      ["K-01:0.0", "K-02:0.1", "K-03:0.2", "K-04:0.3"],
    );
  }
  assert.equal(tileAt(hidden, 1).hidden, true);
  assert.equal(tileAt(shown, 1).hidden, false);
  assert.equal(tileAt(replaced, 2).label, "Hilfe!");
  assert.deepEqual(tileAt(replaced, 2).position, { row: 0, column: 2 });
});

test("a changed cell keeps the board it opens (COM-02, COM-05)", () => {
  const board = createBoard({
    id: "board.test",
    title: "Testbrett",
    locale: "de-AT",
    columns: 4,
    rows: 4,
    tiles: [
      { label: "Nein", position: { row: 0, column: 0 } },
      { label: "Auswahl", position: { row: 0, column: 1 }, destinationBoardId: "board.auswahl" },
    ],
  });

  const renamed = replaceTile(board, "K-02", { label: "Auswahl" });
  assert.equal(
    renamed.tiles.find((tile) => tile.id === "K-02")?.destinationBoardId,
    "board.auswahl",
    "the destination survives a change of the text",
  );
  const withArtwork = replaceTile(board, "K-02", {
    label: "Auswahl",
    artwork: { id: "art.phaircom.situation.jause.fill", version: "1.0.0" },
  });
  assert.equal(
    withArtwork.tiles.find((tile) => tile.id === "K-02")?.destinationBoardId,
    "board.auswahl",
    "the destination survives a new symbol",
  );
});

test("removing a tile keeps the order of the remaining tiles (COM-02)", () => {
  const board = boardWithFourTiles();
  const after = removeTile(board, "K-02");

  assert.deepEqual(
    after.tiles.map((tile) => tile.id),
    ["K-01", "K-03", "K-04"],
  );
  assert.deepEqual(tileAt(after, 1).position, { row: 0, column: 2 });
});

test("the tile list is never sorted, compacted or reordered (COM-02)", () => {
  const board = createBoard({
    id: "board.order",
    title: "Ordnung",
    locale: "de-AT",
    columns: 4,
    rows: 4,
    tiles: [{ label: "Zebra" }, { label: "Apfel" }, { label: "Banane" }],
  });

  const after = addTile(board, { label: "Ameise" });

  assert.deepEqual(
    after.tiles.map((tile) => tile.label),
    ["Zebra", "Apfel", "Banane", "Ameise"],
  );
  assert.deepEqual(
    after.tiles.map((tile) => tile.id),
    ["K-01", "K-02", "K-03", "K-04"],
  );
});

test("every deliberate change increases the revision by one (COM-02)", () => {
  const board = boardWithFourTiles();
  const hidden = hideTile(board, "K-01");
  const singleChanges = [
    addTile(board, { label: "Danke" }),
    hidden,
    replaceTile(board, "K-01", { label: "Nein!" }),
    removeTile(board, "K-04"),
  ];

  for (const change of singleChanges) {
    assert.equal(change.revision, board.revision + 1);
  }
  assert.equal(showTile(hidden, "K-01").revision, board.revision + 2);
  assert.equal(board.revision, 0, "the input board keeps its revision");
});

test("the missing core utterances are reported (COM-01)", () => {
  const board = boardWithFourTiles();
  assert.deepEqual(missingCoreUtterances(board), []);

  const withoutHilfe = removeTile(board, "K-03");
  assert.deepEqual(missingCoreUtterances(withoutHilfe), ["Hilfe"]);
  assert.equal(hasAllCoreUtterances(board), true);
  assert.equal(hasAllCoreUtterances(withoutHilfe), false);

  const hiddenHilfe = hideTile(board, "K-03");
  assert.deepEqual(missingCoreUtterances(hiddenHilfe), ["Hilfe"]);
});

test("the return path to the home board resolves (GEN-04)", () => {
  const home = createBoard({ id: "board.home", title: "Start", locale: "de-AT", columns: 4, rows: 4 });
  const sub = createBoard({
    id: "board.sub",
    title: "Mehr",
    locale: "de-AT",
    columns: 4,
    rows: 4,
    tiles: [{ label: "Zurück", destinationBoardId: "board.home" }],
  });
  const state: AppState = { boards: [home, sub], routines: [], packs: [], preferences };

  assert.equal(homeBoardId(state), "board.home");
  assert.equal(resolveReturnPath(sub, state), "board.home");
  assert.equal(resolveReturnPathTo(home, "board.home"), "board.home");
  assert.equal(hasReturnPathToHome(sub, "board.home"), true);
  assert.equal(hasReturnPathToHome(home, "board.home"), true);
});

test("a failed edit leaves the return path intact (GEN-04)", () => {
  const home = createBoard({ id: "board.home", title: "Start", locale: "de-AT", columns: 4, rows: 4 });
  const sub = createBoard({
    id: "board.sub",
    title: "Mehr",
    locale: "de-AT",
    columns: 4,
    rows: 4,
    tiles: [{ label: "Zurück", destinationBoardId: "board.home" }],
  });
  const state: AppState = { boards: [home, sub], routines: [], packs: [], preferences };

  assert.throws(() => replaceTile(sub, "K-01", { label: "  " }), BoardError);
  assert.equal(resolveReturnPath(sub, state), "board.home");
});

test("an invalid cell or an occupied cell is rejected (negative case)", () => {
  assert.throws(() => slotId(0, 4, 4), BoardError);
  assert.throws(() => slotId(-1, 0, 4), BoardError);
  assert.throws(() => slotPosition("X-01", 4, 4), BoardError);
  assert.throws(() => slotPosition("K-17", 4, 4), BoardError);

  const board = boardWithFourTiles();
  assert.throws(() => addTile(board, { label: "Danke", position: { row: 0, column: 0 } }), BoardError);
  assert.throws(() => addTile(board, { label: "   " }), BoardError);
});

test("a full board, an unknown tile and a hidden tile are rejected (negative case)", () => {
  const full = createBoard({
    id: "board.full",
    title: "Voll",
    locale: "de-AT",
    columns: 2,
    rows: 2,
    tiles: [{ label: "a" }, { label: "b" }, { label: "c" }, { label: "d" }],
  });

  assert.throws(() => addTile(full, { label: "e" }), BoardError);
  assert.throws(() => hideTile(full, "K-05"), BoardError);
  assert.throws(() => showTile(full, "K-01"), BoardError);
  assert.throws(() => removeTile(full, "K-05"), BoardError);
  assert.throws(() => replaceTile(full, "K-05", { label: "e" }), BoardError);
  assert.throws(() => hideTile(hideTile(full, "K-01"), "K-01"), BoardError);
});

test("a board without a way home and a state without boards are rejected (negative case)", () => {
  const orphan = createBoard({
    id: "board.orphan",
    title: "Verwaist",
    locale: "de-AT",
    columns: 4,
    rows: 4,
    tiles: [{ label: "Weiter" }],
  });
  const emptyState: AppState = { boards: [], routines: [], packs: [], preferences };

  assert.equal(homeBoardId(emptyState), null);
  assert.throws(() => resolveReturnPathTo(orphan, "board.home"), BoardError);
  assert.throws(() => resolveReturnPath(orphan, emptyState), BoardError);
});
