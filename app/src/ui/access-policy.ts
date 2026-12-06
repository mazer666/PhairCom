/**
 * Editor protection and access-path status (GEN-02, ACC-02).
 *
 * The module holds the rules for the protected editor and for the published
 * access paths. It works on plain data, so the rules can be checked without a
 * browser.
 *
 * Invariants:
 * - Protection locks the actions that change prepared content and nothing
 *   else. Communication, the return to the home board and the export of a
 *   backup stay possible, because protection must not hinder communication
 *   (GEN-02).
 * - A refused action always carries a reason in plain words (GEN-02).
 * - An access path is only reported as verified when an evidence reference
 *   exists. A path without evidence is never described as available (ACC-02).
 */

import { text } from "./texts.js";
import type { Preferences } from "../core/types.js";

/** The actions of the preparation workspace and of the board. */
export type EditorAction =
  | "change-step"
  | "add-step"
  | "remove-step"
  | "move-step"
  | "change-title"
  | "change-cell"
  | "hide-cell"
  | "move-cell"
  | "remove-cell"
  | "add-cell"
  | "duplicate-routine"
  | "delete-copy"
  | "import-package"
  | "export-backup"
  | "use-board"
  | "return-home";

/** Actions that change prepared content and are locked by the protection. */
const CONTENT_ACTIONS: readonly EditorAction[] = [
  "change-step",
  "add-step",
  "remove-step",
  "move-step",
  "change-title",
  "change-cell",
  "hide-cell",
  "move-cell",
  "remove-cell",
  "add-cell",
  "duplicate-routine",
  "delete-copy",
  "import-package",
];

/**
 * Actions that are never blocked.
 *
 * Protection is meant to prevent accidental changes, not to stop the person
 * from communicating or from taking a backup of the data (GEN-02).
 */
const ALWAYS_ALLOWED: readonly EditorAction[] = ["use-board", "return-home", "export-backup"];

/** The visible text shown when the protection refuses an action. */
export const PROTECTED_EDITOR_REASON =
  "Der Editor ist geschützt. Kommunikation bleibt verfügbar.";

export interface Decision {
  allowed: boolean;
  /** Plain words for the refused action; null when the action is allowed. */
  reason: string | null;
}

export interface ProtectionStatus {
  protected: boolean;
  /** Short label of the toggle. */
  label: string;
}

/** Status of one published access path (ACC-02). */
export type AccessPathState = "promised" | "not-implemented" | "verified";

export interface AccessPathStatus {
  id: string;
  /** The access path, for example touch, keyboard, screen reader, magnification. */
  path: string;
  /** The target profile the path is claimed for. */
  profile: string;
  status: AccessPathState;
  /** Reference to the recorded run that proves the path. */
  evidence?: string;
}

/**
 * Decides whether an action may be carried out.
 *
 * A self-managed editor allows every action. A protected editor refuses the
 * actions that change content and allows everything else.
 */
export function canEdit(preferences: Preferences, action: EditorAction): Decision {
  if (ALWAYS_ALLOWED.includes(action)) {
    return { allowed: true, reason: null };
  }
  if (!preferences.protectedEditor) {
    return { allowed: true, reason: null };
  }
  if (CONTENT_ACTIONS.includes(action)) {
    return { allowed: false, reason: PROTECTED_EDITOR_REASON };
  }
  return { allowed: true, reason: null };
}

/**
 * The state of the protection as shown on the toggle.
 *
 * The label comes from the text catalogue, so it follows the interface
 * language (LAN-01).
 */
export function protectionStatus(preferences: Preferences, locale: string): ProtectionStatus {
  return {
    protected: preferences.protectedEditor,
    label: text(
      preferences.protectedEditor ? "button.protectProtected" : "button.protectSelf",
      locale,
    ),
  };
}

/**
 * The published access paths with a status that is backed by evidence.
 *
 * A path that claims to be verified without an evidence reference is reduced
 * to "promised", because an unverified path must not be described as
 * available. No path is ever raised to a stronger status than it had
 * (ACC-02).
 */
export function accessPathStatus(paths: AccessPathStatus[]): AccessPathStatus[] {
  return paths.map((path) => ({ ...path, status: backedStatus(path) }));
}

function backedStatus(path: AccessPathStatus): AccessPathState {
  if (path.status === "verified" && (path.evidence ?? "").trim() === "") {
    return "promised";
  }
  if (path.status !== "promised" && path.status !== "not-implemented" && path.status !== "verified") {
    return "promised";
  }
  return path.status;
}
