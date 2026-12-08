/**
 * The accessible name and the description of a cell (ACC-01).
 *
 * The name of a cell always holds the label that is visible on it, also
 * when the cell speaks another text. The spoken text is described next to
 * the name and never replaces the label in it.
 */

import assert from "node:assert/strict";
import { test } from "node:test";
import { cellAccessibleName, cellSpokenDescription } from "../../src/ui/cell-name.js";
import type { Tile } from "../../src/core/types.js";

function tile(label: string, speechText?: string): Tile {
  return {
    id: "K-01",
    label,
    ...(speechText === undefined ? {} : { speechText }),
    position: { row: 0, column: 0 },
  };
}

test("the name of a cell is the label that is visible", () => {
  assert.equal(cellAccessibleName(tile("Hilfe")), "Hilfe");
  assert.equal(cellAccessibleName(tile("Hilfe", "Ich brauche Hilfe.")), "Hilfe");
});

test("a cell that speaks another text describes it next to the name", () => {
  const description = cellSpokenDescription(tile("Hilfe", "Ich brauche Hilfe."), "de-AT");
  assert.ok(description !== undefined, "the spoken text is described");
  assert.match(description, /Ich brauche Hilfe/);
  assert.match(description, /Gesprochener Text/);
});

test("the description follows the language of the interface", () => {
  const german = cellSpokenDescription(tile("Hilfe", "Ich brauche Hilfe."), "de-AT");
  const english = cellSpokenDescription(tile("Hilfe", "Ich brauche Hilfe."), "en");
  assert.match(german ?? "", /Gesprochener Text/);
  assert.match(english ?? "", /Spoken text/);
});

test("a cell that speaks its label has no description (negative case)", () => {
  assert.equal(cellSpokenDescription(tile("Hilfe", "Hilfe"), "de-AT"), undefined);
  assert.equal(cellSpokenDescription(tile("Hilfe"), "de-AT"), undefined);
});

test("a cell without a spoken text has no description (negative case)", () => {
  assert.equal(cellSpokenDescription(tile("Hilfe", "   "), "de-AT"), undefined);
});

test("a spoken text that only differs in the space is no description (negative case)", () => {
  assert.equal(cellSpokenDescription(tile("Hilfe", " Hilfe "), "de-AT"), undefined);
});
