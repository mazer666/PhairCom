/**
 * The cell editor of the board (EDU-01, COM-02).
 *
 * The module draws the cells of the shown board and carries out the changes
 * of a cell: the content, the visibility, the position, the removal and the
 * undo. Every change goes through the domain and is recorded in the history,
 * so the person can take it back (EDU-01).
 *
 * The list of the targets of a move lives in `ui/cell-target-view.ts` and
 * the preview of the changes in `ui/cell-preview-view.ts`, so this module
 * stays the place where the controls meet the actions.
 */

import {
  addBoardCell,
  hideBoardCell,
  moveBoardCell,
  removeBoardCell,
  replaceBoardCell,
  showBoardCell,
} from "./board-editor.js";
import type { BoardEditResult, BoardRefusal, CellDraft } from "./board-editor.js";
import { cellView, plannedChanges, renderCellPreview } from "./cell-preview-view.js";
import { createSymbolEditor } from "./cell-symbol-view.js";
import { chosenTarget, renderTargets, slotIdOf } from "./cell-target-view.js";
import type { EditorAction } from "./access-policy.js";
import { text } from "./texts.js";
import { CORE_INTENT_LABELS, coreIntentOfTile } from "../core/core-intents.js";
import type { AppState, Tile } from "../core/types.js";
import type { WorkspaceDeps } from "./workspace-deps.js";

function element<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (found === null) {
    throw new Error("missing element " + id);
  }
  return found as T;
}

/** What the application gets from the cell editor. */
export interface CellEditor {
  /** Draws the editor again; the application calls it after every change. */
  draw(): void;
  /** Writes a symbol of the catalogue into the selected cell (EDU-01). */
  applySymbol(conceptId: string): void;
  /** The concept of the symbol of the selected cell, or null (SYM-01). */
  selectedConcept(): string | null;
  /** The preview of a symbol before it is written, or null (EDU-01). */
  symbolPreview(conceptId: string): string | null;
}

/**
 * Wires the cell editor.
 *
 * The returned editor draws itself again; the application calls it after
 * every change of the state.
 */
