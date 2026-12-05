import assert from "node:assert/strict";
import { test } from "node:test";
import { INVENTORY_PATHS } from "../../src/data/inventory.js";
import { planReset } from "../../src/ui/reset.js";
import type { AppState, Board, Preferences, Routine, SymbolPack } from "../../src/core/types.js";

const preferences: Preferences = {
  locale: "de-AT",
  contentLocale: "de-AT",
  theme: "hell",
  protectedEditor: false,
};
const board: Board = {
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
const state: AppState = { boards: [board], routines: [routine], packs: [pack], preferences };

test("the plan names every data path of the current profile with class and retention", () => {
  const plan = planReset({ state });

  const planned = plan.paths.filter((path) => path.source === "inventory").map((path) => path.path);
  for (const entry of INVENTORY_PATHS) {
    assert.ok(planned.includes(entry.path), entry.path);
    const found = plan.paths.find((path) => path.path === entry.path && path.source === "inventory");
    assert.equal(found?.dataClass, entry.dataClass, entry.path);
    assert.equal(found?.retention, entry.retention, entry.path);
  }
});

test("the plan names the local store keys of the profile as well", () => {
  const plan = planReset({ state });

  const keys = plan.paths.filter((path) => path.source === "storage").map((path) => path.key);
  assert.ok(keys.includes("state"));
  assert.ok(keys.includes("settings"));
  assert.ok(keys.includes("state.snapshot"));
});

test("the plan names what would be deleted locally", () => {
  const plan = planReset({ state });

  assert.equal(plan.ok, true);
  assert.equal(plan.counts.boards, 1);
  assert.equal(plan.counts.routines, 1);
  assert.equal(plan.counts.packs, 1);
  assert.equal(plan.counts.settings, 1);
  assert.ok(plan.deletedPaths.includes("board"));
  assert.ok(plan.deletedPaths.includes("settings"));
  assert.deepEqual(plan.items.boards, ["Hauptseite"]);
  assert.deepEqual(plan.items.routines, ["Morgenroutine"]);
  assert.ok(plan.text.includes("Hauptseite"));
  assert.ok(plan.text.includes("1 Tafel"));
  assert.ok(plan.text.includes("1 Routine"));
  assert.ok(plan.text.includes("1 Symbolpaket"));
});

test("a protected editor refuses the reset with a German reason", () => {
  const protectedState: AppState = {
    ...state,
    preferences: { ...preferences, protectedEditor: true },
  };

  const plan = planReset({ state: protectedState });

  assert.equal(plan.ok, false);
  assert.ok(plan.reason !== null && plan.reason.includes("geschützt"));
  assert.ok(plan.refusalCondition.includes("Editor"));
});

test("the plan states that exported files stay untouched", () => {
  const plan = planReset({ state });

  const backupPath = plan.paths.find((path) => path.path === "backup");
  assert.equal(backupPath?.action, "keep");
  assert.ok(backupPath?.reason.includes("exportiert"));
  assert.ok(plan.keptPaths.includes("backup"));
  assert.ok(plan.text.includes("exportiert"));
  assert.ok(plan.text.includes("Diese Daten bleiben erhalten"));
});

test("the plan states that nothing leaves the device", () => {
  const plan = planReset({ state });

  assert.deepEqual(plan.leavesDevice, []);
  assert.ok(plan.text.includes("wird nichts übertragen"));
});

test("the plan offers the wording for a shared device", () => {
  const plan = planReset({ state, sharedDevice: true });

  assert.ok(plan.sharedDeviceNote.includes("zweite Person"));
  assert.ok(plan.text.includes("zweite Person"));
});

test("the plan changes nothing itself", () => {
  const before = JSON.stringify(state);

  planReset({ state });

  assert.equal(JSON.stringify(state), before);
});
