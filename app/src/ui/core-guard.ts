/**
 * The guard that keeps the core intents reachable (COM-01, #33).
 *
 * Every change of a board that would take a core intent away is refused with
 * a reason in plain words. The guard lives in its own module, so the editor
 * stays small and every path that writes a board uses the same rule.
 *
 * The refusal names a way out: the draft of the person is not thrown away,
 * it becomes a new cell and the core cell stays where it is.
 *
 * Pure module: no DOM, no storage, no network.
 */

import { coreIntentNames, missingCoreIntents } from "../core/core-intents.js";
import type { CoreIntent } from "../core/core-intents.js";
import type { Board } from "../core/types.js";

/** A way out of a refused change. */
export interface CoreAlternative {
  /** The kind of the way out; today the draft becomes a new cell. */
  kind: "add-cell";
  /** The question the person is asked. */
  question: string;
}

/** A refused change with its reason and the way out. */
export interface CoreRefusal {
  /** The reason in plain words for the person. */
  reason: string;
  /** The way out, when there is one. */
  alternative?: CoreAlternative;
}

/** The core intents that a board does not offer. */
export function coreIntentsMissing(board: Board): CoreIntent[] {
  return missingCoreIntents(board);
}

/**
 * The reason why a core intent may not become unreachable (COM-01).
 *
 * The action names what was not allowed, so the person hears what the
 * change would have done.
 */
export function coreReason(missing: readonly CoreIntent[], action: string): string {
  return "Die Kern-Aussage " + coreIntentNames(missing)
    + " muss erreichbar bleiben und darf nicht " + action + " werden.";
}

/**
 * The question for the way out of a refused change.
 *
 * The draft becomes a new cell and the core cell stays as it is, so nothing
 * of the work of the person is lost.
 */
export function addCellQuestion(missing: readonly CoreIntent[]): string {
  return "Soll der Text als neue Zelle angelegt werden? "
    + coreIntentNames(missing) + " bleibt auf der Tafel.";
}

/** The refusal of a change that would take a core intent away. */
export function coreRefusal(
  missing: readonly CoreIntent[],
  action: string,
  alternative?: CoreAlternative,
): CoreRefusal {
  const reason = coreReason(missing, action)
    + (alternative === undefined ? "" : " Der Entwurf bleibt stehen: bitte als neue Zelle anlegen.");
  return alternative === undefined ? { reason } : { reason, alternative };
}
