/**
 * Plan of a local reset (PRV-02).
 *
 * The module describes what a reset would delete and what it would keep. It
 * deletes nothing itself: the interface shows the plan and hands the decision
 * to the storage adapter afterwards.
 *
 * Invariants: every path of the published inventory (data/inventory.ts)
 * appears in the plan with its data class and its retention (PRV-01), a
 * reset never touches the files the person exported, and on a shared device
 * the reset refuses itself while the editor is protected.
 */
import { INVENTORY_PATHS, describeKey, storageKeyNames } from "../data/inventory.js";
import type { DataClass, InventoryPath, StorageKeyNames } from "../data/inventory.js";
import { DEFAULT_PREFERENCES } from "../data/storage.js";
import type { AppState, Preferences } from "../core/types.js";

/** What happens to one path. */
export type ResetAction = "delete" | "keep";

export interface ResetPathPlan {
  /** Logical path of the inventory or the concrete key of the local store. */
  path: string;
  source: "inventory" | "storage";
  /** Concrete key of the local store, when the entry has one. */
  key: string | null;
  dataClass: DataClass;
  contents: string;
  purpose: string;
  /** Retention of the path, taken from the inventory. */
  retention: string;
  action: ResetAction;
  /** German sentence that says why the path is deleted or kept. */
  reason: string;
}

export interface ResetPlan {
  /** False when the reset is refused; then nothing may be deleted. */
  ok: boolean;
  /** German reason of a refusal; null when the reset is allowed. */
  reason: string | null;
  /** Every path of the plan: the inventory paths and the local store keys. */
  paths: ResetPathPlan[];
  deletedPaths: string[];
  keptPaths: string[];
  /** What the installation would lose. */
  counts: { boards: number; routines: number; packs: number; settings: number };
  /** The items that would be deleted, named by their title. */
  items: { boards: string[]; routines: string[]; packs: string[] };
  /** The whole German text of the confirmation. */
  text: string;
  /** Data that leaves the device during the reset; a reset sends nothing. */
  leavesDevice: string[];
  /** Note for a device that more than one person uses. */
  sharedDeviceNote: string;
  refusalCondition: string;
  /** The settings the installation returns to after the reset. */
  defaults: Preferences;
}

export interface ResetPlanOptions {
  /** The state of the installation, used for the counts of the plan. */
  state: AppState;
  /** The settings of the installation; the state preferences are used when absent. */
  preferences?: Preferences;
  namespace?: string;
  /** Keeps the local copies of exported backups inside the store. */
  keepLocalBackupCopies?: boolean;
  /** True when more than one person uses the device. */
  sharedDevice?: boolean;
}

export const RESET_REFUSAL_CONDITION =
  "Solange der Editor geschützt ist, wird das Zurücksetzen abgelehnt.";

export const SHARED_DEVICE_NOTE =
  "Auf einem gemeinsam genutzten Gerät sieht die zweite Person die Daten der ersten Person nicht. " +
  "Nach dem Zurücksetzen ist diese Installation leer und startet mit den Standardwerten.";

export const NOTHING_LEAVES_DEVICE =
  "Beim Zurücksetzen wird nichts übertragen: Es verlassen keine Daten dieses Geräts.";

export const EXPORTED_FILES_STAY =
  "Die Dateien, die Sie selbst exportiert haben, liegen außerhalb der App auf Ihrem Gerät. " +
  "Das Zurücksetzen verändert sie nicht.";

/**
 * Builds the plan of a reset.
 *
 * The plan is a description: no key is removed and no file is touched here.
 */
export function planReset(options: ResetPlanOptions): ResetPlan {
  const preferences = options.preferences ?? options.state.preferences;
  const counts = {
    boards: options.state.boards.length,
    routines: options.state.routines.length,
    packs: options.state.packs.length,
    settings: 1,
  };
  const paths = [...inventoryPaths(), ...storagePaths(options)];
  const items = {
    boards: options.state.boards.map((board) => board.title),
    routines: options.state.routines.map((routine) => routine.title),
    packs: options.state.packs.map((pack) => `${pack.id} (Version ${pack.version})`),
  };
  const deletedPaths = paths.filter((path) => path.action === "delete").map((path) => path.path);
  const keptPaths = paths.filter((path) => path.action === "keep").map((path) => path.path);
  const refusal = preferences.protectedEditor
    ? "Der Editor ist geschützt. Das Zurücksetzen wird abgelehnt, solange der Editor geschützt ist. " +
      "Stellen Sie den Editor auf selbstverwaltet, wenn Sie die Daten dieser Installation löschen wollen."
    : null;
  const sharedDeviceNote = buildSharedDeviceNote(options.sharedDevice === true);
  const text = planText(counts, items, paths, sharedDeviceNote);
  return {
    ok: refusal === null,
    reason: refusal,
    paths,
    deletedPaths,
    keptPaths,
    counts,
    items,
    text,
    leavesDevice: [],
    sharedDeviceNote,
    refusalCondition: RESET_REFUSAL_CONDITION,
    defaults: DEFAULT_PREFERENCES,
  };
}

/** The paths of the published inventory with their action. */
function inventoryPaths(): ResetPathPlan[] {
  return INVENTORY_PATHS.map((entry: InventoryPath) => ({
    path: entry.path,
    source: "inventory" as const,
    key: null,
    dataClass: entry.dataClass,
    contents: entry.contents,
    purpose: entry.purpose,
    retention: entry.retention,
    // The backup path describes the exported files; they lie outside the app.
    action: entry.path === "backup" ? "keep" : "delete",
    reason: inventoryReason(entry),
  }));
}

