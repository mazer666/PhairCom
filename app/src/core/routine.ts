/**
 * Routine domain (EDU-04).
 *
 * A routine is a copy that belongs to the user: the user creates it, edits
 * it, duplicates it and discards it. Every copy carries its state in the
 * lifecycle: it is a draft while it is written, active while it is in use
 * and discarded when the person removes it (EDU-04).
 *
 * Invariants:
 * - Functions never mutate their input. A deliberate change returns a new
 *   routine whose `revision` is one higher than the input.
 * - Step ids are unique inside a routine. A duplicated routine gets new step
 *   ids, so the copy and the original never share a step (EDU-04).
 * - Discarding a routine ends that copy only. Boards are never touched,
 *   because a routine is not a board and holds no board reference (EDU-04).
 * - A copy that is discarded keeps its record, so nothing is lost silently;
 *   it is simply no longer offered (EDU-04).
 */

import type { AppState, ArtworkRef, Lifecycle, Locale, Routine, RoutineStep } from "./types.js";

/** Raised when a routine operation is not allowed by the domain rules. */
export class RoutineError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RoutineError";
  }
}

/** Content of a step. The id belongs to the routine, not to the content. */
export interface RoutineStepDraft {
  text: string;
  artwork?: ArtworkRef;
}

export interface RoutineInit {
  id: string;
  title: string;
  locale: Locale;
  steps?: RoutineStepDraft[];
  /** The state of the routine; a new routine is a draft (EDU-04). */
  status?: Lifecycle;
}

/** Step id for a routine. The routine id keeps ids of copies apart (EDU-04). */
export function stepId(routineId: string, number: number): string {
  return `${routineId}-S${String(number).padStart(2, "0")}`;
}

/** Highest step number used so far, so a new step never reuses an id. */
function nextStepNumber(routine: Routine): number {
  const prefix = `${routine.id}-S`;
  let highest = 0;
  for (const step of routine.steps) {
    if (!step.id.startsWith(prefix)) {
      continue;
    }
    const value = Number.parseInt(step.id.slice(prefix.length), 10);
    if (Number.isInteger(value) && value > highest) {
      highest = value;
    }
  }
  return highest + 1;
}

/** Creates a routine. The initial revision is zero: nothing was changed yet. */
export function createRoutine(init: RoutineInit): Routine {
  if (init.id.trim() === "") {
    throw new RoutineError("a routine needs an id");
  }
  if (init.title.trim() === "") {
    throw new RoutineError("a routine needs a title");
  }
  let routine: Routine = {
    id: init.id,
    title: init.title,
    locale: init.locale,
    steps: [],
    revision: 0,
    status: init.status ?? "draft",
  };
  for (const draft of init.steps ?? []) {
    const step = placeStep(routine, draft);
    routine = { ...routine, steps: [...routine.steps, step] };
  }
  return routine;
}

/**
 * Builds a step without touching the revision. Shared by routine creation
 * and by `addStep`, so a step is built the same way in both cases.
 */
function placeStep(routine: Routine, draft: RoutineStepDraft): RoutineStep {
  const text = draft.text.trim();
  if (text === "") {
    throw new RoutineError("a step needs a text");
  }
  return {
    id: stepId(routine.id, nextStepNumber(routine)),
    text,
    ...(draft.artwork === undefined ? {} : { artwork: draft.artwork }),
  };
}

/** Adds a step at the end of the routine. */
export function addStep(routine: Routine, draft: RoutineStepDraft): Routine {
  const step = placeStep(routine, draft);
  return { ...routine, steps: [...routine.steps, step], revision: routine.revision + 1 };
}

/** Inserts a step at a given position; the position must be inside the list. */
export function insertStep(routine: Routine, draft: RoutineStepDraft, index: number): Routine {
  const text = draft.text.trim();
  if (text === "") {
    throw new RoutineError("a step needs a text");
  }
  if (!Number.isInteger(index) || index < 0 || index > routine.steps.length) {
    throw new RoutineError(`step position ${index} is outside the routine`);
  }
  const step: RoutineStep = {
    id: stepId(routine.id, nextStepNumber(routine)),
    text,
    ...(draft.artwork === undefined ? {} : { artwork: draft.artwork }),
  };
  const steps = [...routine.steps];
  steps.splice(index, 0, step);
  return { ...routine, steps, revision: routine.revision + 1 };
}

/** Removes a step; the remaining steps keep their id and their order. */
export function removeStep(routine: Routine, stepIdValue: string): Routine {
  if (!routine.steps.some((step) => step.id === stepIdValue)) {
    throw new RoutineError(`step "${stepIdValue}" is not in routine "${routine.id}"`);
  }
  return {
    ...routine,
    steps: routine.steps.filter((step) => step.id !== stepIdValue),
    revision: routine.revision + 1,
  };
}

