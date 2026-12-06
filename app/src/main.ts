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
import { actionOf, shortcutsOf } from "./core/shortcuts.js";
import type { KeyPress, ShortcutAction, ShortcutBindings } from "./core/shortcuts.js";
import { createPilotBoards, createStarterRoutines } from "./core/seed.js";
import type { AppState } from "./core/types.js";
import { LocalStateStorage } from "./data/storage.js";
import { offerableVoices, selectVoice, voiceStatus } from "./speech/voice-policy.js";
import { starterPack } from "./symbols/starter-pack.js";
import { canEdit, protectionStatus } from "./ui/access-policy.js";
import type { EditorAction } from "./ui/access-policy.js";
import { focusFirst } from "./ui/accessibility.js";
import { renderGuidance } from "./ui/guidance-view.js";
import { applyInterfaceLanguage } from "./ui/interface-language.js";
import { currentBoard, startNavigation } from "./ui/board-navigation.js";
import type { NavigationState } from "./ui/board-navigation.js";
import { createBoardWorkspace } from "./ui/board-workspace.js";
import { createFileTransferView } from "./ui/file-transfer-view.js";
import { renderHelp, topicsForRole } from "./ui/help-view.js";
import { isRecording } from "./ui/shortcut-settings.js";
import type { HelpRole } from "./ui/help.js";
import { OFFLINE_READY_CONFIRMATION } from "./ui/offline.js";
import { createPrepareWorkspace } from "./ui/prepare-workspace.js";
import { createSettingsView } from "./ui/settings-view.js";
import { createObzImportView } from "./ui/obz-import-view.js";
import { currentRoute, navigate, onRouteChange } from "./ui/router.js";
import type { Route } from "./ui/router.js";
import { saveSymbolPicture } from "./ui/symbol-download.js";
import { createStatusLine } from "./ui/status-line.js";
import { createQuietView } from "./ui/quiet-view.js";
import { createUpdateWiring } from "./ui/update-wiring.js";
import { symbolStyleOf } from "./ui/symbol-settings.js";
import { sessionSettings, setQuietHeader } from "./ui/session-settings.js";
import type { SymbolFileFormat } from "./ui/session-settings.js";
import type { WorkspaceDeps } from "./ui/workspace-deps.js";

function element<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (found === null) {
    throw new Error("missing element " + id);
  }
  return found as T;
}

const helpPanel = element<HTMLElement>("help-panel");
// The line reads the language of the page, so it can be written before the
// state of the application exists.
const statusLine = createStatusLine({ locale: () => document.documentElement.lang });

/**
 * The quiet mode of the page (D-032).
 *
 * The header can be hidden, so the board stands alone. The switch stays in
 * the navigation and is always visible.
 */
const quiet = createQuietView({
  session: () => sessionSettings(),
  locale: () => document.documentElement.lang,
  onChange: (hidden) => setQuietHeader(hidden),
});

