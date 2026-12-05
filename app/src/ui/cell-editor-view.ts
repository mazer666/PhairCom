/**
 * The cell editor of the board (EDU-01, COM-02).
 *
 * The module draws the cells of the shown board and carries out the changes
 * of a cell: the content, the visibility, the position, the removal and the
 * undo. Every change goes through the domain and is recorded in the history,
 * so the person can take it back (EDU-01).
 */

import {
  addBoardCell,
  hideBoardCell,
  moveBoardCell,
  removeBoardCell,
  replaceBoardCell,
  showBoardCell,
} from "./board-editor.js";
import type { AppState, Board, Tile } from "../core/types.js";
import type { WorkspaceDeps } from "./workspace-deps.js";

function element<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (found === null) {
    throw new Error("missing element " + id);
  }
  return found as T;
}

/** The result of a change of the board editor. */
type EditOutcome = { ok: true; state: AppState; label: string } | { ok: false; reason: string };

/**
 * Wires the cell editor.
 *
 * The returned function draws the editor again; the application calls it after
 * every change of the state.
 */
export function createCellEditor(deps: WorkspaceDeps): () => void {
  const cellSelect = element<HTMLSelectElement>("cell-select");
  const cellLabel = element<HTMLInputElement>("cell-label");
  const cellSpeech = element<HTMLInputElement>("cell-speech");
  const toggleCellButton = element<HTMLButtonElement>("toggle-cell");
  const undoButton = element<HTMLButtonElement>("undo-edit");

  function selectedCell(): Tile | null {
    const board = deps.currentBoard();
    if (board === undefined) {
      return null;
    }
    return board.tiles.find((tile) => tile.id === cellSelect.value) ?? null;
  }

  /** Applies a change of the board and records it in the history. */
  function applyEdit(change: () => EditOutcome): void {
    const before = deps.state();
    const result = change();
    if (!result.ok) {
      deps.notify(result.reason);
      return;
    }
    deps.history().push(result.label, before);
    deps.update(result.state);
    deps.notify(result.label);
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
    toggleCellButton.textContent = tile?.hidden === true ? "Feld einblenden" : "Feld ausblenden";
    undoButton.disabled = !deps.history().canUndo();
  }

  /** Writes the new content of the selected cell. */
  function applyCell(): void {
    const board = deps.currentBoard();
    const tile = selectedCell();
    if (board === undefined || tile === null) {
      return;
    }
    applyEdit(() =>
      replaceBoardCell(deps.state(), board.id, tile.id, {
        label: cellLabel.value,
        speechText: cellSpeech.value,
      }),
    );
  }

  /** Hides the selected cell or shows it again (COM-02). */
  function toggleCell(): void {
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

  /** Moves the selected cell to the first free cell of the board (COM-02). */
  function moveCell(): void {
    const board = deps.currentBoard();
    const tile = selectedCell();
    if (board === undefined || tile === null) {
      return;
    }
    const target = firstFreeCell(board);
    if (target === null) {
      deps.notify("Auf diesem Board gibt es keine freie Zelle.");
      return;
    }
    if (!deps.confirm("Soll das Feld \"" + tile.label + "\" auf die freie Zelle verschoben werden?")) {
      return;
    }
    applyEdit(() => moveBoardCell(deps.state(), board.id, tile.id, target));
  }

  /** Removes the selected cell after a confirmation (EDU-04). */
  function removeCell(): void {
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

  /** The first free cell of the board, in the order of the grid. */
  function firstFreeCell(board: Board): { row: number; column: number } | null {
    for (let row = 0; row < board.rows; row += 1) {
      for (let column = 0; column < board.columns; column += 1) {
        const occupied = board.tiles.some(
          (tile) => tile.position.row === row && tile.position.column === column,
        );
        if (!occupied) {
          return { row, column };
        }
      }
    }
    return null;
  }

  /** Connects the controls with the actions. */
  function wire(): void {
    element<HTMLButtonElement>("apply-cell").addEventListener("click", applyCell);
    element<HTMLButtonElement>("toggle-cell").addEventListener("click", toggleCell);
    element<HTMLButtonElement>("move-cell").addEventListener("click", moveCell);
    element<HTMLButtonElement>("remove-cell").addEventListener("click", removeCell);
    element<HTMLButtonElement>("add-cell").addEventListener("click", addCell);
    element<HTMLButtonElement>("undo-edit").addEventListener("click", undoEdit);
  }

  wire();
  draw();
  return draw;
}

