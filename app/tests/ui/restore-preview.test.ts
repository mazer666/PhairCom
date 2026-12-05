import assert from "node:assert/strict";
import { test } from "node:test";
import { createBackup, inspectBackup } from "../../src/data/backup.js";
import {
  PREVIOUS_VERSION_NOTE,
  describeRestoreDecision,
  restorePreview,
} from "../../src/ui/restore-preview.js";
import type { AppState, Board, Preferences, Routine, SymbolPack } from "../../src/core/types.js";

const preferences: Preferences = {
  locale: "de-AT",
  contentLocale: "de-AT",
  theme: "hell",
  protectedEditor: false,
};
const boardOne: Board = {
  id: "b1",
  title: "Hauptseite",
  locale: "de-AT",
  columns: 2,
  rows: 2,
  tiles: [{ id: "b1-t1", label: "Hilfe", speechText: "Hilfe bitte", position: { row: 0, column: 0 } }],
  revision: 1,
};
const routine: Routine = {
  id: "r1",
  title: "Morgenroutine",
  locale: "de-AT",
  steps: [{ id: "r1-s1", text: "Aufstehen" }],
  revision: 1,
};
const pack: SymbolPack = {
  id: "pack-1",
  version: "1.0.0",
  locale: "de-AT",
  concepts: [{ id: "c1", label: "Hilfe" }],
};
const state: AppState = { boards: [boardOne], routines: [routine], packs: [pack], preferences };
const now = new Date("2026-12-05T09:00:00.000Z");
const envelope = createBackup(state, { scope: "full", now });

test("the preview names scope, name and the content of the backup", () => {
  const preview = restorePreview(inspectBackup(envelope, state), state);

  assert.equal(preview.ok, true);
  assert.equal(preview.scope, "full");
  assert.equal(preview.name, "phaircom-full-v1-2026-12-05");
  assert.equal(preview.counts?.boards, 1);
  assert.equal(preview.counts?.routines, 1);
  assert.equal(preview.counts?.packs, 1);
  assert.equal(preview.counts?.settings, 1);
  assert.ok(preview.contents.includes("vollständige Sicherung"));
  assert.ok(preview.contents.includes("phaircom-full-v1-2026-12-05"));
  assert.ok(preview.contents.includes("1 Tafel"));
  assert.ok(preview.contents.includes("1 Routine"));
  assert.ok(preview.contents.includes("1 Symbolpaket"));
  assert.ok(preview.contents.includes("die Einstellungen"));
});

test("a backup without conflicts names no replacement", () => {
  const empty: AppState = { boards: [], routines: [], packs: [], preferences };
  const boardOnly = createBackup(state, { scope: "board", boardIds: ["b1"], now });

  const preview = restorePreview(inspectBackup(boardOnly, empty), empty);

  assert.equal(preview.ok, true);
  assert.deepEqual(preview.replacements, []);
  assert.deepEqual(preview.replacementLines, []);
  assert.ok(preview.decisionText.includes("Diese Sicherung ersetzt nichts"));
});

test("a backup with conflicts names every item it would replace, by title", () => {
  const preview = restorePreview(inspectBackup(envelope, state), state);

  assert.equal(preview.replacements.length, 4);
  const labels = preview.replacements.map((entry) => entry.label);
  assert.ok(labels.some((label) => label.includes("Hauptseite")));
  assert.ok(labels.some((label) => label.includes("Morgenroutine")));
  assert.ok(labels.some((label) => label.includes("Einstellungen")));
  assert.equal(preview.replacementLines.length, 4);
  for (const line of preview.replacementLines) {
    assert.ok(line.startsWith("Würde ersetzt: "));
  }
});

test("cancelling changes nothing and is always available", () => {
  const preview = restorePreview(inspectBackup(envelope, state), state);
  const decision = describeRestoreDecision(preview, "cancel");

  assert.equal(decision.changesNothing, true);
  assert.deepEqual(decision.replacedItems, []);
  assert.ok(preview.options.some((option) => option.id === "cancel"));
});

test("the default keeps everything that exists", () => {
  const preview = restorePreview(inspectBackup(envelope, state), state);
  const decision = describeRestoreDecision(preview, preview.defaultDecision);

  assert.equal(preview.defaultDecision, "keep-existing");
  assert.equal(decision.keepsExisting, true);
  assert.deepEqual(decision.replacedItems, []);
});

test("replacing names the items and states that the previous version stays available", () => {
  const preview = restorePreview(inspectBackup(envelope, state), state);
  const decision = describeRestoreDecision(preview, "replace");

  assert.equal(decision.replacedItems.length, 4);
  assert.ok(decision.effect.includes("Hauptseite"));
  assert.equal(preview.previousVersionNote, PREVIOUS_VERSION_NOTE);
  assert.ok(preview.previousVersionNote.includes("vorherige Fassung"));
});

test("an unreadable backup is refused with a German reason", () => {
  const inspection = inspectBackup({ format: "other.tool" }, state);

  const preview = restorePreview(inspection, state);

  assert.equal(inspection.ok, false);
  assert.equal(preview.ok, false);
  assert.ok(preview.reason !== null && preview.reason.length > 0);
  assert.deepEqual(preview.replacements, []);
  assert.deepEqual(preview.options.map((option) => option.id), ["cancel"]);
});

test("a backup of another scope than the installation is warned about", () => {
  const withoutPacks: AppState = { boards: [boardOne], routines: [routine], packs: [], preferences };

  const preview = restorePreview(inspectBackup(envelope, withoutPacks), withoutPacks);

  assert.ok(preview.scopeWarning !== null);
  assert.ok(preview.scopeWarning.includes("Symbolpaket"));
});

test("a narrow backup states that the rest of the installation stays untouched", () => {
  const boardOnly = createBackup(state, { scope: "board", boardIds: ["b1"], now });

  const preview = restorePreview(inspectBackup(boardOnly, state), state);

  assert.ok(preview.coverageNote !== null);
  assert.ok(preview.coverageNote.includes("Routine"));
});

test("the preview reads the state and never changes it", () => {
  const before = JSON.stringify(state);

  restorePreview(inspectBackup(envelope, state), state);

  assert.equal(JSON.stringify(state), before);
});
