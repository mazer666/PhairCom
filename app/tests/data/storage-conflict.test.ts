import assert from "node:assert/strict";
import { test } from "node:test";
import type { AppState, Board, Routine } from "../../src/core/types.js";
import { DEFAULT_PREFERENCES, LocalStateStorage } from "../../src/data/storage.js";
import {
  InterruptingKeyValueStore,
  MemoryKeyValueStore,
  QuotaExceededKeyValueStore,
} from "../../src/data/memory-store.js";
import { storageKeyNames } from "../../src/data/inventory.js";
import { createBackup, restoreBackup } from "../../src/data/backup.js";

const keys = storageKeyNames();

/**
 * A board of the test.
 *
 * Every board of the installation offers the four core intents, so a board
 * of a test carries them as well (COM-01, #33).
 */
function board(id: string, title: string, revision = 1): Board {
  const core = ["Nein", "Stopp", "Hilfe", "Pause"].map((label, index) => ({
    id: id + "-core-" + (index + 1),
    label,
    position: { row: 1, column: index },
  }));
  return {
    id,
    title,
    locale: "de-AT",
    columns: 4,
    rows: 2,
    tiles: [{ id: id + "-tile", label: title, position: { row: 0, column: 0 } }, ...core],
    revision,
  };
}

function routine(id: string, title: string, revision = 1): Routine {
  return {
    id,
    title,
    locale: "de-AT",
    steps: [{ id: `${id}-step`, text: title }],
    revision,
  };
}

function stateWith(boards: Board[], routines: Routine[] = []): AppState {
  return {
    boards,
    routines,
    packs: [],
    preferences: { ...DEFAULT_PREFERENCES },
  };
}

/** A store with a stored state, and two tabs that read it. */
function twoTabs(): {
  store: MemoryKeyValueStore;
  tabA: LocalStateStorage;
  tabB: LocalStateStorage;
} {
  const store = new MemoryKeyValueStore();
  new LocalStateStorage(store).write(stateWith([board("b1", "Tafel 1"), board("b2", "Tafel 2")], [routine("r1", "Routine 1")]));
  const tabA = new LocalStateStorage(store);
  const tabB = new LocalStateStorage(store);
  tabA.read();
  tabB.read();
  return { store, tabA, tabB };
}

test("a write carries the revision of the installation", () => {
  const store = new MemoryKeyValueStore();
  const storage = new LocalStateStorage(store);

  const first = storage.write(stateWith([board("b1", "Tafel 1")]));
  const second = storage.write(stateWith([board("b1", "Tafel 1")]));

  assert.equal(first.revision, 1);
  assert.equal(second.revision, 2);
  const stored = JSON.parse(store.get(keys.state) ?? "{}") as { revision?: number };
  assert.equal(stored.revision, 2);
});

test("two tabs that change independent records keep both saves", () => {
  const { store, tabA, tabB } = twoTabs();

  tabA.write(stateWith([board("b1", "Tafel 1 neu", 2), board("b2", "Tafel 2")], [routine("r1", "Routine 1")]));
  const result = tabB.write(stateWith([board("b1", "Tafel 1"), board("b2", "Tafel 2")], [routine("r1", "Routine 1 neu", 2)]));

  assert.equal(result.ok, true, "the second write is merged, not refused");
  const read = new LocalStateStorage(store).read();
  assert.equal(read?.boards[0]?.title, "Tafel 1 neu", "the change of the first tab survives");
  assert.equal(read?.routines[0]?.title, "Routine 1 neu", "the change of the second tab survives");
});

test("two tabs that change the same record are refused and the device keeps its data", () => {
  const { store, tabA, tabB } = twoTabs();

  tabA.write(stateWith([board("b1", "Tafel 1 aus A", 2), board("b2", "Tafel 2")], [routine("r1", "Routine 1")]));
  const result = tabB.write(stateWith([board("b1", "Tafel 1 aus B", 2), board("b2", "Tafel 2")], [routine("r1", "Routine 1")]));

  assert.equal(result.ok, false, "the write is refused");
  assert.ok(result.conflict, "the condition is named");
  assert.equal(result.conflict?.records[0]?.kind, "board");
  assert.equal(result.conflict?.records[0]?.title, "Tafel 1");
  assert.equal(result.conflict?.ownRevision, 1);
  assert.equal(result.conflict?.storedRevision, 2);
  const read = new LocalStateStorage(store).read();
  assert.equal(read?.boards[0]?.title, "Tafel 1 aus A", "nothing was overwritten silently");
});

