/**
 * Undo and redo over the application state (EDU-01).
 *
 * Pure module: no DOM, no storage, no network. The history keeps the state
 * of the application before a change, a short German label of the change and
 * the time of the change, so the editor can show a history and can take a
 * step back.
 *
 * Invariants:
 * - The history never changes a state. It stores the state it is given and
 *   hands it back unchanged, so the caller keeps the ownership of the state
 *   (the domain functions return a new state for every change, COM-02).
 * - The history is bounded. When the limit is reached, the oldest entry is
 *   dropped, so a long session cannot grow without end.
 * - A new change clears the redo entries: after a step back, a new change
 *   ends the alternative future of the history.
 * - The history holds application state and labels only. No person related
 *   datum and no personal content is written into it.
 */

import type { AppState } from "./types.js";

/** One entry of the history: the state before a change and the change itself. */
export interface HistoryEntry {
  /** The application state before the change. */
  state: AppState;
  /** Short German label of the change, for example "Schritt hinzugefügt". */
  label: string;
  /** Time of the change in milliseconds since the epoch. */
  at: number;
}

/** An entry that can be replayed: the state before and the state after the change. */
interface RedoEntry {
  /** The entry as it was pushed, so a redo can restore the undo stack. */
  entry: HistoryEntry;
  /** The state after the change, which a redo restores. */
  after: AppState;
}

/** The result of an undo or a redo. */
export interface UndoResult {
  /** The state to continue with; the given state when nothing was changed. */
  state: AppState;
  /** The label of the undone or redone change; null when nothing happened. */
  label: string | null;
}

export interface HistoryOptions {
  /** Number of entries kept; the oldest entry is dropped when the limit is reached. */
  limit?: number;
  /** Clock of the history; injectable so that a test stays deterministic. */
  now?: () => number;
}

/** The history of the editor. */
export interface History {
  /** Records a change; `stateBefore` is the state before the change. */
  push(label: string, stateBefore: AppState): void;
  /** Takes one step back and returns the previous state and the label of the change. */
  undo(current: AppState): UndoResult;
  /** Takes one step forward and returns the state again and the label of the change. */
  redo(current: AppState): UndoResult;
  /** True when a step back is possible. */
  canUndo(): boolean;
  /** True when a step forward is possible. */
  canRedo(): boolean;
  /** The labels of the visible history, oldest first. */
  labels(): string[];
  /** Number of entries that can be taken back. */
  size(): number;
  /** Drops every entry. */
  clear(): void;
}

/** Number of entries kept by default. */
export const DEFAULT_HISTORY_LIMIT = 20;

/**
 * The German labels of the changes of the editor. They live in one place, so
 * the visible history and the change history read the same way.
 */
export const CHANGE_LABELS = {
  stepAdded: "Schritt hinzugefügt",
  stepRemoved: "Schritt entfernt",
  stepChanged: "Schritt geändert",
  routineRenamed: "Routine umbenannt",
  routineDuplicated: "Routine kopiert",
  cellReplaced: "Zelle ersetzt",
  cellMoved: "Zelle verschoben",
  cellHidden: "Zelle ausgeblendet",
  cellShown: "Zelle eingeblendet",
  cellAdded: "Zelle hinzugefügt",
  cellRemoved: "Zelle entfernt",
} as const;

/** The two stacks of a history. */
interface HistoryStacks {
  undo: HistoryEntry[];
  redo: RedoEntry[];
}

/** Records a change and drops the redo entries, because the future changed. */
function pushEntry(
  stacks: HistoryStacks,
  label: string,
  stateBefore: AppState,
  at: number,
  limit: number,
): void {
  stacks.undo = [...stacks.undo, { state: stateBefore, label, at }].slice(-limit);
  stacks.redo = [];
}

/** Takes one step back; the given state becomes the state after the change. */
function takeBack(stacks: HistoryStacks, current: AppState): UndoResult {
  const top = stacks.undo[stacks.undo.length - 1];
  if (top === undefined) {
    return { state: current, label: null };
  }
  stacks.undo = stacks.undo.slice(0, -1);
  stacks.redo = [...stacks.redo, { entry: top, after: current }];
  return { state: top.state, label: top.label };
}

/** Takes one step forward and puts the entry back onto the undo stack. */
function takeForward(stacks: HistoryStacks, current: AppState, limit: number): UndoResult {
  const top = stacks.redo[stacks.redo.length - 1];
  if (top === undefined) {
    return { state: current, label: null };
  }
  stacks.redo = stacks.redo.slice(0, -1);
  stacks.undo = [...stacks.undo, top.entry].slice(-limit);
  return { state: top.after, label: top.entry.label };
}

/**
 * Builds a history.
 *
 * The functions stay small on purpose: the history only remembers states and
 * hands them back, so the rules of the domain stay in the domain (EDU-01).
 */
export function createHistory(options: HistoryOptions = {}): History {
  const limit = Math.max(1, Math.floor(options.limit ?? DEFAULT_HISTORY_LIMIT));
  const now = options.now ?? (() => Date.now());
  const stacks: HistoryStacks = { undo: [], redo: [] };

  return {
    push: (label: string, stateBefore: AppState) =>
      pushEntry(stacks, label, stateBefore, now(), limit),
    undo: (current: AppState) => takeBack(stacks, current),
    redo: (current: AppState) => takeForward(stacks, current, limit),
    canUndo: () => stacks.undo.length > 0,
    canRedo: () => stacks.redo.length > 0,
    labels: () => stacks.undo.map((entry) => entry.label),
    size: () => stacks.undo.length,
    clear: () => {
      stacks.undo = [];
      stacks.redo = [];
    },
  };
}
