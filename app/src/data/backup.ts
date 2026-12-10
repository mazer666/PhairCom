/**
 * Backup envelope, restore boundary and export description (LOC-02, PRV-02).
 *
 * The envelope carries boards, routines, packs and settings. It never carries
 * a live utterance (the sentence bar) and never a speech history: both are
 * session data and do not belong to the file format. Such a file is refused.
 *
 * Every function of this module is pure. The caller decides when a result is
 * written to the local store or to a file. User visible text is German.
 */
import { missingCoreIntents } from "../core/core-intents.js";
import type { CoreIntent } from "../core/core-intents.js";
import { BACKUP_FORMAT_ID, BACKUP_FORMAT_VERSION } from "../core/types.js";
import type { AppState, Board, Preferences, Routine, SymbolPack } from "../core/types.js";

/** Scope of a backup: which kind of item the file contains. */
export type BackupScope = "board" | "routine" | "full";
export const BACKUP_SCOPES: readonly BackupScope[] = ["board", "routine", "full"];
/** Fields that never belong into a backup file. */
const FORBIDDEN_FIELDS = ["utterance", "utterances", "liveUtterance", "history", "speechHistory"];
/** Minimum an item needs to take part in a restore. */
interface Restorable { id: string; title?: string; revision?: number; }

export interface BackupItems {
  boards: Board[];
  routines: Routine[];
  packs: SymbolPack[];
  settings?: Preferences; // only the full scope carries the settings
}

export interface BackupEnvelope {
  format: string; // identifier of the exchange format
  version: number; // version of the exchange format
  scope: BackupScope;
  createdAt: string; // ISO timestamp of the creation
  name: string; // identifies kind, version and date
  items: BackupItems;
}

export interface BackupOptions {
  scope: BackupScope;
  boardIds?: string[]; // ids of the boards for a board scope
  routineIds?: string[]; // ids of the routines for a routine scope
  now?: Date; // injected clock, so name and date are reproducible in tests
}

export type BackupConflictKind = "board" | "routine" | "pack" | "settings";

export interface BackupConflict {
  kind: BackupConflictKind;
  id: string;
  title: string;
}

export interface BackupInspection {
  ok: boolean;
  reason?: string;
  scope?: BackupScope;
  name?: string;
  itemCount?: number;
  counts?: { boards: number; routines: number; packs: number; settings: number };
  conflicts: BackupConflict[]; // items that already exist in the current state
  wouldReplace: string[]; // what a restore would replace
}

export interface RestoreOptions {
  conflict?: "keep-existing" | "replace"; // explicit decision, default keeps the copy
  keepPreviousVersion?: boolean; // default true
}

/**
 * A board of a backup that was not taken over (COM-01, #33).
 *
 * A board that does not offer the four core intents is not restored, so the
 * person keeps a board on which every core utterance stays reachable.
 */
export interface CoreRefusal {
  /** Id of the board. */
  id: string;
  /** Title of the board. */
  title: string;
  /** The core intents the board does not offer, named by their semantic id. */
  missing: CoreIntent[];
}

export interface RestoreReport {
  scope: BackupScope;
  added: string[];
  replaced: string[];
  kept: string[];
  conflicts: BackupConflict[];
  previousVersions: { id: string; previousId: string; title: string }[];
  /** The boards that were not taken over, because they lack a core intent. */
  coreRefused: CoreRefusal[];
}

