/**
 * The preview of the changes that the cell editor would write (EDU-01).
 *
 * The module builds the planned changes from the state of the editor and
 * draws them above the buttons that write them. Every change is described
 * before it happens, so a person sees what changes and can take it back
 * afterwards (EDU-01, EDU-04).
 *
 * The sentences themselves live in `ui/change-preview.ts`; this module only
 * gathers what the editor would write and puts it on the page.
 */

import { findSymbol } from "./board-editor.js";
import {
  noChangeHint,
  previewAddChange,
  previewPositionChange,
  previewRemoveChange,
  previewSymbolChange,
  previewTextChange,
  previewTitle,
  previewVisibilityChange,
  undoHint,
} from "./change-preview.js";
import type { ChangePreview, PreviewCell } from "./change-preview.js";
import { conceptOfVariant } from "../symbols/artwork.js";
import type { AppState, Tile } from "../core/types.js";

/** What the editor knows about the cell that is worked on. */
export interface CellPreviewInput {
  /** The cell as the preview sees it, or null when no cell is chosen. */
  cell: PreviewCell | null;
  /** The text of the label field of the editor. */
  label: string;
  /** The text of the speech field of the editor. */
  speechText: string;
  /** The slot of the chosen target cell, or null when there is none. */
  target: string | null;
}

/**
 * The cell as the preview sees it.
 *
 * The preview works on a copy of the cell, so it can never change the state
 * of the board (EDU-01).
 */
export function cellView(state: AppState, tile: Tile): PreviewCell {
  return {
    id: tile.id,
    label: tile.label,
    speechText: tile.speechText ?? "",
    hidden: tile.hidden === true,
    symbol: symbolName(state, tile),
  };
}

/** The name of the symbol of a cell, or null when the cell has none. */
function symbolName(state: AppState, tile: Tile): string | null {
  if (tile.artwork === undefined) {
    return null;
  }
  const conceptId = conceptOfVariant(tile.artwork.id);
  const concept = conceptId === undefined ? null : findSymbol(state, conceptId);
  return concept?.label ?? null;
}

/**
 * The changes the editor would write, in the order of the buttons.
 *
 * A change that would change nothing is left out, so the preview names only
 * what really happens (EDU-01).
 */
export function plannedChanges(input: CellPreviewInput, locale: string): ChangePreview[] {
  const cell = input.cell;
  if (cell === null) {
    return [];
  }
  const draft = { label: input.label, speechText: input.speechText };
  const changes: ChangePreview[] = [
    previewTextChange(cell, draft, locale),
    previewVisibilityChange(cell, !cell.hidden, locale),
    previewRemoveChange(cell, locale),
    previewAddChange(draft, locale),
  ];
  if (input.target !== null) {
    changes.splice(2, 0, previewPositionChange(cell, input.target, locale));
  }
  return changes.filter((change) => !change.empty);
}

/** Draws the preview of the changes into the panel of the editor. */
export function renderCellPreview(
  title: HTMLElement,
  list: HTMLElement,
  changes: ChangePreview[],
  locale: string,
): void {
  title.textContent = previewTitle(locale);
  list.replaceChildren();
  if (changes.length === 0) {
    const hint = document.createElement("li");
    hint.textContent = noChangeHint(locale);
    list.append(hint);
    return;
  }
  for (const change of changes) {
    const item = document.createElement("li");
    item.textContent = change.lines.join(" ");
    list.append(item);
  }
  const hint = document.createElement("li");
  hint.className = "change-preview-undo";
  hint.textContent = undoHint(locale);
  list.append(hint);
}

/**
 * The preview of a symbol before it is written, or null.
 *
 * The symbol list shows the sentence, so the person sees the change before
 * the click that writes it (EDU-01).
 */
export function symbolPreviewText(
  cell: PreviewCell | null,
  symbol: string | null,
  locale: string,
): string | null {
  if (cell === null || symbol === null) {
    return null;
  }
  const preview = previewSymbolChange(cell, symbol, locale);
  return preview.empty ? null : preview.lines.join(" ");
}
