/**
 * The shared notices of the file actions (INT-03).
 *
 * The file actions live in several small modules; they all show the same
 * notice while a file is read and they all report a message in the same
 * way, so both live in one place.
 */

import type { WorkspaceDeps } from "./workspace-deps.js";

/**
 * The notice while a file is read; the reason follows a moment later (INT-03).
 */
export const READING_NOTICE = "Die Datei wird gelesen und als JSON-Datei geprüft.";

/** Reports a message to the person. */
export function createReporter(deps: WorkspaceDeps): (message: string) => void {
  return (message: string): void => {
    deps.notify(message);
  };
}
