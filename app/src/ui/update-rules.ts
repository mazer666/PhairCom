/**
 * The rules of the update path (REL-07).
 *
 * The browser profile has no installer, so the update is the new shell of
 * the same address. Two conditions have to be named:
 *
 * - A newer shell waits in the service worker. The person can take it over.
 * - The stored data belongs to a newer version of the app. This version
 *   cannot read it and does not overwrite it; the condition is repairable,
 *   because the raw data can be written to a file before the installation
 *   is reset.
 *
 * The module holds the rules only and touches neither DOM nor browser.
 */

import { isNewerVersion } from "../data/schema.js";
import type { UpdateFacts, UpdateState, UpdateStatus } from "./update-types.js";

export type { UpdateFacts, UpdateState, UpdateStatus } from "./update-types.js";

/** The German texts of the conditions, one per state. */
export const UPDATE_TEXTS: Readonly<Record<UpdateState, string | null>> = {
  current: null,
  "update-available":
    "Eine neue Version der Seite ist vorbereitet und wartet auf die Übernahme.",
  "repair-needed":
    "Die gespeicherten Daten stammen aus einer neueren Version als diese Seite.",
};

/** The next step of each condition, so nobody is left without a way forward. */
export const UPDATE_NEXT_STEPS: Readonly<Record<UpdateState, string | null>> = {
  current: null,
  "update-available":
    "Übernehmen Sie die neue Version in den Einstellungen oder laden Sie die Seite neu.",
  "repair-needed":
    "Sichern Sie die Rohdaten in den Einstellungen, setzen Sie die Installation zurück und laden Sie die Seite neu.",
};

/**
 * Describes the state of the update path.
 *
 * The repairable condition has priority: data of a newer version cannot be
 * read by this version, whatever the shell does.
 */
export function updateStatus(facts: UpdateFacts): UpdateStatus {
  const newer =
    facts.storedVersion !== null && isNewerVersion(facts.storedVersion, facts.shellVersion);
  if (newer) {
    return {
      state: "repair-needed",
      level: "warn",
      notice: UPDATE_TEXTS["repair-needed"],
      nextStep: UPDATE_NEXT_STEPS["repair-needed"],
      revision: facts.runningRevision,
    };
  }
  if (facts.waitingWorker) {
    return {
      state: "update-available",
      level: "info",
      notice: UPDATE_TEXTS["update-available"],
      nextStep: UPDATE_NEXT_STEPS["update-available"],
      revision: facts.runningRevision,
    };
  }
  return {
    state: "current",
    level: null,
    notice: null,
    nextStep: null,
    revision: facts.runningRevision,
  };
}
