/**
 * The shared notices of the file actions (INT-03).
 *
 * The file actions live in several small modules; they all show the same
 * notice while a file is read and they all report a message in the same
 * way, so both live in one place.
 */

import { text } from "./texts.js";
import type { WorkspaceDeps } from "./workspace-deps.js";

/**
 * The notice while a file is read; the reason follows a moment later (INT-03).
 *
 * The notice comes from the catalogue of the interface, so it is in the
 * language of the interface (LAN-01).
 */
export function readingNotice(locale: string): string {
  return text("intake.reading", locale);
}

/** Reports a message to the person. */
export function createReporter(deps: WorkspaceDeps): (message: string) => void {
  return (message: string): void => {
    deps.notify(message);
  };
}
