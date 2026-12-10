import assert from "node:assert/strict";
import { test } from "node:test";
import { BACKUP_FORMAT_ID, BACKUP_FORMAT_VERSION } from "../../src/core/types.js";
import type { AppState, Board, Preferences, Routine, SymbolPack, Tile } from "../../src/core/types.js";
import {
  backupName,
  countItems,
  createBackup,
  inspectBackup,
  parseBackup,
  restoreBackup,
} from "../../src/data/backup.js";

const preferences: Preferences = {
  locale: "de-AT",
  contentLocale: "de-AT",
  theme: "hell",
  protectedEditor: false,
};
/**
 * The cells of the core intents.
 *
 * Every board of the installation offers the four core intents, so a board
 * of a test carries them as well (COM-01, #33).
 */
const coreTiles: Tile[] = [
  { id: "b1-core-1", label: "Nein", position: { row: 1, column: 0 } },
  { id: "b1-core-2", label: "Stopp", position: { row: 1, column: 1 } },
  { id: "b1-core-3", label: "Hilfe", position: { row: 1, column: 2 } },
  { id: "b1-core-4", label: "Pause", position: { row: 1, column: 3 } },
];

const boardOne: Board = {
  id: "b1",
  title: "Tafel 1",
  locale: "de-AT",
  columns: 4,
  rows: 2,
  tiles: [
    { id: "b1-t1", label: "Hilfe", speechText: "Hilfe bitte", position: { row: 0, column: 0 } },
    ...coreTiles,
  ],
  revision: 1,
};
const boardTwo: Board = { ...boardOne, id: "b2", title: "Tafel 2" };
const routine: Routine = {
  id: "r1",
  title: "Routine 1",
  locale: "de-AT",
  steps: [{ id: "r1-s1", text: "Start" }],
  revision: 1,
};
const pack: SymbolPack = {
  id: "pack-1",
  version: "1.0.0",
  locale: "de-AT",
  concepts: [{ id: "c1", label: "Hilfe" }],
};
const state: AppState = { boards: [boardOne, boardTwo], routines: [routine], packs: [pack], preferences };
const now = new Date("2026-12-05T09:00:00.000Z");

test("a full backup carries the format, the version, the name and the item count", () => {
  const envelope = createBackup(state, { scope: "full", now });

  assert.equal(envelope.format, BACKUP_FORMAT_ID);
  assert.equal(envelope.version, BACKUP_FORMAT_VERSION);
  assert.equal(envelope.scope, "full");
  assert.equal(envelope.name, "phaircom-full-v1-2026-12-05");
  assert.equal(envelope.name, backupName("full", now));
  assert.equal(countItems(envelope), 5);
  assert.equal(envelope.items.boards.length, 2);
  assert.equal(envelope.items.routines.length, 1);
  assert.equal(envelope.items.packs.length, 1);
  assert.equal(envelope.items.settings?.theme, "hell");
});

test("the envelope contains no live utterance and no speech history", () => {
  const envelope = createBackup(state, { scope: "full", now });
  const serialised = JSON.stringify(envelope);

  assert.deepEqual(Object.keys(envelope.items).sort(), ["boards", "packs", "routines", "settings"]);
  assert.equal(serialised.includes("utterance"), false);
  assert.equal(serialised.includes("history"), false);
});

test("a board scope contains only the selected boards", () => {
  const envelope = createBackup(state, { scope: "board", boardIds: ["b2"], now });

  assert.equal(envelope.name, "phaircom-board-v1-2026-12-05");
  assert.equal(envelope.items.boards.length, 1);
  assert.equal(envelope.items.boards[0]?.id, "b2");
  assert.equal(envelope.items.routines.length, 0);
  assert.equal(envelope.items.packs.length, 0);
  assert.equal(envelope.items.settings, undefined);
});

test("the inspection reports scope, item count and the conflicts without changing the state", () => {
  const envelope = createBackup(state, { scope: "full", now });
  const before = JSON.stringify(state);

  const inspection = inspectBackup(envelope, state);

  assert.equal(inspection.ok, true);
  assert.equal(inspection.scope, "full");
  assert.equal(inspection.itemCount, 5);
  assert.equal(inspection.counts?.boards, 2);
  assert.equal(inspection.conflicts.length, 5);
  assert.ok(inspection.conflicts.some((conflict) => conflict.kind === "board" && conflict.id === "b1"));
  assert.ok(inspection.wouldReplace.some((entry) => entry.includes("Tafel 1")));
  assert.equal(JSON.stringify(state), before);
});

test("the inspection rejects a backup of an unknown version", () => {
  const envelope = { ...createBackup(state, { scope: "full", now }), version: 99 };

  const inspection = inspectBackup(envelope, state);

  assert.equal(inspection.ok, false);
  assert.ok(inspection.reason && inspection.reason.length > 0);
});

test("a file with an unknown format or a forbidden field is rejected with a reason", () => {
  const unknown = parseBackup(JSON.stringify({ format: "other.tool", version: 1, scope: "full", items: {} }));
  assert.equal(unknown.ok, false);
  assert.ok(!unknown.ok && unknown.reason.length > 0);

  const forbidden = parseBackup(
    JSON.stringify({ format: BACKUP_FORMAT_ID, version: BACKUP_FORMAT_VERSION, scope: "full", items: { boards: [], routines: [], packs: [], history: [] } }),
  );
  assert.equal(forbidden.ok, false);
  assert.ok(!forbidden.ok && forbidden.reason.includes("Sprachverlauf"));
});

test("the restore keeps an existing board by default and reports what would be replaced", () => {
  const envelope = createBackup(state, { scope: "full", now });
  const current: AppState = { ...state, boards: [{ ...boardOne, title: "Tafel 1 lokal" }] };

  const result = restoreBackup(envelope, current);

  assert.equal(result.ok, true);
  assert.equal(result.state.boards.find((item) => item.id === "b1")?.title, "Tafel 1 lokal");
  assert.ok(result.report.kept.includes("b1"));
  assert.equal(result.report.replaced.length, 0);
  assert.ok(result.report.conflicts.some((conflict) => conflict.kind === "board" && conflict.id === "b1"));
});

test("the restore replaces a board only with an explicit decision and keeps the previous version", () => {
  const envelope = createBackup(state, { scope: "full", now });
  const current: AppState = { ...state, boards: [{ ...boardOne, title: "Tafel 1 lokal" }] };

  const result = restoreBackup(envelope, current, { conflict: "replace" });

  assert.equal(result.ok, true);
  assert.equal(result.state.boards.find((item) => item.id === "b1")?.title, "Tafel 1");
  assert.ok(result.report.replaced.includes("b1"));
  const previous = result.state.boards.find((item) => item.id === "b1-previous");
  assert.equal(previous?.title, "Tafel 1 lokal (vorherige Fassung)");
  assert.equal(result.report.previousVersions[0]?.previousId, "b1-previous");
});

test("a damaged backup is rejected and the current state stays unchanged", () => {
  const current: AppState = { ...state, boards: [{ ...boardOne, title: "Tafel 1 lokal" }] };
  const before = JSON.stringify(current);

  const result = restoreBackup({ format: BACKUP_FORMAT_ID, version: 99, scope: "full" }, current);

  assert.equal(result.ok, false);
  assert.ok(result.reason && result.reason.length > 0);
  assert.equal(JSON.stringify(result.state), before);
});
