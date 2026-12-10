import assert from "node:assert/strict";
import { test } from "node:test";
import { RoutineError, createRoutine } from "../../src/core/routine.js";
import {
  COMMUNICATION_INTENTS,
  TEMPLATES,
  prepareRoutine,
  starterRoutinesFor,
  switchTemplate,
  templateIds,
  templateIntents,
} from "../../src/routines/library.js";
import type { Routine } from "../../src/core/types.js";

/** Terms that must not appear in the starter content: no school context, no personal data. */
const FORBIDDEN_TERMS = [
  "Schule",
  "schulisch",
  "Lehrer",
  "Lehrerin",
  "Klasse",
  "Klassenzimmer",
  "Unterricht",
  "Schulhof",
  "Herr",
  "Frau",
  "Adresse",
  "Geburtstag",
];

/** A routine that stands for the copy a person works on. */
function openRoutine(): Routine {
  return createRoutine({
    id: "routine.offen",
    title: "Mein Tagesablauf",
    locale: "de-AT",
    steps: [{ text: "Aufstehen" }, { text: "Frühstück essen" }],
  });
}

/** All step texts of a list of routines. */
function stepTexts(routines: Routine[]): string[] {
  return routines.flatMap((routine) => routine.steps.map((step) => step.text));
}

test("the library offers the four templates of the requirement (EDU-02)", () => {
  assert.deepEqual(templateIds(), [
    "communication",
    "now-next",
    "visual-daily-schedule",
    "choice-board",
  ]);
  assert.equal(TEMPLATES.length, 4);
  for (const template of TEMPLATES) {
    assert.equal(template.locale, "de-AT");
    assert.notEqual(template.title.trim(), "");
    assert.notEqual(template.description.trim(), "");
  }
});

test("every template brings its own starter content in German (EDU-02)", () => {
  for (const templateId of templateIds()) {
    const routines = starterRoutinesFor(templateId);
    assert.ok(routines.length > 0, `${templateId} needs starter content`);
    for (const routine of routines) {
      assert.ok(routine.steps.length > 0);
      assert.equal(routine.locale, "de-AT");
      assert.notEqual(routine.title.trim(), "");
    }
  }
});

test("the starter content is age neutral, without school terms and without names", () => {
  for (const templateId of templateIds()) {
    for (const text of stepTexts(starterRoutinesFor(templateId))) {
      for (const term of FORBIDDEN_TERMS) {
        assert.equal(
          text.includes(term),
          false,
          `"${text}" must not contain the forbidden term "${term}"`,
        );
      }
      assert.equal(/\d/.test(text), false, `"${text}" must not contain digits`);
    }
  }
});

/**
 * Revisions of the template routines. They prove that the templates are
 * built with the domain functions: a routine created in one call keeps
 * revision zero, and every deliberate change of the build raises it.
 */
const EXPECTED_REVISIONS: Record<string, number[]> = {
  communication: [4, 4, 4],
  "now-next": [8, 6, 9],
  "visual-daily-schedule": [4, 5, 4, 4],
  "choice-board": [4],
};

test("the starter routines are built by the domain, not by hand (EDU-02)", () => {
  for (const templateId of templateIds()) {
    const routines = starterRoutinesFor(templateId);
    for (const routine of routines) {
      const stepIds = routine.steps.map((step) => step.id);
      assert.equal(new Set(stepIds).size, stepIds.length);
      for (const stepId of stepIds) {
        assert.ok(
          stepId.startsWith(`${routine.id}-S`),
          `step id "${stepId}" must belong to routine "${routine.id}"`,
        );
      }
    }
    assert.deepEqual(
      routines.map((routine) => routine.revision),
      EXPECTED_REVISIONS[templateId],
      `${templateId} must be built with the domain functions`,
    );
  }
});

