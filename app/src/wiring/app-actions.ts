/**
 * The actions of the application that change the state or talk to the person.
 *
 * The parts of the interface ask these actions instead of touching the
 * storage or the status line themselves, so the rules (write the state,
 * show a notice, protect the editor) stay in one place (LOC-03, GEN-02).
 */

import type { AppState, Board } from "../core/types.js";
import { canEdit } from "../ui/access-policy.js";
import type { EditorAction } from "../ui/access-policy.js";
import { currentBoard } from "../ui/board-navigation.js";
import type { WorkspaceDeps } from "../ui/workspace-deps.js";
import type { AppContext } from "./app-context.js";
import type { AppLinks } from "./app-links.js";
import { noticeText } from "./notices.js";

/** Writes the state and shows a visible notice when the write failed (LOC-03). */
export function persist(context: AppContext): void {
  const result = context.storage.write(context.state);
  if (!result.ok) {
    const reason = result.reason ?? "Speichern nicht möglich. Die letzte gespeicherte Tafel bleibt verfügbar.";
    context.statusLine.update({
      id: "storage-notice",
      text: noticeText(reason, result.nextStep),
      level: "warn",
    });
  }
}

/** Takes over a new state, writes it and draws the page again (COM-02). */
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
    clearStorage: () => context.storage.clear(),
    seedState: () => context.seedState(),
  };
}