export interface RestoreResult {
  ok: boolean;
  reason?: string;
  state: AppState; // unchanged when the backup was rejected
  report: RestoreReport;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function isItemList(value: unknown): value is Array<Record<string, unknown>> {
  return Array.isArray(value) && value.every((item) => isRecord(item) && typeof item.id === "string");
}
function isPreferences(value: unknown): value is Preferences {
  return isRecord(value) && typeof value.locale === "string" && typeof value.theme === "string";
}
/** Name of a backup: kind, version and date, as LOC-02 requires. */
export function backupName(scope: BackupScope, now: Date = new Date()): string {
  return `phaircom-${scope}-v${BACKUP_FORMAT_VERSION}-${now.toISOString().slice(0, 10)}`;
}
/** Builds a backup envelope from the current state. Pure, nothing is written. */
export function createBackup(state: AppState, options: BackupOptions): BackupEnvelope {
  const now = options.now ?? new Date();
  return {
    format: BACKUP_FORMAT_ID,
    version: BACKUP_FORMAT_VERSION,
    scope: options.scope,
    createdAt: now.toISOString(),
    name: backupName(options.scope, now),
    items: selectItems(state, options),
  };
}
function selectItems(state: AppState, options: BackupOptions): BackupItems {
  if (options.scope === "board") {
    const wanted = options.boardIds;
    const boards = wanted === undefined ? state.boards : state.boards.filter((b) => wanted.includes(b.id));
    return { boards, routines: [], packs: [] };
  }
  if (options.scope === "routine") {
    const wanted = options.routineIds;
    const routines = wanted === undefined ? state.routines : state.routines.filter((r) => wanted.includes(r.id));
    return { boards: [], routines, packs: [] };
  }
  return { boards: state.boards, routines: state.routines, packs: state.packs, settings: state.preferences };
}
/** Counts the items of an envelope. */
export function countItems(envelope: BackupEnvelope): number {
  const items = envelope.items;
  return items.boards.length + items.routines.length + items.packs.length + (items.settings === undefined ? 0 : 1);
}
/** True when the value is a valid envelope of the current format version. */
export function isBackupEnvelope(value: unknown): value is BackupEnvelope {
  if (!isRecord(value) || !isRecord(value.items)) {
    return false;
  }
  if (value.format !== BACKUP_FORMAT_ID || value.version !== BACKUP_FORMAT_VERSION) {
    return false;
  }
  if (!BACKUP_SCOPES.includes(String(value.scope) as BackupScope)) {
    return false;
  }
  const items = value.items;
  const lists = isItemList(items.boards) && isItemList(items.routines) && isItemList(items.packs);
  if (!lists || (items.settings !== undefined && !isPreferences(items.settings))) {
    return false;
  }
  return !FORBIDDEN_FIELDS.some((field) => field in items);
}

export type ParseResult = { ok: true; envelope: BackupEnvelope } | { ok: false; reason: string };
/** Reads a backup file. Rejects unknown formats and versions with a reason. */
export function parseBackup(json: string): ParseResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    return { ok: false, reason: "Die Sicherungsdatei ist keine gültige JSON-Datei." };
  }
  if (!isRecord(parsed)) {
    return { ok: false, reason: "Die Sicherungsdatei enthält keinen gültigen Inhalt." };
  }
  const itemsField = parsed.items;
  if (isRecord(itemsField) && FORBIDDEN_FIELDS.some((field) => field in itemsField)) {
    return { ok: false, reason: "Die Sicherung enthält Live-Aussprache oder Sprachverlauf. Diese Daten gehören nicht in eine Sicherung." };
  }
  if (parsed.format !== BACKUP_FORMAT_ID) {
    return { ok: false, reason: "Die Sicherung stammt aus einem unbekannten Format." };
  }
  if (parsed.version !== BACKUP_FORMAT_VERSION) {
    return { ok: false, reason: `Die Sicherung hat die Version ${String(parsed.version)}. Diese Version wird nicht unterstützt.` };
  }
  if (!isBackupEnvelope(parsed)) {
    return { ok: false, reason: "Die Sicherung ist unvollständig oder beschädigt." };
  }
  return { ok: true, envelope: parsed };
}
/**
 * Reads the backup and reports scope, item count and the conflicts with the
 * current state. Read only: no state is changed.
 */
export function inspectBackup(candidate: unknown, currentState: AppState): BackupInspection {
  if (!isBackupEnvelope(candidate)) {
    return { ok: false, reason: "Die Sicherung ist unvollständig oder beschädigt.", conflicts: [], wouldReplace: [] };
  }
  const conflicts = findConflicts(candidate, currentState);
  return {
    ok: true,
    scope: candidate.scope,
    name: candidate.name,
    itemCount: countItems(candidate),
    counts: {
      boards: candidate.items.boards.length,
      routines: candidate.items.routines.length,
      packs: candidate.items.packs.length,
      settings: candidate.items.settings === undefined ? 0 : 1,
    },
    conflicts,
    wouldReplace: conflicts.map((conflict) => `${conflict.title} (${conflict.kind})`),
  };
}
function findConflicts(envelope: BackupEnvelope, current: AppState): BackupConflict[] {
  const conflicts: BackupConflict[] = [];
  const scan = (kind: BackupConflictKind, incoming: Restorable[], existing: Restorable[]): void => {
    for (const item of incoming) {
      const found = existing.find((entry) => entry.id === item.id);
      if (found !== undefined) {
        conflicts.push({ kind, id: item.id, title: found.title ?? item.title ?? item.id });
      }
    }
  };
  scan("board", envelope.items.boards, current.boards);
  scan("routine", envelope.items.routines, current.routines);
  scan("pack", envelope.items.packs, current.packs);
  if (envelope.items.settings !== undefined) {
    conflicts.push({ kind: "settings", id: "preferences", title: "Einstellungen" });
  }
  return conflicts;
}
/**
 * Restores a backup. The default keeps every existing copy, so a restore
 * never overwrites a board without an explicit decision. A replaced version
 * stays available under a derived id.
 */
