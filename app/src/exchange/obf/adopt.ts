/**
 * The adoption of a package of the profile into the state (INT-03).
 *
 * The adoption holds the two steps of the import together: the package is
 * read and checked completely, and it is taken over only when the person
 * has confirmed the fields that cannot be represented. A refused package
 * changes nothing and is not tried again on its own.
 */

import type { AppState, Board } from "../../core/types.js";
import { planObzImport } from "./import.js";
import type { ObfImportOptions } from "./import.js";
import type { ObfAdoptionResult } from "./refusal.js";

/**
 * Puts the boards of a plan into the state.
 *
 * A board with a known id replaces the board of the state, a new board
 * comes on top. The state itself is never changed (INT-01).
 */
export function applyObzPlan(state: AppState, boards: Board[]): AppState {
  const merged = [...state.boards];
  for (const board of boards) {
    const index = merged.findIndex((entry) => entry.id === board.id);
    if (index < 0) {
      merged.push(board);
    } else {
      merged[index] = board;
    }
  }
  return { ...state, boards: merged };
}

/**
 * Reads a package and takes it over into the state.
 *
 * A package with fields that cannot be represented is not taken over
 * before the person has confirmed it once; the report names the fields.
 * A refused package changes nothing (INT-03).
 */
export function adoptObzPackage(
  state: AppState,
  bytes: Uint8Array,
  options: { acceptLossy?: boolean } & ObfImportOptions = {},
): ObfAdoptionResult {
  const plan = planObzImport(bytes, { resolver: options.resolver });
  if (!plan.ok) {
    return { ok: false, reason: plan.reason, report: plan.report, needsConfirmation: false };
  }
  if (plan.report.lossy && options.acceptLossy !== true) {
    const names = plan.report.entries.map((entry) => entry.scope).join(", ");
    return {
      ok: false,
      reason: `Die Datei enthält Felder, die nicht dargestellt werden können: ${names}. Übernehmen oder abbrechen?`,
      report: plan.report,
      needsConfirmation: true,
    };
  }
  return { ok: true, state: applyObzPlan(state, plan.boards), report: plan.report };
}
