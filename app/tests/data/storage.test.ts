import assert from "node:assert/strict";
import { test } from "node:test";
import type { AppState, Board } from "../../src/core/types.js";
import { DEFAULT_PREFERENCES, LocalStateStorage, type StorageNotice } from "../../src/data/storage.js";
import {
  InterruptingKeyValueStore,
  MemoryKeyValueStore,
  QuotaExceededKeyValueStore,
} from "../../src/data/memory-store.js";
import { storageKeyNames } from "../../src/data/inventory.js";

const keys = storageKeyNames();

function board(id: string, title: string): Board {
  return {
    id,
    title,
    locale: "de-AT",
    columns: 2,
    rows: 2,
    tiles: [{ id: `${id}-tile`, label: title, speechText: `${title} bitte`, position: { row: 0, column: 0 } }],
    revision: 1,
  };
}

function stateWith(boards: Board[]): AppState {
  return { boards, routines: [], packs: [], preferences: { ...DEFAULT_PREFERENCES } };
}

function collector(): { notices: StorageNotice[]; onNotice: (notice: StorageNotice) => void } {
  const notices: StorageNotice[] = [];
  return { notices, onNotice: (notice) => notices.push(notice) };
}

test("a written state is read back unchanged", () => {
  const store = new MemoryKeyValueStore();
  const storage = new LocalStateStorage(store);

  const result = storage.write(stateWith([board("b1", "Tafel 1")]));

  assert.equal(result.ok, true);
  const read = storage.read();
  assert.equal(read?.boards.length, 1);
  assert.equal(read?.boards[0]?.title, "Tafel 1");
  assert.equal(read?.boards[0]?.tiles[0]?.speechText, "Tafel 1 bitte");
});

test("a write with an incomplete state is rejected and changes nothing", () => {
  const store = new MemoryKeyValueStore();
  const storage = new LocalStateStorage(store);
  storage.write(stateWith([board("b1", "Tafel 1")]));

  const broken = { boards: "not-a-list" } as unknown as AppState;
  const result = storage.write(broken);

  assert.equal(result.ok, false);
  assert.ok(result.reason && result.reason.length > 0);
  assert.equal(storage.read()?.boards[0]?.title, "Tafel 1");
});

test("a quota error is reported and the previous board stays readable", () => {
  const store = new MemoryKeyValueStore();
  new LocalStateStorage(store).write(stateWith([board("b1", "Tafel 1")]));
  const { notices, onNotice } = collector();
  const failing = new LocalStateStorage(new QuotaExceededKeyValueStore(store, keys.state), { onNotice });

  const result = failing.write(stateWith([board("b1", "Tafel 1 geaendert")]));

  assert.equal(result.ok, false);
  assert.equal(result.storagePressure, true);
  assert.ok(result.reason && result.reason.includes("Speicher"));
  assert.ok(notices.some((notice) => notice.code === "storage-full" && notice.nextStep !== undefined));
  assert.equal(new LocalStateStorage(store).read()?.boards[0]?.title, "Tafel 1");
});

test("an interrupted write leaves the previous board startable and no partial state", () => {
  const store = new MemoryKeyValueStore();
  new LocalStateStorage(store).write(stateWith([board("b1", "Tafel 1")]));
  const interrupting = new InterruptingKeyValueStore(store, keys.state);
  const storage = new LocalStateStorage(interrupting);

  const result = storage.write(stateWith([board("b1", "Tafel 2")]));

  assert.equal(result.ok, false);
  assert.equal(result.storagePressure, undefined);
  assert.equal(store.get(keys.pending), null);
  const read = new LocalStateStorage(store).read();
  assert.equal(read?.boards.length, 1);
  assert.equal(read?.boards[0]?.tiles.length, 1);
});

test("a store that dies inside the write never leaves a partial state behind", () => {
  const store = new MemoryKeyValueStore();
  const interrupting = new InterruptingKeyValueStore(store, keys.state, true);
  const storage = new LocalStateStorage(interrupting);

  const result = storage.write(stateWith([board("b1", "Tafel 2")]));

  assert.equal(result.ok, false);
  const read = new LocalStateStorage(store).read();
  assert.equal(read?.boards.length, 1);
  assert.equal(read?.boards[0]?.tiles.length, 1);
  assert.equal(read?.boards[0]?.title, "Tafel 2");
});

test("a corrupt main key falls back to the last valid snapshot and reports it", () => {
  const store = new MemoryKeyValueStore();
  const storage = new LocalStateStorage(store);
  storage.write(stateWith([board("b1", "Tafel 1")]));
  storage.write(stateWith([board("b1", "Tafel 2")]));
  store.set(keys.state, "{kein gueltiges json");
  const { notices, onNotice } = collector();

  const read = new LocalStateStorage(store, { onNotice }).read();

  assert.equal(read?.boards[0]?.title, "Tafel 1");
  assert.ok(notices.some((notice) => notice.code === "corrupt-state"));
  assert.ok(notices.some((notice) => notice.code === "recovered-from-snapshot"));
});

