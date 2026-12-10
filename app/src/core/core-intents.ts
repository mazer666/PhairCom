/**
 * The core intents of the pilot (COM-01, BIC-AC-01, #33).
 *
 * Four meanings have to be reachable on every board at every time: no, stop,
 * help and pause. The protection follows the meaning and not a German label:
 * a person may translate the word, write it in their own words or choose
 * another symbol, and the meaning stays the same.
 *
 * The module therefore knows three names for every core intent: a stable
 * semantic id, the id of the concept of the symbol catalogue and the German
 * label of the pilot content. The semantic id is what a check names, the
 * concept is what the board carries, the label is what the person reads.
 *
 * Pure module: no DOM, no storage, no network.
 */

import { conceptOfVariant } from "../symbols/artwork.js";
import type { Board, CoreUtterance, Routine, RoutineStep, Tile } from "./types.js";

/** The four core intents, in the order the requirement names them. */
export const CORE_INTENTS = ["no", "stop", "help", "pause"] as const;

/** One core intent. */
export type CoreIntent = (typeof CORE_INTENTS)[number];

/** The stable semantic id of every core intent. */
export const CORE_INTENT_IDS: Readonly<Record<CoreIntent, string>> = {
  no: "core.intent.no",
  stop: "core.intent.stop",
  help: "core.intent.help",
  pause: "core.intent.pause",
};

/** The concept of the symbol catalogue that carries every core intent. */
export const CORE_INTENT_CONCEPTS: Readonly<Record<CoreIntent, string>> = {
  no: "cross.nein",
  stop: "cross.stopp",
  help: "cross.hilfe",
  pause: "cross.pause",
};

/** The German label of every core intent in the pilot content. */
export const CORE_INTENT_LABELS: Readonly<Record<CoreIntent, CoreUtterance>> = {
  no: "Nein",
  stop: "Stopp",
  help: "Hilfe",
  pause: "Pause",
};

/**
 * The core intent of a concept of the catalogue, or undefined.
 *
 * Only the concept counts, never the text of a cell: the meaning is the
 * stable part of a symbol.
 */
export function coreIntentOfConcept(conceptId: string): CoreIntent | undefined {
  return CORE_INTENTS.find((intent) => CORE_INTENT_CONCEPTS[intent] === conceptId);
}

/**
 * The concept of a symbol reference.
 *
 * A reference of the installation names the concept and the style, a
 * reference of a foreign package may name the concept alone.
 */
function conceptOfArtwork(artworkId: string): string {
  return conceptOfVariant(artworkId) ?? artworkId;
}

/**
 * The core intent of a text, or undefined.
 *
 * Only the exact word of the pilot content counts. This is the way out for a
 * cell that was written before the symbols were there.
 */
function coreIntentOfText(text: string): CoreIntent | undefined {
  const normalized = text.trim().toLowerCase();
  return CORE_INTENTS.find((intent) => CORE_INTENT_LABELS[intent].toLowerCase() === normalized);
}

/**
 * The core intent of a cell of a board, or undefined.
 *
 * The symbol of the cell names its meaning, so a cell with an own wording
 * keeps its meaning. A cell without a symbol falls back to the exact German
 * word of the pilot content, the way a board did before the symbols were
 * there.
 */
export function coreIntentOfTile(tile: Tile): CoreIntent | undefined {
  if (tile.artwork !== undefined) {
    return coreIntentOfConcept(conceptOfArtwork(tile.artwork.id));
  }
  return coreIntentOfText(tile.label) ?? coreIntentOfText(tile.speechText ?? "");
}

/** The core intent of a step of a routine, or undefined. */
export function coreIntentOfStep(step: RoutineStep): CoreIntent | undefined {
  if (step.artwork !== undefined) {
    return coreIntentOfConcept(conceptOfArtwork(step.artwork.id));
  }
  return coreIntentOfText(step.text);
}

/** The core intents that a board offers; a hidden cell does not count. */
export function coreIntentsOf(board: Board): CoreIntent[] {
  const carried = new Set<CoreIntent>();
  for (const tile of board.tiles) {
    if (tile.hidden === true) {
      continue;
    }
    const intent = coreIntentOfTile(tile);
    if (intent !== undefined) {
      carried.add(intent);
    }
  }
  return CORE_INTENTS.filter((intent) => carried.has(intent));
}

/** The core intents that a board does not offer (COM-01). */
export function missingCoreIntents(board: Board): CoreIntent[] {
  const carried = new Set(coreIntentsOf(board));
  return CORE_INTENTS.filter((intent) => !carried.has(intent));
}

/** True when the board offers all four core intents (COM-01). */
export function hasAllCoreIntents(board: Board): boolean {
  return missingCoreIntents(board).length === 0;
}

/** The core intents that a routine does not offer. */
export function missingCoreIntentsOfRoutine(routine: Routine): CoreIntent[] {
  const carried = new Set<CoreIntent>();
  for (const step of routine.steps) {
    const intent = coreIntentOfStep(step);
    if (intent !== undefined) {
      carried.add(intent);
    }
  }
  return CORE_INTENTS.filter((intent) => !carried.has(intent));
}

/** The German names of the intents, for the message to the person. */
export function coreIntentNames(intents: readonly CoreIntent[]): string {
  return intents.map((intent) => "„" + CORE_INTENT_LABELS[intent] + "“").join(", ");
}

/** The German labels of the intents a board does not offer. */
export function missingCoreIntentLabels(board: Board): string[] {
  return coreIntentLabels(missingCoreIntents(board));
}

/** The German labels of the intents, for a message to the person. */
export function coreIntentLabels(intents: readonly CoreIntent[]): string[] {
  return intents.map((intent) => CORE_INTENT_LABELS[intent]);
}

/** The step of a routine that carries a core intent. */
export interface CoreIntentStep {
  /** The intent the step carries. */
  intent: CoreIntent;
  /** The German text of the step. */
  text: string;
  /** The concept of the symbol of the step. */
  conceptId: string;
}

/** The four steps that every routine of a template carries (COM-01). */
export const CORE_INTENT_STEPS: readonly CoreIntentStep[] = CORE_INTENTS.map((intent) => ({
  intent,
  text: CORE_INTENT_LABELS[intent],
  conceptId: CORE_INTENT_CONCEPTS[intent],
}));
