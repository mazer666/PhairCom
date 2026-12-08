/**
 * The shared context of the browser application.
 *
 * The context owns the things that every part of the interface needs: the
 * state of the application, the local storage, the speech of the device, the
 * status line and the quiet mode of the page.
 *
 * The state and the session values (the chosen routine, the role of the
 * help, the shown page and the open help) live here as well, because the
 * parts of the interface change them and have to see the same value.
 *
 * The context owns no behaviour of its own; the behaviour lives in the
 * modules next to this one.
 */

import { BrowserStore } from "../adapters/local-storage.js";
import { BrowserSpeech } from "../adapters/speech.js";
import { createHistory } from "../core/history.js";
import type { History } from "../core/history.js";
import { createPilotBoards, createStarterRoutines } from "../core/seed.js";
import type { AppState, SymbolPack, WriteConflict } from "../core/types.js";
import { LocalStateStorage } from "../data/storage.js";
import { starterPack } from "../symbols/starter-pack.js";
import type { NavigationState } from "../ui/board-navigation.js";
import type { HelpRole } from "../ui/help.js";
import { createQuietView } from "../ui/quiet-view.js";
import type { QuietView } from "../ui/quiet-view.js";
import type { Route } from "../ui/router.js";
import { createStatusLine } from "../ui/status-line.js";
import type { StatusLine } from "../ui/status-line.js";
import { sessionSettings, setQuietHeader } from "../ui/session-settings.js";
import { noticeText } from "./notices.js";

/** The things that the parts of the interface share. */
export interface AppContext {
  /** The data of the installation. */
  readonly storage: LocalStateStorage;
  /** The speech of the device. */
  readonly speech: BrowserSpeech;
  /** The line with the state of the application. */
  readonly statusLine: StatusLine;
  /** The quiet mode of the page (D-032). */
  readonly quiet: QuietView;
  /** The undo and redo of the editor (EDU-01). */
  readonly history: History;
  /** The symbol pack of the pilot (SYM-01). */
  readonly pack: SymbolPack;
  /** The state that a fresh installation starts with (PRV-02). */
  readonly seedState: () => AppState;
  /** The state of the application; the owner of it is the context. */
  state: AppState;
  /** The board that is shown and the boards that were opened before it. */
  navigation: NavigationState;
  /** The routine the person works on. */
  selectedRoutineId: string | null;
  /** The role that the help is written for (DOC-01). */
  helpRole: HelpRole;
  /** The page that is shown right now; the address of the page follows it. */
  shownRoute: Route;
  /** True while the help area is open. */
  helpOpen: boolean;
  /**
   * The write conflict that waits for the decision of the person (LOC-03).
   *
   * The state of the application is not changed while the conflict waits, so
   * that the open draft of the editor stays as it is.
   */
  conflict: WriteConflict | null;
}

/** The state that a fresh installation starts with. */
export function seedState(pack: SymbolPack): AppState {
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

/**
 * The line with the state of the application.
 *
 * The line reads the language of the page, so it can be written before the
 * state of the application exists.
 */
function createPageStatusLine(): StatusLine {
  return createStatusLine({ locale: () => document.documentElement.lang });
}

/**
 * The quiet mode of the page (D-032).
 *
 * The header can be hidden, so the board stands alone. The switch stays in
 * the navigation and is always visible.
 */
function createPageQuietView(): QuietView {
  return createQuietView({
    session: () => sessionSettings(),
    locale: () => document.documentElement.lang,
    onChange: (hidden) => setQuietHeader(hidden),
  });
}

/**
 * The local data of the installation (LOC-01).
 *
 * A condition of the storage is shown in the line of the application, so a
 * person sees why the data was not written (LOC-03).
 */
function createPageStorage(statusLine: StatusLine): LocalStateStorage {
  const store = new BrowserStore(window.localStorage);
  return new LocalStateStorage(store, {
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
}

/**
 * Creates the shared context of the application.
 *
 * The state comes from the local storage when the installation was used
 * before; otherwise the pilot boards start the page (LOC-01).
 */
export function createAppContext(): AppContext {
  const statusLine = createPageStatusLine();
  const quiet = createPageQuietView();
  const storage = createPageStorage(statusLine);
  const speech = new BrowserSpeech();
  const pack = starterPack();
  const history = createHistory();
  const stored = storage.read();
  const state = stored ?? seedState(pack);
  if (stored === null && storage.isEmpty()) {
    // The store was empty: the pilot boards are the content that both tabs
    // share, so they are the base of the merge. Without it a change of one
    // tab would overwrite the change of the other one (LOC-03).
    storage.setBase(state);
  }

  return {
    storage,
    speech,
    statusLine,
    quiet,
    history,
    pack,
    seedState: () => seedState(pack),
    state,
    navigation: { boardId: state.boards[0]?.id ?? "", path: [] },
    selectedRoutineId: state.routines[0]?.id ?? null,
    helpRole: "self",
    shownRoute: "communicate",
    helpOpen: false,
    conflict: null,
  };
}
