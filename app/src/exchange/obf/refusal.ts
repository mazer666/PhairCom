/**
 * The reasons why a package of the profile is refused (INT-03).
 *
 * Every refusal has a code and a sentence in plain words, in the same
 * style as the validation of the local packages
 * ("app/src/exchange/validate.ts"). A refused package changes nothing.
 */

import type { CoreIntent } from "../../core/core-intents.js";
import type { AppState, Board } from "../../core/types.js";
import type { UnsupportedFieldReport } from "./report.js";

/** The reasons why a package is refused. */
export type ObfRefusalCode =
  | "NOT_A_ZIP"
  | "MISSING_METADATA"
  | "MALFORMED_METADATA"
  | "UNSUPPORTED_FORMAT_VERSION"
  | "CELL_OUTSIDE_GRID"
  | "DUPLICATE_CELL"
  | "UNSUPPORTED_CONTENT_TYPE"
  | "ACTIVE_CONTENT"
  | "PACKAGE_TOO_LARGE"
  | "DAMAGED_CONTAINER"
  | "UNSUPPORTED_COMPRESSION"
  | "UNSAFE_NAME";

/** The result of reading a package. */
export type ObfPlanResult =
  | { ok: true; boards: Board[]; report: UnsupportedFieldReport }
  | { ok: false; code: ObfRefusalCode; reason: string; report: UnsupportedFieldReport };

/**
 * A board of a package that was not taken over (COM-01, #33).
 *
 * A board that does not offer the four core intents is not taken over, so
 * the person keeps a board on which every core utterance stays reachable.
 */
export interface ObzBoardRefusal {
  /** Id of the board. */
  id: string;
  /** Title of the board. */
  title: string;
  /** The core intents the board does not offer, named by their semantic id. */
  missing: CoreIntent[];
}

/** The result of adopting a package into the state. */
export type ObfAdoptionResult =
  | { ok: true; state: AppState; report: UnsupportedFieldReport; refused: ObzBoardRefusal[] }
  | { ok: false; reason: string; report: UnsupportedFieldReport; needsConfirmation: boolean };

/** A refusal with a named reason. */
export function refusal(code: ObfRefusalCode, reason: string, report: UnsupportedFieldReport): ObfPlanResult {
  return { ok: false, code, reason, report };
}
