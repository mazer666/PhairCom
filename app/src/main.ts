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
import { buildDocx, docxFileName } from "./export/docx.js";
import { offerableVoices, selectVoice, voiceStatus } from "./speech/voice-policy.js";
import { starterPack } from "./symbols/starter-pack.js";
import { canEdit, protectionStatus } from "./ui/access-policy.js";
import type { EditorAction } from "./ui/access-policy.js";
import { renderBoard } from "./ui/board-view.js";
import { renderPrintArea, renderSteps, renderTemplates } from "./ui/editor-view.js";
import { showNotice } from "./ui/notices.js";
import { downloadFile, exportBoardFile, importPackageText } from "./ui/package-transfer.js";
import { renderSymbolResults } from "./ui/symbol-search.js";
import { appendEntry, clearSentence, emptySentence, sentenceText, shouldStartOutput, undoEntry } from "./ui/sentence-state.js";
import { renderVoiceOptions } from "./ui/voice-control.js";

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
const voiceSelect = element<HTMLSelectElement>("voice-select");
const protectionToggle = element<HTMLButtonElement>("toggle-protection");
const importInput = element<HTMLInputElement>("import-backup");
const packageInput = element<HTMLInputElement>("import-package");
const symbolSearch = element<HTMLInputElement>("symbol-search");
const symbolResults = element<HTMLUListElement>("symbol-results");

const store = new BrowserStore(window.localStorage);
const storage = new LocalStateStorage(store, {
  onNotice: (condition) => showNotice(notice, condition.message),
});
const speech = new BrowserSpeech();
const pack = starterPack();

