/**
 * Bootstrap of the PhairCom M1 browser application.
 *
 * The application owns no domain logic: it wires the domain, the local data
 * layer and the browser adapters together and renders the result (ADR M1-STACK).
 *
 * The gestures of the preparation workspace live in `ui/editor-controller.ts`
 * and `ui/file-actions.ts`, so this file stays the place where the parts
 * meet and where the state is owned.
 */

import { startOfflinePreparation } from "./adapters/offline.js";
import { BrowserStore } from "./adapters/local-storage.js";
import { BrowserSpeech } from "./adapters/speech.js";
import { createPilotBoard, createStarterRoutines } from "./core/seed.js";
import type { AppState, Locale, Routine, ThemeId, Tile } from "./core/types.js";
import { LOCALES, THEMES } from "./core/types.js";
import { LocalStateStorage } from "./data/storage.js";
import { TEMPLATES } from "./routines/library.js";
import { offerableVoices, selectVoice, voiceStatus } from "./speech/voice-policy.js";
import { starterPack } from "./symbols/starter-pack.js";
import { canEdit, protectionStatus } from "./ui/access-policy.js";
import type { EditorAction } from "./ui/access-policy.js";
import { announceBoard, announcePosition, focusFirst } from "./ui/accessibility.js";
import { renderBoard } from "./ui/board-view.js";
import { renderPrintArea, renderSteps, renderTemplates } from "./ui/editor-view.js";
import { createEditorController } from "./ui/editor-controller.js";
import { createFileActions } from "./ui/file-actions.js";
import { showNotice } from "./ui/notices.js";
import { OFFLINE_READY_CONFIRMATION } from "./ui/offline.js";
import { renderSymbolResults } from "./ui/symbol-search.js";
import {
  appendEntry,
  clearSentence,
  emptySentence,
  sentenceText,
  shouldStartOutput,
  undoEntry,
} from "./ui/sentence-state.js";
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
const offlineNotice = element<HTMLParagraphElement>("offline-notice");
const boardGrid = element<HTMLDivElement>("board-grid");
const boardPosition = element<HTMLParagraphElement>("board-position");
const sentenceTextNode = element<HTMLParagraphElement>("sentence-text");
const templateSelect = element<HTMLSelectElement>("template-select");
const templateLibrary = element<HTMLSelectElement>("template-library");
const templateHint = element<HTMLParagraphElement>("template-hint");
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
  return state.routines.find((routine) => routine.id === selectedRoutineId) ?? null;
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

/** Asks whether an action is allowed while the editor is protected (GEN-02). */
function allowed(action: EditorAction): boolean {
  return canEdit(state.preferences, action).allowed;
}

/**
 * The reason of a refusal, in plain words.
 *
 * The action reports the reason itself, so the message is shown at the place
 * where the refusal happens (GEN-02).
 */
function refusalReason(action: EditorAction): string | null {
  return canEdit(state.preferences, action).reason;
}

function notify(message: string): void {
  showNotice(notice, message);
}

const editor = createEditorController({
  state: () => state,
  update,
  selected: selectedRoutine,
  select: (routineId) => {
    selectedRoutineId = routineId;
  },
  notify,
  allowed,
  refusalReason,
  confirm: (question) => window.confirm(question),
});

const files = createFileActions({
  state: () => state,
  update,
  notify,
  allowed,
  refusalReason,
  confirm: (question) => window.confirm(question),
  selectedRoutine,
  currentBoard,
});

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
  // The name of the board names the visible cells, so a screen reader learns
  // the same content that the board shows (ACC-01).
  boardGrid.setAttribute("aria-label", announceBoard(board));
}

/**
 * Announces the cell that has the focus.
 *
 * The position is spoken and shown as text, because the position is what a
 * person needs to find the cell again (ACC-01).
 */
