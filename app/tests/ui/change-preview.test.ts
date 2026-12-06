import assert from "node:assert/strict";
import { test } from "node:test";
import {
  previewAddChange,
  previewPositionChange,
  previewRemoveChange,
  previewSymbolChange,
  previewTextChange,
  previewVisibilityChange,
} from "../../src/ui/change-preview.js";
import type { PreviewCell } from "../../src/ui/change-preview.js";

const cell: PreviewCell = {
  id: "K-05",
  label: "Ja",
  speechText: "Ja bitte",
  hidden: false,
  symbol: null,
};

test("the preview of a text change names the change and the next step", () => {
  const preview = previewTextChange(cell, { label: "Testfeld", speechText: "Ja bitte" });

  assert.equal(preview.empty, false);
  assert.match(preview.change, /Ja/);
  assert.equal(preview.fields.length, 1);
  assert.equal(preview.fields[0]?.name, "Beschriftung");
  assert.equal(preview.fields[0]?.before, "Ja");
  assert.equal(preview.fields[0]?.after, "Testfeld");
  assert.match(preview.next, /Änderung übernehmen/);
  assert.match(preview.unchanged, /bleibt gleich/);
  assert.ok(preview.lines.some((line) => line.includes("Testfeld")));
  assert.ok(preview.lines.some((line) => line.includes("Beschriftung")));
});

test("the preview stays empty when the change has no effect", () => {
  const preview = previewTextChange(cell, { label: "Ja", speechText: "Ja bitte" });

  assert.equal(preview.empty, true);
  assert.equal(preview.change, "");
  assert.deepEqual(preview.lines, []);
  assert.deepEqual(preview.fields, []);
});

test("the preview of a hidden cell names the visibility and the button", () => {
  const preview = previewVisibilityChange(cell, true);

  assert.equal(preview.empty, false);
  assert.match(preview.change, /ausgeblendet/);
  assert.match(preview.next, /Feld ausblenden/);
  assert.equal(preview.fields[0]?.name, "Sichtbarkeit");
  assert.equal(preview.fields[0]?.before, "sichtbar");
  assert.equal(preview.fields[0]?.after, "ausgeblendet");
});

test("the preview of a cell that is already hidden stays empty", () => {
  const preview = previewVisibilityChange({ ...cell, hidden: true }, true);

  assert.equal(preview.empty, true);
  assert.deepEqual(preview.lines, []);
});

test("the preview of a move names the target cell", () => {
  const preview = previewPositionChange(cell, "K-07");

  assert.equal(preview.empty, false);
  assert.match(preview.change, /K-07/);
  assert.match(preview.next, /Feld verschieben/);
  assert.equal(preview.fields[0]?.name, "Position");
  assert.equal(preview.fields[0]?.before, "K-05");
  assert.equal(preview.fields[0]?.after, "K-07");
});

test("the preview of a move onto the same place stays empty", () => {
  const preview = previewPositionChange(cell, "K-05");

  assert.equal(preview.empty, true);
  assert.deepEqual(preview.lines, []);
});

test("the preview of a new cell needs a text", () => {
  const without = previewAddChange({ label: "  ", speechText: "" });
  const withText = previewAddChange({ label: "Jause", speechText: "" });

  assert.equal(without.empty, true);
  assert.equal(withText.empty, false);
  assert.match(withText.change, /Jause/);
  assert.match(withText.next, /Feld hinzufügen/);
});

test("the preview of a removal names the cell and the button", () => {
  const preview = previewRemoveChange(cell);

  assert.equal(preview.empty, false);
  assert.match(preview.change, /Ja/);
  assert.match(preview.next, /Feld entfernen/);
  assert.equal(preview.fields[0]?.after, "");
});

test("the preview of a symbol names the symbol and the button", () => {
  const preview = previewSymbolChange(cell, "Jause");

  assert.equal(preview.empty, false);
  assert.match(preview.change, /Symbol/);
  assert.match(preview.next, /Änderung übernehmen/);
  assert.equal(preview.fields[0]?.name, "Symbol");
  assert.equal(preview.fields[0]?.after, "Jause");
});

test("the preview of the symbol of the cell stays empty", () => {
  const preview = previewSymbolChange({ ...cell, symbol: "Jause" }, "Jause");

  assert.equal(preview.empty, true);
  assert.deepEqual(preview.lines, []);
});

test("the preview exists in English too", () => {
  const preview = previewTextChange(cell, { label: "Testfeld", speechText: "" }, "en");

  assert.equal(preview.empty, false);
  assert.match(preview.change, /text of the field/);
  assert.match(preview.next, /Apply/);
  assert.equal(preview.fields[0]?.name, "Label");
});
