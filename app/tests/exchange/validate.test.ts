import assert from "node:assert/strict";
import { test } from "node:test";
import type { AppState, Board, Concept, SymbolPack } from "../../src/core/types.js";
import { NATIVE_FORMAT_VERSION } from "../../src/core/types.js";
import {
  adoptPackage,
  exportBoard,
  exportPack,
  missingProvenance,
  validatePackage,
} from "../../src/exchange/index.js";
import type { SymbolResolver } from "../../src/exchange/index.js";
import { findActiveContent } from "../../src/exchange/format.js";

/**
 * The board of the test.
 *
 * Every board of the installation offers the four core intents, so the board
 * of a test carries them as well (COM-01, #33).
 */
const board: Board = {
  id: "board-1",
  title: "Klassenzimmer",
  locale: "de-AT",
  columns: 4,
  rows: 4,
  revision: 3,
  tiles: [
    { id: "slot-1", label: "Stopp", position: { row: 0, column: 0 } },
    {
      id: "slot-2",
      label: "Hilfe",
      artwork: { id: "cross.hilfe", version: "1.2.0" },
      position: { row: 0, column: 1 },
    },
    { id: "slot-3", label: "Nein", position: { row: 0, column: 2 } },
    { id: "slot-4", label: "Pause", position: { row: 0, column: 3 } },
  ],
};

const completeConcept: Concept = {
  id: "concept-help",
  label: "Hilfe",
  artwork: { id: "art-help", version: "2" },
  license: "CC BY 4.0",
  provenance: "own work, 2026",
  reviewStatus: "approved",
};

const pack: SymbolPack = {
  id: "pack-1",
  version: "1.0.0",
  locale: "de-AT",
  concepts: [completeConcept],
};

const emptyState: AppState = {
  boards: [],
  routines: [],
  packs: [],
  preferences: {
    locale: "de-AT",
    contentLocale: "de-AT",
    theme: "hell",
    protectedEditor: false,
  },
};

const resolvable: SymbolResolver = (reference) => reference.id === "cross.hilfe";

function codes(issues: { code: string }[]): string[] {
  return issues.map((entry) => entry.code);
}

test("a valid board package passes the validation", () => {
  const result = validatePackage(exportBoard(board), { resolver: resolvable });

  assert.equal(result.ok, true);
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.warnings, []);
});

test("a package with an unknown format id is rejected", () => {
  const envelope = { ...exportBoard(board), format: "other.native" };
  const result = validatePackage(envelope);

  assert.equal(result.ok, false);
  assert.ok(codes(result.errors).includes("UNKNOWN_FORMAT"));
});

test("a package of an unsupported version is rejected", () => {
  const envelope = { ...exportBoard(board), version: NATIVE_FORMAT_VERSION + 1 };
  const result = validatePackage(envelope);

  assert.equal(result.ok, false);
  assert.ok(codes(result.errors).includes("UNSUPPORTED_VERSION"));
});

test("a package with a damaged structure is rejected", () => {
  const envelope = exportBoard({ ...board, tiles: "keine" as unknown as Board["tiles"] });
  const result = validatePackage(envelope);

  assert.equal(result.ok, false);
  assert.ok(codes(result.errors).includes("MALFORMED_STRUCTURE"));
});

test("a package without a mandatory field is rejected", () => {
  const { title, ...withoutTitle } = board;
  const result = validatePackage(exportBoard(withoutTitle as Board));

  assert.equal(result.ok, false);
  assert.ok(result.errors.some((entry) => entry.code === "MISSING_FIELD" && entry.field === "payload.title"));
});

test("an oversized payload is rejected", () => {
  const result = validatePackage(exportBoard(board), { maxPayloadBytes: 16 });

  assert.equal(result.ok, false);
  assert.ok(codes(result.errors).includes("PAYLOAD_TOO_LARGE"));
});

test("a package with a remote asset reference is rejected", () => {
  const remote = {
    ...board,
    tiles: [{ ...board.tiles[0]!, speechText: "https://cdn.example.com/stopp.png" }],
  };
  const result = validatePackage(exportBoard(remote));

  assert.equal(result.ok, false);
  assert.ok(codes(result.errors).includes("REMOTE_ASSET"));
});

test("a package with active content is rejected", () => {
  const active = {
    ...pack,
    concepts: [{ ...completeConcept, label: "<script>alert(1)</script>" }],
  };
  const result = validatePackage(exportPack(active));

  assert.equal(result.ok, false);
  assert.ok(codes(result.errors).includes("REMOTE_ASSET"));
});

test("a symbol reference that cannot be resolved is rejected", () => {
  const result = validatePackage(exportBoard(board), { resolver: () => false });

  assert.equal(result.ok, false);
  assert.ok(codes(result.errors).includes("UNRESOLVABLE_SYMBOL"));
});

