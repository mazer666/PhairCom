/**
 * Bootstrap of the PhairCom M1 browser application.
 *
 * The application owns no domain logic: it wires the domain, the local data
 * layer and the browser adapters together and renders the result (ADR M1-STACK).
 */

import { BrowserStore } from "./adapters/local-storage.js";
import { BrowserSpeech } from "./adapters/speech.js";
import { createPilotBoard, createStarterRoutines } from "./core/seed.js";
import { addStep, discardRoutineCopy, duplicateRoutine, findRoutine, moveStep, removeStep, renameRoutine, renameStep } from "./core/routine.js";
import type { AppState, Locale, Routine, ThemeId, Tile } from "./core/types.js";
import { LOCALES, THEMES } from "./core/types.js";
import { createBackup, parseBackup, restoreBackup } from "./data/backup.js";
import { LocalStateStorage } from "./data/storage.js";
import { renderBoard } from "./ui/board-view.js";
import { renderPrintArea, renderSteps, renderTemplates } from "./ui/editor-view.js";
import { clearNotice, showNotice } from "./ui/notices.js";
import { appendEntry, clearSentence, emptySentence, sentenceText, shouldStartOutput, undoEntry } from "./ui/sentence-state.js";

/** Repeated events of one gesture start one output; a later deliberate activation works (COM-09). */
const REPEAT_WINDOW_MS = 400;

function element<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (found === null) {
    throw new Error("missing element " + id);
  }
  return found as T;
}

const notice = element<HTMLParagraphElement>("app-notice");
const boardGrid = element<HTMLDivElement>("board-grid");
const sentenceTextNode = element<HTMLParagraphElement>("sentence-text");
const templateSelect = element<HTMLSelectElement>("template-select");
const routineTitle = element<HTMLInputElement>("routine-title");
const stepList = element<HTMLOListElement>("step-list");
const printTitle = element<HTMLHeadingElement>("print-title");
const printSteps = element<HTMLOListElement>("print-steps");
const localeSelect = element<HTMLSelectElement>("ui-locale");
const contentLocaleSelect = element<HTMLSelectElement>("content-locale");
const themeSelect = element<HTMLSelectElement>("ui-theme");
const protectionToggle = element<HTMLButtonElement>("toggle-protection");
const importInput = element<HTMLInputElement>("import-backup");

const store = new BrowserStore(window.localStorage);
const storage = new LocalStateStorage(store, {
  onNotice: (condition) => showNotice(notice, condition.message),
});
const speech = new BrowserSpeech();

function seedState(): AppState {
  return {
    boards: [createPilotBoard()],
    routines: createStarterRoutines(),
    packs: [],
    preferences: {
      locale: "de-AT",
      contentLocale: "de-AT",
      theme: "leinen-petrol",
      protectedEditor: false,
    },
  };
}

let state: AppState = storage.read() ?? seedState();
let sentence = emptySentence();
let selectedRoutineId: string | null = state.routines[0]?.id ?? null;
let lastGesture: { tileId: string; source: string } | null = null;
let lastGestureAt = 0;

function currentBoard() {
  return state.boards[0];
}

function selectedRoutine(): Routine | null {
  if (selectedRoutineId === null) {
    return null;
  }
  return findRoutine(state.routines, selectedRoutineId) ?? null;
}

/** Writes the state and shows a visible notice when the write failed (LOC-03). */
function persist(): void {
  const result = storage.write(state);
  if (!result.ok) {
    showNotice(notice, result.reason ?? "Speichern nicht möglich. Die letzte gespeicherte Tafel bleibt verfügbar.");
  }
}

function update(next: AppState): void {
  state = next;
  persist();
  render();
}

/** One activation per gesture; a deliberate repetition after the window works (COM-09). */
function acceptsGesture(tileId: string, source: string): boolean {
  const now = Date.now();
  const gesture = { tileId, source };
  if (shouldStartOutput(lastGesture, gesture)) {
    lastGesture = gesture;
    lastGestureAt = now;
    return true;
  }
  if (now - lastGestureAt > REPEAT_WINDOW_MS) {
    lastGesture = gesture;
    lastGestureAt = now;
    return true;
  }
  return false;
}

