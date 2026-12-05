/**
 * Accessibility helpers of the communication board (ACC-01, ACC-02, GEN-04).
 *
 * The module answers the questions of the board that a screen reader, a
 * keyboard user and a magnified display need answered:
 *
 * - Which cells are reached, in which order (ACC-01, GEN-04).
 * - What is spoken, so that nothing is spoken that is not visible (ACC-01).
 * - Whether the layout still works at a larger root text size and in a narrow
 *   viewport (ACC-01).
 *
 * Every decision is a pure function over plain data, so it can be checked
 * without a browser. The only DOM work is `focusFirst`, which takes the
 * element as an argument and therefore stays testable with a small double.
 */

import { PROTECTED_EDITOR_REASON } from "./access-policy.js";
import type { Board, Tile } from "../core/types.js";

/** Id of the control that returns to the home board (GEN-04). */
export const RETURN_HOME_CONTROL_ID = "return-home";

/**
 * The texts of the announcements.
 *
 * The interface and the documentation use the same strings, so a wording
 * change is made in one place only (ACC-01).
 */
export const ANNOUNCEMENTS = {
  board: "Tafel {board}. {cells} sichtbare Zellen. {returnPath}",
  position: "Zelle {row}, {column}: {label}",
  error: "Problem: {cause}. Nächster Schritt: {nextStep}",
  returnPath: "Rückweg zur Haupttafel verfügbar.",
} as const;

/** The known error causes with the step that follows them (ACC-01, GEN-04). */
export const ERROR_CAUSES = {
  "save-failed": {
    cause: "Änderungen konnten nicht gespeichert werden.",
    nextStep: "Die vorherige Tafel ist weiterhin verfügbar. Bitte erneut versuchen.",
  },
  "layout-invalid": {
    cause: "Die neue Position passt nicht in das Raster.",
    nextStep: "Die bestehende Anordnung bleibt erhalten. Eine passende Zelle wählen.",
  },
  "editor-protected": {
    cause: PROTECTED_EDITOR_REASON,
    nextStep: "Zurück zur Haupttafel ist jederzeit möglich.",
  },
} as const;

export type ErrorCauseId = keyof typeof ERROR_CAUSES;

/** Replaces the placeholders of a template; an unknown placeholder stays. */
function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = values[key];
    return value === undefined ? match : String(value);
  });
}

/** The cells of a board that a user can reach; a hidden cell is not drawn (COM-02). */
export function visibleTiles(board: Board): Tile[] {
  return board.tiles.filter((tile) => tile.hidden !== true);
}

/** One step of the focus order of the board. */
export interface FocusEntry {
  /** Id of the control: the cell id or the id of the return control. */
  id: string;
  kind: "cell" | "return-home";
  /** Grid position of the cell; null for the return path. */
  position: { row: number; column: number } | null;
}

/**
 * The order in which the board is reached: row by row, hidden cells skipped.
 *
 * The position of every visible cell is kept, so a cell does not move when a
 * neighbour is hidden (COM-02). The return path to the home board is the last
 * entry, because it follows the grid in the page and must stay reachable at
 * all times (GEN-04).
 */
export function boardFocusOrder(board: Board): FocusEntry[] {
  const cells = visibleTiles(board)
    .map((tile) => ({
      id: tile.id,
      kind: "cell" as const,
      position: { row: tile.position.row, column: tile.position.column },
    }))
    .sort((left, right) =>
      left.position.row - right.position.row || left.position.column - right.position.column);
  return [...cells, { id: RETURN_HOME_CONTROL_ID, kind: "return-home", position: null }];
}

/**
 * The announcement of a board.
 *
 * Only the title and the visible cells are named, so nothing is spoken that
 * the user cannot see (ACC-01).
 */
export function announceBoard(board: Board): string {
  return fill(ANNOUNCEMENTS.board, {
    board: board.title,
    cells: visibleTiles(board).length,
    returnPath: ANNOUNCEMENTS.returnPath,
  });
}

/**
 * The announcement of the cell that has the focus.
 *
 * A hidden cell has no visible content, so nothing is spoken for it.
 */
export function announcePosition(tile: Tile): string {
  if (tile.hidden === true) {
    return "";
  }
  return fill(ANNOUNCEMENTS.position, {
    row: tile.position.row + 1,
    column: tile.position.column + 1,
    label: tile.label,
  });
}

