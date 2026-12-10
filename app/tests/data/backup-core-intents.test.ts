import assert from "node:assert/strict";
import { test } from "node:test";
import { restoreBackup } from "../../src/data/backup.js";
import { BACKUP_FORMAT_ID, BACKUP_FORMAT_VERSION } from "../../src/core/types.js";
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
function stateWith(boards: Board[]): AppState {
  return {
    boards,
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

/** A backup of the given boards. */
function backupOf(boards: Board[]): unknown {
  return {
    format: BACKUP_FORMAT_ID,
    version: BACKUP_FORMAT_VERSION,
    scope: "board",
    createdAt: "2026-12-08T09:00:00.000Z",
    name: "phaircom-board-v1-2026-12-08",
    items: { boards, routines: [], packs: [] },
  };
}

test("a restore does not take over a board without the core meanings (#33)", () => {
  const current = stateWith([coreBoard("b1", "Tafel 1")]);

  const result = restoreBackup(backupOf([partialBoard("b2", "Tafel 2")]), current);

  assert.equal(result.ok, true);
  assert.equal(result.state.boards.length, 1, "the board without the core meanings is not added");
  assert.equal(result.report.coreRefused.length, 1);
  assert.equal(result.report.coreRefused[0]?.id, "b2");
  assert.deepEqual(result.report.coreRefused[0]?.missing, ["stop", "help", "pause"]);
});

test("a restore keeps the board of the installation when the backup is partial (#33)", () => {
  const current = stateWith([coreBoard("b1", "Tafel 1")]);

  const result = restoreBackup(backupOf([partialBoard("b1", "Andere Fassung")]), current, {
    conflict: "replace",
  });

  assert.equal(result.ok, true);
  assert.equal(result.state.boards[0]?.title, "Tafel 1", "the board of the person stays");
  assert.equal(result.report.replaced.length, 0);
  assert.equal(result.report.coreRefused[0]?.id, "b1");
});

test("a restore takes over a board that offers the core meanings", () => {
  const current = stateWith([coreBoard("b1", "Tafel 1")]);

  const result = restoreBackup(backupOf([coreBoard("b1", "Andere Fassung")]), current, {
    conflict: "replace",
  });

  assert.equal(result.ok, true);
  assert.equal(result.state.boards[0]?.title, "Andere Fassung");
  assert.equal(result.report.coreRefused.length, 0);
  assert.ok(result.report.replaced.includes("b1"));
});
