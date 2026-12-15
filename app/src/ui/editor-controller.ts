/**
 * Actions of the routine editor (EDU-01, EDU-02, GEN-02).
 *
 * The controller owns no state. It asks the application for the current
 * state, changes the state through the domain and hands the new state back.
 * The domain keeps the rules and the application keeps the ownership of the
 * storage, so this module only translates a gesture into a state change.
 *
 * Invariants:
 * - Every change goes through the domain functions of `core/routine.ts`, so
 *   step ids and the revision follow the domain rules (EDU-04).
 * - A change of the prepared content never touches the communication board
 *   (EDU-01, GEN-02).
 * - Loading a template adds routines; it never replaces the routine the
 *   person works on (EDU-02).
 */

import {
  activateRoutine,
  addStep,
  discardRoutineCopy,
  duplicateRoutine,
  moveStep,
  removeStep,
  renameRoutine,
  renameStep,
  visibleRoutines,
} from "../core/routine.js";
import { pilotContentInContentLanguage } from "../core/seed-language.js";
import { starterRoutinesFor, switchTemplate } from "../routines/library.js";
import { text } from "./texts.js";
import type { AppState, Routine } from "../core/types.js";
import type { EditorAction } from "./access-policy.js";

/** What the controller needs from the application. */
export interface EditorControllerDeps {
  /** The state the application currently holds. */
  state(): AppState;
  /** Takes over a new state and stores it. */
  update(next: AppState): void;
  /** The routine the person works on. */
  selected(): Routine | null;
  /** Selects another routine after the list changed. */
  select(routineId: string | null): void;
  /** Reports a message to the person. */
  notify(message: string): void;
  /** Asks whether an action is allowed while the editor is protected. */
  allowed(action: EditorAction): boolean;
  /** The reason of a refusal, in plain words. */
  refusalReason(action: EditorAction): string | null;
  /** Asks the person to confirm a step that removes data. */
  confirm(question: string): boolean;
}

/** The actions of the preparation workspace. */
export interface EditorController {
  copyRoutine(): void;
  deleteRoutine(): void;
  activateSelectedRoutine(): void;
  changeTitle(title: string): void;
  changeStep(stepId: string, text: string): void;
  moveStepBy(stepId: string, offset: number): void;
  removeStepBy(stepId: string): void;
  addStepText(): void;
  loadTemplate(templateId: string): void;
  recreatePilotContent(): void;
}

/**
 * Builds the controller.
 *
 * The functions stay short on purpose: each of them performs one gesture
 * and reports what happened, so the reasons for a refusal stay visible
 * (GEN-02).
 */
