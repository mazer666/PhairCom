import assert from "node:assert/strict";
import { test } from "node:test";
import { canEdit } from "../../src/ui/access-policy.js";
import { createEditorController } from "../../src/ui/editor-controller.js";
import { visibleRoutines } from "../../src/core/routine.js";
import { createPilotBoards, createStarterRoutines } from "../../src/core/seed.js";
import type { AppState, Locale } from "../../src/core/types.js";
import type { EditorControllerDeps } from "../../src/ui/editor-controller.js";

function seedState(protectedEditor = false, contentLocale: Locale = "de-AT"): AppState {
  return {
    boards: createPilotBoards(),
    routines: createStarterRoutines(),
    packs: [],
    preferences: {
      locale: "de-AT",
      contentLocale,
      theme: "leinen-petrol",
      protectedEditor,
    },
  };
}

interface Harness {
  deps: EditorControllerDeps;
  current(): AppState;
  selectedId(): string | null;
  messages: string[];
}

function harness(protectedEditor = false, contentLocale: Locale = "de-AT"): Harness {
  let current = seedState(protectedEditor, contentLocale);
  let selected: string | null = current.routines[0]?.id ?? null;
  const messages: string[] = [];
  const deps: EditorControllerDeps = {
    state: () => current,
    update: (next) => {
      current = next;
    },
    selected: () => current.routines.find((routine) => routine.id === selected) ?? null,
    select: (routineId) => {
      selected = routineId;
    },
    notify: (message) => {
      messages.push(message);
    },
    allowed: (action) => canEdit(current.preferences, action).allowed,
    refusalReason: (action) => canEdit(current.preferences, action).reason,
    confirm: () => true,
  };
  return {
    deps,
    current: () => current,
    selectedId: () => selected,
    messages,
  };
}

test("a copy is a new routine with new step ids and leaves the original alone", () => {
  const test = harness();
  const editor = createEditorController(test.deps);
  const original = test.current().routines[0];

  editor.copyRoutine();

  const routines = test.current().routines;
  assert.equal(routines.length, 5, "the copy is added");
  const copy = routines[routines.length - 1];
  assert.ok(copy, "the copy exists");
  assert.notEqual(copy.id, original?.id, "the copy has its own id");
  assert.deepEqual(copy.steps.map((step) => step.text), original?.steps.map((step) => step.text));
  assert.notDeepEqual(copy.steps.map((step) => step.id), original?.steps.map((step) => step.id));
  assert.equal(test.selectedId(), copy.id, "the copy is the routine that is worked on");
});

test("the protected editor refuses a copy and gives the reason", () => {
  const test = harness(true);
  const editor = createEditorController(test.deps);

  editor.copyRoutine();

  assert.equal(test.current().routines.length, 4, "nothing was added");
  assert.match(test.messages.join(" "), /geschützt/i);
});

test("a deleted copy leaves the other routines alone", () => {
  const test = harness();
  const editor = createEditorController(test.deps);
  editor.copyRoutine();
  const copyId = test.selectedId();

  editor.deleteRoutine();

  const routines = test.current().routines;
  const copy = routines.find((routine) => routine.id === copyId);
  assert.equal(copy?.status, "discarded", "the copy is discarded");
  assert.ok(
    !visibleRoutines(routines).some((routine) => routine.id === copyId),
    "the deleted copy is not offered any more",
  );
  assert.equal(routines.length, 5, "the record of the copy stays");
  assert.equal(visibleRoutines(routines).length, 4, "the other copies stay and are offered");
});

test("a discarded copy removes nothing when the person cancels (EDU-04)", () => {
  const test = harness();
  const editor = createEditorController(test.deps);
  editor.copyRoutine();
  const copyId = test.selectedId();
  const before = test.current().routines.length;

  test.deps.confirm = () => false;
  editor.deleteRoutine();

  const routines = test.current().routines;
  assert.equal(routines.length, before, "nothing was removed");
  assert.ok(
    routines.some((routine) => routine.id === copyId && routine.status !== "discarded"),
    "the copy is still there",
  );
});

test("putting the routine in use changes no board (EDU-04)", () => {
  const test = harness();
  const editor = createEditorController(test.deps);
  const boards = structuredClone(test.current().boards);

  editor.activateSelectedRoutine();

  const routines = test.current().routines;
  assert.equal(routines.find((routine) => routine.id === test.selectedId())?.status, "active");
  assert.equal(routines.filter((routine) => routine.status === "active").length, 1, "one routine is in use");
  assert.deepEqual(test.current().boards, boards, "no board changes");
});

test("a title change touches only the routine that is worked on", () => {
  const test = harness();
  const editor = createEditorController(test.deps);
  const otherId = test.current().routines[1]?.id;
  const otherTitle = test.current().routines[1]?.title;

  editor.changeTitle("Neuer Titel");

  const routines = test.current().routines;
  assert.equal(routines[0]?.title, "Neuer Titel");
  assert.equal(routines.find((routine) => routine.id === otherId)?.title, otherTitle);
});

test("a step cannot be moved out of the list", () => {
  const test = harness();
  const editor = createEditorController(test.deps);
  const routine = test.current().routines[0];
  const firstStep = routine?.steps[0];
  const before = routine?.steps.map((step) => step.id);

  editor.moveStepBy(firstStep?.id ?? "", -1);

  assert.deepEqual(test.current().routines[0]?.steps.map((step) => step.id), before);
});

test("a template is added and the open routine stays the same", () => {
  const test = harness();
  const editor = createEditorController(test.deps);
  const openId = test.selectedId();
  const openSteps = test.current().routines[0]?.steps.map((step) => step.id);
  const before = test.current().routines.length;

  editor.loadTemplate("now-next");

  const routines = test.current().routines;
  assert.ok(routines.length > before, "the routines of the template are added");
  assert.equal(test.selectedId(), openId, "the open routine stays selected");
  assert.deepEqual(routines[0]?.steps.map((step) => step.id), openSteps, "its steps keep their ids");
  assert.ok(
    routines.some((routine) => routine.title.includes("Jetzt")),
    "the now-next template is in the list",
  );
});

test("a template is not added while the editor is protected", () => {
  const test = harness(true);
  const editor = createEditorController(test.deps);
  const before = test.current().routines.length;

  editor.loadTemplate("choice-board");

  assert.equal(test.current().routines.length, before, "the list stays as it is");
  assert.match(test.messages.join(" "), /geschützt/i);
});

test("the command of the person creates the pilot content in the content language", () => {
  const test = harness(false, "fr");
  const controller = createEditorController(test.deps);
  controller.recreatePilotContent();
  assert.equal(test.current().boards[0]?.locale, "fr");
  assert.match(test.messages[0] ?? "", /Inhaltssprache/);
});

test("the command keeps a routine of the person", () => {
  const test = harness(false, "fr");
  const controller = createEditorController(test.deps);
  const routine = test.current().routines[0];
  assert.ok(routine !== undefined, "the starter routine exists");
  controller.changeStep(routine.steps[0]?.id ?? "", "Mein Schritt");
  controller.recreatePilotContent();
  assert.equal(test.current().boards[0]?.locale, "fr");
  assert.equal(test.current().routines[0]?.steps[0]?.text, "Mein Schritt");
});
