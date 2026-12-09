/**
 * The parts of the interface that the application wires together.
 *
 * The board, the preparation workspace, the file actions, the settings and
 * the update path are created here and kept together, so the page can draw
 * them one after another and the settings can reach the other parts.
 */

import { createBoardWorkspace } from "../ui/board-workspace.js";
import type { BoardWorkspace } from "../ui/board-workspace.js";
import { createFileTransferView } from "../ui/file-transfer-view.js";
import type { FileTransferView } from "../ui/file-transfer-view.js";
import { createObzImportView } from "../ui/obz-import-view.js";
import { createIntakeCancel } from "../ui/intake-cancel.js";
import { createPrepareWorkspace } from "../ui/prepare-workspace.js";
import type { PrepareWorkspace } from "../ui/prepare-workspace.js";
import { createSettingsView } from "../ui/settings-view.js";
import type { SettingsView } from "../ui/settings-view.js";
import { createUpdateWiring } from "../ui/update-wiring.js";
import type { UpdateWiring } from "../ui/update-wiring.js";
import { createWriteConflictView } from "../ui/write-conflict.js";
import type { WriteConflictView } from "../ui/write-conflict.js";
import type { WorkspaceDeps } from "../ui/workspace-deps.js";
import type { AppContext } from "./app-context.js";
import type { AppLinks } from "./app-links.js";
import { decideConflict, notify, persist, workspaceDeps } from "./app-actions.js";
import { noticeText } from "./notices.js";
import { createHelp } from "./help.js";
import type { HelpPanel } from "./help.js";
import { savePicture, speak } from "./voice.js";

/** The parts of the interface of the application. */
export interface AppViews {
  /** The communication board. */
  board: BoardWorkspace;
  /** The preparation workspace with the editor of the cells. */
  prepare: PrepareWorkspace;
  /** The file actions of the application. */
  files: FileTransferView;
  /** The settings page. */
  settings: SettingsView;
  /** The update path of the profile. */
  updatePath: UpdateWiring;
  /** The decision bar of a write conflict (LOC-03). */
  conflict: WriteConflictView;
  /** The help area of the page. */
  help: HelpPanel;
}

/**
 * Wires the parts of the interface.
 *
 * The calls that the parts make among each other go through the links, so
 * the page can be drawn again after a change without a circle of imports.
 */
export function createViews(context: AppContext, links: AppLinks): AppViews {
  const deps = workspaceDeps(context, links);
  const board = createBoard(context, links);
  const prepare = createPrepareWorkspace(deps);
  const files = createFileTransferView(deps);
  // The import of an OBF file or an OBZ package (INT-02, INT-03). The view
  // wires itself into the page: the file input and the confirmation bar.
  createObzImportView(deps);
  // The way to stop a file that takes long (INT-03).
  createIntakeCancel();
  const settings = createSettings(context, links, deps, prepare, files);
  const updatePath = createUpdatePath(context);
  const conflict = createWriteConflictView({
    conflict: () => context.conflict,
    locale: () => context.state.preferences.locale,
    decide: (decision) => decideConflict(context, links, decision),
  });

  return {
    board,
    prepare,
    files,
    settings,
    updatePath,
    conflict,
    help: createHelp(context),
  };
}

/** The communication board of the application (COM-01). */
function createBoard(context: AppContext, links: AppLinks): BoardWorkspace {
  return createBoardWorkspace({
    state: () => context.state,
    notify: (message) => notify(context, message),
    speak: (text) => speak(context, text),
    cancelSpeech: () => context.speech.cancel(),
    navigation: () => context.navigation,
    setNavigation: (next) => {
      context.navigation = next;
    },
    redraw: () => links.render(),
  });
}

/** The settings page with its own address (D-032). */
function createSettings(
  context: AppContext,
  links: AppLinks,
  deps: WorkspaceDeps,
  prepare: PrepareWorkspace,
  files: FileTransferView,
): SettingsView {
  return createSettingsView({
    deps,
    voices: () => context.speech.voices(),
    saveSymbol: (format) => {
      void savePicture(context, prepare, format);
    },
    exportBackup: () => files.actions.exportBackup(),
    reset: () => files.actions.resetApp(),
    saveAndBack: () => {
      persist(context);
      links.go("communicate");
      notify(context, "Die Einstellungen sind gespeichert.");
    },
  });
}

/**
 * The update path of the profile (REL-07).
 *
 * The block in the settings page shows the state, and the status line names
 * it while the board stays usable.
 */
function createUpdatePath(context: AppContext): UpdateWiring {
  return createUpdateWiring({
    storage: context.storage,
    notify: (message) => notify(context, message),
    confirm: (question) => window.confirm(question),
    reload: () => window.location.reload(),
    locale: () => context.state.preferences.locale,
    onStatus: (status) => {
      if (status.state === "current") {
        context.statusLine.remove("update-notice");
        return;
      }
      context.statusLine.update({
        id: "update-notice",
        text: noticeText(status.notice ?? "", status.nextStep ?? ""),
        level: status.level ?? "info",
      });
    },
  });
}
