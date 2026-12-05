import assert from "node:assert/strict";
import { test } from "node:test";
import { RoutineError, createRoutine, renameRoutine } from "../../src/core/routine.js";

test("renaming a routine keeps its id and steps and raises the revision", () => {
  const routine = createRoutine({ id: "routine.a", title: "Zuerst", locale: "de-AT" });
  const renamed = renameRoutine(routine, "  Danach  ");
  assert.equal(renamed.title, "Danach");
  assert.equal(renamed.id, routine.id);
  assert.deepEqual(renamed.steps, routine.steps);
  assert.equal(renamed.revision, routine.revision + 1);
  assert.equal(routine.title, "Zuerst", "the original routine is not changed");
});

test("a routine without a title is refused", () => {
  const routine = createRoutine({ id: "routine.b", title: "Titel", locale: "de-AT" });
  assert.throws(() => renameRoutine(routine, "   "), RoutineError);
});
