/**
 * The refusals of the reader and the report of the unsupported fields.
 *
 * Every container of these tests is built here from plain bytes with the
 * ZIP writer of the application, so that the refusal cases are readable in
 * the test file itself.
 */

import assert from "node:assert/strict";
import { test } from "node:test";
import { planObzImport } from "../../src/exchange/obf/index.js";
import {
  container,
  emptyState,
  fixture,
  metadataOf,
} from "./obf-fixtures.js";

test("the report names the fields that the profile cannot carry", () => {
  const result = planObzImport(fixture("pilot-board.obf"));

  assert.equal(result.ok, true);
  if (!result.ok) {
    return;
  }
  assert.equal(result.report.lossy, true);
  const codes = result.report.entries.map((entry) => entry.code);
  assert.ok(codes.includes("REVISION"));
  assert.ok(codes.includes("STATUS"));
  assert.ok(codes.includes("NAVIGATION_TARGET"));
  const navigation = result.report.entries.find((entry) => entry.code === "NAVIGATION_TARGET");
  assert.equal(navigation?.scope, "board.board.pilot.start");
  assert.ok((navigation?.message ?? "").includes("board.pilot.auswahl"));
});

test("a report entry names the field, the scope and both languages", () => {
  const result = planObzImport(fixture("pilot-board.obf"));

  assert.equal(result.ok, true);
  if (!result.ok) {
    return;
  }
  for (const entry of result.report.entries) {
    assert.ok(entry.code.length > 0);
    assert.ok(entry.scope.length > 0);
    assert.ok(entry.message.length > 0);
    assert.ok(entry.messageEn.length > 0);
  }
});

test("a container that is not a ZIP is refused with a named reason", () => {
  const result = planObzImport(new TextEncoder().encode("das ist kein ZIP"));

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.code, "NOT_A_ZIP");
    assert.ok(result.reason.length > 0);
  }
});

test("a container without a metadata document is refused", () => {
  const result = planObzImport(container({ "readme.txt": "kein Board" }));

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.code, "MISSING_METADATA");
  }
});

test("a metadata document that is no JSON is refused", () => {
  const result = planObzImport(container({ "metadata.json": "{kein JSON" }));

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.code, "MALFORMED_METADATA");
  }
});

test("a metadata document with an unsupported format version is refused", () => {
  const result = planObzImport(container({ "metadata.json": metadataOf({ format: 2 }) }));

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.code, "UNSUPPORTED_FORMAT_VERSION");
  }
});

test("a page that reaches out of the grid is refused", () => {
  const document = JSON.parse(metadataOf()) as {
    pages: { grid: { columns: number; rows: number }; buttons: { grid: { column: number; row: number } }[] }[];
  };
  document.pages[0]!.buttons[0]!.grid = { column: 5, row: 0 };
  const result = planObzImport(container({ "metadata.json": JSON.stringify(document) }));

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.code, "CELL_OUTSIDE_GRID");
  }
});

test("a picture with an unsupported content type is refused", () => {
  const document = JSON.parse(metadataOf()) as { symbols: unknown[] };
  document.symbols = [{ id: "symbol-1", version: "1", file: "symbols/symbol-1.svg", content_type: "image/tiff" }];
  const result = planObzImport(container({ "metadata.json": JSON.stringify(document) }));

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.code, "UNSUPPORTED_CONTENT_TYPE");
  }
});

test("a package that is too large is refused", () => {
  const oversized = new Uint8Array(8 * 1024 * 1024 + 1);
  const result = planObzImport(oversized);

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.code, "PACKAGE_TOO_LARGE");
  }
});

test("a refused import changes nothing", () => {
  const before = JSON.stringify(emptyState);
  const result = planObzImport(new TextEncoder().encode("das ist kein ZIP"));

  assert.equal(result.ok, false);
  assert.equal(JSON.stringify(emptyState), before);
});

test("a symbol that the installation cannot resolve is named", () => {
  const result = planObzImport(fixture("pilot-board.obf"), { resolver: () => false });

  assert.equal(result.ok, true);
  if (!result.ok) {
    return;
  }
  const missing = result.report.entries.find((entry) => entry.code === "ARTWORK_MISSING");
  assert.ok(missing !== undefined);
  assert.ok(missing.scope.startsWith("symbol."));
});

test("a symbol that the installation can resolve is not named", () => {
  const result = planObzImport(fixture("pilot-board.obf"), { resolver: () => true });

  assert.equal(result.ok, true);
  if (!result.ok) {
    return;
  }
  const codes = result.report.entries.map((entry) => entry.code);
  assert.ok(!codes.includes("ARTWORK_MISSING"));
});