const store = new BrowserStore(window.localStorage);
const storage = new LocalStateStorage(store, {
  onNotice: (condition) => {
    // The update path names the data of a newer version (REL-07); the
    // storage must not say the same thing a second time.
    if (condition.code === "newer-state") {
      return;
    }
    statusLine.update({
      id: "storage-notice",
      text: noticeText(condition.message, condition.nextStep),
      level: "warn",
    });
  },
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

/** The page that is shown right now; the address of the page follows it. */
let shownRoute: Route = "communicate";

/**
 * The text of a notice: the reason and the next step (LOC-03).
 *
 * A notice without a next step leaves the person without a way to continue,
 * so the two are shown together.
 */
function noticeText(reason: string, nextStep?: string): string {
  return nextStep === undefined || nextStep === "" ? reason : reason + " " + nextStep;
}

/** Writes the state and shows a visible notice when the write failed (LOC-03). */
function persist(): void {
  const result = storage.write(state);
  if (!result.ok) {
    const reason = result.reason ?? "Speichern nicht möglich. Die letzte gespeicherte Tafel bleibt verfügbar.";
    statusLine.update({
      id: "storage-notice",
      text: noticeText(reason, result.nextStep),
      level: "warn",
    });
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
  statusLine.update({ id: "app-notice", text: message, level: "info" });
}

/** Speaks a text with the local voice that the person chose (COM-04, AUD-01). */
function speak(text: string): void {
  const voices = offerableVoices(speech.voices());
  const chosen = selectVoice(voices, state.preferences.speechVoiceUri);
  if (voices.length === 0) {
    statusLine.update({
      id: "app-notice",
      text: voiceStatus(speech.voices()).message,
      level: "warn",
    });
    return;
  }
  speech.speak(text, chosen?.uri, state.preferences.speechRate ?? 1);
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

const board = createBoardWorkspace({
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

const prepare = createPrepareWorkspace(deps);
const files = createFileTransferView(deps);
// The import of an OBF file or an OBZ package (INT-02, INT-03). The view
// wires itself into the page: the file input and the confirmation bar.
createObzImportView(deps);

/** The keys that are set right now (D-024). */
function currentShortcuts(): ShortcutBindings {
  return shortcutsOf(state.preferences.shortcuts);
}

/** The press of a key, as the browser reports it. */
function pressOf(event: KeyboardEvent): KeyPress {
  return {
    key: event.key,
    altKey: event.altKey,
    ctrlKey: event.ctrlKey,
    shiftKey: event.shiftKey,
    metaKey: event.metaKey,
  };
}

/** Carries out the action of a key (ACC-01). */
function runShortcut(action: ShortcutAction): void {
  switch (action) {
    case "speak":
      if (board.text() !== "") {
        board.speak();
      }
      return;
    case "clear":
      board.clear();
      return;
    case "back":
      element<HTMLButtonElement>("back-one").click();
      return;
    case "home":
      element<HTMLButtonElement>("return-home").click();
      return;
    case "communicate":
      go("communicate");
      return;
    case "prepare":
      go("prepare");
      return;
    case "help":
      toggleHelp();
      return;
    case "settings":
      go("settings");
      return;
  }
}

/**
 * Connects the keyboard shortcuts of the application (ACC-01, D-024).
 *
 * The keys are the ones the person chose, at most eight, and none of them a
 * key of the browser. A field that has the focus keeps its own keys, a
 * button keeps its own space key, and while a key is recorded the
 * application keeps its hands off, so nothing happens twice.
 */
function wireShortcuts(): void {
  document.addEventListener("keydown", (event) => {
    if (state.preferences.keyboardShortcuts === false) {
      return;
    }
    if (isRecording()) {
      return;
    }
    const target = event.target as HTMLElement | null;
    const tag = target?.tagName ?? "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
      return;
    }
    const press = pressOf(event);
    const action = actionOf(press, currentShortcuts());
    if (action === null) {
      return;
    }
    if ((press.key === " " || press.key === "Enter") && tag === "BUTTON") {
      return;
    }
    event.preventDefault();
    runShortcut(action);
  });
}

/**
 * Saves the picture of the symbol that is chosen in the editor (SYM-01).
 *
 * The format of the file comes from the settings of the session, so the
 * person chooses it for the file that is written now.
 */
async function savePicture(format: SymbolFileFormat): Promise<void> {
  const conceptId = prepare.cells.selectedConcept();
  if (conceptId === null) {
    notify("Es ist kein Symbol ausgewählt. Suchen Sie zuerst ein Symbol in der Vorbereitung.");
    return;
  }
  const concept = state.packs[0]?.concepts.find((entry) => entry.id === conceptId);
  const label = concept?.label ?? conceptId;
  const name = await saveSymbolPicture(conceptId, label, symbolStyleOf(state.preferences), format);
  notify(name === "" ? "Das Symbolbild konnte nicht gespeichert werden." : "Symbolbild gespeichert: " + name);
}

const settings = createSettingsView({
  deps,
  voices: () => speech.voices(),
  saveSymbol: (format) => {
    void savePicture(format);
  },
  exportBackup: () => files.actions.exportBackup(),
  reset: () => files.actions.resetApp(),
  saveAndBack: () => {
    persist();
    go("communicate");
    notify("Die Einstellungen sind gespeichert.");
  },
});

/**
 * The update path of the profile (REL-07).
 *
 * The block in the settings page shows the state, and the status line names
 * it while the board stays usable.
 */
const updatePath = createUpdateWiring({
  storage,
  notify,
  confirm: (question) => window.confirm(question),
  reload: () => window.location.reload(),
  onStatus: (status) => {
    if (status.state === "current") {
      statusLine.remove("update-notice");
      return;
    }
    statusLine.update({
      id: "update-notice",
      text: noticeText(status.notice ?? "", status.nextStep ?? ""),
      level: status.level ?? "info",
    });
  },
});

function render(): void {
  document.documentElement.lang = state.preferences.locale;
  document.documentElement.dataset["theme"] = state.preferences.theme;
  applyInterfaceLanguage(document, state.preferences.locale);
  quiet.draw();
  statusLine.refresh();
  renderGuidance(document, {
    locale: state.preferences.locale,
    onMoreHelp: () => toggleHelp(),
  });
  const status = protectionStatus(state.preferences, state.preferences.locale);
  element<HTMLElement>("settings-protection-state").textContent = status.label;
  const preferences = state.preferences;
  document.documentElement.dataset["symbolStyle"] = preferences.symbolStyle ?? "outline";
  document.documentElement.dataset["symbolSize"] = preferences.symbolSize ?? "medium";
  document.documentElement.dataset["printSize"] = preferences.printFontSize ?? "medium";
  document.documentElement.dataset["largeTargets"] =
    preferences.largeTargets === true ? "on" : "off";
  board.draw();
  prepare.draw();
  files.draw();
  settings.draw();
  updatePath.view.draw();
}

/** True while the help area is open. */
let helpOpen = false;

/**
 * Opens the help area or closes it again (DOC-01, D-032).
 *
 * The button in the header names the state with `aria-expanded`, so the
 * help can be hidden again without leaving the page.
 */
function toggleHelp(): void {
  helpOpen = !helpOpen;
  helpPanel.hidden = !helpOpen;
  element<HTMLButtonElement>("open-help").setAttribute("aria-expanded", String(helpOpen));
  if (!helpOpen) {
    focusFirst(element<HTMLElement>("workspace-communicate"), "button");
    return;
  }
  drawHelp();
  focusFirst(helpPanel, "button");
}

/** Draws the help of the role that is chosen (DOC-01). */
function drawHelp(): void {
  renderHelp(helpPanel, topicsForRole(helpRole), {
    shortcuts: currentShortcuts(),
    onClose: () => {
      helpOpen = false;
      helpPanel.hidden = true;
      element<HTMLButtonElement>("open-help").setAttribute("aria-expanded", "false");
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
 * Shows one of the pages of the application.
 *
 * The page is chosen by the route, so the address of the page and the
 * visible page always agree. The focus follows the visible page, so a
 * keyboard user is never left in the area that is now hidden (GEN-04).
 */
function showWorkspace(route: Route): void {
  shownRoute = route;
  const pages: Record<Route, string> = {
    communicate: "workspace-communicate",
    prepare: "workspace-prepare",
    settings: "workspace-settings",
  };
  for (const [name, id] of Object.entries(pages)) {
    element<HTMLElement>(id).hidden = name !== route;
  }
  element<HTMLButtonElement>("open-communicate").setAttribute(
    "aria-current",
    route === "communicate" ? "page" : "false",
  );
  element<HTMLButtonElement>("open-prepare").setAttribute(
    "aria-current",
    route === "prepare" ? "page" : "false",
  );
  focusFirst(element<HTMLElement>(pages[route]), "button, input, select");
}

/**
 * Shows a page and writes it into the address of the page.
 *
 * The page appears at once, so a person never waits for the address to
 * change; the back button of the browser then walks the same way back.
 */
function go(route: Route): void {
  showWorkspace(route);
  render();
  navigate(route);
}

/** Connects the controls of the header and the navigation with the actions. */
function wireControls(): void {
  element<HTMLButtonElement>("open-communicate").addEventListener("click", () => {
    go("communicate");
  });
  element<HTMLButtonElement>("open-prepare").addEventListener("click", () => {
    go("prepare");
  });
  element<HTMLButtonElement>("return-to-board").addEventListener("click", () => {
    go("communicate");
  });
  element<HTMLButtonElement>("open-settings").addEventListener("click", () => {
    go("settings");
  });
  element<HTMLButtonElement>("settings-back").addEventListener("click", () => {
    go("communicate");
  });
  element<HTMLButtonElement>("open-help").addEventListener("click", () => {
    toggleHelp();
  });
}

wireControls();
wireShortcuts();
const start = startNavigation(state);
if (start.ok) {
  navigation = start.navigation;
}
onRouteChange(() => {
  const route = currentRoute();
  if (route === shownRoute) {
    return;
  }
  showWorkspace(route);
  render();
});
showWorkspace(currentRoute());
render();
window.speechSynthesis.addEventListener("voiceschanged", () => {
  settings.draw();
});
startOfflinePreparation((status) => {
  statusLine.update({
    id: "offline-notice",
    text: status.notice ?? OFFLINE_READY_CONFIRMATION,
    level: status.state === "failed" ? "warn" : "info",
  });
});
void updatePath.refresh();
const startup = voiceStatus(speech.voices());
if (!startup.usable) {
  statusLine.update({ id: "app-notice", text: startup.message, level: "warn" });
}

