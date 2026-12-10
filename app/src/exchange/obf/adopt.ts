/**
 * The adoption of a package of the profile into the state (INT-03).
 *
 * The adoption holds the two steps of the import together: the package is
 * read and checked completely, and it is taken over only when the person
 * has confirmed the fields that cannot be represented. A refused package
 * changes nothing and is not tried again on its own.
 */

import { missingCoreIntents } from "../../core/core-intents.js";
import type { AppState, Board } from "../../core/types.js";
import { planObzImport } from "./import.js";
import type { ObfImportOptions } from "./import.js";
import type { ObfAdoptionResult, ObzBoardRefusal } from "./refusal.js";

/** The result of putting the boards of a plan into the state. */
export interface ObzPlanApplication {
  /** The state with the boards that were taken over. */
  state: AppState;
  /** The boards that were not taken over (COM-01, #33). */
  refused: ObzBoardRefusal[];
}

/**
 * Puts the boards of a plan into the state.
 *
 * A board with a known id replaces the board of the state, a new board
 * comes on top. The state itself is never changed (INT-01).
 *
 * A board that does not offer the four core intents is not taken over: the
 * person keeps the board she has and the report names the board that was
 * left out (COM-01, #33).
 */
export function applyObzPlan(state: AppState, boards: Board[]): ObzPlanApplication {
  const merged = [...state.boards];
  const refused: ObzBoardRefusal[] = [];
  for (const board of boards) {
    const missing = missingCoreIntents(board);
    if (missing.length > 0) {
      refused.push({ id: board.id, title: board.title, missing });
      continue;
    }
    const index = merged.findIndex((entry) => entry.id === board.id);
    if (index < 0) {
      merged.push(board);
    } else {
      merged[index] = board;
    }
  }
  return { state: { ...state, boards: merged }, refused };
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
  const application = applyObzPlan(state, plan.boards);
  return { ok: true, state: application.state, report: plan.report, refused: application.refused };
}
