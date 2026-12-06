import assert from "node:assert/strict";
import { test } from "node:test";
import type { AppState } from "../../src/core/types.js";
import { DEFAULT_PREFERENCES } from "../../src/data/storage.js";
import {
  buildStatePayload,
  hasStateShape,
  parseStatePayload,
  payloadVersion,
} from "../../src/data/state-payload.js";
import { STATE_SCHEMA_VERSION } from "../../src/data/schema.js";

function state(): AppState {
  return {
    boards: [],
    routines: [],
    packs: [],
    preferences: { ...DEFAULT_PREFERENCES },
  };
}

test("a written payload carries the version of the data", () => {
  const payload = JSON.parse(buildStatePayload(state()));
  assert.equal(payload.version, STATE_SCHEMA_VERSION);
  assert.deepEqual(payload.boards, []);
});

test("a payload of this version is read back", () => {
  const outcome = parseStatePayload(buildStatePayload(state()));
  assert.equal(outcome.kind, "ok");
  if (outcome.kind === "ok") {
    assert.equal(outcome.payload.version, STATE_SCHEMA_VERSION);
  }
});

test("a payload of a newer version is recognised and never read", () => {
  const raw = JSON.stringify({ version: STATE_SCHEMA_VERSION + 1, boards: [], routines: [], packs: [] });
  const outcome = parseStatePayload(raw);
  assert.equal(outcome.kind, "newer");
  if (outcome.kind === "newer") {
    assert.equal(outcome.version, STATE_SCHEMA_VERSION + 1);
  }
});

test("a payload without a version belongs to the first format", () => {
  const raw = JSON.stringify({ boards: [], routines: [], packs: [] });
  const outcome = parseStatePayload(raw);
  assert.equal(outcome.kind, "ok");
  if (outcome.kind === "ok") {
    assert.equal(outcome.payload.version, STATE_SCHEMA_VERSION);
  }
});

test("something that is not a payload is broken", () => {
  assert.equal(parseStatePayload("kein json").kind, "broken");
  assert.equal(parseStatePayload("[]").kind, "broken");
  assert.equal(parseStatePayload(JSON.stringify({ boards: "keine liste" })).kind, "broken");
});

test("the version of a payload is read without reading the content", () => {
  assert.equal(payloadVersion(null), null);
  assert.equal(payloadVersion("kein json"), null);
  assert.equal(payloadVersion(JSON.stringify({ version: 7, boards: [], routines: [], packs: [] })), 7);
  assert.equal(payloadVersion(buildStatePayload(state())), STATE_SCHEMA_VERSION);
});

test("a state with the three lists has the shape of a state", () => {
  assert.equal(hasStateShape(state()), true);
  assert.equal(hasStateShape({ ...state(), boards: "keine liste" } as unknown as AppState), false);
});
