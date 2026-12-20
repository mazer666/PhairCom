/**
 * Transfer of boards and routines as files (INT-01, INT-03, SEC-01).
 *
 * Every file operation is an explicit action of the user, the package is
 * validated completely before anything is written, and a package with fields
 * that cannot be represented needs a confirmation before it is adopted
 * (INT-03). There is no automatic retry.
 */

import { adoptPackage, exportBoard, exportRoutine, readPackage, serializePackage } from "../exchange/index.js";
import type { ValidationIssue } from "../exchange/validate.js";
import type { AppState, Board, Routine } from "../core/types.js";

export interface ImportOutcome {
  ok: boolean;
  /** Reason of a refusal in plain words. */
  reason: string;
  /** The new state when the package was adopted. */
  state?: AppState;
  /** Fields that cannot be represented without loss. */
  warnings: ValidationIssue[];
  /** True when the user has to confirm before the package is adopted. */
  needsConfirmation: boolean;
  /** True when the package holds an error and may not be adopted at all (INT-03). */
  hasErrors: boolean;
}

/** Offers a file to the user through a download. */
export function downloadFile(name: string, data: BlobPart | Uint8Array, mime: string): void {
  // The bytes are copied into a plain buffer, so the blob never shares the
  // memory of the caller.
  const part: BlobPart = data instanceof Uint8Array ? (data.slice().buffer as ArrayBuffer) : data;
  const blob = new Blob([part], { type: mime });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  URL.revokeObjectURL(link.href);
}

/** File name of an exported board. */
export function boardFileName(board: Board, now: Date = new Date()): string {
  const day = now.toISOString().slice(0, 10);
  return "phaircom-tafel-" + board.id + "-" + day + ".phy";
}

/** Writes the board as a package file. */
export function exportBoardFile(board: Board): string {
  const envelope = exportBoard(board);
  downloadFile(boardFileName(board), serializePackage(envelope), "application/json");
  return boardFileName(board);
}

/** File name of an exported routine. */
export function routineFileName(routine: Routine, now: Date = new Date()): string {
  const day = now.toISOString().slice(0, 10);
  return "phaircom-routine-" + routine.id + "-" + day + ".phy";
}

/**
 * Writes the routine as a package file (INT-01, EDU-04).
 *
 * The package carries the state of the routine, so that a second program
 * reads the same lifecycle that the application shows.
 */
export function exportRoutineFile(routine: Routine): string {
  const envelope = exportRoutine(routine);
  downloadFile(routineFileName(routine), serializePackage(envelope), "application/json");
  return routineFileName(routine);
}

/**
 * Reads a package file.
 *
 * The package is read, then validated completely. A package with fields that
 * cannot be represented is not adopted; the caller has to confirm it once.
 */
export function importPackageText(text: string, state: AppState, acceptLossy = false): ImportOutcome {
  const read = readPackage(text);
  if (!read.ok) {
    return { ok: false, reason: read.reason, warnings: [], needsConfirmation: false, hasErrors: true };
  }
  const result = adoptPackage(state, read.envelope, { acceptLossy });
  if (result.ok) {
    return {
      ok: true,
      reason: "",
      state: result.state,
      warnings: result.warnings,
      needsConfirmation: false,
      hasErrors: false,
    };
  }
  return {
    ok: false,
    reason: result.reason,
    warnings: result.warnings,
    needsConfirmation: result.warnings.length > 0,
    hasErrors: result.errors.length > 0,
  };
}