/** German reason for the action of a published path. */
function inventoryReason(entry: InventoryPath): string {
  if (entry.path === "backup") {
    return EXPORTED_FILES_STAY;
  }
  if (entry.dataClass === "user-data") {
    return "Diese Daten gehören zu dieser Installation und werden gelöscht.";
  }
  if (entry.dataClass === "settings") {
    return "Die Einstellungen werden gelöscht. Danach gelten wieder die Standardwerte.";
  }
  if (entry.dataClass === "session") {
    return "Diese Daten gehören nur zur laufenden Sitzung und werden mit ihr entfernt.";
  }
  return "Diese Daten werden gelöscht, weil sie nur für den Betrieb der App gebraucht werden.";
}

/** One concrete key of the local store with the action of the reset. */
interface StorageEntryPlan {
  path: string;
  key: string;
  action: ResetAction;
  reason: string;
}

/** The concrete keys of the local store with their action. */
function storageEntryPlans(options: ResetPlanOptions): StorageEntryPlan[] {
  const names = storageKeyNames(options.namespace);
  return [...keyEntries(names), ...prefixEntries(names, options)];
}

/** The single keys of the local store and what happens to them. */
function keyEntries(names: StorageKeyNames): StorageEntryPlan[] {
  return [
    {
      path: names.state,
      key: names.state,
      action: "delete",
      reason: "Diese Daten gehören zu dieser Installation und werden gelöscht.",
    },
    {
      path: names.snapshot,
      key: names.snapshot,
      action: "delete",
      reason: "Diese Kopie wird gelöscht. Nach dem Zurücksetzen gibt es keine Wiederherstellung daraus.",
    },
    {
      path: names.pending,
      key: names.pending,
      action: "delete",
      reason: "Dieser Schreibpuffer wird gelöscht.",
    },
    {
      path: names.settings,
      key: names.settings,
      action: "delete",
      reason: "Die Einstellungen werden gelöscht. Danach gelten wieder die Standardwerte.",
    },
  ];
}

/** The key groups of the local store and what happens to them. */
function prefixEntries(names: StorageKeyNames, options: ResetPlanOptions): StorageEntryPlan[] {
  const keepBackups = options.keepLocalBackupCopies === true;
  return [
    {
      path: `${names.backupPrefix}*`,
      key: names.backupPrefix,
      action: keepBackups ? "keep" : "delete",
      reason: keepBackups
        ? "Die lokalen Kopien exportierter Sicherungen bleiben erhalten."
        : "Lokale Kopien exportierter Sicherungen werden gelöscht. Die Dateien auf Ihrem Gerät bleiben erhalten.",
    },
    {
      path: `${names.cachePrefix}*`,
      key: names.cachePrefix,
      action: "delete",
      reason: "Der Zwischenspeicher wird gelöscht.",
    },
    {
      path: `${names.sessionPrefix}*`,
      key: names.sessionPrefix,
      action: "delete",
      reason: "Diese Daten gehören nur zur laufenden Sitzung und werden entfernt.",
    },
  ];
}

/** The concrete keys of the local store, described from the inventory. */
function storagePaths(options: ResetPlanOptions): ResetPathPlan[] {
  return storageEntryPlans(options).map((entry) => {
    const described = describeKey(entry.key);
    const fallback = "Daten des lokalen Speichers dieser Installation";
    return {
      path: entry.path,
      source: "storage" as const,
      key: entry.key,
      dataClass: described?.dataClass ?? "cache",
      contents: described?.purpose ?? fallback,
      purpose: described?.purpose ?? fallback,
      retention: described?.retention ?? "Kept until the user deletes it (owner decision D-010).",
      action: entry.action,
      reason: entry.reason,
    };
  });
}

/** Note for a shared device, with the sentence of the single user case. */
function buildSharedDeviceNote(shared: boolean): string {
  if (!shared) {
    return "Wenn das Gerät von mehreren Personen benutzt wird, sehen Sie nur die Daten dieser Installation.";
  }
  return SHARED_DEVICE_NOTE;
}

/** The whole German text of the confirmation. */
function planText(
  counts: { boards: number; routines: number; packs: number; settings: number },
  items: { boards: string[]; routines: string[]; packs: string[] },
  paths: ResetPathPlan[],
  sharedDeviceNote: string,
): string {
  const lines: string[] = ["Zurücksetzen dieser Installation. Lokal gelöscht werden:"];
  lines.push(...pathLines(paths, "delete"));
  lines.push("");
  lines.push("Diese Daten bleiben erhalten:");
  lines.push(...pathLines(paths, "keep"));
  lines.push("");
  lines.push(
    `Betroffen sind ${counts.boards} ${counts.boards === 1 ? "Tafel" : "Tafeln"}, ` +
      `${counts.routines} ${counts.routines === 1 ? "Routine" : "Routinen"}, ` +
      `${counts.packs} ${counts.packs === 1 ? "Symbolpaket" : "Symbolpakete"} und die Einstellungen.`,
  );
  lines.push(...namedItems("Tafeln", items.boards));
  lines.push(...namedItems("Routinen", items.routines));
  lines.push(...namedItems("Symbolpakete", items.packs));
  lines.push(NOTHING_LEAVES_DEVICE);
  lines.push(sharedDeviceNote);
  return lines.join("\n");
}

/** One German line per path of a kind. */
function pathLines(paths: ResetPathPlan[], action: ResetAction): string[] {
  return paths
    .filter((entry) => entry.action === action)
    .map((entry) => `– ${entry.path}: ${entry.reason}`);
}

/** One German line per named item of a kind. */
function namedItems(label: string, titles: string[]): string[] {
  if (titles.length === 0) {
    return [];
  }
  return [`${label}: ${titles.map((title) => `„${title}“`).join(", ")}`];
}