/** Moves a step to another position. The step keeps its id (EDU-04). */
export function moveStep(routine: Routine, stepIdValue: string, toIndex: number): Routine {
  const fromIndex = routine.steps.findIndex((step) => step.id === stepIdValue);
  if (fromIndex < 0) {
    throw new RoutineError(`step "${stepIdValue}" is not in routine "${routine.id}"`);
  }
  if (!Number.isInteger(toIndex) || toIndex < 0 || toIndex >= routine.steps.length) {
    throw new RoutineError(`step position ${toIndex} is outside the routine`);
  }
  if (fromIndex === toIndex) {
    throw new RoutineError(`step "${stepIdValue}" is already at position ${toIndex}`);
  }
  const steps = [...routine.steps];
  const [moved] = steps.splice(fromIndex, 1);
  if (moved === undefined) {
    throw new RoutineError(`step "${stepIdValue}" is not in routine "${routine.id}"`);
  }
  steps.splice(toIndex, 0, moved);
  return { ...routine, steps, revision: routine.revision + 1 };
}

/** Renames the text of a step; the step keeps its id and its position. */
export function renameStep(routine: Routine, stepIdValue: string, text: string): Routine {
  const newText = text.trim();
  if (newText === "") {
    throw new RoutineError("a step needs a text");
  }
  if (!routine.steps.some((step) => step.id === stepIdValue)) {
    throw new RoutineError(`step "${stepIdValue}" is not in routine "${routine.id}"`);
  }
  return {
    ...routine,
    steps: routine.steps.map((step) =>
      step.id === stepIdValue ? { ...step, text: newText } : step,
    ),
    revision: routine.revision + 1,
  };
}

/**
 * Renames a routine. The title belongs to the routine, so a rename is a
 * deliberate change and raises the revision (EDU-04).
 */
export function renameRoutine(routine: Routine, title: string): Routine {
  const newTitle = title.trim();
  if (newTitle === "") {
    throw new RoutineError("a routine needs a title");
  }
  return { ...routine, title: newTitle, revision: routine.revision + 1 };
}

/**
 * Duplicates a routine into a new id. Every step of the copy gets a new id
 * and the original routine stays untouched (EDU-04).
 */
export function duplicateRoutine(routine: Routine, newId: string): Routine {
  if (newId.trim() === "") {
    throw new RoutineError("a copy needs an id");
  }
  if (newId === routine.id) {
    throw new RoutineError(`a copy of "${routine.id}" needs a different id`);
  }
  const steps = routine.steps.map((step, index) => ({
    id: stepId(newId, index + 1),
    text: step.text,
    ...(step.artwork === undefined ? {} : { artwork: step.artwork }),
  }));
  return {
    id: newId,
    title: routine.title,
    locale: routine.locale,
    steps,
    revision: 0,
    // A copy is a draft until the person puts it into use; the original
    // keeps its own state (EDU-04).
    status: "draft",
  };
}

/** The routine with the given id, if the list holds it. */
export function findRoutine(routines: Routine[], routineId: string): Routine | undefined {
  return routines.find((routine) => routine.id === routineId);
}

/** Removes one routine copy from a list. The other copies stay untouched (EDU-04). */
export function discardRoutine(routines: Routine[], routineId: string): Routine[] {
  if (findRoutine(routines, routineId) === undefined) {
    throw new RoutineError(`routine "${routineId}" is not in the list`);
  }
  return routines.filter((routine) => routine.id !== routineId);
}

/**
 * Discards one routine copy inside an application state. Boards are copied
 * over unchanged, so a discarded routine never removes a board (EDU-04).
 */
export function discardRoutineCopy(state: AppState, routineId: string): AppState {
  if (findRoutine(state.routines, routineId) === undefined) {
    throw new RoutineError(`routine "${routineId}" is not in the state`);
  }
  return {
    ...state,
    routines: state.routines.map((routine) =>
      routine.id === routineId ? { ...routine, status: "discarded" } : routine,
    ),
  };
}

/**
 * Puts one routine into use.
 *
 * The routine that was in use becomes a draft, every other copy keeps its
 * state and no board changes (EDU-04).
 */
export function activateRoutine(state: AppState, routineId: string): AppState {
  if (findRoutine(state.routines, routineId) === undefined) {
    throw new RoutineError("the routine " + routineId + " is not in the state");
  }
  return {
    ...state,
    routines: state.routines.map((routine) => {
      if (routine.id === routineId) {
        return { ...routine, status: "active" };
      }
      return routine.status === "active" ? { ...routine, status: "draft" } : routine;
    }),
  };
}

/** The copies that are still offered; a discarded copy is not shown (EDU-04). */
export function visibleRoutines(routines: Routine[]): Routine[] {
  return routines.filter((routine) => (routine.status ?? "draft") !== "discarded");
}

/** The routine that is in use, or undefined when none is active (EDU-04). */
export function activeRoutine(routines: Routine[]): Routine | undefined {
  return routines.find((routine) => routine.status === "active");
}
