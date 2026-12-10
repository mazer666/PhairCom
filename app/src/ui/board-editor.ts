/**
 * Editing the cells of a board (EDU-01, COM-01, COM-02).
 *
 * Pure module: no DOM, no storage, no network. Every function takes the
 * current application state and returns a new state, so the caller keeps the
 * ownership of the state and can push the change onto the history.
 *
 * Invariants:
 * - Every change goes through the domain functions of `core/board.ts`, so
 *   the cell ids and the revision follow the domain rules (COM-02).
 * - A cell keeps its slot id. The slot id belongs to the position, so a
 *   moved cell takes over the slot id of the target and the source slot
 *   becomes free. No other cell moves and no id is invented (COM-02).
 * - A change that would make a core utterance unreachable is refused
 *   (COM-01).
 * - A refusal always carries a reason in plain German words, in the style of
 *   `ui/access-policy.ts`.
 */
import {
  addTile, hideTile, removeTile, replaceTile, showTile, slotId, tileById,
} from "../core/board.js";
import { addCellQuestion, coreIntentsMissing, coreRefusal } from "./core-guard.js";
import { CHANGE_LABELS } from "../core/history.js";
import { searchConcepts } from "../symbols/catalog.js";
import type { Position } from "../core/board.js";
import type { CoreAlternative } from "./core-guard.js";
import type { CoreIntent } from "../core/core-intents.js";
import type { AppState, Board, Concept, Tile } from "../core/types.js";

/**
 * A refused change: the reason is written in plain words for the person.
 *
 * A refusal can name a way out, so the work of the person is not lost: the
 * draft becomes a new cell and the core cell stays (COM-01, #33).
 */
export type BoardRefusal = { ok: false; reason: string; alternative?: CoreAlternative };
/** A change that was carried out: the new state and the German label. */
export type BoardEditDone = { ok: true; state: AppState; label: string };
/** The result of every edit of the board editor. */
export type BoardEditResult = BoardEditDone | BoardRefusal;
/** The content a person writes into a cell. */
export interface CellDraft {
  /** The text on the cell; may be empty when a symbol carries the label. */
  label?: string;
  /** The spoken text; falls back to the symbol text and then to the label. */
  speechText?: string;
  /** Id of a concept of the symbol catalogue. */
  symbolId?: string;
}
/** The options of removing a cell. */
export interface RemoveOptions {
  /** True when the person confirmed the removal. */
  confirmed: boolean;
}
/** The resolved content of a cell. */
type CellContent = { label: string; speechText: string; artwork?: Concept["artwork"] };
/** The board and the cell an edit works on. */
type Located = { board: Board; tile: Tile };

/** Refuses a change with a reason in plain words. */
function refuse(reason: string): BoardRefusal {
  return { ok: false, reason };
}
/** The board of the state with the given id. */
function findBoard(state: AppState, boardId: string): Board | undefined {
  return state.boards.find((board) => board.id === boardId);
}
/** Puts the changed board back into the state and leaves everything else alone. */
function withBoard(state: AppState, board: Board): AppState {
  return {
    ...state,
    boards: state.boards.map((entry) => (entry.id === board.id ? board : entry)),
  };
}
/** The board and the cell of an edit, or the reason why the edit is refused. */
function locate(state: AppState, boardId: string, tileId: string): Located | BoardRefusal {
  const board = findBoard(state, boardId);
  if (board === undefined) {
    return refuse("Dieses Board gibt es nicht.");
  }
  const tile = tileById(board, tileId);
  if (tile === undefined) {
    return refuse("Diese Zelle gibt es auf dem Board nicht.");
  }
  return { board, tile };
}
/** The cell that occupies a position of the board. */
function tileAt(board: Board, position: Position): Tile | undefined {
  return board.tiles.find(
    (tile) => tile.position.row === position.row && tile.position.column === position.column,
  );
}
/** True when a position lies inside the grid of the board. */
function isInside(board: Board, position: Position): boolean {
  const { row, column } = position;
  return Number.isInteger(row) && Number.isInteger(column)
    && row >= 0 && column >= 0 && row < board.rows && column < board.columns;
}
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
/** Turns a draft into the content of a cell, using the catalogue for a symbol. */
function resolveContent(state: AppState, draft: CellDraft, existing?: Tile): CellContent | string {
  let concept: Concept | null = null;
  if (draft.symbolId !== undefined && draft.symbolId.trim() !== "") {
    concept = findSymbol(state, draft.symbolId);
    if (concept === null) {
      return "Dieses Symbol gibt es im Katalog nicht.";
    }
  }
  // The text of the cell comes first, then the text the cell already has,
  // then the text of the symbol. A chosen symbol therefore changes only the
  // picture and never the label or the spoken text of the cell (SYM-01).
  const label = (draft.label ?? "").trim() || existing?.label || concept?.label || "";
  if (label === "") {
    return "Eine Zelle braucht einen Text.";
  }
  const speechText =
    (draft.speechText ?? "").trim() || existing?.speechText || existing?.label ||
    concept?.speechText || label;
  return {
    label,
    speechText,
    ...(concept?.artwork === undefined ? {} : { artwork: concept.artwork }),
  };
}
/**
 * Replaces the content of one cell. The cell keeps its id and its position
 * and no other cell changes (COM-02).
 */
