/**
 * Static data inventory of every local storage and export path (PRV-01).
 *
 * The inventory is documentation first: every path the app can write to is
 * listed with its data class, its purpose and how long the data is kept.
 * The storage adapter reuses these descriptions, so the runtime inventory
 * and the published inventory cannot drift apart.
 *
 * Retention rule (owner decision D-010): user data is kept until the user
 * deletes it, a live utterance exists for the current session only.
 */

import type { StorageEntry } from "../core/ports.js";
import type { AppState } from "../core/types.js";

/** Data classes defined by the storage port (core/ports.ts). */
export type DataClass = StorageEntry["dataClass"];

/**
 * Namespace of the keys inside the key/value store. It is empty by default:
 * the browser adapter adds the profile prefix itself, so the data layer
 * keeps the keys relative and no prefix is written twice.
 */
export const DEFAULT_NAMESPACE = "";

export const RETENTION_UNTIL_DELETED = "Kept until the user deletes it (owner decision D-010).";
export const RETENTION_SESSION_ONLY = "Exists for the current session only (owner decision D-010).";
export const RETENTION_UNTIL_CHANGED = "Kept until the user changes it or resets the app.";
export const RETENTION_UNTIL_CACHE_CLEARED = "Cleared when the cache is cleared or the app is closed.";
export const RETENTION_UNTIL_FILE_DELETED = "Kept until the user deletes the exported file.";
export const RETENTION_UNTIL_NEXT_WRITE = "Discarded after the next successful write.";

export interface InventoryPath {
  /** Logical path name as used in the published inventory. */
  path: string;
  /** What the path holds, described without technical terms. */
  contents: string;
  dataClass: DataClass;
  purpose: string;
  retention: string;
  /** True when the data leaves the device when the user exports it. */
  leavesDevice: boolean;
}

/** The published inventory. Every path of the pilot profile appears here. */
export const INVENTORY_PATHS: readonly InventoryPath[] = [
  {
    path: "board",
    contents: "Boards with their tiles, artwork references and layout",
    dataClass: "user-data",
    purpose: "Local communication boards, the central data of the app",
    retention: RETENTION_UNTIL_DELETED,
    leavesDevice: true,
  },
  {
    path: "tile-speech-text",
    contents: "The speech text of a tile",
    dataClass: "user-data",
    purpose: "Text spoken when the tile is activated; part of the board configuration",
    retention: RETENTION_UNTIL_DELETED,
    leavesDevice: true,
  },
  {
    path: "live-utterance",
    contents: "The utterance currently composed in the sentence bar",
    dataClass: "session",
    purpose: "Shows and speaks the utterance the user is building right now",
    retention: RETENTION_SESSION_ONLY,
    leavesDevice: false,
  },
  {
    path: "settings",
    contents: "Interface language, content language, theme, voice and editor protection",
    dataClass: "settings",
    purpose: "Preferences of this installation, kept apart from the user data",
    retention: RETENTION_UNTIL_CHANGED,
    leavesDevice: true,
  },
  {
    path: "backup",
    contents: "Backup file with boards, routines, packs and settings",
    dataClass: "backup",
    purpose: "Manual restore path that works offline and without an account",
    retention: RETENTION_UNTIL_FILE_DELETED,
    leavesDevice: true,
  },
  {
    path: "cache",
    contents: "Reproducible resources such as the list of known local voices",
    dataClass: "cache",
    purpose: "Avoids repeated device queries; contains no user data",
    retention: RETENTION_UNTIL_CACHE_CLEARED,
    leavesDevice: false,
  },
  {
    path: "session",
    contents: "Transient state of the running session",
    dataClass: "session",
    purpose: "Keeps the running session startable after a restart of the app view",
    retention: RETENTION_SESSION_ONLY,
    leavesDevice: false,
  },
];

/** Concrete key names of the local store, derived from one namespace. */
export interface StorageKeyNames {
  namespace: string;
  /** Main key with boards, routines and packs. */
  state: string;
  /** Copy of the last valid main key, used for recovery. */
  snapshot: string;
  /** Write buffer, filled before the main key is replaced. */
  pending: string;
  /** Settings key, kept when the user data is cleared. */
  settings: string;
  backupPrefix: string;
  cachePrefix: string;
  sessionPrefix: string;
}

