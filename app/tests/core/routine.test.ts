import assert from "node:assert/strict";
import { test } from "node:test";
import {
  RoutineError,
  activateRoutine,
  addStep,
  createRoutine,
  discardRoutine,
  discardRoutineCopy,
  duplicateRoutine,
  findRoutine,
  moveStep,
  removeStep,
  renameStep,
  visibleRoutines,
} from "../../src/core/routine.js";
import type { AppState, Preferences, Routine } from "../../src/core/types.js";

const preferences: Preferences = {
  locale: "de-AT",
  contentLocale: "de-AT",
  theme: "hell",
  protectedEditor: false,
};

function routineWithThreeSteps(): Routine {
  return createRoutine({
    id: "routine.test",
    title: "Test",
    locale: "de-AT",
    steps: [{ text: "Aufstehen" }, { text: "Anziehen" }, { text: "Frühstück" }],
  });
}

test("a routine is created with ordered steps and unique step ids (EDU-04)", () => {
  const routine = routineWithThreeSteps();

  assert.equal(routine.revision, 0);
  assert.deepEqual(
    routine.steps.map((step) => step.text),
    ["Aufstehen", "Anziehen", "Frühstück"],
  );
  assert.deepEqual(
    routine.steps.map((step) => step.id),
    ["routine.test-S01", "routine.test-S02", "routine.test-S03"],
  );
  assert.equal(new Set(routine.steps.map((step) => step.id)).size, routine.steps.length);
});

test("steps are added, removed, moved and renamed deliberately (EDU-04)", () => {
  const routine = routineWithThreeSteps();
  const added = addStep(routine, { text: "Fertig" });
  const removed = removeStep(added, "routine.test-S02");
  const moved = moveStep(removed, "routine.test-S04", 0);
  const renamed = renameStep(moved, "routine.test-S01", "Aufstehen bitte");

  assert.deepEqual(
    added.steps.map((step) => step.text),
    ["Aufstehen", "Anziehen", "Frühstück", "Fertig"],
  );
  assert.deepEqual(
    removed.steps.map((step) => step.id),
    ["routine.test-S01", "routine.test-S03", "routine.test-S04"],
  );
  assert.deepEqual(
    moved.steps.map((step) => step.id),
    ["routine.test-S04", "routine.test-S01", "routine.test-S03"],
  );
  assert.equal(moved.steps[0]?.text, "Fertig");
  assert.equal(renamed.steps[1]?.text, "Aufstehen bitte");
});

test("every deliberate change increases the revision by one (EDU-04)", () => {
  const routine = routineWithThreeSteps();
  const added = addStep(routine, { text: "Fertig" });
  const renamed = renameStep(added, "routine.test-S01", "Guten Morgen");
  const moved = moveStep(renamed, "routine.test-S04", 0);
  const removed = removeStep(moved, "routine.test-S02");

  assert.equal(added.revision, 1);
  assert.equal(renamed.revision, 2);
  assert.equal(moved.revision, 3);
  assert.equal(removed.revision, 4);
  assert.equal(routine.revision, 0, "the input routine keeps its revision");
});

test("a duplicate gets new step ids and leaves the original untouched (EDU-04)", () => {
  const routine = routineWithThreeSteps();
  const snapshot = structuredClone(routine);
  const copy = duplicateRoutine(routine, "routine.test-kopie");

  assert.equal(copy.id, "routine.test-kopie");
  assert.deepEqual(
    copy.steps.map((step) => step.text),
    ["Aufstehen", "Anziehen", "Frühstück"],
  );
  assert.deepEqual(
    copy.steps.map((step) => step.id),
    ["routine.test-kopie-S01", "routine.test-kopie-S02", "routine.test-kopie-S03"],
  );
  const shared = copy.steps.filter((step) => routine.steps.some((original) => original.id === step.id));
  assert.deepEqual(shared, [], "a copy must not share a step id with the original");
  assert.deepEqual(routine, snapshot, "the original routine must not be mutated");
});

