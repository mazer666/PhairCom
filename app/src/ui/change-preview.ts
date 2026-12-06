/**
 * The preview of a planned change of a cell of the board (EDU-01, EDU-04).
 *
 * Pure module: no DOM, no storage, no network. The module turns a planned
 * change into plain sentences, so a person sees what changes before the
 * change is written and can take it back afterwards.
 *
 * Invariants:
 * - A change that would change nothing has an empty preview. Nobody is shown
 *   a change that does not happen.
 * - The preview names the change, the fields it touches, what stays the same
 *   and the next step of the person.
 * - The sentences come from the text catalogue, so German (de-AT) and English
 *   are complete (LAN-01).
 */

import { text } from "./texts.js";
import type { TextKey } from "./texts.js";

/** The kinds of change of a cell that the preview knows. */
export type ChangeKind = "text" | "symbol" | "visibility" | "position" | "add" | "remove";

/** The cell as the preview sees it. */
export interface PreviewCell {
  /** The id of the cell; it is the slot the cell stands on, for example "K-05". */
  id: string;
  /** The label on the cell. */
  label: string;
  /** The text that is spoken for the cell. */
  speechText: string;
  /** True when the cell is hidden. */
  hidden: boolean;
  /** The name of the symbol of the cell, or null when it has none. */
  symbol: string | null;
}

/** One field of a cell that a change touches. */
export interface ChangedField {
  /** The name of the field in the interface language. */
  name: string;
  /** The value before the change. */
  before: string;
  /** The value after the change. */
  after: string;
}

/** The preview of one planned change. */
export interface ChangePreview {
  /** The kind of the change. */
  kind: ChangeKind;
  /** True when the change would change nothing. */
  empty: boolean;
  /** Plain sentence: what changes. */
  change: string;
  /** Plain sentence: what stays the same. */
  unchanged: string;
  /** Plain sentence: the next step of the person. */
  next: string;
  /** Plain sentence: how the change can be taken back. */
  undo: string;
  /** The fields that the change touches. */
  fields: ChangedField[];
  /** The sentences of the preview, ready to show. */
  lines: string[];
}

/** The name of the cell: its label, or its slot when it has no label. */
function cellName(cell: PreviewCell): string {
  return cell.label.trim() === "" ? cell.id : cell.label;
}

/** Puts the values into the placeholders of a sentence of the catalogue. */
function fill(template: string, values: Record<string, string>): string {
  let result = template;
  for (const [key, value] of Object.entries(values)) {
    result = result.replaceAll("{" + key + "}", value);
  }
  return result;
}

/** The sentence of one field: its name and the change of its value. */
function fieldLine(field: ChangedField, locale: string): string {
  return fill(text("preview.field", locale), {
    field: field.name,
    before: field.before,
    after: field.after,
  });
}

/** A preview of a change that would change nothing. */
function emptyPreview(kind: ChangeKind): ChangePreview {
  return {
    kind,
    empty: true,
    change: "",
    unchanged: "",
    next: "",
    undo: "",
    fields: [],
    lines: [],
  };
}

/** Builds the preview of a change that changes something. */
function buildPreview(
  kind: ChangeKind,
  change: string,
  fields: ChangedField[],
  buttonKey: TextKey,
  locale: string,
): ChangePreview {
  const unchanged = text("preview.unchanged", locale);
  const next = fill(text("preview.next", locale), { button: text(buttonKey, locale) });
  const lines = [change];
  for (const field of fields) {
    lines.push(fieldLine(field, locale));
  }
  lines.push(unchanged, next);
  return {
    kind,
    empty: false,
    change,
    unchanged,
    next,
    undo: undoHint(locale),
    fields,
    lines,
  };
}

/**
 * The preview of a change of the text of a cell.
 *
 * Only the fields that really change are named, so a person sees the
 * difference and not the whole cell (EDU-01).
 */