function speak(text: string): void {
  if (!speech.isAvailable()) {
    showNotice(notice, "Offline-Sprache ist auf diesem Gerät nicht verfügbar. Die Kommunikationstafel bleibt nutzbar.");
    return;
  }
  speech.speak(text);
}

function onActivate(tile: Tile): void {
  if (!acceptsGesture(tile.id, "activation")) {
    return;
  }
  sentence = appendEntry(sentence, { tileId: tile.id, label: tile.label, speechText: tile.speechText });
  sentenceTextNode.textContent = sentenceText(sentence);
  speak(tile.speechText ?? tile.label);
}

function renderBoardView(): void {
  const board = currentBoard();
  if (board === undefined) {
    return;
  }
  renderBoard(boardGrid, board, {
    onActivate,
    onOpenBoard: () => showNotice(notice, "Diese Tafel gehört zu einem späteren Schritt."),
  });
}

function renderEditor(): void {
  const routine = selectedRoutine();
  renderTemplates(templateSelect, state.routines, (routineId) => {
    selectedRoutineId = routineId;
    renderEditor();
  });
  routineTitle.value = routine?.title ?? "";
  renderSteps(stepList, routine, {
    onSelectTemplate: () => undefined,
    onCopyTemplate: copyRoutine,
    onDeleteRoutine: deleteRoutine,
    onTitleChange: changeTitle,
    onStepChange: changeStep,
    onStepMove: moveRoutineStep,
    onStepRemove: removeRoutineStep,
  });
  renderPrintArea(printTitle, printSteps, routine);
}

function render(): void {
  document.documentElement.lang = state.preferences.locale;
  document.documentElement.dataset["theme"] = state.preferences.theme;
  localeSelect.value = state.preferences.locale;
  contentLocaleSelect.value = state.preferences.contentLocale;
  themeSelect.value = state.preferences.theme;
  protectionToggle.setAttribute("aria-pressed", String(state.preferences.protectedEditor));
  renderBoardView();
  renderEditor();
}

function copyRoutine(): void {
  const routine = selectedRoutine();
  if (routine === null) {
    return;
  }
  const copy = duplicateRoutine(routine, routine.id + "-kopie-" + Date.now());
  update({ ...state, routines: [...state.routines, copy] });
  selectedRoutineId = copy.id;
  renderEditor();
}

function deleteRoutine(): void {
  const routine = selectedRoutine();
  if (routine === null) {
    return;
  }
  if (!window.confirm("Diese Kopie wirklich löschen? Die Tafel bleibt unverändert.")) {
    return;
  }
  update(discardRoutineCopy(state, routine.id));
  selectedRoutineId = state.routines[0]?.id ?? null;
  renderEditor();
}

function changeTitle(title: string): void {
  const routine = selectedRoutine();
  if (routine === null) {
    return;
  }
  update({ ...state, routines: state.routines.map((entry) => (entry.id === routine.id ? renameRoutine(entry, title) : entry)) });
}

function changeStep(stepId: string, text: string): void {
  const routine = selectedRoutine();
  if (routine === null) {
    return;
  }
  update({ ...state, routines: state.routines.map((entry) => (entry.id === routine.id ? renameStep(entry, stepId, text) : entry)) });
}

function moveRoutineStep(stepId: string, offset: number): void {
  const routine = selectedRoutine();
  if (routine === null) {
    return;
  }
  const index = routine.steps.findIndex((step) => step.id === stepId);
  const target = index + offset;
  if (index < 0 || target < 0 || target >= routine.steps.length) {
    return;
  }
  update({ ...state, routines: state.routines.map((entry) => (entry.id === routine.id ? moveStep(entry, stepId, target) : entry)) });
}

function removeRoutineStep(stepId: string): void {
  const routine = selectedRoutine();
  if (routine === null) {
    return;
  }
  update({ ...state, routines: state.routines.map((entry) => (entry.id === routine.id ? removeStep(entry, stepId) : entry)) });
}

function addRoutineStep(): void {
  const routine = selectedRoutine();
  if (routine === null) {
    return;
  }
  update({ ...state, routines: state.routines.map((entry) => (entry.id === routine.id ? addStep(entry, { text: "Neuer Schritt" }) : entry)) });
}