test("discarding removes only the selected copy and never a board (EDU-04)", () => {
  const original = routineWithThreeSteps();
  const copy = duplicateRoutine(original, "routine.test-kopie");
  const routines = [original, copy];
  const state: AppState = {
    boards: [
      {
        id: "board.home",
        title: "Start",
        locale: "de-AT",
        columns: 4,
        rows: 4,
        tiles: [],
        revision: 0,
      },
    ],
    routines,
    packs: [],
    preferences,
  };
  const boardSnapshot = structuredClone(state.boards);

  const remaining = discardRoutine(routines, "routine.test-kopie");
  assert.deepEqual(
    remaining.map((routine) => routine.id),
    ["routine.test"],
  );

  const nextState = discardRoutineCopy(state, "routine.test-kopie");
  assert.deepEqual(
    nextState.routines.map((routine) => routine.id),
    ["routine.test", "routine.test-kopie"],
    "the discarded copy keeps its record",
  );
  assert.equal(
    findRoutine(nextState.routines, "routine.test-kopie")?.status,
    "discarded",
    "the discarded copy carries the state discarded",
  );
  assert.deepEqual(
    visibleRoutines(nextState.routines).map((routine) => routine.id),
    ["routine.test"],
    "the discarded copy is not offered any more",
  );
  assert.deepEqual(nextState.boards, boardSnapshot, "a discarded routine must not remove a board");
  assert.equal(findRoutine(nextState.routines, "routine.test")?.id, "routine.test");
});

test("a copy is a draft and the routine in use stays in use (EDU-04)", () => {
  const original = routineWithThreeSteps();
  const copy = duplicateRoutine(original, "routine.test-kopie");

  assert.equal(copy.status, "draft", "a copy starts as a draft");
  assert.notEqual(original.status, "discarded", "the original keeps its own state");
});

test("putting a routine into use changes the states and no board (EDU-04)", () => {
  const first = { ...routineWithThreeSteps(), status: "active" as const };
  const second = { ...routineWithThreeSteps(), id: "routine.test-zwei", status: "draft" as const };
  const state: AppState = {
    boards: [
      {
        id: "board.home",
        title: "Start",
        locale: "de-AT",
        columns: 4,
        rows: 4,
        tiles: [],
        revision: 0,
      },
    ],
    routines: [first, second],
    packs: [],
    preferences,
  };
  const boardSnapshot = structuredClone(state.boards);

  const next = activateRoutine(state, "routine.test-zwei");
  assert.equal(findRoutine(next.routines, "routine.test-zwei")?.status, "active");
  assert.equal(
    findRoutine(next.routines, "routine.test")?.status,
    "draft",
    "the routine that was in use becomes a draft",
  );
  assert.deepEqual(next.boards, boardSnapshot, "no board changes");
  assert.throws(() => activateRoutine(state, "routine.unbekannt"), RoutineError);
});

test("invalid step operations are rejected (negative case)", () => {
  const routine = routineWithThreeSteps();

  assert.throws(() => addStep(routine, { text: "   " }), RoutineError);
  assert.throws(() => removeStep(routine, "routine.test-S99"), RoutineError);
  assert.throws(() => moveStep(routine, "routine.test-S99", 0), RoutineError);
  assert.throws(() => moveStep(routine, "routine.test-S01", 7), RoutineError);
  assert.throws(() => moveStep(routine, "routine.test-S01", -1), RoutineError);
  assert.throws(() => moveStep(routine, "routine.test-S01", 0), RoutineError);
  assert.throws(() => renameStep(routine, "routine.test-S01", " "), RoutineError);
  assert.throws(() => renameStep(routine, "routine.test-S99", "Aufstehen"), RoutineError);
});

test("a duplicate needs a new id and an unknown routine cannot be discarded (negative case)", () => {
  const routine = routineWithThreeSteps();

  assert.throws(() => duplicateRoutine(routine, "routine.test"), RoutineError);
  assert.throws(() => duplicateRoutine(routine, "  "), RoutineError);
  assert.throws(() => discardRoutine([routine], "routine.unbekannt"), RoutineError);
  assert.throws(
    () =>
      discardRoutineCopy(
        { boards: [], routines: [routine], packs: [], preferences },
        "routine.unbekannt",
      ),
    RoutineError,
  );
});
