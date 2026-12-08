/**
 * The actions of the update path (REL-07).
 *
 * The module holds the three actions of the update path: take the waiting
 * shell over, write the raw data of a newer version to a file and set the
 * installation back. Every action names what it does, and nothing is
 * deleted without the confirmation of the person.
 *
 * No runtime dependency, no network.
 */

import { applyWaitingWorker } from "../adapters/update.js";
import type { LocalStateStorage } from "../data/storage.js";
import { downloadFile } from "./package-transfer.js";
import { text } from "./texts.js";

/** What the actions need from the application. */
export interface UpdateActionsOptions {
  /** The local data of the profile. */
  storage: LocalStateStorage;
  /** Shows a visible notice. */
  notify(message: string): void;
  /** Asks the person a yes-or-no question. */
  confirm(question: string): boolean;
  /** Loads the page again. */
  reload(): void;
  /** The language of the interface (LAN-01). */
  locale(): string;
}

/** The three actions of the update path. */
export interface UpdateActions {
  /** Takes the waiting shell over and loads the page again. */
  applyUpdate(): void;
  /** Writes the raw data of a newer version to a file. */
  exportRawData(): void;
  /** Sets the installation back and loads the page again. */
  repair(): void;
}

/** The name of the file with the raw data. */
export const RAW_DATA_FILE = "phaircom-rohdaten.json";

/** Takes the waiting shell over and loads the page again. */
async function applyUpdate(options: UpdateActionsOptions): Promise<void> {
  const applied = await applyWaitingWorker();
  if (!applied) {
    options.notify("Es ist gerade keine neue Version bereit.");
    return;
  }
  options.notify("Die neue Version wird übernommen. Die Seite lädt sich gleich neu.");
  navigator.serviceWorker?.addEventListener("controllerchange", () => options.reload(), {
    once: true,
  });
  window.setTimeout(() => options.reload(), 1500);
}

/** Writes the raw data of a newer version to a file. */
function exportRawData(options: UpdateActionsOptions): void {
  const raw = options.storage.rawState();
  if (raw === null) {
    options.notify("Es sind keine Rohdaten vorhanden.");
    return;
  }
  downloadFile(RAW_DATA_FILE, raw, "application/json");
  options.notify(
    "Die Rohdaten liegen jetzt in einer Datei. Sie stammen aus einer neueren Version und lassen sich mit dieser Version nicht lesen.",
  );
}

/**
 * Sets the installation back and loads the page again.
 *
 * The reset is refused when the device holds newer data of the same format,
 * so that the work of a second tab is not thrown away (LOC-03).
 */
function repair(options: UpdateActionsOptions): void {
  const question =
    "Die gespeicherten Daten der neueren Version werden gelöscht. " +
    "Sichern Sie die Rohdaten vorher, wenn Sie sie behalten wollen. Wirklich zurücksetzen?";
  if (!options.confirm(question)) {
    options.notify("Es wurde nichts verändert.");
    return;
  }
  const result = options.storage.reset({ keepSettings: true });
  if (!result.ok) {
    options.notify(text("conflict.resetRefused", options.locale()));
    return;
  }
  options.reload();
}

/** Builds the actions of the update path. */
export function createUpdateActions(options: UpdateActionsOptions): UpdateActions {
  return {
    applyUpdate: () => void applyUpdate(options),
    exportRawData: () => exportRawData(options),
    repair: () => repair(options),
  };
}
