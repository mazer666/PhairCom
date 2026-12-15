/**
 * The actions of the application that change the state or talk to the person.
 *
 * The parts of the interface ask these actions instead of touching the
 * storage or the status line themselves, so the rules (write the state,
 * show a notice, protect the editor) stay in one place (LOC-03, GEN-02).
 */

import type { StorageResult } from "../core/ports.js";
import type { AppState, Board } from "../core/types.js";
import { canEdit } from "../ui/access-policy.js";
import type { EditorAction } from "../ui/access-policy.js";
import { currentBoard } from "../ui/board-navigation.js";
import { conflictOutcomeText } from "../ui/conflict-preview.js";
import type { ConflictDecision } from "../ui/conflict-preview.js";
import { text } from "../ui/texts.js";
import type { WorkspaceDeps } from "../ui/workspace-deps.js";
import type { AppContext } from "./app-context.js";
import type { AppLinks } from "./app-links.js";
import { noticeText } from "./notices.js";

/**
 * Writes the state and shows a visible notice when the write failed (LOC-03).
 *
 * A write over newer data of the device is refused. The state of the
 * application stays as it is, so that the open draft of the editor is not
 * lost, and the conflict waits for the decision of the person.
 */
export function persist(context: AppContext): StorageResult {
  const result = context.storage.write(context.state);
  if (result.state !== undefined) {
    // Independent records of another tab were merged into the state.
    context.state = result.state;
  }
  if (result.conflict !== undefined) {
    context.conflict = result.conflict;
    context.statusLine.update({
      id: "storage-notice",
      text: text("conflict.notice", context.state.preferences.locale),
      level: "warn",
    });
    return result;
  }
  if (!result.ok) {
    const reason = result.reason ?? "Speichern nicht möglich. Die letzte gespeicherte Tafel bleibt verfügbar.";
    context.statusLine.update({
      id: "storage-notice",
      text: noticeText(reason, result.nextStep),
      level: "warn",
    });
  }
  return result;
}

/**
 * Carries out the decision of the person about a write conflict (LOC-03).
 *
 * "keep-device" and "cancel" change nothing: the open draft stays in the
 * editor. "take-over" writes the state of this tab over the newer data of
 * the device, which the person asked for explicitly.
 */
export function decideConflict(context: AppContext, links: AppLinks, decision: ConflictDecision): void {
  context.conflict = null;
  const locale = context.state.preferences.locale;
  if (decision === "take-over") {
    const result = context.storage.write(context.state, { force: true });
    if (result.state !== undefined) {
      context.state = result.state;
    }
    if (!result.ok) {
      context.statusLine.update({
        id: "storage-notice",
        text: noticeText(result.reason ?? "Es wurde nichts gespeichert.", result.nextStep),
        level: "warn",
      });
      links.render();
      return;
    }
  }
  context.statusLine.update({
    id: "storage-notice",
    text: conflictOutcomeText(decision, locale),
    level: "info",
  });
  links.render();
}

/**
 * Takes over a new state, writes it and draws the page again (COM-02).
 *
 * A change of a setting never rewrites the content of the installation
 * (LAN-01); the pilot content in another language is a separate command of
 * the person.
 */
export function update(context: AppContext, links: AppLinks, next: AppState): void {
  context.state = next;
  persist(context);
  links.render();
}

/** Asks whether an action is allowed while the editor is protected (GEN-02). */
export function allowed(context: AppContext, action: EditorAction): boolean {
  return canEdit(context.state.preferences, action).allowed;
}

/**
 * The reason of a refusal, in plain words.
 *
 * The action reports the reason itself, so the message is shown at the place
 * where the refusal happens (GEN-02).
 */
export function refusalReason(context: AppContext, action: EditorAction): string | null {
  return canEdit(context.state.preferences, action).reason;
}

/** Shows a message to the person in the line of the application. */
export function notify(context: AppContext, message: string): void {
  context.statusLine.update({ id: "app-notice", text: message, level: "info" });
}

/** The board that is shown right now. */
export function boardOfNavigation(context: AppContext): Board | undefined {
  return currentBoard(context.state, context.navigation) ?? undefined;
}

/** The needs that the two workspaces have from the application. */
export function workspaceDeps(context: AppContext, links: AppLinks): WorkspaceDeps {
  return {
    state: () => context.state,
    update: (next) => update(context, links, next),
    allowed: (action) => allowed(context, action),
    refusalReason: (action) => refusalReason(context, action),
    notify: (message) => notify(context, message),
    confirm: (question) => window.confirm(question),
    history: () => context.history,
    selectedRoutineId: () => context.selectedRoutineId,
    selectRoutine: (routineId) => {
      context.selectedRoutineId = routineId;
    },
    currentBoard: () => boardOfNavigation(context),
    clearStorage: () => context.storage.clear().ok,
    seedState: () => context.seedState(),
  };
}