export function storageKeyNames(namespace: string = DEFAULT_NAMESPACE): StorageKeyNames {
  const scoped = (suffix: string): string => (namespace === "" ? suffix : `${namespace}.${suffix}`);
  return {
    namespace,
    state: scoped("state"),
    snapshot: scoped("state.snapshot"),
    pending: scoped("state.pending"),
    settings: scoped("settings"),
    backupPrefix: scoped("backup."),
    cachePrefix: scoped("cache."),
    sessionPrefix: scoped("session."),
  };
}

function entry(
  key: string,
  dataClass: DataClass,
  purpose: string,
  retention: string,
): StorageEntry {
  return { key, dataClass, purpose, retention };
}

/**
 * Describes one concrete key of the local store. Returns null for a key the
 * app does not own, so a foreign key in the same store is never reported as
 * app data.
 */
export function describeKey(
  key: string,
  namespace: string = DEFAULT_NAMESPACE,
): StorageEntry | null {
  const names = storageKeyNames(namespace);
  if (key === names.snapshot) {
    return entry(key, "backup", "Last valid state, kept for recovery after an interrupted write", RETENTION_UNTIL_NEXT_WRITE);
  }
  if (key === names.pending) {
    return entry(key, "cache", "Write buffer, filled before the new state replaces the main key", RETENTION_UNTIL_NEXT_WRITE);
  }
  if (key === names.state) {
    return entry(key, "user-data", "Boards, routines and symbol packs of this installation", RETENTION_UNTIL_DELETED);
  }
  if (key === names.settings) {
    return entry(key, "settings", "Interface language, content language, theme and editor protection", RETENTION_UNTIL_CHANGED);
  }
  if (key.startsWith(names.backupPrefix)) {
    return entry(key, "backup", "Local copy of an exported backup file", RETENTION_UNTIL_FILE_DELETED);
  }
  if (key.startsWith(names.cachePrefix)) {
    return entry(key, "cache", "Reproducible resources of the app", RETENTION_UNTIL_CACHE_CLEARED);
  }
  if (key.startsWith(names.sessionPrefix)) {
    return entry(key, "session", "Transient data of the running session", RETENTION_SESSION_ONLY);
  }
  return null;
}

/** True when the key belongs to the namespace of the app. */
export function ownsKey(key: string, namespace: string = DEFAULT_NAMESPACE): boolean {
  return describeKey(key, namespace) !== null;
}

/**
 * Description of the data that leaves the app when a file is written
 * (PRV-02). The caller shows it before the action, so nothing leaves the
 * device unnoticed.
 */
export interface ExportBoundary {
  summary: string;
  counts: {
    boards: number;
    tiles: number;
    routines: number;
    steps: number;
    packs: number;
    concepts: number;
    settings: number;
  };
  includes: string[];
  excludes: string[];
  destination: string;
}

/** Builds the export description from the current state. Pure. */
export function describeExportBoundary(state: AppState): ExportBoundary {
  const counts = {
    boards: state.boards.length,
    tiles: state.boards.reduce((sum, board) => sum + board.tiles.length, 0),
    routines: state.routines.length,
    steps: state.routines.reduce((sum, routine) => sum + routine.steps.length, 0),
    packs: state.packs.length,
    concepts: state.packs.reduce((sum, pack) => sum + pack.concepts.length, 0),
    settings: 1,
  };
  return {
    summary: `Diese Datei enthält ${counts.boards} Tafeln mit ${counts.tiles} Feldern, ${counts.routines} Routinen und ${counts.packs} Symbolpaketen.`,
    counts,
    includes: [
      `${counts.boards} Tafeln mit ihren Feldern und dem jeweiligen Sprachtext`,
      `${counts.routines} Routinen mit ihren Schritten`,
      `${counts.packs} Symbolpakete mit ${counts.concepts} Konzepten`,
      "die Einstellungen der Installation",
    ],
    excludes: [
      "keine Live-Aussprache aus der Satzleiste",
      "kein Sprachverlauf der gesprochenen Aussagen",
      "keine Kontodaten und keine Telemetrie",
      "keine Netzwerkverbindung",
    ],
    destination: "in die Datei, die die Person im Speichernialog auswählt",
  };
}
