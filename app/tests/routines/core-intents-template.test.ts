import assert from "node:assert/strict";
import { test } from "node:test";
import { missingCoreIntentsOfRoutine } from "../../src/core/core-intents.js";
import { starterRoutinesFor, templateIds } from "../../src/routines/library.js";

/**
 * Every routine of a template keeps the four core meanings (COM-01, #33).
 *
 * The steps carry the symbol of the core intent, so the meaning does not
 * depend on the German word.
 */
test("every routine of a template offers the four core meanings", () => {
  for (const templateId of templateIds()) {
    for (const routine of starterRoutinesFor(templateId)) {
      assert.deepEqual(
        missingCoreIntentsOfRoutine(routine),
        [],
        routine.id + " offers every core meaning",
      );
    }
  }
});

test("the core meanings lead the routine of a template", () => {
  for (const templateId of templateIds()) {
    for (const routine of starterRoutinesFor(templateId)) {
      const texts = routine.steps.slice(0, 4).map((step) => step.text);
      assert.deepEqual(texts, ["Nein", "Stopp", "Hilfe", "Pause"], routine.id + " starts with them");
    }
  }
});