export function createCellEditor(deps: WorkspaceDeps): CellEditor {
  const cellSelect = element<HTMLSelectElement>("cell-select");
  const cellLabel = element<HTMLInputElement>("cell-label");
  const cellSpeech = element<HTMLInputElement>("cell-speech");
  const cellTarget = element<HTMLSelectElement>("cell-target");
  const toggleCellButton = element<HTMLButtonElement>("toggle-cell");
  const undoButton = element<HTMLButtonElement>("undo-edit");
  const previewTitleNode = element<HTMLParagraphElement>("change-preview-title");
  const previewList = element<HTMLUListElement>("change-preview-list");

  const symbols = createSymbolEditor({
    state: () => deps.state(),
    currentBoard: () => deps.currentBoard(),
    selectedCell,
    refuse,
    applyEdit,
    locale: () => deps.state().preferences.locale,
  });

  function selectedCell(): Tile | null {
    const board = deps.currentBoard();
    if (board === undefined) {
      return null;
    }
    return board.tiles.find((tile) => tile.id === cellSelect.value) ?? null;
  }

  /**
   * Refuses a change of a cell while the editor is protected (GEN-02).
   *
   * The cells of the board are content, so the protection holds them too; the
   * communication, the way back and the undo stay possible.
   */
  function refuse(action: EditorAction): boolean {
    if (deps.allowed(action)) {
      return false;
    }
    deps.notify(deps.refusalReason(action) ?? "Der Editor ist geschützt. Kommunikation bleibt verfügbar.");
    return true;
  }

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

  /** Draws the cells of the board and the inputs of the editor. */
  function draw(): void {
    const board = deps.currentBoard();
    const previous = cellSelect.value;
    cellSelect.replaceChildren();
    if (board !== undefined) {
      for (const tile of board.tiles) {
        const option = document.createElement("option");
        option.value = tile.id;
        option.textContent = tile.id + " · " + tile.label + (tile.hidden === true ? " (ausgeblendet)" : "");
        cellSelect.append(option);
      }
      if (board.tiles.some((tile) => tile.id === previous)) {
        cellSelect.value = previous;
      }
    }
    const tile = selectedCell();
    cellLabel.value = tile?.label ?? "";
    cellSpeech.value = tile?.speechText ?? "";
    const locale = deps.state().preferences.locale;
    toggleCellButton.textContent = text(
      tile?.hidden === true ? "button.toggleCellShow" : "button.toggleCellHide",
      locale,
    );
    undoButton.disabled = !deps.history().canUndo();
    renderTargets(cellTarget, board);
    drawPreview();
  }

  /**
   * Draws the preview of the changes that the editor would write.
   *
   * The preview stands above the buttons and names the change before it
   * happens (EDU-01).
   */
  function drawPreview(): void {
    const locale = deps.state().preferences.locale;
    const board = deps.currentBoard();
    const tile = selectedCell();
    const target = board === undefined ? null : chosenTarget(board, cellTarget.value);
    renderCellPreview(
      previewTitleNode,
      previewList,
      plannedChanges(
        {
          cell: tile === null || board === undefined ? null : cellView(deps.state(), tile),
          label: cellLabel.value,
          speechText: cellSpeech.value,
          target: target === null || board === undefined ? null : slotIdOf(board, target),
        },
        locale,
      ),
      locale,
    );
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

  /** Writes the new content of the selected cell. */
  function applyCell(): void {
    if (refuse("change-cell")) {
      return;
    }
    const board = deps.currentBoard();
    const tile = selectedCell();
    if (board === undefined || tile === null) {
      return;
    }
    const before = deps.state();
    const draft = { label: cellLabel.value, speechText: cellSpeech.value };
    const result = replaceBoardCell(before, board.id, tile.id, draft);
    if (!result.ok) {
      offerAlternative(before, board.id, draft, result);
      return;
    }
    // A new wording on a core cell is allowed, but the person decides
    // whether the cell still means the same thing (#33).
    if (!keepsMeaning(tile, draft)) {
      commit(before, addBoardCell(before, board.id, draft));
      return;
    }
    commit(before, result);
  }

  /** Hides the selected cell or shows it again (COM-02). */
  function toggleCell(): void {
    if (refuse("hide-cell")) {
      return;
    }
    const board = deps.currentBoard();
    const tile = selectedCell();
    if (board === undefined || tile === null) {
      return;
    }
    applyEdit(() =>
      tile.hidden === true
        ? showBoardCell(deps.state(), board.id, tile.id)
        : hideBoardCell(deps.state(), board.id, tile.id),
    );
  }

  /** Moves the selected cell to the chosen free cell of the board (COM-02). */
  function moveCell(): void {
    if (refuse("move-cell")) {
      return;
    }
    const board = deps.currentBoard();
    const tile = selectedCell();
    if (board === undefined || tile === null) {
      return;
    }
    const target = chosenTarget(board, cellTarget.value);
    if (target === null) {
      deps.notify("Auf diesem Board gibt es keine freie Zelle.");
      return;
    }
    if (!deps.confirm("Soll das Feld \"" + tile.label + "\" auf die Zelle " + cellTarget.value + " verschoben werden?")) {
      return;
    }
    applyEdit(() => moveBoardCell(deps.state(), board.id, tile.id, target));
  }

  /** Removes the selected cell after a confirmation (EDU-04). */
  function removeCell(): void {
    if (refuse("remove-cell")) {
      return;
    }
    const board = deps.currentBoard();
    const tile = selectedCell();
    if (board === undefined || tile === null) {
      return;
    }
    if (!deps.confirm("Soll das Feld \"" + tile.label + "\" wirklich entfernt werden?")) {
      return;
    }
    applyEdit(() => removeBoardCell(deps.state(), board.id, tile.id, { confirmed: true }));
  }

  /** Adds a cell with the content of the inputs (COM-05). */
  function addCell(): void {
    if (refuse("add-cell")) {
      return;
    }
    const board = deps.currentBoard();
    if (board === undefined) {
      return;
    }
    applyEdit(() =>
      addBoardCell(deps.state(), board.id, {
        label: cellLabel.value,
        speechText: cellSpeech.value,
      }),
    );
  }

  /** Takes back the last change of the editor (EDU-01). */
  function undoEdit(): void {
    const result = deps.history().undo(deps.state());
    if (result.label === null) {
      deps.notify("Es gibt nichts zum Rückgängigmachen.");
      return;
    }
    deps.update(result.state);
    deps.notify("Rückgängig: " + result.label);
  }

  /** Connects the controls with the actions. */
  function wire(): void {
    element<HTMLButtonElement>("apply-cell").addEventListener("click", applyCell);
    element<HTMLButtonElement>("toggle-cell").addEventListener("click", toggleCell);
    element<HTMLButtonElement>("move-cell").addEventListener("click", moveCell);
    element<HTMLButtonElement>("remove-cell").addEventListener("click", removeCell);
    element<HTMLButtonElement>("add-cell").addEventListener("click", addCell);
    element<HTMLButtonElement>("undo-edit").addEventListener("click", undoEdit);
    cellSelect.addEventListener("change", draw);
    cellLabel.addEventListener("input", drawPreview);
    cellSpeech.addEventListener("input", drawPreview);
    cellTarget.addEventListener("change", drawPreview);
  }

  wire();
  draw();
  return { draw, ...symbols };
}
