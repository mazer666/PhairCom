/**
 * Restore preview of the browser profile (LOC-02).
 *
 * The domain already knows how a backup looks (data/backup.ts). This module
 * turns that inspection into the decision the person has to make: what the
 * backup contains, what a restore would replace and which three options
 * exist. It takes no decision and changes no state, so the interface shows
 * the text before it calls restoreBackup.
 *
 * Invariants: an existing board is never replaced without an explicit
 * decision, the default keeps what exists, cancelling is always available.
 */
import type { BackupConflict, BackupConflictKind, BackupInspection, BackupScope } from "../data/backup.js";
import type { AppState } from "../core/types.js";

/** Counts of the items a backup holds. */
type BackupCounts = { boards: number; routines: number; packs: number; settings: number };

/** The three decisions a restore offers. */
export type RestoreDecision = "keep-existing" | "replace" | "cancel";
/** One option of the restore dialog. */
export interface RestoreOption {
  id: RestoreDecision;
  /** Short label of the button and what it does, in plain words. */
  label: string;
  description: string;
}

/** One item that a restore would replace. */
export interface RestoreReplacement {
  kind: BackupConflictKind;
  id: string;
  title: string;
  /** German naming of the item, for example 'Tafel „Hauptseite“'. */
  label: string;
}

/** Everything the interface needs to show the restore decision. */
export interface RestorePreview {
  /** False when the backup was refused; then only cancelling is possible. */
  ok: boolean;
  /** German reason of a refusal; null when the backup was read. */
  reason: string | null;
  scope: BackupScope | null;
  name: string | null;
  counts: BackupCounts | null;
  /** German sentence naming scope, name and the content of the backup. */
  contents: string;
  replacements: RestoreReplacement[];
  replacementLines: string[];
  /** The three options; cancelling is always part of it. */
  options: RestoreOption[];

  /** The decision that applies when the person does not choose. */
  defaultDecision: RestoreDecision;
  scopeWarning: string | null;
  coverageNote: string | null;
  previousVersionNote: string;
  decisionText: string;
}

/** The effect of a decision, described and not carried out. */
export interface RestoreDecisionDescription {
  decision: RestoreDecision;
  label: string;
  /** German sentence describing what the decision does. */
  effect: string;
  /** True only for cancelling: nothing changes at all. */
  changesNothing: boolean;
  /** True when the decision keeps everything that already exists. */
  keepsExisting: boolean;
  replacedItems: string[];
}

/** Statement about the previous version of a replaced item (LOC-02). */
export const PREVIOUS_VERSION_NOTE =
  "Bei Tafeln und Routinen bleibt die vorherige Fassung erhalten und steht weiterhin zur Verfügung. " +
  "Bei Symbolpaketen wird ohne Kopie ersetzt.";

/** The three options, in the order the person should read them. */
export const RESTORE_OPTIONS: readonly RestoreOption[] = [
  {
    id: "keep-existing",
    label: "Alles behalten, was schon vorhanden ist",
    description: "Vorhandene Tafeln, Routinen und Symbolpakete bleiben unverändert. Neue Einträge aus der Sicherung kommen dazu.",
  },
  {
    id: "replace",
    label: "Die genannten Einträge ersetzen",
    description: "Nur die unten genannten Einträge werden ersetzt. Alle anderen Einträge bleiben unverändert.",
  },
  {
    id: "cancel",
    label: "Abbrechen",
    description: "Es wird nichts verändert. Die Sicherung wird nicht eingespielt.",
  },
];

/** German name of a scope. */
const SCOPE_LABEL: Record<BackupScope, string> = {
  board: "Tafel-Sicherung",
  routine: "Routinen-Sicherung",
  full: "vollständige Sicherung",
};

/** German name of a kind of item. */
const KIND_LABEL: Record<BackupConflictKind, string> = {
  board: "Tafel",
  routine: "Routine",
  pack: "Symbolpaket",
  settings: "Einstellungen",
};

/**
 * Builds the preview of a restore from the inspection of the domain. The
 * current state is only read to compare the scope of the backup with the
 * content of the installation; it is never changed.
 */
export function restorePreview(inspection: BackupInspection, currentState: AppState): RestorePreview {
  if (!inspection.ok) {
    return refusedPreview(inspection.reason);
  }
  const counts = inspection.counts ?? { boards: 0, routines: 0, packs: 0, settings: 0 };
  const scope = inspection.scope ?? "full";
  const name = inspection.name ?? "ohne Namen";
  const contents = contentsText(scope, name, counts);
  const replacements = inspection.conflicts.map(toReplacement);
  const replacementLines = replacements.map((entry) => `Würde ersetzt: ${entry.label}`);
  const scopeWarning = scopeWarningText(counts, currentState);
  const coverageNote = coverageNoteText(scope, currentState);
  const lines = [contents, ...replacementLines];
  if (replacementLines.length === 0) {
    lines.push("Diese Sicherung ersetzt nichts: Es gibt keinen Eintrag mit derselben Kennung.");
  }
  if (scopeWarning !== null) {
    lines.push(scopeWarning);
  }
  if (coverageNote !== null) {
    lines.push(coverageNote);
  }
  lines.push(PREVIOUS_VERSION_NOTE);
  return {
    ok: true,
    reason: null,
    scope,
    name,
    counts,
    contents,
    replacements,
    replacementLines,
    options: [...RESTORE_OPTIONS],
    defaultDecision: "keep-existing",
    scopeWarning,
    coverageNote,
    previousVersionNote: PREVIOUS_VERSION_NOTE,
    decisionText: lines.join("\n"),
  };
}