export function previewTextChange(
  cell: PreviewCell,
  draft: { label: string; speechText: string },
  locale = "de-AT",
): ChangePreview {
  const fields: ChangedField[] = [];
  const label = draft.label.trim();
  if (label !== "" && label !== cell.label) {
    fields.push({ name: text("label.cellLabel", locale), before: cell.label, after: label });
  }
  const speech = draft.speechText.trim();
  if (speech !== "" && speech !== cell.speechText) {
    fields.push({
      name: text("label.cellSpeech", locale),
      before: cell.speechText,
      after: speech,
    });
  }
  if (fields.length === 0) {
    return emptyPreview("text");
  }
  const change = fill(text("preview.change.text", locale), { cell: cellName(cell) });
  return buildPreview("text", change, fields, "button.applyCell", locale);
}

/**
 * The preview of a change of the symbol of a cell.
 *
 * The symbol is a picture of the cell; its text and its place stay the same
 * (SYM-01, COM-02).
 */
export function previewSymbolChange(
  cell: PreviewCell,
  symbol: string | null,
  locale = "de-AT",
): ChangePreview {
  if (symbol === null || symbol === "" || symbol === cell.symbol) {
    return emptyPreview("symbol");
  }
  const fields: ChangedField[] = [
    { name: text("label.cellSymbol", locale), before: cell.symbol ?? "", after: symbol },
  ];
  const change = fill(text("preview.change.symbol", locale), { cell: cellName(cell) });
  return buildPreview("symbol", change, fields, "button.applyCell", locale);
}

/**
 * The preview of a change of the visibility of a cell.
 *
 * The cell keeps its place and its text; only the visibility changes
 * (COM-02).
 */
export function previewVisibilityChange(
  cell: PreviewCell,
  hidden: boolean,
  locale = "de-AT",
): ChangePreview {
  if (hidden === cell.hidden) {
    return emptyPreview("visibility");
  }
  const visible = text("value.visible", locale);
  const hiddenText = text("value.hidden", locale);
  const fields: ChangedField[] = [
    {
      name: text("label.cellVisibility", locale),
      before: cell.hidden ? hiddenText : visible,
      after: hidden ? hiddenText : visible,
    },
  ];
  const change = fill(text(hidden ? "preview.change.hide" : "preview.change.show", locale), {
    cell: cellName(cell),
  });
  const button: TextKey = hidden ? "button.toggleCellHide" : "button.toggleCellShow";
  return buildPreview("visibility", change, fields, button, locale);
}

/**
 * The preview of a move of a cell to another place of the board.
 *
 * The cell takes over the slot of the target; the other cells keep their
 * place (COM-02).
 */
export function previewPositionChange(
  cell: PreviewCell,
  target: string,
  locale = "de-AT",
): ChangePreview {
  if (target === "" || target === cell.id) {
    return emptyPreview("position");
  }
  const fields: ChangedField[] = [
    { name: text("label.cellPosition", locale), before: cell.id, after: target },
  ];
  const change = fill(text("preview.change.position", locale), {
    cell: cellName(cell),
    target,
  });
  return buildPreview("position", change, fields, "button.moveCell", locale);
}

/** The preview of a new cell that is added to the board. */
export function previewAddChange(
  draft: { label: string; speechText: string },
  locale = "de-AT",
): ChangePreview {
  const label = draft.label.trim();
  if (label === "") {
    return emptyPreview("add");
  }
  const fields: ChangedField[] = [
    { name: text("label.cellLabel", locale), before: "", after: label },
  ];
  const change = fill(text("preview.change.add", locale), { cell: label });
  return buildPreview("add", change, fields, "button.addCell", locale);
}

/** The preview of a cell that is removed from the board. */
export function previewRemoveChange(cell: PreviewCell, locale = "de-AT"): ChangePreview {
  const fields: ChangedField[] = [
    { name: text("label.cellLabel", locale), before: cell.label, after: "" },
  ];
  const change = fill(text("preview.change.remove", locale), { cell: cellName(cell) });
  return buildPreview("remove", change, fields, "button.removeCell", locale);
}

/** The title of the preview. */
export function previewTitle(locale = "de-AT"): string {
  return text("preview.title", locale);
}

/** The sentence for a state in which no change is planned. */
export function noChangeHint(locale = "de-AT"): string {
  return text("preview.none", locale);
}

/** The sentence that names the way back from a written change (EDU-04). */
export function undoHint(locale = "de-AT"): string {
  return fill(text("preview.undo", locale), { button: text("button.undo", locale) });
}