test("switching a template keeps the open routine and adds the new template separately (EDU-02)", () => {
  const open = openRoutine();
  const before = structuredClone(open);
  const result = switchTemplate([open], open.id, "communication");

  assert.equal(result.length, 4);
  const kept = result.find((routine) => routine.id === open.id);
  assert.ok(kept !== undefined);
  assert.deepEqual(kept, before);
  assert.deepEqual(
    kept.steps.map((step) => step.id),
    open.steps.map((step) => step.id),
  );
  const added = result.filter((routine) => routine.id !== open.id);
  assert.equal(added.length, 3);
  for (const routine of added) {
    assert.ok(routine.steps.length > 0);
  }
});

test("the current step stays identifiable when switching back and forth (EDU-02)", () => {
  const open = openRoutine();
  const currentStep = open.steps[1];
  if (currentStep === undefined) {
    throw new Error("the open routine needs a second step");
  }
  const currentStepId = currentStep.id;

  const toCommunication = switchTemplate([open], open.id, "communication");
  const back = switchTemplate(toCommunication, open.id, "visual-daily-schedule");
  const again = switchTemplate(back, open.id, "communication");

  for (const list of [toCommunication, back, again]) {
    const kept = list.find((routine) => routine.id === open.id);
    assert.ok(kept !== undefined);
    const step = kept.steps.find((entry) => entry.id === currentStepId);
    if (step === undefined) {
      throw new Error("the current step must keep its id");
    }
    assert.equal(step.text, "Frühstück essen");
    assert.equal(kept.steps.indexOf(step), 1);
  }
});

test("switching a template does not change the list of the caller", () => {
  const open = openRoutine();
  const list = [open];
  const result = switchTemplate(list, open.id, "choice-board");

  assert.equal(list.length, 1);
  assert.equal(list[0]?.steps.length, 2);
  assert.notEqual(result, list);
});

test("a template that is already in the list is not added twice (EDU-02)", () => {
  const open = openRoutine();
  const once = switchTemplate([open], open.id, "communication");
  const twice = switchTemplate(once, open.id, "communication");

  assert.equal(once.length, twice.length);
  assert.deepEqual(
    twice.map((routine) => routine.id),
    once.map((routine) => routine.id),
  );
});

test("preparing a routine gives an editable copy with new step ids (EDU-02, GEN-02)", () => {
  const source = openRoutine();
  const before = structuredClone(source);
  const prepared = prepareRoutine(source, "routine.meine-kopie");

  assert.equal(prepared.isCopy, true);
  assert.equal(prepared.routine.id, "routine.meine-kopie");
  assert.deepEqual(
    prepared.routine.steps.map((step) => step.text),
    source.steps.map((step) => step.text),
  );
  assert.deepEqual(source, before, "the original stays unchanged");
  for (const step of prepared.routine.steps) {
    assert.equal(
      source.steps.some((entry) => entry.id === step.id),
      false,
      "a copy has its own step ids",
    );
  }
});

test("a routine that already carries the target id is the copy itself (EDU-04)", () => {
  const source = openRoutine();
  const prepared = prepareRoutine(source, source.id);

  assert.equal(prepared.isCopy, false);
  assert.equal(prepared.routine, source);
});

test("an unknown template or routine is rejected instead of ignored", () => {
  const open = openRoutine();

  assert.throws(() => starterRoutinesFor("unknown-template"), RoutineError);
  assert.throws(() => switchTemplate([open], "routine.gibt-es-nicht", "communication"), RoutineError);
  assert.throws(() => switchTemplate([open], open.id, "unknown-template"), RoutineError);
  assert.throws(() => prepareRoutine(open, "   "), RoutineError);
});

/**
 * Every template carries one utterance per intention (COM-05).
 *
 * The check reads the intentions of the library itself, so a template that
 * loses an intention is noticed before it reaches the interface.
 */
test("every template carries one utterance per intention (COM-05)", () => {
  for (const templateId of templateIds()) {
    const intents = templateIntents(templateId);
    assert.deepEqual(
      intents,
      [...COMMUNICATION_INTENTS],
      `${templateId} must cover every intention`,
    );
  }
});
