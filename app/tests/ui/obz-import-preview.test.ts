import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { obzImportPreview } from "../../src/ui/obz-import-preview.js";

/**
 * Tests of the confirmation of an import.
 *
 * The fixture is the package that the independent program of the
 * repository has written ("app/tests/fixtures/pilot-board.obf").
 */

/** The bytes of a binary fixture. */
function fixture(name: string): Uint8Array {
  const here = dirname(fileURLToPath(import.meta.url));
  const candidates = [
    resolve(here, "../../../tests/fixtures"),
    resolve(process.cwd(), "tests/fixtures"),
    resolve(process.cwd(), "app/tests/fixtures"),
  ];
  const found = candidates.find((candidate) => existsSync(candidate));
  if (found === undefined) {
    throw new Error("the folder with the fixtures was not found");
  }
  return new Uint8Array(readFileSync(resolve(found, name)));
}

test("the confirmation shows the fields that cannot be represented", () => {
  const preview = obzImportPreview(fixture("pilot-board.obf"), "de-AT");

  assert.equal(preview.ok, true);
  assert.equal(preview.boards.length, 1);
  assert.ok(preview.reportLines.length > 0);
  assert.ok(preview.decisionText.includes("Die Datei hält eine Tafel."));
});

test("the confirmation offers the import and the cancellation", () => {
  const preview = obzImportPreview(fixture("pilot-board.obf"), "de-AT");

  assert.deepEqual(preview.options.map((option) => option.id), ["import", "cancel"]);
  assert.equal(preview.options[0]?.label, "Tafel übernehmen");
  assert.equal(preview.options[1]?.label, "Abbrechen");
});

test("the confirmation cancels by default, so nothing is imported by chance", () => {
  const preview = obzImportPreview(fixture("pilot-board.obf"), "de-AT");

  assert.equal(preview.defaultDecision, "cancel");
});

test("the confirmation is in English for an English interface", () => {
  const preview = obzImportPreview(fixture("pilot-board.obf"), "en");

  assert.equal(preview.options[0]?.label, "Take over the board");
  assert.ok(preview.reportLines.every((line) => line.length > 0));
});

test("a refused package allows only the cancellation", () => {
  const preview = obzImportPreview(new TextEncoder().encode("kein ZIP"), "de-AT");

  assert.equal(preview.ok, false);
  assert.ok((preview.reason ?? "").length > 0);
  assert.deepEqual(preview.options.map((option) => option.id), ["cancel"]);
  assert.equal(preview.defaultDecision, "cancel");
});
