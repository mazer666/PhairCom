import assert from "node:assert/strict";
import { test } from "node:test";
import type { AppState } from "../../src/core/types.js";
import {
  DEFAULT_NAMESPACE,
  INVENTORY_PATHS,
  RETENTION_SESSION_ONLY,
  RETENTION_UNTIL_DELETED,
  describeExportBoundary,
  describeKey,
  ownsKey,
  storageKeyNames,
} from "../../src/data/inventory.js";
import { LocalStateStorage } from "../../src/data/storage.js";
import { MemoryKeyValueStore } from "../../src/data/memory-store.js";

const state: AppState = {
  boards: [
    {
      id: "b1",
      title: "Tafel 1",
      locale: "de-AT",
      columns: 2,
      rows: 2,
      tiles: [
        { id: "b1-t1", label: "Hilfe", speechText: "Hilfe bitte", position: { row: 0, column: 0 } },
        { id: "b1-t2", label: "Pause", position: { row: 0, column: 1 } },
      ],
      revision: 1,
    },
  ],
  routines: [
    {
      id: "r1",
      title: "Routine 1",
      locale: "de-AT",
      steps: [{ id: "r1-s1", text: "Start" }],
      revision: 1,
    },
  ],
  packs: [{ id: "pack-1", version: "1.0.0", locale: "de-AT", concepts: [{ id: "c1", label: "Hilfe" }] }],
  preferences: {
    locale: "de-AT",
    contentLocale: "de-AT",
    theme: "hell",
    protectedEditor: false,
  },
};

test("every inventory path names a data class, a purpose and a retention", () => {
  const paths = INVENTORY_PATHS.map((entry) => entry.path);

  for (const entry of INVENTORY_PATHS) {
    assert.ok(entry.dataClass.length > 0, `${entry.path} needs a data class`);
    assert.ok(entry.purpose.length > 0, `${entry.path} needs a purpose`);
    assert.ok(entry.retention.length > 0, `${entry.path} needs a retention`);
    assert.ok(entry.contents.length > 0, `${entry.path} needs a description`);
  }
  assert.deepEqual(paths.sort(), [
    "backup",
    "board",
    "cache",
    "live-utterance",
    "session",
    "settings",
    "tile-speech-text",
  ]);
});

test("user data is kept until the user deletes it and a live utterance only for the session", () => {
  const board = INVENTORY_PATHS.find((entry) => entry.path === "board");
  const speech = INVENTORY_PATHS.find((entry) => entry.path === "tile-speech-text");
  const utterance = INVENTORY_PATHS.find((entry) => entry.path === "live-utterance");

  assert.equal(board?.retention, RETENTION_UNTIL_DELETED);
  assert.equal(speech?.retention, RETENTION_UNTIL_DELETED);
  assert.equal(board?.dataClass, "user-data");
  assert.equal(utterance?.retention, RETENTION_SESSION_ONLY);
  assert.equal(utterance?.dataClass, "session");
});

test("every key of the storage layer is described in the inventory", () => {
  const keys = storageKeyNames();
  const store = new MemoryKeyValueStore();
  const storage = new LocalStateStorage(store);
  storage.write(state);

  for (const key of [keys.state, keys.snapshot, keys.pending, keys.settings]) {
    const described = describeKey(key);
    assert.notEqual(described, null, `${key} needs a description`);
    assert.ok(described && described.purpose.length > 0 && described.retention.length > 0);
  }
  assert.equal(describeKey(`${keys.backupPrefix}2026-12-05`)?.dataClass, "backup");
  assert.equal(describeKey(`${keys.cachePrefix}voices`)?.dataClass, "cache");
  assert.equal(describeKey(`${keys.sessionPrefix}utterance`)?.dataClass, "session");
});

test("a key that the app does not own is not described as app data", () => {
  assert.equal(describeKey("other.app.key"), null);
  assert.equal(describeKey("phaircom.unknown"), null);
  assert.equal(ownsKey("other.app.key"), false);
  assert.equal(ownsKey(`${DEFAULT_NAMESPACE}state`), true);
});

test("the export boundary names the content that leaves the app and what stays inside", () => {
  const boundary = describeExportBoundary(state);

  assert.equal(boundary.counts.boards, 1);
  assert.equal(boundary.counts.tiles, 2);
  assert.equal(boundary.counts.routines, 1);
  assert.equal(boundary.counts.concepts, 1);
  assert.ok(boundary.includes.some((entry) => entry.includes("Tafeln")));
  assert.ok(boundary.excludes.some((entry) => entry.includes("Live-Aussprache")));
  assert.ok(boundary.excludes.some((entry) => entry.includes("Sprachverlauf")));
  assert.ok(boundary.excludes.some((entry) => entry.includes("Telemetrie")));
  assert.ok(boundary.summary.includes("Tafeln"));
});