/** Preview of a backup that could not be read; only cancelling is possible. */
function refusedPreview(reason: string | undefined): RestorePreview {
  const text = reason ?? "Die Sicherung ist unvollständig oder beschädigt.";
  return {
    ok: false,
    reason: text,
    scope: null,
    name: null,
    counts: null,
    contents: text,
    replacements: [],
    replacementLines: [],
    options: [RESTORE_OPTIONS[2] as RestoreOption],
    defaultDecision: "cancel",
    scopeWarning: null,
    coverageNote: null,
    previousVersionNote: PREVIOUS_VERSION_NOTE,
    decisionText: text,
  };
}

/** German sentence naming scope, name and the content of the backup. */
function contentsText(scope: BackupScope, name: string, counts: BackupCounts): string {
  const boards = `${counts.boards} ${counts.boards === 1 ? "Tafel" : "Tafeln"}`;
  const routines = `${counts.routines} ${counts.routines === 1 ? "Routine" : "Routinen"}`;
  const packs = `${counts.packs} ${counts.packs === 1 ? "Symbolpaket" : "Symbolpakete"}`;
  const settings = counts.settings === 1 ? "die Einstellungen" : "keine Einstellungen";
  return `Die ${SCOPE_LABEL[scope]} „${name}“ enthält ${boards}, ${routines}, ${packs} und ${settings}.`;
}

/** Names one conflicting item by its title. */
function toReplacement(conflict: BackupConflict): RestoreReplacement {
  // The settings carry no title of their own, so they are named by their kind.
  const label =
    conflict.kind === "settings" ? KIND_LABEL.settings : `${KIND_LABEL[conflict.kind]} „${conflict.title}“`;
  return { kind: conflict.kind, id: conflict.id, title: conflict.title, label };
}

/** Warning when the backup holds items of a scope the installation does not have. */
function scopeWarningText(counts: BackupCounts, current: AppState): string | null {
  const missing: string[] = [];
  if (counts.boards > 0 && current.boards.length === 0) {
    missing.push("Tafeln");
  }
  if (counts.routines > 0 && current.routines.length === 0) {
    missing.push("Routinen");
  }
  if (counts.packs > 0 && current.packs.length === 0) {
    missing.push("Symbolpakete");
  }
  if (missing.length === 0) {
    return null;
  }
  return (
    `Achtung: Diese Sicherung enthält ${missing.join(" und ")}. ` +
    "Diese Installation hat noch keine davon. Sie kommen beim Einspielen hinzu."
  );
}

/** Note about the content the narrow scope of the backup leaves untouched. */
function coverageNoteText(scope: BackupScope, current: AppState): string | null {
  const untouched: string[] = [];
  if (scope === "routine" && current.boards.length > 0) {
    untouched.push("Tafeln");
  }
  if (scope === "board" && current.routines.length > 0) {
    untouched.push("Routinen");
  }
  if (scope !== "full" && current.packs.length > 0) {
    untouched.push("Symbolpakete");
  }
  if (untouched.length === 0) {
    return null;
  }
  return (
    `Diese Sicherung betrifft nicht die ${untouched.join(" und ")} dieser Installation. ` +
    "Sie bleiben unverändert."
  );
}

/**
 * Describes a decision without carrying it out. The description is what the
 * interface shows after the person chose; the restore happens in the domain.
 */
export function describeRestoreDecision(
  preview: RestorePreview,
  decision: RestoreDecision,
): RestoreDecisionDescription {
  if (!preview.ok) {
    return cancelDescription(preview.reason ?? "Es wird nichts verändert.");
  }
  if (decision === "cancel") {
    return cancelDescription();
  }
  if (decision === "replace") {
    return replaceDescription(preview);
  }
  return keepDescription();
}

/** The description of the decision that changes nothing. */
function cancelDescription(reason?: string): RestoreDecisionDescription {
  return {
    decision: "cancel",
    label: "Abbrechen",
    effect: reason ?? "Es wird nichts verändert. Die Sicherung wird nicht eingespielt.",
    changesNothing: true,
    keepsExisting: true,
    replacedItems: [],
  };
}

/** The description of the decision that replaces the named items. */
function replaceDescription(preview: RestorePreview): RestoreDecisionDescription {
  const replacedItems = preview.replacements.map((entry) => entry.label);
  const effect =
    replacedItems.length === 0
      ? "Es wird nichts ersetzt, weil die Sicherung keine passenden Einträge enthält."
      : `Diese Einträge werden ersetzt: ${replacedItems.join(", ")}. ${PREVIOUS_VERSION_NOTE}`;
  return {
    decision: "replace",
    label: "Die genannten Einträge ersetzen",
    effect,
    changesNothing: false,
    keepsExisting: false,
    replacedItems,
  };
}

/** The description of the decision that keeps everything that exists. */
function keepDescription(): RestoreDecisionDescription {
  return {
    decision: "keep-existing",
    label: "Alles behalten, was schon vorhanden ist",
    effect: "Vorhandene Tafeln, Routinen und Symbolpakete bleiben unverändert. Neue Einträge aus der Sicherung kommen dazu.",
    changesNothing: false,
    keepsExisting: true,
    replacedItems: [],
  };
}
