import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { INVENTORY_DOCUMENT, inventoryMarkdown } from "../../src/data/inventory-report.js";
import { INVENTORY_PATHS } from "../../src/data/inventory.js";

const root = new URL("../../../../", import.meta.url);

test("the published inventory matches the inventory of the data layer", () => {
  const published = readFileSync(new URL(INVENTORY_DOCUMENT, root), "utf8");
  assert.equal(published, inventoryMarkdown(), "the document is rendered from the code");
});

test("every path of the profile appears in the document", () => {
  const published = readFileSync(new URL(INVENTORY_DOCUMENT, root), "utf8");
  for (const entry of INVENTORY_PATHS) {
    assert.ok(published.includes(entry.path), "the path " + entry.path + " is published");
    assert.ok(published.includes(entry.dataClass), "the data class of " + entry.path + " is published");
  }
});

test("the document names no person-related data", () => {
  const published = readFileSync(new URL(INVENTORY_DOCUMENT, root), "utf8");
  assert.match(published, /no telemetry/i);
  assert.match(published, /Person-related evidence/);
});