export function createEditorController(deps: EditorControllerDeps): EditorController {
  /**
   * Refuses an action and names the reason.
   *
   * The reason is shown to the person, because a refusal without a reason
   * looks like a defect of the program (GEN-02).
   */
  function refuse(action: EditorAction): boolean {
    if (deps.allowed(action)) {
      return false;
    }
    deps.notify(deps.refusalReason(action) ?? "Der Editor ist geschützt.");
    return true;
  }

  function copyRoutine(): void {
    if (refuse("duplicate-routine")) {
      return;
    }
    const routine = deps.selected();
    if (routine === null) {
      return;
    }
    const copy = duplicateRoutine(routine, routine.id + "-kopie-" + Date.now());
    const next = { ...deps.state(), routines: [...deps.state().routines, copy] };
    // The selection is set before the update, so the drawing already shows
    // the new copy and no second drawing is needed.
    deps.select(copy.id);
    deps.update(next);
    deps.notify("Kopie angelegt. Die Vorlage bleibt unverändert.");
  }

  function deleteRoutine(): void {
    if (refuse("delete-copy")) {
      return;
    }
    const routine = deps.selected();
    if (routine === null) {
      return;
    }
    if (!deps.confirm("Diese Kopie wirklich löschen? Die Tafel bleibt unverändert.")) {
      return;
    }
    const next = discardRoutineCopy(deps.state(), routine.id);
    // The selection moves to a copy that is still offered; a discarded copy
    // is never selected (EDU-04).
    deps.select(visibleRoutines(next.routines)[0]?.id ?? null);
    deps.update(next);
    deps.notify("Kopie gelöscht. Die Vorlage bleibt erhalten.");
  }

  /**
   * Puts the routine that is worked on into use (EDU-04).
   *
   * The copy that was in use becomes a draft and no board changes.
   */
  function activateSelectedRoutine(): void {
    if (refuse("duplicate-routine")) {
      return;
    }
    const routine = deps.selected();
    if (routine === null) {
      return;
    }
    const next = activateRoutine(deps.state(), routine.id);
    deps.update(next);
    deps.notify("Routine in Gebrauch. Die Tafel bleibt unverändert.");
  }

  function changeTitle(title: string): void {
    if (refuse("change-title")) {
      return;
    }
    const routine = deps.selected();
    if (routine === null) {
      return;
    }
    deps.update(replaceRoutine(routine.id, (entry) => renameRoutine(entry, title)));
  }

  function changeStep(stepId: string, text: string): void {
    if (refuse("change-step")) {
      return;
    }
    const routine = deps.selected();
    if (routine === null) {
      return;
    }
    deps.update(replaceRoutine(routine.id, (entry) => renameStep(entry, stepId, text)));
  }

  function moveStepBy(stepId: string, offset: number): void {
    if (refuse("move-step")) {
      return;
    }
    const routine = deps.selected();
    if (routine === null) {
      return;
    }
    const index = routine.steps.findIndex((step) => step.id === stepId);
    const target = index + offset;
    if (index < 0 || target < 0 || target >= routine.steps.length) {
      return;
    }
    deps.update(replaceRoutine(routine.id, (entry) => moveStep(entry, stepId, target)));
  }

  function removeStepBy(stepId: string): void {
    if (refuse("remove-step")) {
      return;
    }
    const routine = deps.selected();
    if (routine === null) {
      return;
    }
    deps.update(replaceRoutine(routine.id, (entry) => removeStep(entry, stepId)));
  }

  function addStepText(): void {
    if (refuse("add-step")) {
      return;
    }
    const routine = deps.selected();
    if (routine === null) {
      return;
    }
    deps.update(replaceRoutine(routine.id, (entry) => addStep(entry, { text: "Neuer Schritt" })));
  }

  /**
   * Adds the routines of a template of the library (EDU-02).
   *
   * The routine the person works on keeps its steps and its step ids, so the
   * current step stays identifiable after the switch and after the switch
   * back.
   */
  function loadTemplate(templateId: string): void {
    if (refuse("add-step")) {
      return;
    }
    const current = deps.state();
    const anchor = deps.selected()?.id ?? current.routines[0]?.id;
    const locale = current.preferences.contentLocale;
    if (anchor === undefined) {
      const routines = starterRoutinesFor(templateId, locale);
      deps.select(routines[0]?.id ?? null);
      deps.update({ ...current, routines });
      deps.notify("Vorlage geladen.");
      return;
    }
    const routines = switchTemplate(current.routines, anchor, templateId, locale);
    deps.update({ ...current, routines });
    deps.notify("Vorlage hinzugefügt. Die offene Routine bleibt unverändert.");
  }

  /** Replaces one routine of the state and keeps everything else as it is. */
  function replaceRoutine(
    routineId: string,
    change: (routine: Routine) => Routine,
  ): AppState {
    const current = deps.state();
    return {
      ...current,
      routines: current.routines.map((entry) => (entry.id === routineId ? change(entry) : entry)),
    };
  }

  /**
   * Creates the prepared boards and the starter routines again in the
   * content language (LAN-01, #29).
   *
   * The command is deliberate: a change of the content language never
   * rewrites the content of the installation. The prepared content is
   * replaced only while it still carries the seed; content of the person
   * stays as it is.
   */
  function recreatePilotContent(): void {
    const current = deps.state();
    const result = pilotContentInContentLanguage(current, current.preferences.contentLocale);
    if (result.refused) {
      deps.notify(text("notify.pilotContentKept", current.preferences.locale));
      return;
    }
    if (!result.changed) {
      deps.notify(text("notify.pilotContentUnchanged", current.preferences.locale));
      return;
    }
    deps.update(result.state);
    deps.notify(text("notify.pilotContentCreated", current.preferences.locale));
  }

  return {
    copyRoutine,
    deleteRoutine,
    activateSelectedRoutine,
    changeTitle,
    changeStep,
    moveStepBy,
    removeStepBy,
    addStepText,
    loadTemplate,
    recreatePilotContent,
  };
}
