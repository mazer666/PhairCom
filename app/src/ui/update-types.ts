/**
 * The types of the update path (REL-07).
 *
 * They live in their own file, so the rules and the browser adapter can
 * share them without depending on each other.
 */

/** The three states of the update path. */
export type UpdateState = "current" | "update-available" | "repair-needed";

/** What the interface knows about the update path. */
export interface UpdateFacts {
  /** The version of the data this version of the app writes. */
  shellVersion: number;
  /** The version of the stored data, or null when nothing is stored. */
  storedVersion: number | null;
  /** True when a newer shell waits in the service worker. */
  waitingWorker: boolean;
  /** The revision of the shell that is running, or null when it names none. */
  runningRevision: string | null;
}

/** The state of the update path, with its visible texts. */
export interface UpdateStatus {
  /** The state itself. */
  state: UpdateState;
  /** How urgent the condition is; null when there is no condition. */
  level: "info" | "warn" | null;
  /** The text of the condition, or null when there is none. */
  notice: string | null;
  /** The next step of the condition, or null when there is none. */
  nextStep: string | null;
  /** The revision of the shell in use, or null when it names none. */
  revision: string | null;
}
