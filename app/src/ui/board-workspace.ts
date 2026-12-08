/**
 * The communication board of the browser profile (COM-01, COM-02, COM-05, COM-09).
 *
 * The module draws the board, keeps the sentence bar and navigates between
 * the boards of the state. It owns no state: it asks for the state and hands
 * the navigation back to the application.
 */

import { announcePosition } from "./accessibility.js";
import {
  announceNavigation,
  closeSubBoard,
  currentBoard,
  goHome,
  openBoardById,
  openSubBoard,
} from "./board-navigation.js";
import type { NavigationState } from "./board-navigation.js";
import { renderBoard } from "./board-view.js";
import { symbolSizeOf, symbolStyleOf } from "./symbol-settings.js";
import {
  appendEntry,
  clearSentence,
  emptySentence,
  sentenceText,
  shouldStartOutput,
  undoEntry,
} from "./sentence-state.js";
import type { AppState, Tile } from "../core/types.js";

/** Repeated events of one gesture start one output; a later deliberate activation works (COM-09). */
const REPEAT_WINDOW_MS = 400;

function element<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (found === null) {
    throw new Error("missing element " + id);
  }
  return found as T;
}

/** What the board workspace needs from the application. */
export interface BoardWorkspaceDeps {
  /** The state the application currently holds. */
  state(): AppState;
  /** Reports a message to the person. */
  notify(message: string): void;
  /** Speaks a text with the chosen local voice. */
  speak(text: string): void;
  /** Stops the running output without changing the board (COM-09). */
  cancelSpeech(): void;
  /** The board that is shown and the boards that were opened before it. */
  navigation(): NavigationState;
  /** Takes over a new navigation. */
  setNavigation(navigation: NavigationState): void;
  /** Redraws the application after a change of the state. */
  redraw(): void;
}

/** The communication board of the application. */
export interface BoardWorkspace {
  /** Draws the board again; the application calls it after every change. */
  draw(): void;
  /** Speaks the text of the sentence bar (COM-03). */
  speak(): void;
  /** Clears the sentence bar (COM-03). */
  clear(): void;
  /** The text of the sentence bar. */
  text(): string;
}

/**
 * Wires the communication board.
 *
 * The returned workspace draws the board again; the application calls it
 * after every change of the state.
 */
export function createBoardWorkspace(deps: BoardWorkspaceDeps): BoardWorkspace {
  const boardGrid = element<HTMLDivElement>("board-grid");
  const boardPosition = element<HTMLParagraphElement>("board-position");
  const sentenceTextNode = element<HTMLParagraphElement>("sentence-text");

  let sentence = emptySentence();
  let lastGesture: { tileId: string; source: string } | null = null;
  let lastGestureAt = 0;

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

  /** Takes over the result of a navigation and draws the board again. */
  function applyNavigation(result: { ok: boolean; navigation?: NavigationState; reason?: string }): void {
    if (!result.ok || result.navigation === undefined) {
      deps.notify(result.reason ?? "Die Tafel konnte nicht geöffnet werden.");
      return;
    }
    deps.setNavigation(result.navigation);
    deps.redraw();
  }

  /** Speaks the utterance of a cell and adds it to the sentence (COM-03). */
  function onActivate(tile: Tile): void {
    if (!acceptsGesture(tile.id, "activation")) {
      return;
    }
    sentence = appendEntry(sentence, { tileId: tile.id, label: tile.label, speechText: tile.speechText });
    sentenceTextNode.textContent = sentenceText(sentence);
    deps.speak(tile.speechText ?? tile.label);
  }

  /**
   * Activates a cell.
   *
   * A cell that points to another board opens that board; every other cell
   * speaks its utterance (COM-05).
   */
  function onCellActivate(tile: Tile): void {
    if (tile.destinationBoardId !== undefined) {
      applyNavigation(openSubBoard(deps.state(), deps.navigation(), tile.id));
      return;
    }
    onActivate(tile);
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
    const board = currentBoard(deps.state(), deps.navigation());
    if (slot === undefined || board === null) {
      return;
    }
    const tile = board.tiles.find((entry) => entry.id === slot);
    if (tile === undefined) {
      return;
    }
    boardPosition.textContent = announcePosition(tile);
  }

  /** Draws the board and its announcement. */
  function draw(): void {
    const board = currentBoard(deps.state(), deps.navigation());
    if (board === null) {
      boardGrid.replaceChildren();
      return;
    }
    renderBoard(boardGrid, board, {
      onActivate: onCellActivate,
      onOpenBoard: (destinationBoardId) =>
        applyNavigation(openBoardById(deps.state(), deps.navigation(), destinationBoardId)),
      symbolStyle: symbolStyleOf(deps.state().preferences),
      symbolSize: symbolSizeOf(deps.state().preferences),
      locale: deps.state().preferences.locale,
    });
    // The name of the board names the visible cells, so a screen reader learns
    // the same content that the board shows (ACC-01).
    boardGrid.setAttribute("aria-label", announceNavigation(deps.state(), deps.navigation()));
  }

  /** Connects the controls of the board and of the sentence bar. */
  function wire(): void {
    element<HTMLButtonElement>("return-home").addEventListener("click", () => {
      applyNavigation(goHome(deps.state(), deps.navigation()));
    });
    element<HTMLButtonElement>("back-one").addEventListener("click", () => {
      applyNavigation(closeSubBoard(deps.state(), deps.navigation()));
    });
    element<HTMLButtonElement>("sentence-speak").addEventListener("click", () => {
      deps.speak(sentenceText(sentence));
    });
    element<HTMLButtonElement>("sentence-undo").addEventListener("click", () => {
      sentence = undoEntry(sentence);
      sentenceTextNode.textContent = sentenceText(sentence);
    });
    element<HTMLButtonElement>("sentence-clear").addEventListener("click", () => {
      sentence = clearSentence(sentence);
      sentenceTextNode.textContent = sentenceText(sentence);
    });
    element<HTMLButtonElement>("cancel-speech").addEventListener("click", () => {
      deps.cancelSpeech();
    });
    boardGrid.addEventListener("focusin", onBoardFocus);
  }

  /** Speaks the text of the sentence bar (COM-03). */
  function speakSentence(): void {
    const text = sentenceText(sentence);
    if (text === "") {
      return;
    }
    deps.speak(text);
  }

  /** Clears the sentence bar (COM-03). */
  function clearSentenceBar(): void {
    sentence = clearSentence(sentence);
    sentenceTextNode.textContent = sentenceText(sentence);
  }

  wire();
  draw();
  return { draw, speak: speakSentence, clear: clearSentenceBar, text: () => sentenceText(sentence) };
}