export function replaceBoardCell(
  state: AppState, boardId: string, tileId: string, draft: CellDraft,
): BoardEditResult {
  const found = locate(state, boardId, tileId);
  if (!("board" in found)) {
    return found;
  }
  const content = resolveContent(state, draft, found.tile);
  if (typeof content === "string") {
    return refuse(content);
  }
  // The symbol of the cell survives a change of the text: only a new
  // symbol replaces it (SYM-01).
  const artwork = content.artwork ?? found.tile.artwork;
  const changed = replaceTile(found.board, tileId, {
    label: content.label,
    speechText: content.speechText,
    ...(artwork === undefined ? {} : { artwork }),
  });
  // A change that would take a core intent away is refused. The way out
  // keeps the draft of the person and offers it as a new cell (#33).
  const missing = coreIntentsMissing(changed);
  if (missing.length > 0) {
    const alternative = draft.symbolId === undefined
      ? { kind: "add-cell" as const, question: addCellQuestion(missing) }
      : undefined;
    return refuseCore(missing, "ersetzt", alternative);
  }
  return { ok: true, state: withBoard(state, changed), label: CHANGE_LABELS.cellReplaced };
}
/**
 * Moves a cell to another position of the same board. The moved cell takes
 * over the slot id of the target, because the slot id belongs to the
 * position; the source slot becomes free and no other cell moves (COM-02).
 * An occupied target and a target outside the grid are refused.
 */
export function moveBoardCell(
  state: AppState, boardId: string, tileId: string, target: Position,
): BoardEditResult {
  const found = locate(state, boardId, tileId);
  if (!("board" in found)) {
    return found;
  }
  const { board, tile } = found;
  if (!isInside(board, target)) {
    return refuse("Diese Zelle liegt außerhalb des Rasters.");
  }
  if (tileAt(board, target) !== undefined) {
    return refuse("Diese Zelle ist schon belegt. Bitte eine freie Zelle wählen.");
  }
  if (tile.position.row === target.row && tile.position.column === target.column) {
    return refuse("Die Zelle steht schon an dieser Stelle.");
  }
  const changed = moveTile(board, tile, target);
  // A move keeps the cell and its symbol, so the core intents stay; the
  // check makes sure that the rule holds for every board (#33).
  const missing = coreIntentsMissing(changed);
  if (missing.length > 0) {
    return refuseCore(missing, "verschoben");
  }
  return { ok: true, state: withBoard(state, changed), label: CHANGE_LABELS.cellMoved };
}
/**
 * Moves a cell with the domain functions: the cell leaves its slot and is
 * placed on the free target slot, which gives it the slot id of the target.
 */
