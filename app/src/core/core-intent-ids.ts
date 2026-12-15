/**
 * The identifiers of the core intents of the pilot (COM-01).
 *
 * The four meanings have to be reachable on every board at every time: no,
 * stop, help and pause. The module keeps the list and the type of the
 * meanings apart from the labels, so the labels can live in one file per
 * language without a cycle between the modules.
 */

/** The four core intents, in the order the requirement names them. */
export const CORE_INTENTS = ["no", "stop", "help", "pause"] as const;

/** One core intent. */
export type CoreIntent = (typeof CORE_INTENTS)[number];
