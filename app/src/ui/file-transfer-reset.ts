/**
 * The reset of the installation (PRV-02).
 *
 * Invariants:
 * - A reset is refused while the editor is protected (PRV-02).
 * - The plan names everything that would be deleted; the files the person
 *   exported stay outside the app and are not touched (PRV-02).
 */

import { planReset } from "./reset.js";
import { createReporter } from "./file-transfer-notice.js";
import { text } from "./texts.js";
import type { WorkspaceDeps } from "./workspace-deps.js";

/** What the application can call about the reset. */
export interface ResetActions {
  /** Empties the installation (PRV-02). */
  resetApp(): void;
}

/** Wires the reset. */
export function createResetActions(deps: WorkspaceDeps): ResetActions {
  const report = createReporter(deps);

  /**
   * Empties the installation (PRV-02).
   *
   * The plan names everything that would be deleted; the files the person
   * exported stay outside the app and are not touched.
   */
  function resetApp(): void {
    const plan = planReset({ state: deps.state(), sharedDevice: true });
    if (!plan.ok) {
      report(plan.reason ?? "Das Zurücksetzen wurde abgelehnt.");
      return;
    }
    if (!deps.confirm(plan.text + "\n\nWirklich zurücksetzen?")) {
      report("Es wurde nichts verändert.");
      return;
    }
    if (!deps.clearStorage()) {
      // The device holds newer data: a reset would throw it away (LOC-03).
      report(text("conflict.resetRefused", deps.state().preferences.locale));
      return;
    }
    deps.update({ ...deps.seedState(), preferences: plan.defaults });
    report("Die Installation wurde zurückgesetzt. Exportierte Dateien bleiben erhalten.");
  }

  return { resetApp };
}