function moveTile(board: Board, tile: Tile, target: Position): Board {
  const emptied = removeTile(board, tile.id);
  const placed = addTile(emptied, {
    label: tile.label,
    speechText: tile.speechText ?? tile.label,
    ...(tile.artwork === undefined ? {} : { artwork: tile.artwork }),
    ...(tile.destinationBoardId === undefined ? {} : { destinationBoardId: tile.destinationBoardId }),
    position: { row: target.row, column: target.column },
  });
  const withHidden = tile.hidden === true
    ? hideTile(placed, slotId(target.row, target.column, board.columns))
    : placed;
  return { ...withHidden, revision: board.revision + 1 };
}
/**
 * Hides a cell. The cell keeps its id and its position and the other cells
 * stay where they are (COM-02). A core utterance stays reachable (COM-01).
 */
export function hideBoardCell(
  state: AppState, boardId: string, tileId: string,
): BoardEditResult {
  const found = locate(state, boardId, tileId);
  if (!("board" in found)) {
    return found;
  }
  if (found.tile.hidden === true) {
    return refuse("Diese Zelle ist schon ausgeblendet.");
  }
  const changed = hideTile(found.board, tileId);
  const missing = coreIntentsMissing(changed);
  if (missing.length > 0) {
    return refuseCore(missing, "ausgeblendet");
  }
  return { ok: true, state: withBoard(state, changed), label: CHANGE_LABELS.cellHidden };
}
/** Shows a hidden cell; the cell keeps its id and its position (COM-02). */
export function showBoardCell(
  state: AppState, boardId: string, tileId: string,
): BoardEditResult {
  const found = locate(state, boardId, tileId);
  if (!("board" in found)) {
    return found;
  }
  if (found.tile.hidden !== true) {
    return refuse("Diese Zelle ist schon sichtbar.");
  }
  const changed = showTile(found.board, tileId);
  return { ok: true, state: withBoard(state, changed), label: CHANGE_LABELS.cellShown };
}
/** Adds a cell to the first free cell of the board. */
export function addBoardCell(
  state: AppState, boardId: string, draft: CellDraft,
): BoardEditResult {
  const board = findBoard(state, boardId);
  if (board === undefined) {
    return refuse("Dieses Board gibt es nicht.");
  }
  const content = resolveContent(state, draft);
  if (typeof content === "string") {
    return refuse(content);
  }
  if (board.tiles.length >= board.rows * board.columns) {
    return refuse("Auf dem Board gibt es keine freie Zelle mehr.");
  }
  const changed = addTile(board, {
    label: content.label,
    speechText: content.speechText,
    ...(content.artwork === undefined ? {} : { artwork: content.artwork }),
  });
  return { ok: true, state: withBoard(state, changed), label: CHANGE_LABELS.cellAdded };
}
/**
 * Removes a cell. The removal needs the confirmation of the person; without
 * it the module refuses. A removal that would make a core utterance
 * unreachable is refused as well (COM-01).
 */
export function removeBoardCell(
  state: AppState, boardId: string, tileId: string, options: RemoveOptions,
): BoardEditResult {
  if (options.confirmed !== true) {
    return refuse("Das Entfernen muss erst bestätigt werden.");
  }
  const found = locate(state, boardId, tileId);
  if (!("board" in found)) {
    return found;
  }
  const changed = removeTile(found.board, tileId);
  const missing = coreIntentsMissing(changed);
  if (missing.length > 0) {
    return refuseCore(missing, "entfernt");
  }
  return { ok: true, state: withBoard(state, changed), label: CHANGE_LABELS.cellRemoved };
}
/**
 * Refuses a change that would take a core intent away (COM-01, #33).
 *
 * The reason names the intent and the way out, so the person knows what
 * stays on the board and what happens with the draft.
 */
function refuseCore(
  missing: readonly CoreIntent[],
  action: string,
  alternative?: CoreAlternative,
): BoardRefusal {
  const refusal = coreRefusal(missing, action, alternative);
  return alternative === undefined
    ? { ok: false, reason: refusal.reason }
    : { ok: false, reason: refusal.reason, alternative };
}
