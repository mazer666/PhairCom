import assert from "node:assert/strict";
import { test } from "node:test";
import type { Board, Routine, SymbolPack } from "../../src/core/types.js";
import { NATIVE_FORMAT_ID, NATIVE_FORMAT_VERSION } from "../../src/core/types.js";
import {
  NATIVE_FORMAT_DOCUMENTATION,
  NATIVE_FORMAT_FIELDS,
  exportBoard,
  exportPack,
  exportRoutine,
  readPackage,
  serializePackage,
} from "../../src/exchange/index.js";

const board: Board = {
  id: "board-1",
  title: "Klassenzimmer",
  locale: "de-AT",
  columns: 4,
  rows: 4,
  revision: 3,
  tiles: [
    { id: "slot-1", label: "Stopp", speechText: "Stopp", position: { row: 0, column: 0 } },
    {
      id: "slot-2",
      label: "Hilfe",
      speechText: "Hilfe",
      artwork: { id: "concept-help", version: "1.2.0" },
      position: { row: 0, column: 1 },
    },
    { id: "slot-3", label: "Pause", hidden: true, position: { row: 3, column: 3 } },
  ],
};

const routine: Routine = {
  id: "routine-1",
  title: "Jetzt-Danach",
  locale: "de-AT",
  revision: 1,
  steps: [
    { id: "step-1", text: "Jetzt: Lesen", artwork: { id: "concept-read", version: "1.0.0" } },
    { id: "step-2", text: "Danach: Pause" },
  ],
};

const pack: SymbolPack = {
  id: "pack-1",
  version: "1.0.0",
  locale: "de-AT",
  concepts: [
    {
      id: "concept-help",
      label: "Hilfe",
      speechText: "Hilfe",
      searchVariants: ["helfen", "hilfe"],
      artwork: { id: "art-help", version: "2" },
      license: "CC BY 4.0",
      provenance: "own work, 2026",
      reviewStatus: "approved",
    },
    {
      id: "concept-pause",
      label: "Pause",
      license: "CC BY 4.0",
      provenance: "own work, 2026",
      reviewStatus: "reviewed",
    },
  ],
};

test("a board keeps layout, slot ids and symbol references in a round trip", () => {
  const envelope = exportBoard(board);
  const read = readPackage(serializePackage(envelope));

  assert.equal(read.ok, true);
  if (!read.ok) {
    return;
  }
  assert.deepEqual(read.envelope.payload, board);
  assert.equal(read.envelope.kind, "board");
  if (read.envelope.kind !== "board") {
    return;
  }
  assert.deepEqual(read.envelope.payload.tiles.map((tile) => tile.id), ["slot-1", "slot-2", "slot-3"]);
});

test("a routine keeps its steps and their order in a round trip", () => {
  const envelope = exportRoutine(routine);
  const read = readPackage(serializePackage(envelope));

  assert.equal(read.ok, true);
  if (!read.ok) {
    return;
  }
  assert.deepEqual(read.envelope.payload, routine);
});

test("a pack keeps the provenance of its symbols in a round trip", () => {
  const envelope = exportPack(pack);
  const read = readPackage(serializePackage(envelope));

  assert.equal(read.ok, true);
  if (!read.ok) {
    return;
  }
  assert.deepEqual(read.envelope.payload, pack);
  if (read.envelope.kind !== "pack") {
    return;
  }
  const concepts = read.envelope.payload.concepts;
  assert.deepEqual(concepts[0]?.license, "CC BY 4.0");
  assert.deepEqual(concepts[0]?.provenance, "own work, 2026");
  assert.deepEqual(concepts[0]?.reviewStatus, "approved");
});

test("the envelope names the format, the version and the payload kind", () => {
  const envelope = exportBoard(board);

  assert.equal(envelope.format, NATIVE_FORMAT_ID);
  assert.equal(envelope.version, NATIVE_FORMAT_VERSION);
  assert.equal(envelope.kind, "board");
  assert.equal(envelope.timestamp, undefined);
});

test("a timestamp is optional and survives a round trip", () => {
  const envelope = exportBoard(board, { timestamp: "2026-12-05T09:30:00.000Z" });
  const read = readPackage(serializePackage(envelope));

  assert.equal(read.ok, true);
  if (read.ok) {
    assert.equal(read.envelope.timestamp, "2026-12-05T09:30:00.000Z");
  }
});

test("the format documentation names the fields of the envelope", () => {
  const names = NATIVE_FORMAT_FIELDS.map((field) => field.name);

  assert.deepEqual(names, ["format", "version", "kind", "timestamp", "payload"]);
  for (const name of names) {
    assert.ok(NATIVE_FORMAT_DOCUMENTATION.includes(name), `the documentation must name "${name}"`);
  }
});

test("reading a corrupt package states a reason instead of throwing", () => {
  const read = readPackage("{ not json");

  assert.equal(read.ok, false);
  if (read.ok) {
    return;
  }
  assert.equal(read.code, "NOT_JSON");
  assert.ok(read.reason.length > 0);
});

test("reading a package of an unknown format is rejected", () => {
  const read = readPackage(JSON.stringify({ format: "other.native", version: 1, kind: "board", payload: {} }));

  assert.equal(read.ok, false);
  if (!read.ok) {
    assert.equal(read.code, "UNKNOWN_FORMAT");
  }
});

test("reading a package of an unsupported version is rejected", () => {
  const read = readPackage(JSON.stringify({ format: NATIVE_FORMAT_ID, version: 99, kind: "board", payload: {} }));

  assert.equal(read.ok, false);
  if (!read.ok) {
    assert.equal(read.code, "UNSUPPORTED_VERSION");
  }
});