/**
 * The announcement of an error.
 *
 * The cause and the next step are named, because the error states have to be
 * understandable without a picture (ACC-01, GEN-04).
 */
export function announceError(cause: string, nextStep: string): string {
  return fill(ANNOUNCEMENTS.error, { cause, nextStep });
}

/** The announcement of one of the known error causes. */
export function announceKnownError(id: ErrorCauseId): string {
  const entry = ERROR_CAUSES[id];
  return announceError(entry.cause, entry.nextStep);
}

/**
 * The measures of the board design.
 *
 * The values mirror the styles of the application: `--tile-size: 3.5rem` and
 * `--gap: 0.75rem` at a root font size of 16 CSS pixels, on a grid of four
 * columns (src/ui/styles.css).
 */
export interface LayoutMetrics {
  columns: number;
  rows: number;
  tileSizePx: number;
  gapPx: number;
  /** Smallest target a finger and a magnifier need (ACC-01). */
  minTargetPx: number;
}

export const BOARD_LAYOUT: LayoutMetrics = {
  columns: 4,
  rows: 4,
  tileSizePx: 56,
  gapPx: 12,
  minTargetPx: 44,
};

/** One size that does not work, with the reason why. */
export interface LayoutFailure {
  rootTextScale: number;
  viewportWidthPx: number;
  reason: string;
}

export interface LayoutEvaluation {
  /** True when the core utterances stay reachable and no control is obscured. */
  ok: boolean;
  /** Number of columns that fit; the board has to use exactly this count. */
  columns: number;
  /** True when the count differs from the design, so the reflow is explicit. */
  reflowed: boolean;
  failures: LayoutFailure[];
}

/**
 * Checks a size of the board.
 *
 * The rule: the core utterances stay reachable and no control is obscured.
 * A larger root text scales the tile and the gap, so fewer columns fit into
 * the width. The board reports the number of columns it has to use, which
 * makes the rearrangement visible instead of silent (ACC-01, COM-02).
 */
export function evaluateLayout(
  rootTextScale: number,
  viewportWidthPx: number,
  metrics: LayoutMetrics = BOARD_LAYOUT,
): LayoutEvaluation {
  const failures: LayoutFailure[] = [];
  const tile = metrics.tileSizePx * rootTextScale;
  const gap = metrics.gapPx * rootTextScale;
  const columns = Math.floor((viewportWidthPx + gap) / (tile + gap));
  if (!Number.isFinite(rootTextScale) || rootTextScale <= 0) {
    failures.push(failure(rootTextScale, viewportWidthPx, "Die Textgröße ist keine gültige Angabe."));
  }
  if (tile < metrics.minTargetPx) {
    failures.push(failure(rootTextScale, viewportWidthPx, "Das Ziel ist kleiner als 44 CSS Pixel."));
  }
  if (columns < 1) {
    failures.push(failure(rootTextScale, viewportWidthPx,
      "Keine Zelle passt in die Breite, die Kernäußerungen sind nicht erreichbar."));
  }
  if (viewportWidthPx < metrics.minTargetPx) {
    failures.push(failure(rootTextScale, viewportWidthPx,
      "Der Rückweg zur Haupttafel ist verdeckt."));
  }
  return {
    ok: failures.length === 0,
    columns: Math.max(columns, 0),
    reflowed: columns !== metrics.columns,
    failures,
  };
}

function failure(rootTextScale: number, viewportWidthPx: number, reason: string): LayoutFailure {
  return { rootTextScale, viewportWidthPx, reason };
}

/** A control that can take the focus. */
function isFocusable(element: HTMLElement): boolean {
  if (element.getAttribute("disabled") !== null) {
    return false;
  }
  if (element.hidden === true) {
    return false;
  }
  return element.getAttribute("aria-hidden") !== "true";
}

/**
 * Moves the focus to the first control of the container that matches.
 *
 * The container is passed in, so the helper works in any view and can be
 * checked with a double. Returns false when nothing matches or nothing
 * matches that can take the focus (ACC-01).
 */
export function focusFirst(container: ParentNode, selector: string): boolean {
  const matches = container.querySelectorAll<HTMLElement>(selector);
  for (const element of matches) {
    if (!isFocusable(element)) {
      continue;
    }
    element.focus();
    return true;
  }
  return false;
}
