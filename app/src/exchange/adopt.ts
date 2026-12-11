/**
 * The adoption of a native package into the state (INT-01, INT-03).
 *
 * The adoption holds the two steps together: the package is read and checked
 * completely, and it is taken over only when the person has confirmed the
 * fields that cannot be represented. A refused package changes nothing and is
 * not tried again on its own.
 *
 * A board that does not offer the four core intents is not taken over: the
 * person keeps a board on which every core utterance stays reachable
 * (COM-01, #33).
 */

import { CORE_INTENT_LABELS, missingCoreIntents } from "../core/core-intents.js";
import { validatePackage } from "./validate.js";
import type { NativeEnvelope } from "./format.js";
import type { ValidateOptions, ValidationIssue } from "./validate.js";
import type { AppState, Board } from "../core/types.js";

export interface AdoptOptions extends ValidateOptions {
  /** Explicit confirmation that fields which cannot be represented may be dropped. */
  acceptLossy?: boolean;
}

export type AdoptionResult =
  | { ok: true; state: AppState; warnings: ValidationIssue[] }
  | { ok: false; reason: string; errors: ValidationIssue[]; warnings: ValidationIssue[] };

/** Put the payload into the matching list of the state. */
function applyPackage(state: AppState, envelope: NativeEnvelope): AppState {
  const list = envelope.kind === "board" ? state.boards : envelope.kind === "routine" ? state.routines : state.packs;
  const index = list.findIndex((entry) => entry.id === envelope.payload.id);
  const replaced = index < 0 ? [...list, envelope.payload] : list.map((entry, at) => (at === index ? envelope.payload : entry));
  if (envelope.kind === "board") {
    return { ...state, boards: replaced as AppState["boards"] };
  }
  if (envelope.kind === "routine") {
    return { ...state, routines: replaced as AppState["routines"] };
  }
  return { ...state, packs: replaced as AppState["packs"] };
}

/**
 * The reason why a board of a package is not taken over (COM-01, #33).
 */
function missingCoreReason(board: Board): string | null {
  const missing = missingCoreIntents(board).map((intent) => CORE_INTENT_LABELS[intent]);
  if (missing.length === 0) {
    return null;
  }
  return "Die Tafel bietet die Kern-Aussagen nicht (" + missing.join(", ") + "). "
    + "Jede Tafel braucht „Nein“, „Stopp“, „Hilfe“ und „Pause“.";
}

/**
 * Apply a package to an existing state. The state changes only after a fully
 * successful validation; lossy fields need an explicit confirmation and no
 * attempt is repeated automatically (INT-03).
 */
export function adoptPackage(state: AppState, input: unknown, options: AdoptOptions = {}): AdoptionResult {
  const result = validatePackage(input, options);
  if (!result.ok) {
    const first = result.errors[0];
    return {
      ok: false,
      reason: first ? first.message : "Die Datei wurde abgelehnt.",
      errors: result.errors,
      warnings: result.warnings,
    };
  }
  if (result.warnings.length > 0 && options.acceptLossy !== true) {
    const names = result.warnings.map((entry) => entry.field).join(", ");
    return {
      ok: false,
      reason: "Die Datei enthält Felder, die nicht dargestellt werden können: " + names
        + ". Übernehmen oder abbrechen?",
      errors: [],
      warnings: result.warnings,
    };
  }
  const envelope = input as NativeEnvelope;
  if (envelope.kind === "board") {
    const reason = missingCoreReason(envelope.payload as Board);
    if (reason !== null) {
      return { ok: false, reason, errors: [], warnings: result.warnings };
    }
  }
  return { ok: true, state: applyPackage(state, envelope), warnings: result.warnings };
}