function exportBackup(): void {
  const envelope = createBackup(state, { scope: "full" });
  const blob = new Blob([JSON.stringify(envelope, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = envelope.name + ".phy";
  link.click();
  URL.revokeObjectURL(link.href);
  showNotice(notice, "Sicherung erstellt: " + envelope.name);
}

async function importBackupFile(file: File): Promise<void> {
  const parsed = parseBackup(await file.text());
  if (!parsed.ok) {
    showNotice(notice, parsed.reason);
    return;
  }
  const result = restoreBackup(parsed.envelope, state);
  if (!result.ok) {
    showNotice(notice, result.reason ?? "Die Sicherung wurde nicht übernommen.");
    return;
  }
  update(result.state);
  showNotice(notice, "Sicherung eingelesen. Vorhandene Kopien bleiben erhalten.");
}

function fillSelects(): void {
  for (const locale of LOCALES) {
    localeSelect.append(new Option(locale, locale));
    contentLocaleSelect.append(new Option(locale, locale));
  }
  for (const theme of THEMES) {
    themeSelect.append(new Option(theme, theme));
  }
}

function wireControls(): void {
  element<HTMLButtonElement>("open-communicate").addEventListener("click", () => {
    element<HTMLElement>("workspace-communicate").hidden = false;
    element<HTMLElement>("workspace-prepare").hidden = true;
  });
  element<HTMLButtonElement>("open-prepare").addEventListener("click", () => {
    element<HTMLElement>("workspace-prepare").hidden = false;
    element<HTMLElement>("workspace-communicate").hidden = true;
  });
  element<HTMLButtonElement>("return-home").addEventListener("click", () => {
    element<HTMLElement>("workspace-communicate").hidden = false;
    element<HTMLElement>("workspace-prepare").hidden = true;
  });
  element<HTMLButtonElement>("sentence-speak").addEventListener("click", () => speak(sentenceText(sentence)));
  element<HTMLButtonElement>("sentence-undo").addEventListener("click", () => {
    sentence = undoEntry(sentence);
    sentenceTextNode.textContent = sentenceText(sentence);
  });
  element<HTMLButtonElement>("sentence-clear").addEventListener("click", () => {
    sentence = clearSentence(sentence);
    sentenceTextNode.textContent = sentenceText(sentence);
  });
  element<HTMLButtonElement>("copy-template").addEventListener("click", copyRoutine);
  element<HTMLButtonElement>("delete-routine").addEventListener("click", deleteRoutine);
  element<HTMLButtonElement>("add-step").addEventListener("click", addRoutineStep);
  element<HTMLButtonElement>("save-routine").addEventListener("click", () => {
    persist();
    showNotice(notice, "Gespeichert.");
  });
  element<HTMLButtonElement>("print-routine").addEventListener("click", () => {
    renderPrintArea(printTitle, printSteps, selectedRoutine());
    window.print();
  });
  element<HTMLButtonElement>("export-backup").addEventListener("click", exportBackup);
  element<HTMLButtonElement>("return-to-board").addEventListener("click", () => {
    element<HTMLElement>("workspace-communicate").hidden = false;
    element<HTMLElement>("workspace-prepare").hidden = true;
  });
  importInput.addEventListener("change", () => {
    const file = importInput.files?.[0];
    if (file !== undefined) {
      void importBackupFile(file);
    }
  });
  routineTitle.addEventListener("change", () => changeTitle(routineTitle.value));
  localeSelect.addEventListener("change", () => {
    update({ ...state, preferences: { ...state.preferences, locale: localeSelect.value as Locale } });
  });
  contentLocaleSelect.addEventListener("change", () => {
    update({ ...state, preferences: { ...state.preferences, contentLocale: contentLocaleSelect.value as Locale } });
  });
  themeSelect.addEventListener("change", () => {
    update({ ...state, preferences: { ...state.preferences, theme: themeSelect.value as ThemeId } });
  });
  protectionToggle.addEventListener("click", () => {
    update({ ...state, preferences: { ...state.preferences, protectedEditor: !state.preferences.protectedEditor } });
  });
}

fillSelects();
wireControls();
render();
clearNotice(notice);
