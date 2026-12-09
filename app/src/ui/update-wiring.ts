/**
 * The wiring of the update path (REL-07).
 *
 * The module joins the facts of the browser, the rules and the block in the
 * settings page, so the bootstrap of the application stays small. It owns
 * no state of its own beyond the current status.
 *
 * Plain DOM work: no network, no runtime dependency.
 */

import { runningRevision, updateFacts } from "../adapters/update.js";
import { STATE_SCHEMA_VERSION } from "../data/schema.js";
import type { LocalStateStorage } from "../data/storage.js";
import { createUpdateActions } from "./update-actions.js";
import { updateStatus } from "./update-rules.js";
import type { UpdateStatus } from "./update-types.js";
import { createUpdateView } from "./update-view.js";
import type { UpdateView } from "./update-view.js";

/** What the wiring needs from the application. */
export interface UpdateWiringOptions {
  /** The local data of the profile. */
  storage: LocalStateStorage;
  /** Shows a visible notice. */
  notify(message: string): void;
  /** Asks the person a yes-or-no question. */
  confirm(question: string): boolean;
  /** Loads the page again. */
  reload(): void;
  /** Reports the state of the update path, so the status line can show it. */
  onStatus(status: UpdateStatus): void;
  /** The language of the interface (LAN-01). */
  locale(): string;
}

/** The wiring of the update path. */
export interface UpdateWiring {
  /** The block of the settings page. */
  view: UpdateView;
  /** Reads the facts of the browser and writes the block again. */
  refresh(): Promise<void>;
}

/** Joins the facts, the rules and the block of the update path. */
export function createUpdateWiring(options: UpdateWiringOptions): UpdateWiring {
  const actions = createUpdateActions({
    storage: options.storage,
    notify: options.notify,
    confirm: options.confirm,
    reload: options.reload,
    locale: options.locale,
  });
  const view = createUpdateView({
    facts: () => updateFacts(options.storage.storedVersion()),
    initial: () =>
      updateStatus({
        shellVersion: STATE_SCHEMA_VERSION,
        storedVersion: options.storage.storedVersion(),
        waitingWorker: false,
        runningRevision: runningRevision(),
      }),
    onStatus: options.onStatus,
    locale: options.locale,
    applyUpdate: actions.applyUpdate,
    exportRawData: actions.exportRawData,
    repair: actions.repair,
  });
  return { view, refresh: () => view.refresh() };
}