function seedState(): AppState {
  return {
    boards: [createPilotBoard()],
    routines: createStarterRoutines(),
    packs: [pack],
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

/** Refuses an action while the editor is protected (GEN-02). */
function allowed(action: EditorAction): boolean {
  const decision = canEdit(state.preferences, action);
  if (!decision.allowed) {
    showNotice(notice, decision.reason ?? "Der Editor ist geschützt.");
    return false;
  }
  return true;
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
  const voices = offerableVoices(speech.voices());
  const chosen = selectVoice(voices, state.preferences.speechVoiceUri);
  if (voices.length === 0) {
    showNotice(notice, voiceStatus(speech.voices()).message);
    return;
  }
  speech.speak(text, chosen?.uri);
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
  renderVoiceOptions(voiceSelect, offerableVoices(speech.voices()), state.preferences.speechVoiceUri);
  const status = protectionStatus(state.preferences);
  protectionToggle.setAttribute("aria-pressed", String(status.protected));
  protectionToggle.textContent = status.label;
  renderBoardView();
  renderEditor();
}

function copyRoutine(): void {
  if (!allowed("duplicate-routine")) {
    return;
  }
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
  if (!allowed("delete-copy")) {
    return;
  }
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
  if (!allowed("change-title")) {
    return;
  }
  const routine = selectedRoutine();
  if (routine === null) {
    return;
  }
  update({ ...state, routines: state.routines.map((entry) => (entry.id === routine.id ? renameRoutine(entry, title) : entry)) });
}

function changeStep(stepId: string, text: string): void {
  if (!allowed("change-step")) {
    return;
  }
  const routine = selectedRoutine();
  if (routine === null) {
    return;
  }
  update({ ...state, routines: state.routines.map((entry) => (entry.id === routine.id ? renameStep(entry, stepId, text) : entry)) });
}

function moveRoutineStep(stepId: string, offset: number): void {
  if (!allowed("move-step")) {
    return;
  }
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
  if (!allowed("remove-step")) {
    return;
  }
  const routine = selectedRoutine();
  if (routine === null) {
    return;
  }
  update({ ...state, routines: state.routines.map((entry) => (entry.id === routine.id ? removeStep(entry, stepId) : entry)) });
}

function addRoutineStep(): void {
  if (!allowed("add-step")) {
    return;
  }
  const routine = selectedRoutine();
  if (routine === null) {
    return;
  }
  update({ ...state, routines: state.routines.map((entry) => (entry.id === routine.id ? addStep(entry, { text: "Neuer Schritt" }) : entry)) });
}

function exportBackup(): void {
  const envelope = createBackup(state, { scope: "full" });
  downloadFile(envelope.name + ".phy", JSON.stringify(envelope, null, 2), "application/json");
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

function exportDocx(): void {
  const routine = selectedRoutine();
  if (routine === null) {
    return;
  }
  downloadFile(
    docxFileName(routine),
    buildDocx(routine),
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  );
  showNotice(notice, "Word-Datei erstellt.");
}

function exportPackage(): void {
  const board = currentBoard();
  if (board === undefined) {
    return;
  }
  showNotice(notice, "Tafel exportiert: " + exportBoardFile(board));
}

async function importPackageFile(file: File): Promise<void> {
  if (!allowed("import-package")) {
    return;
  }
  const text = await file.text();
  const first = importPackageText(text, state);
  if (first.needsConfirmation) {
    const confirmed = window.confirm(first.reason + "\n\nTrotzdem übernehmen?");
    if (!confirmed) {
      showNotice(notice, "Import abgebrochen. Es wurde nichts verändert.");
      return;
    }
    const second = importPackageText(text, state, true);
    if (!second.ok) {
      showNotice(notice, second.reason);
      return;
    }
    update(second.state ?? state);
    showNotice(notice, "Paket übernommen.");
    return;
  }
  if (!first.ok) {
    showNotice(notice, first.reason);
    return;
  }
  update(first.state ?? state);
  showNotice(notice, "Paket übernommen.");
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

function showWorkspace(name: "communicate" | "prepare"): void {
  element<HTMLElement>("workspace-communicate").hidden = name !== "communicate";
  element<HTMLElement>("workspace-prepare").hidden = name !== "prepare";
}

function wireControls(): void {
  element<HTMLButtonElement>("open-communicate").addEventListener("click", () => showWorkspace("communicate"));
  element<HTMLButtonElement>("open-prepare").addEventListener("click", () => showWorkspace("prepare"));
  element<HTMLButtonElement>("return-home").addEventListener("click", () => showWorkspace("communicate"));
  element<HTMLButtonElement>("return-to-board").addEventListener("click", () => showWorkspace("communicate"));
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
  element<HTMLButtonElement>("export-docx").addEventListener("click", exportDocx);
  element<HTMLButtonElement>("export-backup").addEventListener("click", exportBackup);
  element<HTMLButtonElement>("export-package").addEventListener("click", exportPackage);
  importInput.addEventListener("change", () => {
    const file = importInput.files?.[0];
    if (file !== undefined) {
      void importBackupFile(file);
    }
  });
  packageInput.addEventListener("change", () => {
    const file = packageInput.files?.[0];
    if (file !== undefined) {
      void importPackageFile(file);
    }
  });
  routineTitle.addEventListener("change", () => changeTitle(routineTitle.value));
  symbolSearch.addEventListener("input", () => renderSymbolResults(symbolResults, pack, symbolSearch.value));
  localeSelect.addEventListener("change", () => {
    update({ ...state, preferences: { ...state.preferences, locale: localeSelect.value as Locale } });
  });
  contentLocaleSelect.addEventListener("change", () => {
    update({ ...state, preferences: { ...state.preferences, contentLocale: contentLocaleSelect.value as Locale } });
  });
  themeSelect.addEventListener("change", () => {
    update({ ...state, preferences: { ...state.preferences, theme: themeSelect.value as ThemeId } });
  });
  voiceSelect.addEventListener("change", () => {
    update({
      ...state,
      preferences: {
        ...state.preferences,
        speechVoiceUri: voiceSelect.value === "" ? undefined : voiceSelect.value,
      },
    });
  });
  protectionToggle.addEventListener("click", () => {
    update({ ...state, preferences: { ...state.preferences, protectedEditor: !state.preferences.protectedEditor } });
  });
}

fillSelects();
wireControls();
render();
window.speechSynthesis.addEventListener("voiceschanged", () => {
  renderVoiceOptions(voiceSelect, offerableVoices(speech.voices()), state.preferences.speechVoiceUri);
});
const startup = voiceStatus(speech.voices());
if (!startup.usable) {
  showNotice(notice, startup.message);
}
