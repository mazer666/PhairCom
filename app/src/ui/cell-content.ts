/**
 * The content of a cell of the board (EDU-01, SYM-01).
 *
 * The module resolves what a person writes into a cell: the text on the cell,
 * the text it speaks and the symbol it shows. The catalogue of the state is
 * the only source of a symbol; the module never invents a symbol type
 * (SYM-01).
 *
 * Pure module: no DOM, no storage, no network.
 */

import { conceptLabel, conceptSpeechText, searchConcepts } from "../symbols/catalog.js";
import type { AppState, Concept, Tile } from "../core/types.js";

/** The content a person writes into a cell. */
export interface CellDraft {
  /** The text on the cell; may be empty when a symbol carries the label. */
  label?: string;
  /** The spoken text; falls back to the symbol text and then to the label. */
  speechText?: string;
  /** Id of a concept of the symbol catalogue. */
  symbolId?: string;
}

/** The resolved content of a cell. */
export type CellContent = { label: string; speechText: string; artwork?: Concept["artwork"] };

/**
 * Looks a concept of the catalogue up by its id. The catalogue is the only
 * source of a symbol; the module never invents a symbol type (SYM-01).
 */
export function findSymbol(state: AppState, symbolId: string): Concept | null {
  for (const pack of state.packs) {
    const concept = pack.concepts.find((entry) => entry.id === symbolId);
    if (concept !== undefined) {
      return concept;
    }
  }
  return null;
}

/**
 * Searches the catalogue of the state for symbols. Every concept appears once
 * in the result, no matter in how many packs it stands (SYM-03).
 */
export function searchSymbols(state: AppState, query: string): Concept[] {
  const seen = new Set<string>();
  const matches: Concept[] = [];
  for (const pack of state.packs) {
    for (const concept of searchConcepts(pack, query)) {
      if (seen.has(concept.id)) {
        continue;
      }
      seen.add(concept.id);
      matches.push(concept);
    }
  }
  return matches;
}

/**
 * Turns a draft into the content of a cell, using the catalogue for a symbol.
 *
 * The text of the cell comes first, then the text the cell already has,
 * then the text of the symbol. A chosen symbol therefore changes only the
 * picture and never the label or the spoken text of the cell (SYM-01).
 */
export function resolveContent(state: AppState, draft: CellDraft, existing?: Tile): CellContent | string {
  let concept: Concept | null = null;
  if (draft.symbolId !== undefined && draft.symbolId.trim() !== "") {
    concept = findSymbol(state, draft.symbolId);
    if (concept === null) {
      return "Dieses Symbol gibt es im Katalog nicht.";
    }
  }
  const locale = state.preferences.contentLocale;
  const label =
    (draft.label ?? "").trim() ||
    existing?.label ||
    (concept === null ? "" : conceptLabel(concept, locale)) ||
    "";
  if (label === "") {
    return "Eine Zelle braucht einen Text.";
  }
  const speechText =
    (draft.speechText ?? "").trim() || existing?.speechText || existing?.label ||
    (concept === null ? "" : conceptSpeechText(concept, locale)) || label;
  return {
    label,
    speechText,
    ...(concept?.artwork === undefined ? {} : { artwork: concept.artwork }),
  };
}
