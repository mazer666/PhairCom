/**
 * The symbol of a cell (SYM-01, EDU-01).
 *
 * A symbol is a picture of a cell. Writing it changes the picture and the
 * text of the cell, never its place, so a cell that a person knows stays
 * where it was (COM-02). The change goes through the domain and into the
 * history, so it can be taken back like every other change (EDU-01).
 *
 * The preview of a symbol lives here as well: the symbol list shows the
 * sentence, so the person sees the change before the click that writes it.
 */

import { findSymbol, replaceBoardCell } from "./board-editor.js";
import type { BoardEditResult } from "./board-editor.js";
import { cellView, symbolPreviewText } from "./cell-preview-view.js";
import { conceptOfVariant } from "../symbols/artwork.js";
import type { EditorAction } from "./access-policy.js";
import type { AppState, Board, Tile } from "../core/types.js";

/** What the symbol editor needs from the cell editor. */
export interface SymbolEditorDeps {
  /** The state the application holds. */
  state(): AppState;
  /** The board that is shown; the symbol is written into it. */
  currentBoard(): Board | undefined;
  /** The cell that is worked on. */
  selectedCell(): Tile | null;
  /** Refuses a change while the editor is protected (GEN-02). */
  refuse(action: EditorAction): boolean;
  /** Applies a change of the board and records it in the history. */
  applyEdit(change: () => BoardEditResult): void;
  /** The language of the interface. */
  locale(): string;
}

/** What the symbol editor gives back to the cell editor. */
export interface SymbolEditor {
  /** Writes a symbol of the catalogue into the selected cell (EDU-01). */
  applySymbol(conceptId: string): void;
  /** The concept of the symbol of the selected cell, or null (SYM-01). */
  selectedConcept(): string | null;
  /** The preview of a symbol before it is written, or null (EDU-01). */
  symbolPreview(conceptId: string): string | null;
}

/**
 * Wires the symbol editor.
 *
 * The symbol of the cell is the only thing that the editor changes here.
 */
export function createSymbolEditor(deps: SymbolEditorDeps): SymbolEditor {
  /**
   * Writes a symbol of the catalogue into the selected cell.
   *
   * The cell keeps its place and its id; only the picture and the text
   * change, so a cell that a person knows stays where it was (EDU-01,
   * COM-02).
   */
  function applySymbol(conceptId: string): void {
    if (deps.refuse("change-cell")) {
      return;
    }
    const board = deps.currentBoard();
    const tile = deps.selectedCell();
    if (board === undefined || tile === null) {
      return;
    }
    deps.applyEdit(() =>
      replaceBoardCell(deps.state(), board.id, tile.id, { symbolId: conceptId }),
    );
  }

  /**
   * The concept of the symbol of the selected cell, or null when the cell
   * has no symbol. The settings page uses it to save the picture (SYM-01).
   */
  function selectedConcept(): string | null {
    const tile = deps.selectedCell();
    if (tile?.artwork === undefined) {
      return null;
    }
    return conceptOfVariant(tile.artwork.id) ?? null;
  }

  /**
   * The preview of a symbol before it is written into the selected cell.
   *
   * The symbol list shows the sentence, so the person sees the change before
   * the click that writes it (EDU-01).
   */
  function symbolPreview(conceptId: string): string | null {
    const tile = deps.selectedCell();
    const concept = findSymbol(deps.state(), conceptId);
    if (tile === null || concept === null) {
      return null;
    }
    return symbolPreviewText(cellView(deps.state(), tile), concept.label, deps.locale());
  }

  return { applySymbol, selectedConcept, symbolPreview };
}
