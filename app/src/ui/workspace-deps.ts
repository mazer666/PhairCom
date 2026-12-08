/**
 * The shared needs of the two workspaces (EDU-01, LOC-02, PRV-02).
 *
 * The application owns the state, the storage and the history. The
 * workspaces only ask for the state, change it through the domain and hand
 * the new state back, so the ownership stays in one place.
 */

import type { History } from "../core/history.js";
import type { AppState, Board } from "../core/types.js";
import type { EditorAction } from "./access-policy.js";

/** What a workspace needs from the application. */
export interface WorkspaceDeps {
  /** The state the application currently holds. */
  state(): AppState;
  /** Takes over a new state and stores it. */
  update(next: AppState): void;
  /** Asks whether an action is allowed while the editor is protected. */
  allowed(action: EditorAction): boolean;
  /** The reason of a refusal, in plain words. */
  refusalReason(action: EditorAction): string | null;
  /** Reports a message to the person. */
  notify(message: string): void;
  /** Asks the person to confirm a step that can lose data. */
  confirm(question: string): boolean;
  /** The history of the editor, for the undo (EDU-01). */
  history(): History;
  /** The routine the person works on. */
  selectedRoutineId(): string | null;
  /** Selects another routine. */
  selectRoutine(routineId: string | null): void;
  /** The board that is shown; the cell editor works on it. */
  currentBoard(): Board | undefined;
  /**
   * Empties the local store of the installation, for the reset (PRV-02).
   *
   * False when the reset was refused, because the device holds newer data.
   */
  clearStorage(): boolean;
  /** The state a fresh installation starts with, for the reset (PRV-02). */
  seedState(): AppState;
}
