import assert from "node:assert/strict";
import { test } from "node:test";
import type { WriteConflict } from "../../src/core/types.js";
import { conflictOutcomeText, conflictPreview } from "../../src/ui/conflict-preview.js";

const conflict: WriteConflict = {
  ownRevision: 3,
  storedRevision: 4,
  records: [
    { kind: "board", id: "board.pilot.start", title: "Start" },
    { kind: "routine", id: "routine.morning", title: "Morgen" },
    { kind: "settings", id: "preferences", title: "" },
  ],
};

test("the preview names the records that both sides changed", () => {
  const preview = conflictPreview(conflict, "de-AT");

  assert.equal(preview.records.length, 3);
  assert.match(preview.records[0] ?? "", /Tafel/);
  assert.match(preview.records[0] ?? "", /Start/);
  assert.match(preview.records[1] ?? "", /Routine/);
  assert.match(preview.records[2] ?? "", /Einstellungen/);
  assert.doesNotMatch(preview.records[2] ?? "", /„/);
});

test("the preview offers the three choices and changes nothing", () => {
  const preview = conflictPreview(conflict, "de-AT");

  assert.deepEqual(
    preview.options.map((option) => option.id),
    ["keep-device", "take-over", "cancel"],
  );
  assert.equal(preview.defaultDecision, "cancel");
  assert.ok(preview.options.every((option) => option.label.length > 0 && option.description.length > 0));
  assert.match(preview.decisionText, /nichts gespeichert/);
});

test("the preview exists in German and in English", () => {
  const german = conflictPreview(conflict, "de-AT");
  const english = conflictPreview(conflict, "en");

  assert.notEqual(german.title, english.title);
  assert.match(english.title, /tab/i);
  assert.match(english.records[0] ?? "", /Board/);
  assert.equal(english.options.length, 3);
});

test("every decision has a text of its outcome", () => {
  for (const decision of ["keep-device", "take-over", "cancel"] as const) {
    const text = conflictOutcomeText(decision, "de-AT");
    assert.ok(text.length > 0, "the decision has a text");
  }
  assert.notEqual(conflictOutcomeText("keep-device", "de-AT"), conflictOutcomeText("take-over", "de-AT"));
  assert.match(conflictOutcomeText("take-over", "en"), /saved/i);
});