test("a field that cannot be represented is named in a warning", () => {
  const lossy = { ...board, teacherNote: "nur lokal" } as unknown as Board;
  const result = validatePackage(exportBoard(lossy));

  assert.equal(result.ok, true);
  assert.deepEqual(codes(result.warnings), ["LOSSY_FIELD"]);
  assert.equal(result.warnings[0]?.field, "payload.teacherNote");
});

test("a pack without provenance for every symbol is rejected", () => {
  const withoutProvenance: SymbolPack = {
    ...pack,
    concepts: [{ id: "concept-pause", label: "Pause" }],
  };
  const result = validatePackage(exportPack(withoutProvenance));

  assert.equal(result.ok, false);
  assert.ok(codes(result.errors).includes("MISSING_PROVENANCE"));
});

test("the helper names the provenance fields that are missing per concept", () => {
  const gaps = missingProvenance([
    { id: "concept-pause", label: "Pause" },
    { id: "concept-read", label: "Lesen", license: "CC BY 4.0" },
    completeConcept,
  ]);

  assert.deepEqual(gaps, [
    { conceptId: "concept-pause", missingFields: ["license", "provenance", "reviewStatus"] },
    { conceptId: "concept-read", missingFields: ["provenance", "reviewStatus"] },
  ]);
});

test("a valid package is adopted into the state", () => {
  const result = adoptPackage(emptyState, exportBoard(board));

  assert.equal(result.ok, true);
  if (!result.ok) {
    return;
  }
  assert.equal(result.state.boards.length, 1);
  assert.deepEqual(result.state.boards[0], board);
  assert.deepEqual(emptyState.boards, []);
});

test("a package with the same id replaces the board of the state", () => {
  const state: AppState = { ...emptyState, boards: [board] };
  const changed: Board = { ...board, title: "Neuer Titel" };
  const result = adoptPackage(state, exportBoard(changed));

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.state.boards.length, 1);
    assert.equal(result.state.boards[0]?.title, "Neuer Titel");
    assert.equal(state.boards[0]?.title, "Klassenzimmer");
  }
});

test("an invalid package changes nothing and states the reason", () => {
  const before = JSON.stringify(emptyState);
  const result = adoptPackage(emptyState, { format: "other.native", version: 1, kind: "board", payload: {} });

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.ok(result.reason.length > 0);
    assert.ok(codes(result.errors).includes("UNKNOWN_FORMAT"));
  }
  assert.equal(JSON.stringify(emptyState), before);
});

test("a package with a lossy field is cancelled before anything is written", () => {
  const lossy = { ...board, teacherNote: "nur lokal" } as unknown as Board;
  const result = adoptPackage(emptyState, exportBoard(lossy));

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.warnings[0]?.field, "payload.teacherNote");
    assert.ok(result.reason.includes("payload.teacherNote"));
  }
  assert.deepEqual(emptyState.boards, []);
});

test("a lossy package is adopted only after an explicit confirmation", () => {
  const lossy = { ...board, teacherNote: "nur lokal" } as unknown as Board;
  const result = adoptPackage(emptyState, exportBoard(lossy), { acceptLossy: true });

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.state.boards.length, 1);
    assert.equal(result.warnings[0]?.field, "payload.teacherNote");
  }
});

test("a failed adoption is not repeated on its own", () => {
  let calls = 0;
  const resolver: SymbolResolver = () => {
    calls += 1;
    if (calls > 1) {
      throw new Error("the adoption must not try again by itself");
    }
    return false;
  };
  const result = adoptPackage(emptyState, exportBoard(board), { resolver });

  assert.equal(result.ok, false);
  assert.equal(calls, 1);
  assert.deepEqual(emptyState.boards, []);
});

test("a second attempt happens only when the caller asks for it", () => {
  let calls = 0;
  const resolver: SymbolResolver = () => {
    calls += 1;
    return false;
  };
  adoptPackage(emptyState, exportBoard(board), { resolver });
  adoptPackage(emptyState, exportBoard(board), { resolver });

  assert.equal(calls, 2);
});

test("a package that is not an object is rejected without an exception", () => {
  const result = adoptPackage(emptyState, "kein Paket");

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.ok(result.reason.length > 0);
  }
});

/**
 * A long text field must not freeze the import (INT-03).
 *
 * The check of the active content used an unbounded repetition, so a package
 * with a long text needed the engine to try every start place again and
 * again. The check now runs in a moment and still finds the external
 * address.
 */
test("a long text field is checked without freezing", () => {
  const long = "x".repeat(400000);
  const started = Date.now();
  const found = findActiveContent({
    format: "phaircom.native",
    version: 1,
    kind: "board",
    payload: { label: long },
  });
  assert.equal(found.length, 0, "a plain text is not active content");
  assert.ok(Date.now() - started < 2000, "the check does not take long");

  const withUrl = findActiveContent({
    format: "phaircom.native",
    version: 1,
    kind: "board",
    payload: { label: long + " https://beispiel.org/bild.png" },
  });
  assert.equal(withUrl.length, 1, "the external address is still found");
});