test("a delete against a newer revision keeps the other change", () => {
  const { store, tabA, tabB } = twoTabs();

  tabA.write(stateWith([board("b1", "Tafel 1")], [routine("r1", "Routine 1")]));
  const result = tabB.write(stateWith([board("b1", "Tafel 1"), board("b2", "Tafel 2")], [routine("r1", "Routine 1 neu", 2)]));

  assert.equal(result.ok, true);
  const read = new LocalStateStorage(store).read();
  assert.equal(read?.boards.length, 1, "the deleted board stays deleted");
  assert.equal(read?.boards[0]?.id, "b1");
  assert.equal(read?.routines[0]?.title, "Routine 1 neu", "the change of the other tab survives");
});

test("a restore against a newer revision keeps both changes", () => {
  const { store, tabA, tabB } = twoTabs();
  const backup = createBackup(stateWith([board("b3", "Tafel 3")]), { scope: "board" });

  tabA.write(stateWith([board("b1", "Tafel 1 neu", 2), board("b2", "Tafel 2")], [routine("r1", "Routine 1")]));
  const restored = restoreBackup(backup, tabB.read() ?? stateWith([]));
  const result = tabB.write(restored.state);

  assert.equal(result.ok, true);
  const read = new LocalStateStorage(store).read();
  assert.equal(read?.boards[0]?.title, "Tafel 1 neu", "the change of the other tab survives");
  assert.ok(read?.boards.some((entry) => entry.id === "b3"), "the restored board survives");
});

test("a write over data of a newer version leaves the bytes intact", () => {
  const store = new MemoryKeyValueStore();
  const newer = JSON.stringify({ version: 99, revision: 4, boards: [], routines: [], packs: [] });
  store.set(keys.state, newer);
  const storage = new LocalStateStorage(store);
  storage.read();

  const result = storage.write(stateWith([board("b1", "Tafel 1")]));

  assert.equal(result.ok, false, "the write is refused");
  assert.equal(result.conflict, undefined, "the condition is the newer version, not a conflict");
  assert.equal(store.get(keys.state), newer, "the bytes stay as they are");
  assert.equal(storage.rawState(), newer, "the raw data can still be exported");
});

test("the reset of a repair works with data of a newer version", () => {
  const store = new MemoryKeyValueStore();
  store.set(keys.state, JSON.stringify({ version: 99, boards: [], routines: [], packs: [] }));
  const storage = new LocalStateStorage(store);
  storage.read();

  const result = storage.reset();

  assert.equal(result.ok, true, "the repair is possible");
  assert.equal(store.get(keys.state), null, "the data of the newer version is gone after the repair");
});

test("a reset against a newer revision of the same version is refused", () => {
  const { store, tabA, tabB } = twoTabs();

  tabA.write(stateWith([board("b1", "Tafel 1 neu", 2), board("b2", "Tafel 2")], [routine("r1", "Routine 1")]));
  const result = tabB.reset();

  assert.equal(result.ok, false, "the reset is refused");
  assert.ok(result.conflict, "the condition is named");
  assert.notEqual(store.get(keys.state), null, "the newer data stays on the device");
});

test("data of an older format without a revision is migrated with the next write", () => {
  const store = new MemoryKeyValueStore();
  store.set(keys.state, JSON.stringify({ version: 1, boards: [board("b1", "Tafel 1")], routines: [], packs: [] }));
  const storage = new LocalStateStorage(store);

  const read = storage.read();
  assert.equal(read?.revision, 0, "the old data counts as the first revision");
  const result = storage.write(read ?? stateWith([]));

  assert.equal(result.ok, true);
  assert.equal(result.revision, 1);
  const stored = JSON.parse(store.get(keys.state) ?? "{}") as { revision?: number };
  assert.equal(stored.revision, 1, "the payload carries the revision now");
});

test("a full storage still names the reason and keeps the last board", () => {
  const store = new MemoryKeyValueStore();
  new LocalStateStorage(store).write(stateWith([board("b1", "Tafel 1")]));
  const failing = new LocalStateStorage(new QuotaExceededKeyValueStore(store, keys.state));
  failing.read();

  const result = failing.write(stateWith([board("b1", "Tafel 1 neu", 2)]));

  assert.equal(result.ok, false);
  assert.equal(result.storagePressure, true);
  assert.equal(new LocalStateStorage(store).read()?.boards[0]?.title, "Tafel 1");
});

test("an interrupted write still leaves the previous board startable", () => {
  const store = new MemoryKeyValueStore();
  new LocalStateStorage(store).write(stateWith([board("b1", "Tafel 1")]));
  const storage = new LocalStateStorage(new InterruptingKeyValueStore(store, keys.state));
  storage.read();

  const result = storage.write(stateWith([board("b1", "Tafel 2", 2)]));

  assert.equal(result.ok, false);
  assert.equal(result.storagePressure, undefined);
  assert.equal(store.get(keys.pending), null);
  assert.equal(new LocalStateStorage(store).read()?.boards[0]?.title, "Tafel 1");
});
