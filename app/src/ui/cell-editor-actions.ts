/**
 * The actions of the cell editor (EDU-01, COM-01, #33).
 *
 * The module writes the changes of the editor into the history, asks the
 * person before a wording of a core cell is written and offers the way out
 * of a refused change. The editor keeps the controls; the actions keep the
 * rules.
 *
 * Pure module: no DOM, no storage, no network.
 */

import { addBoardCell } from "./board-editor.js";
import type { BoardEditResult, BoardRefusal, CellDraft } from "./board-editor.js";
import { CORE_INTENT_LABELS, coreIntentOfTile } from "../core/core-intents.js";
import type { AppState, Tile } from "../core/types.js";
import type { WorkspaceDeps } from "./workspace-deps.js";

/** The actions of the cell editor. */
export interface CellEditorActions {
  /** Writes a change into the history and shows it (EDU-01). */
  commit(before: AppState, result: BoardEditResult): void;
  /** Applies a change of the board and records it in the history. */
  applyEdit(change: () => BoardEditResult): void;
  /** Offers the way out of a refused change (COM-01, #33). */
  offerAlternative(before: AppState, boardId: string, draft: CellDraft, result: BoardRefusal): void;
  /** Asks whether a new wording keeps the meaning of a core cell (COM-01, #33). */
  keepsMeaning(tile: Tile, draft: CellDraft): boolean;
}

/**
 * Wires the actions of the cell editor to the application.
 *
 * The returned actions write into the history of the application and ask the
 * person; the editor itself only draws the controls.
 */
export function createCellEditorActions(deps: WorkspaceDeps): CellEditorActions {
  /** Writes a change into the history and shows it (EDU-01). */
  function commit(before: AppState, result: BoardEditResult): void {
    if (!result.ok) {
      deps.notify(result.reason);
      return;
    }
    deps.history().push(result.label, before);
    deps.update(result.state);
    deps.notify(result.label);
  }

  /** Applies a change of the board and records it in the history. */
  function applyEdit(change: () => BoardEditResult): void {
    const before = deps.state();
    commit(before, change());
  }

  /**
   * Offers the way out of a refused change (COM-01, #33).
   *
   * The draft of the person is not thrown away: it becomes a new cell and
   * the core cell stays where it is. Without the confirmation nothing
   * changes and the draft stays in the inputs.
   */
  function offerAlternative(
    before: AppState,
    boardId: string,
    draft: CellDraft,
    result: BoardRefusal,
  ): void {
    const alternative = result.alternative;
    if (alternative === undefined) {
      deps.notify(result.reason);
      return;
    }
    if (!deps.confirm(alternative.question)) {
      deps.notify(result.reason);
      return;
    }
    commit(before, addBoardCell(before, boardId, draft));
  }

  /**
   * Asks whether a new wording keeps the meaning of a core cell (COM-01, #33).
   *
   * The meaning of a cell follows its symbol, so a new wording is allowed:
   * a translation, another language or the own words of the person are
   * legitimate. The person decides whether the cell still means the same
   * thing; if it does not, the text becomes a new cell and the core cell
   * stays where it is.
   */
  function keepsMeaning(tile: Tile, draft: CellDraft): boolean {
    const intent = coreIntentOfTile(tile);
    if (intent === undefined) {
      return true;
    }
    const label = (draft.label ?? "").trim();
    const speech = (draft.speechText ?? "").trim();
    if (label === tile.label.trim() && speech === (tile.speechText ?? "").trim()) {
      return true;
    }
    const question = "Soll die Zelle weiterhin die Aussage „" + CORE_INTENT_LABELS[intent]
      + "“ bedeuten? Sonst wird der Text als neue Zelle angelegt.";
    return deps.confirm(question);
  }

  return { commit, applyEdit, offerAlternative, keepsMeaning };
}
