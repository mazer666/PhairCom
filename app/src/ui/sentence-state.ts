/**
 * Sentence bar state (COM-03, COM-09).
 *
 * The bar holds the current draft only. There is no communication history:
 * undo removes the last entry of the current sentence, and the bar is empty
 * after a restart (COM-03).
 *
 * The module is free of DOM access so that the behaviour can be tested
 * without a browser.
 */

/** One part of the current sentence. */
export interface SentenceEntry {
  /** Stable id of the tile the entry came from. */
  tileId: string;
  label: string;
  speechText?: string;
}

export interface SentenceState {
  entries: SentenceEntry[];
  /** True while an output is running, so that it can be cancelled (COM-09). */
  speaking: boolean;
}

export function emptySentence(): SentenceState {
  return { entries: [], speaking: false };
}

/** Appends an entry to the current sentence. */
export function appendEntry(state: SentenceState, entry: SentenceEntry): SentenceState {
  return { ...state, entries: [...state.entries, entry] };
}

/** Removes the last entry of the current sentence; the bar stays open. */
export function undoEntry(state: SentenceState): SentenceState {
  if (state.entries.length === 0) {
    return state;
  }
  return { ...state, entries: state.entries.slice(0, -1) };
}

/** Empties the sentence bar. */
export function clearSentence(state: SentenceState): SentenceState {
  return { ...state, entries: [] };
}

/** The text that is spoken or printed. */
export function sentenceText(state: SentenceState): string {
  return state.entries.map((entry) => entry.speechText ?? entry.label).join(" ");
}

/**
 * Decides whether an input gesture starts an output.
 *
 * Several events of one gesture (a held key, a double tap) must start the
 * output only once, while a deliberate second activation stays possible
 * (COM-09). The gesture is identified by the tile and the pointer or key
 * that produced it.
 */
export interface Gesture {
  tileId: string;
  /** Identifies the physical gesture, for example the pointer id or key code. */
  source: string;
}

export function shouldStartOutput(last: Gesture | null, gesture: Gesture): boolean {
  if (last === null) {
    return true;
  }
  return !(last.tileId === gesture.tileId && last.source === gesture.source);
}
