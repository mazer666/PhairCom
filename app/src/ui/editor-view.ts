/**
 * Rendering of the preparation workspace (EDU-01, EDU-04, EDU-05, LAN-01).
 *
 * The editor shows a copy of a routine, never the active board, and every
 * action is available without drag and drop (EDU-01).
 */

import { visibleRoutines } from "../core/routine.js";
import { text } from "./texts.js";
import type { Routine } from "../core/types.js";

export interface EditorHandlers {
  onSelectTemplate(routineId: string): void;
  onCopyTemplate(): void;
  onDeleteRoutine(): void;
  onTitleChange(title: string): void;
  onStepChange(stepId: string, text: string): void;
  onStepMove(stepId: string, offset: number): void;
  onStepRemove(stepId: string): void;
}

/**
 * The name of the state of a routine in the interface language (EDU-04).
 *
 * The state is part of the name of the copy, so the person sees at once
 * which copy is in use.
 */
export function stateLabel(routine: Routine, locale: string): string {
  if (routine.status === "active") {
    return text("state.active", locale);
  }
  if (routine.status === "discarded") {
    return text("state.discarded", locale);
  }
  return text("state.draft", locale);
}

/**
 * Fills the template list with the routines that are offered.
 *
 * A discarded copy keeps its record but is no longer offered (EDU-04).
 */
export function renderTemplates(
  select: HTMLSelectElement,
  routines: Routine[],
  onSelect: (routineId: string) => void,
  locale = "de-AT",
): void {
  const previous = select.value;
  select.replaceChildren();
  for (const routine of visibleRoutines(routines)) {
    const option = document.createElement("option");
    option.value = routine.id;
    option.textContent = routine.title + " · " + stateLabel(routine, locale);
    select.append(option);
  }
  if (routines.some((routine) => routine.id === previous)) {
    select.value = previous;
  }
  select.onchange = () => {
    onSelect(select.value);
  };
}

/**
 * Draws the steps of the selected routine.
 *
 * Every step is an editable text field with buttons that work by keyboard
 * (EDU-01). The order of the list is the order of the steps, and a change
 * is reported to the caller, which owns the state.
 */
export function renderSteps(
  list: HTMLOListElement,
  routine: Routine | null,
  handlers: EditorHandlers,
  locale: string,
): void {
  list.replaceChildren();
  if (routine === null) {
    return;
  }
  for (const step of routine.steps) {
    const item = document.createElement("li");
    item.dataset.stepId = step.id;

    const field = document.createElement("input");
    field.type = "text";
    field.value = step.text;
    field.setAttribute("aria-label", text("label.stepText", locale));
    field.addEventListener("change", () => {
      handlers.onStepChange(step.id, field.value);
    });

    const up = document.createElement("button");
    up.type = "button";
    up.textContent = text("button.stepUp", locale);
    up.addEventListener("click", () => {
      handlers.onStepMove(step.id, -1);
    });

    const down = document.createElement("button");
    down.type = "button";
    down.textContent = text("button.stepDown", locale);
    down.addEventListener("click", () => {
      handlers.onStepMove(step.id, 1);
    });

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = text("button.stepRemove", locale);
    remove.addEventListener("click", () => {
      handlers.onStepRemove(step.id);
    });

    item.append(field, up, down, remove);
    list.append(item);
  }
}

/** Fills the print area with the selected routine (EDU-03, EDU-05). */
export function renderPrintArea(
  title: HTMLElement,
  steps: HTMLOListElement,
  routine: Routine | null,
): void {
  title.textContent = routine?.title ?? "";
  steps.replaceChildren();
  if (routine === null) {
    return;
  }
  for (const step of routine.steps) {
    const item = document.createElement("li");
    item.textContent = step.text;
    steps.append(item);
  }
}
