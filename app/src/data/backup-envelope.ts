/**
 * The envelope of the backup (LOC-02, PRV-02).
 *
 * The envelope carries the format, the version, the scope, the name and the
 * items. It is read completely before anything is written, and a file of an
 * unknown format or version is refused with a reason.
 *
 * Pure module: no DOM, no storage, no network.
 */

import { BACKUP_FORMAT_ID, BACKUP_FORMAT_VERSION } from "../core/types.js";
import type { AppState, Board, Preferences, Routine, SymbolPack } from "../core/types.js";

/** Scope of a backup: which kind of item the file contains. */
export type BackupScope = "board" | "routine" | "full";
export const BACKUP_SCOPES: readonly BackupScope[] = ["board", "routine", "full"];

/** The items of an envelope. */
export interface BackupItems {
  boards: Board[];
  routines: Routine[];
  packs: SymbolPack[];
  settings?: Preferences; // only the full scope carries the settings
}

/** The envelope of a backup. */
export interface BackupEnvelope {
  format: string; // identifier of the exchange format
  version: number; // version of the exchange format
  scope: BackupScope;
  createdAt: string; // ISO timestamp of the creation
  name: string; // identifies kind, version and date
  items: BackupItems;
}

/** The options of a backup. */
export interface BackupOptions {
  scope: BackupScope;
  boardIds?: string[]; // ids of the boards for a board scope
  routineIds?: string[]; // ids of the routines for a routine scope
  now?: Date; // injected clock, so name and date are reproducible in tests
}

/** Fields that never belong into a backup file. */
const FORBIDDEN_FIELDS = ["utterance", "utterances", "liveUtterance", "history", "speechHistory"];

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

/** The items of the envelope, by the scope of the backup. */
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