test("a corrupt main key without a snapshot returns no state instead of an empty board", () => {
  const store = new MemoryKeyValueStore();
  store.set(keys.state, "{kein gueltiges json");
  const { notices, onNotice } = collector();

  const read = new LocalStateStorage(store, { onNotice }).read();

  assert.equal(read, null);
  assert.ok(notices.some((notice) => notice.code === "no-valid-state"));
});

test("clearing removes the user data and keeps the settings", () => {
  const store = new MemoryKeyValueStore();
  const storage = new LocalStateStorage(store);
  storage.write(stateWith([board("b1", "Tafel 1")]));

  storage.clear();

  assert.equal(storage.read(), null);
  assert.notEqual(store.get(keys.settings), null);
  assert.equal(storage.readSettings().locale, "de-AT");
});

test("a reset removes the settings too and does not re-create deleted data", () => {
  const store = new MemoryKeyValueStore();
  const storage = new LocalStateStorage(store);
  storage.write(stateWith([board("b1", "Tafel 1")]));

  storage.reset();

  assert.equal(storage.read(), null);
  assert.equal(store.get(keys.settings), null);
  assert.equal(storage.read(), null);
  assert.deepEqual(store.keys(), []);
});

test("the inventory lists the stored keys with class, purpose and retention", () => {
  const store = new MemoryKeyValueStore();
  store.set("other.app.key", "fremde daten");
  const storage = new LocalStateStorage(store);
  storage.write(stateWith([board("b1", "Tafel 1")]));

  const inventory = storage.inventory();

  const state = inventory.find((entry) => entry.key === keys.state);
  assert.equal(state?.dataClass, "user-data");
  assert.ok(state && state.purpose.length > 0 && state.retention.length > 0);
  assert.ok(inventory.some((entry) => entry.key === keys.settings && entry.dataClass === "settings"));
  assert.equal(inventory.some((entry) => entry.key === "other.app.key"), false);
});

test("the usage estimate counts the bytes of the stored values", () => {
  const store = new MemoryKeyValueStore();
  store.set("other.app.key", "fremde daten");
  const storage = new LocalStateStorage(store);
  storage.write(stateWith([board("b1", "Tafel 1")]));

  const expected = [keys.state, keys.settings].reduce((sum, key) => sum + new TextEncoder().encode(store.get(key) ?? "").length, 0);

  assert.equal(storage.estimateUsage(), expected);
  assert.ok(storage.estimateUsage() > 0);
});

test("a leftover write buffer is reported and can be discarded", () => {
  const store = new MemoryKeyValueStore();
  store.set(keys.pending, JSON.stringify({ boards: [] }));
  const { notices, onNotice } = collector();
  const storage = new LocalStateStorage(store, { onNotice });

  const read = storage.read();

  assert.equal(read, null);
  assert.ok(notices.some((notice) => notice.code === "interrupted-write"));
  storage.discardPendingWrite();
  assert.equal(store.get(keys.pending), null);
});

test("a leftover write buffer is named even when the state is valid", () => {
  const store = new MemoryKeyValueStore();
  const storage = new LocalStateStorage(store);
  storage.write(stateWith([board("b1", "Tafel 1")]));
  store.set(keys.pending, JSON.stringify({ boards: [] }));
  const { notices, onNotice } = collector();
  const reader = new LocalStateStorage(store, { onNotice });

  const read = reader.read();

  assert.equal(read?.boards.length, 1, "the last valid board is read");
  assert.ok(notices.some((notice) => notice.code === "interrupted-write"));
});

test("data of a newer version is named, not read and not changed (REL-07)", () => {
  const store = new MemoryKeyValueStore();
  const raw = JSON.stringify({ version: 99, boards: [], routines: [], packs: [] });
  store.set(keys.state, raw);
  const { notices, onNotice } = collector();

  const read = new LocalStateStorage(store, { onNotice }).read();

  assert.equal(read, null, "the data of the newer version is not read");
  const notice = notices.find((entry) => entry.code === "newer-state");
  assert.ok(notice, "the condition is named");
  assert.ok(notice && (notice.nextStep ?? "").length > 0, "the condition names the next step");
  assert.equal(store.get(keys.state), raw, "the data stays untouched");
});

test("the version of the stored data is readable without reading the content (REL-07)", () => {
  const store = new MemoryKeyValueStore();
  const storage = new LocalStateStorage(store);
  assert.equal(storage.storedVersion(), null);
  storage.write(stateWith([board("b1", "Tafel 1")]));
  assert.equal(storage.storedVersion(), 1);
  store.set(keys.state, JSON.stringify({ version: 99, boards: [], routines: [], packs: [] }));
  assert.equal(storage.storedVersion(), 99);
  assert.equal(storage.rawState(), store.get(keys.state));
});
