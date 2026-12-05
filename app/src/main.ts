/**
 * Bootstrap of the PhairCom M1 browser application.
 *
 * The application owns no domain logic: it wires the domain, the local data
 * layer and the browser adapters together and renders the result (ADR M1-STACK).
 *
 * The three parts of the interface live in `ui/board-workspace.ts`,
 * `ui/prepare-workspace.ts` and `ui/file-transfer-view.ts`, so this file stays
 * the place where the parts meet and where the state is owned.
 */

import { startOfflinePreparation } from "./adapters/offline.js";
import { BrowserStore } from "./adapters/local-storage.js";
import { BrowserSpeech } from "./adapters/speech.js";
import { createHistory } from "./core/history.js";
import { createPilotBoards, createStarterRoutines } from "./core/seed.js";
import type { AppState, Locale, ThemeId } from "./core/types.js";
import { LOCALES, THEMES } from "./core/types.js";
import { LocalStateStorage } from "./data/storage.js";
import { offerableVoices, selectVoice, voiceStatus } from "./speech/voice-policy.js";
import { starterPack } from "./symbols/starter-pack.js";
import { canEdit, protectionStatus } from "./ui/access-policy.js";
import type { EditorAction } from "./ui/access-policy.js";
import { focusFirst } from "./ui/accessibility.js";
import { applyInterfaceLanguage } from "./ui/interface-language.js";
import { INTERFACE_LOCALES } from "./ui/texts.js";
import { currentBoard, startNavigation } from "./ui/board-navigation.js";
import type { NavigationState } from "./ui/board-navigation.js";
import { createBoardWorkspace } from "./ui/board-workspace.js";
import { createFileTransferView } from "./ui/file-transfer-view.js";
import { renderHelp, topicsForRole } from "./ui/help-view.js";
import type { HelpRole } from "./ui/help.js";
import { showNotice } from "./ui/notices.js";
import { OFFLINE_READY_CONFIRMATION } from "./ui/offline.js";
import { createPrepareWorkspace } from "./ui/prepare-workspace.js";
import { renderVoiceOptions } from "./ui/voice-control.js";
import type { WorkspaceDeps } from "./ui/workspace-deps.js";

function element<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (found === null) {
    throw new Error("missing element " + id);
  }
  return found as T;
}

const notice = element<HTMLParagraphElement>("app-notice");
const offlineNotice = element<HTMLParagraphElement>("offline-notice");
const helpPanel = element<HTMLElement>("help-panel");
const localeSelect = element<HTMLSelectElement>("ui-locale");
const contentLocaleSelect = element<HTMLSelectElement>("content-locale");
const themeSelect = element<HTMLSelectElement>("ui-theme");
const voiceSelect = element<HTMLSelectElement>("voice-select");
const protectionToggle = element<HTMLButtonElement>("toggle-protection");

const store = new BrowserStore(window.localStorage);
const storage = new LocalStateStorage(store, {
  onNotice: (condition) => showNotice(notice, condition.message),
});
const speech = new BrowserSpeech();
const pack = starterPack();
const history = createHistory();

function seedState(): AppState {
  return {
    boards: createPilotBoards(),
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
let selectedRoutineId: string | null = state.routines[0]?.id ?? null;
let helpRole: HelpRole = "self";

/** The board that is shown and the boards that were opened before it. */
let navigation: NavigationState = { boardId: state.boards[0]?.id ?? "", path: [] };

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

/** Speaks a text with the local voice that the person chose (COM-04, AUD-01). */
function speak(text: string): void {
  const voices = offerableVoices(speech.voices());
  const chosen = selectVoice(voices, state.preferences.speechVoiceUri);
  if (voices.length === 0) {
    showNotice(notice, voiceStatus(speech.voices()).message);
    return;
  }
  speech.speak(text, chosen?.uri);
}

const deps: WorkspaceDeps = {
  state: () => state,
  update,
  allowed,
  refusalReason,
  notify,
  confirm: (question) => window.confirm(question),
  history: () => history,
  selectedRoutineId: () => selectedRoutineId,
  selectRoutine: (routineId) => {
    selectedRoutineId = routineId;
  },
  currentBoard: () => boardOfNavigation(),
  clearStorage: () => storage.clear(),
  seedState,
};

/** The board that is shown right now. */
function boardOfNavigation(): AppState["boards"][number] | undefined {
  return currentBoard(state, navigation) ?? undefined;
}

const drawBoard = createBoardWorkspace({
  state: () => state,
  notify,
  speak,
  cancelSpeech: () => speech.cancel(),
  navigation: () => navigation,
  setNavigation: (next) => {
    navigation = next;
  },
  redraw: () => render(),
});

const drawPrepare = createPrepareWorkspace(deps);
const drawFiles = createFileTransferView(deps);

function render(): void {
  document.documentElement.lang = state.preferences.locale;
  document.documentElement.dataset["theme"] = state.preferences.theme;
  localeSelect.value = state.preferences.locale;
  contentLocaleSelect.value = state.preferences.contentLocale;
  themeSelect.value = state.preferences.theme;
  applyInterfaceLanguage(document, state.preferences.locale);
  renderVoiceOptions(
    voiceSelect,
    offerableVoices(speech.voices()),
    state.preferences.speechVoiceUri,
    state.preferences.locale,
  );
  const status = protectionStatus(state.preferences, state.preferences.locale);
  protectionToggle.setAttribute("aria-pressed", String(status.protected));
  protectionToggle.textContent = status.label;
  drawBoard();
  drawPrepare();
  drawFiles();
}

/** Fills the lists of the settings with the known values. */
function fillSelects(): void {
  for (const locale of INTERFACE_LOCALES) {
    localeSelect.append(new Option(locale, locale));
  }
  for (const locale of LOCALES) {
    contentLocaleSelect.append(new Option(locale, locale));
  }
  for (const theme of THEMES) {
    themeSelect.append(new Option(theme, theme));
  }
}

/** Draws the help of the role that is chosen (DOC-01). */
function drawHelp(): void {
  renderHelp(helpPanel, topicsForRole(helpRole), {
    onClose: () => {
      helpPanel.hidden = true;
      focusFirst(element<HTMLElement>("workspace-communicate"), "button");
    },
    onRole: (role) => {
      helpRole = role;
      drawHelp();
    },
    locale: state.preferences.locale,
  });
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

/** Connects the controls of the header and the navigation with the actions. */
function wireControls(): void {
  element<HTMLButtonElement>("open-communicate").addEventListener("click", () => {
    showWorkspace("communicate");
  });
  element<HTMLButtonElement>("open-prepare").addEventListener("click", () => {
    showWorkspace("prepare");
  });
  element<HTMLButtonElement>("return-to-board").addEventListener("click", () => {
    showWorkspace("communicate");
  });
  element<HTMLButtonElement>("open-help").addEventListener("click", () => {
    helpPanel.hidden = false;
    drawHelp();
    focusFirst(helpPanel, "button");
  });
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
const start = startNavigation(state);
if (start.ok) {
  navigation = start.navigation;
}
render();
window.speechSynthesis.addEventListener("voiceschanged", () => {
  renderVoiceOptions(
    voiceSelect,
    offerableVoices(speech.voices()),
    state.preferences.speechVoiceUri,
    state.preferences.locale,
  );
});
startOfflinePreparation((status) => {
  offlineNotice.textContent = status.notice ?? OFFLINE_READY_CONFIRMATION;
  offlineNotice.hidden = false;
});
const startup = voiceStatus(speech.voices());
if (!startup.usable) {
  showNotice(notice, startup.message);
}