function onBoardFocus(event: FocusEvent): void {
  const target = event.target as HTMLElement | null;
  const slot = target?.dataset["slot"];
  const board = currentBoard();
  if (slot === undefined || board === undefined) {
    return;
  }
  const tile = board.tiles.find((entry) => entry.id === slot);
  if (tile === undefined) {
    return;
  }
  boardPosition.textContent = announcePosition(tile);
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
    onCopyTemplate: editor.copyRoutine,
    onDeleteRoutine: editor.deleteRoutine,
    onTitleChange: editor.changeTitle,
    onStepChange: editor.changeStep,
    onStepMove: editor.moveStepBy,
    onStepRemove: editor.removeStepBy,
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

/** Fills the lists of the settings with the known values. */
function fillSelects(): void {
  for (const locale of LOCALES) {
    localeSelect.append(new Option(locale, locale));
    contentLocaleSelect.append(new Option(locale, locale));
  }
  for (const theme of THEMES) {
    themeSelect.append(new Option(theme, theme));
  }
  for (const template of TEMPLATES) {
    templateLibrary.append(new Option(template.title, template.id));
  }
  showTemplateHint();
}

/** Shows what the selected template of the library is good for (EDU-02). */
function showTemplateHint(): void {
  const template = TEMPLATES.find((entry) => entry.id === templateLibrary.value);
  templateHint.textContent = template?.description ?? "";
}

/**
 * Shows one of the two workspaces.
 *
 * The focus follows the visible workspace, so a keyboard user is never left
 * in the area that is now hidden (GEN-04).
 */
function showWorkspace(name: "communicate" | "prepare"): void {
  const communicate = element<HTMLElement>("workspace-communicate");
  const prepare = element<HTMLElement>("workspace-prepare");
  communicate.hidden = name !== "communicate";
  prepare.hidden = name !== "prepare";
  focusFirst(name === "communicate" ? communicate : prepare, "button, input, select");
}

/** Connects the controls with the actions. */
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
  element<HTMLButtonElement>("copy-template").addEventListener("click", editor.copyRoutine);
  element<HTMLButtonElement>("delete-routine").addEventListener("click", editor.deleteRoutine);
  element<HTMLButtonElement>("add-step").addEventListener("click", editor.addStepText);
  element<HTMLButtonElement>("load-template").addEventListener("click", () => {
    editor.loadTemplate(templateLibrary.value);
  });
  element<HTMLButtonElement>("save-routine").addEventListener("click", () => {
    persist();
    showNotice(notice, "Gespeichert.");
  });
  element<HTMLButtonElement>("print-routine").addEventListener("click", () => {
    renderPrintArea(printTitle, printSteps, selectedRoutine());
    window.print();
  });
  element<HTMLButtonElement>("export-docx").addEventListener("click", files.exportDocx);
  element<HTMLButtonElement>("export-backup").addEventListener("click", files.exportBackup);
  element<HTMLButtonElement>("export-package").addEventListener("click", files.exportPackage);
  importInput.addEventListener("change", () => {
    const file = importInput.files?.[0];
    if (file !== undefined) {
      void files.importBackupFile(file);
    }
  });
  packageInput.addEventListener("change", () => {
    const file = packageInput.files?.[0];
    if (file !== undefined) {
      void files.importPackageFile(file);
    }
  });
  routineTitle.addEventListener("change", () => editor.changeTitle(routineTitle.value));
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
  templateLibrary.addEventListener("change", showTemplateHint);
}

fillSelects();
wireControls();
render();
boardGrid.addEventListener("focusin", onBoardFocus);
window.speechSynthesis.addEventListener("voiceschanged", () => {
  renderVoiceOptions(voiceSelect, offerableVoices(speech.voices()), state.preferences.speechVoiceUri);
});
startOfflinePreparation((status) => {
  offlineNotice.textContent = status.notice ?? OFFLINE_READY_CONFIRMATION;
  offlineNotice.hidden = false;
});
const startup = voiceStatus(speech.voices());
if (!startup.usable) {
  showNotice(notice, startup.message);
}
