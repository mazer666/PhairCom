/**
 * The preparation workspace of the browser profile (EDU-01, EDU-02, EDU-04).
 *
 * The module wires the template library and the routine editor to the state
 * of the application. The cell editor and the print preview have their own
 * modules, so every part stays small.
 *
 * Every action reports what it did in a visible notice, because a change
 * that happens without a word is a change nobody can undo (GEN-02).
 */

import { TEMPLATES } from "../routines/library.js";
import { createCellEditor } from "./cell-editor-view.js";
import type { CellEditor } from "./cell-editor-view.js";
import { createEditorController } from "./editor-controller.js";
import { renderPrintArea, renderSteps, renderTemplates, stateLabel } from "./editor-view.js";
import { drawPrintPreview } from "./print-view.js";
import { renderSymbolResults } from "./symbol-search.js";
import { symbolStyleOf } from "./symbol-settings.js";
import { text } from "./texts.js";
import { printLanguageWarning } from "./print-language.js";
import type { Routine } from "../core/types.js";
import type { WorkspaceDeps } from "./workspace-deps.js";

function element<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (found === null) {
    throw new Error("missing element " + id);
  }
  return found as T;
}

/** The preparation workspace of the application. */
export interface PrepareWorkspace {
  /** Draws the workspace again; the application calls it after every change. */
  draw(): void;
  /** The editor of the cells, so the settings page can read the chosen cell. */
  cells: CellEditor;
}

/**
 * Wires the preparation workspace.
 *
 * The returned workspace draws itself again; the application calls it after
 * every change of the state.
 */
export function createPrepareWorkspace(deps: WorkspaceDeps): PrepareWorkspace {
  const templateSelect = element<HTMLSelectElement>("template-select");
  const templateLibrary = element<HTMLSelectElement>("template-library");
  const templateHint = element<HTMLParagraphElement>("template-hint");
  const routineTitle = element<HTMLInputElement>("routine-title");
  const stepList = element<HTMLOListElement>("step-list");
  const printTitle = element<HTMLHeadingElement>("print-title");
  const printSteps = element<HTMLOListElement>("print-steps");
  const printPages = element<HTMLDivElement>("print-pages");
  const printWarning = element<HTMLParagraphElement>("print-warning");
  const symbolSearch = element<HTMLInputElement>("symbol-search");
  const symbolResults = element<HTMLUListElement>("symbol-results");
  const routineState = element<HTMLParagraphElement>("routine-state");
  const activateButton = element<HTMLButtonElement>("activate-routine");

  const editor = createEditorController({
    state: () => deps.state(),
    update: (next) => deps.update(next),
    selected: () => selectedRoutine(),
    select: (routineId) => deps.selectRoutine(routineId),
    notify: (message) => deps.notify(message),
    allowed: (action) => deps.allowed(action),
    refusalReason: (action) => deps.refusalReason(action),
    confirm: (question) => deps.confirm(question),
  });

  const cells = createCellEditor(deps);

  function selectedRoutine(): Routine | null {
    const id = deps.selectedRoutineId();
    if (id === null) {
      return null;
    }
    return deps.state().routines.find((routine) => routine.id === id) ?? null;
  }

  /** Draws the list of the routines and the hint of the template library. */
  function drawTemplates(): void {
    renderTemplates(
      templateSelect,
      deps.state().routines,
      (routineId) => {
        deps.selectRoutine(routineId);
        draw();
      },
      deps.state().preferences.locale,
    );
    const template = TEMPLATES.find((entry) => entry.id === templateLibrary.value);
    templateHint.textContent = template?.description ?? "";
  }

  /**
   * Draws the state of the routine that is worked on (EDU-04).
   *
   * The state is named in the interface language, so the person sees
   * whether the copy is a draft or the one in use.
   */
  function drawRoutineState(): void {
    const routine = selectedRoutine();
    const locale = deps.state().preferences.locale;
    if (routine === null) {
      routineState.textContent = "";
      activateButton.disabled = true;
      return;
    }
    routineState.textContent = text("routine.state", locale) + ": " + stateLabel(routine, locale);
    activateButton.disabled = routine.status === "active";
  }

  /** Draws the steps of the routine that is worked on. */
  function drawSteps(): void {
    renderSteps(
      stepList,
      selectedRoutine(),
      {
        onSelectTemplate: () => undefined,
        onCopyTemplate: editor.copyRoutine,
        onDeleteRoutine: editor.deleteRoutine,
        onTitleChange: editor.changeTitle,
        onStepChange: editor.changeStep,
        onStepMove: editor.moveStepBy,
        onStepRemove: editor.removeStepBy,
      },
      deps.state().preferences.locale,
    );
  }

  /** Draws the print preview with the pages of the print profile (EDU-05). */
  function drawPrint(): void {
    const routine = selectedRoutine();
    renderPrintArea(printTitle, printSteps, routine);
    drawPrintPreview(
      routine,
      printPages,
      printWarning,
      languageWarning(),
      symbolStyleOf(deps.state().preferences),
    );
  }

  /**
   * The warning about a content that is not in the chosen content language.
   *
   * A routine that is only available in German is named before it is
   * printed, so no language is mixed silently (LAN-01).
   */
  function languageWarning(): string | null {
    const routine = selectedRoutine();
    const preferences = deps.state().preferences;
    if (routine === null) {
      return null;
    }
    return printLanguageWarning({
      interfaceLocale: preferences.locale,
      contentLocale: preferences.contentLocale,
      routineLocale: routine.locale,
    });
  }

  /** Connects the controls with the actions. */
  function wire(): void {
    element<HTMLButtonElement>("copy-template").addEventListener("click", editor.copyRoutine);
    element<HTMLButtonElement>("delete-routine").addEventListener("click", editor.deleteRoutine);
    activateButton.addEventListener("click", editor.activateSelectedRoutine);
    element<HTMLButtonElement>("add-step").addEventListener("click", editor.addStepText);
    element<HTMLButtonElement>("load-template").addEventListener("click", () => {
      editor.loadTemplate(templateLibrary.value);
    });
    element<HTMLButtonElement>("recreate-pilot-content").addEventListener("click", () => {
      editor.recreatePilotContent();
    });
    element<HTMLButtonElement>("print-routine").addEventListener("click", () => {
      drawPrint();
      window.print();
    });
    element<HTMLButtonElement>("save-routine").addEventListener("click", () => {
      deps.notify("Gespeichert.");
    });
    routineTitle.addEventListener("change", () => {
      editor.changeTitle(routineTitle.value);
    });
    symbolSearch.addEventListener("input", () => {
      const pack = deps.state().packs[0];
      if (pack !== undefined) {
        renderSymbolResults(
          symbolResults,
          pack,
          symbolSearch.value,
          deps.state().preferences.locale,
          (choice) => {
            cells.applySymbol(choice.concept.id);
          },
          symbolStyleOf(deps.state().preferences),
          (concept) => cells.symbolPreview(concept.id),
        );
      }
    });
    templateLibrary.addEventListener("change", drawTemplates);
  }

  /** Draws everything of the workspace again. */
  function draw(): void {
    drawTemplates();
    drawRoutineState();
    drawSteps();
    cells.draw();
    drawPrint();
  }

  for (const template of TEMPLATES) {
    templateLibrary.append(new Option(template.title, template.id));
  }
  wire();
  draw();
  return { draw, cells };
}

