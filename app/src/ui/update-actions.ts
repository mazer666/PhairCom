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

/** Builds the actions of the update path. */
export function createUpdateActions(options: UpdateActionsOptions): UpdateActions {
  async function applyUpdate(): Promise<void> {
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

  function exportRawData(): void {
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

  function repair(): void {
    const question =
      "Die gespeicherten Daten der neueren Version werden gelöscht. " +
      "Sichern Sie die Rohdaten vorher, wenn Sie sie behalten wollen. Wirklich zurücksetzen?";
    if (!options.confirm(question)) {
      options.notify("Es wurde nichts verändert.");
      return;
    }
    options.storage.reset({ keepSettings: true });
    options.reload();
  }

  return { applyUpdate: () => void applyUpdate(), exportRawData, repair };
}