export function restoreBackup(
  candidate: unknown,
  currentState: AppState,
  options: RestoreOptions = {},
): RestoreResult {
  const report: RestoreReport = {
    scope: "full",
    added: [],
    replaced: [],
    kept: [],
    conflicts: [],
    previousVersions: [],
    coreRefused: [],
  };
  if (!isBackupEnvelope(candidate)) {
    return { ok: false, reason: "Die Sicherung ist unvollständig oder beschädigt.", state: currentState, report };
  }
  report.scope = candidate.scope;
  report.conflicts = findConflicts(candidate, currentState);
  const state: AppState = {
    boards: applyItems(currentState.boards, candidate.items.boards, options, report, "board", coreGuard),
    routines: applyItems(currentState.routines, candidate.items.routines, options, report, "routine"),
    packs: applyItems(currentState.packs, candidate.items.packs, options, report, "pack"),
    preferences: applySettings(currentState.preferences, candidate.items.settings, options, report),
    // The revision travels with the state, so that the write of a restore is
    // checked against the device like every other write (LOC-03).
    revision: currentState.revision,
  };
  return { ok: true, state, report };
}
/**
 * The core intents a board does not offer, or an empty list.
 *
 * The guard of the restore: a board without the core intents is not written
 * into the state (COM-01, #33).
 */
function coreGuard(board: Board): CoreIntent[] {
  return missingCoreIntents(board);
}

function applyItems<T extends Restorable>(
  current: T[],
  incoming: T[],
  options: RestoreOptions,
  report: RestoreReport,
  kind: BackupConflictKind,
  guard?: (item: T) => CoreIntent[],
): T[] {
  const result = [...current];
  for (const item of incoming) {
    const missing = guard?.(item) ?? [];
    if (missing.length > 0) {
      report.coreRefused.push({ id: item.id, title: item.title ?? item.id, missing });
      if (result.some((entry) => entry.id === item.id)) {
        report.kept.push(item.id);
      }
      continue;
    }
    const index = result.findIndex((entry) => entry.id === item.id);
    if (index === -1) {
      result.push(item);
      report.added.push(item.id);
      continue;
    }
    if (options.conflict !== "replace") {
      report.kept.push(item.id);
      continue;
    }
    const previous = result[index] as T;
    result[index] = item;
    report.replaced.push(item.id);
    if (kind !== "pack" && options.keepPreviousVersion !== false) {
      const previousId = uniquePreviousId(result, previous.id);
      const copy = { ...previous, id: previousId, title: `${previous.title ?? previous.id} (vorherige Fassung)`, revision: (previous.revision ?? 0) + 1 } as unknown as T;
      result.push(copy);
      report.previousVersions.push({ id: previous.id, previousId, title: previous.title ?? previous.id });
    }
  }
  return result;
}
function applySettings(
  current: Preferences,
  incoming: Preferences | undefined,
  options: RestoreOptions,
  report: RestoreReport,
): Preferences {
  if (incoming === undefined) {
    return current;
  }
  if (options.conflict !== "replace") {
    report.kept.push("preferences");
    return current;
  }
  report.replaced.push("preferences");
  return incoming;
}
function uniquePreviousId(result: Restorable[], id: string): string {
  let candidate = `${id}-previous`;
  let counter = 2;
  while (result.some((item) => item.id === candidate)) {
    candidate = `${id}-previous-${counter}`;
    counter += 1;
  }
  return candidate;
}
