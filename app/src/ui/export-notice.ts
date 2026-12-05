/**
 * Visible notices for the moments when data leaves the app (PRV-02, PRV-01).
 *
 * Before a file is written, before something is printed and after the
 * offline preparation, the person sees what leaves the app, what the file
 * contains and where the file goes. Every notice names the data class of the
 * content and the retention of the path, both taken from the published
 * inventory (data/inventory.ts), so notice and inventory cannot drift apart.
 *
 * The module builds text and nothing else: it writes no file, prints nothing
 * and reads no storage.
 */
import { INVENTORY_PATHS } from "../data/inventory.js";
import type { DataClass, InventoryPath } from "../data/inventory.js";
import type { BackupScope } from "../data/backup.js";
import type { Board, Routine } from "../core/types.js";

/** The kinds of export the app offers. */
export type ExportKind = "board" | "routine" | "backup";
const DATA_CLASS_LABEL: Record<DataClass, string> = {
  "user-data": "Benutzerdaten",
  settings: "Einstellungen",
  backup: "Sicherung",
  cache: "Zwischenspeicher",
  session: "Sitzung",
};

const DATA_CLASS_SENTENCE: Record<DataClass, string> = {
  "user-data": "Es sind Ihre eigenen Daten (Benutzerdaten).",
  settings: "Es sind die Einstellungen dieser Installation.",
  backup: "Es ist eine Sicherung, die Sie selbst erzeugt haben (Datentyp Sicherung).",
  cache: "Es sind nachgebaute App-Daten (Datentyp Zwischenspeicher).",
  session: "Es sind Daten der laufenden Sitzung.",
};

const RETENTION_SENTENCE: Record<DataClass, string> = {
  "user-data": "Die Daten bleiben auf diesem Gerät, bis Sie sie löschen.",
  settings: "Die Einstellungen bleiben, bis Sie sie ändern.",
  backup: "Die Datei bleibt, bis Sie sie selbst löschen. Die App kann sie nicht löschen.",
  cache: "Der Zwischenspeicher wird gelöscht, wenn der Cache geleert oder die App geschlossen wird.",
  session: "Die Daten existieren nur für die laufende Sitzung.",
};

const NEVER_LEAVES = [
  "keine Live-Aussprache aus der Satzleiste",
  "kein Sprachverlauf der gesprochenen Aussagen",
  "keine Kontodaten und keine Telemetrie",
];

/** The notice shown before a file is written. */
export interface ExportNotice {
  kind: ExportKind;
  /** German headline of the notice. */
  title: string;
  /** Data class of the exported content, from the inventory. */
  dataClass: DataClass;
  /** German name of the data class. */
  dataClassLabel: string;
  /** The path of the inventory the notice is built from. */
  inventoryPath: string;
  /** Retention of that path, in the wording of the inventory. */
  inventoryRetention: string;
  /** German sentence about the retention. */
  retentionText: string;
  /** What the file contains and where the person put it. */
  contents: string;
  destination: string;
  /** What stays inside the app. */
  excludes: string[];
  text: string;
}

/** What the notice needs to know about the exported content. */
export interface ExportNoticeOptions {
  /** Where the person chose to put the file. */
  destination: string;
  /** The exported board, routine or backup. */
  board?: Board;
  routine?: Routine;
  backup?: BackupDescription;
}

/** Description of an exported backup file. */
export interface BackupDescription {
  scope: BackupScope;
  name: string;
  counts: { boards: number; routines: number; packs: number; settings: number };
}

/** The notice shown before something is printed. */
export interface PrintNotice {
  title: string;
  /** Data class of the printed content. */
  dataClass: DataClass;
  dataClassLabel: string;
  /** What reaches the paper and where it goes. */
  contents: string;
  destination: string;
  /** German sentence about the paper. */
  retentionText: string;
  text: string;
}

/** What the print notice needs to know. */
export interface PrintNoticeOptions {
  /** The printed board or routine. */
  board?: Board;
  routine?: Routine;
  /** Where the print goes; a default text is used when it is absent. */
  destination?: string;
}

/** The notice shown after the offline preparation. */
export interface OfflineNotice {
  title: string;
  /** Data class of the cached shell. */
  cachedDataClass: DataClass;
  cachedDataClassLabel: string;
  /** Data class of the data that stays in the page. */
  localDataClass: DataClass;
  localDataClassLabel: string;
  /** True when the application shell is in the cache. */
  shellCached: boolean;
  /** Always false: the board data is never copied into the cache. */
  boardDataCached: boolean;
  /** What the cache holds and where the board data stays. */
  contents: string;
  localStorageText: string;
  /** German sentence about the retention of the cache. */
  retentionText: string;
  text: string;
}

/**
 * Builds the notice of an export. The notice names the data class of the
 * content, the content of the file and the place the person chose, so
 * nothing leaves the app unnoticed.
 */
export function exportNotice(kind: ExportKind, options: ExportNoticeOptions): ExportNotice {
  const inventoryPath = inventoryPathFor(kind);
  const dataClass = inventoryPath.dataClass;
  const contents = contentsText(kind, options);
  const title = titleText(kind, options);
  const destination = destinationText(options.destination);
  const excludes = [...NEVER_LEAVES];
  const retentionText = RETENTION_SENTENCE[dataClass];
  const lines = [title, contents, DATA_CLASS_SENTENCE[dataClass], retentionText, destination];
  lines.push("Die Datei bleibt auf Ihrem Gerät, bis Sie sie löschen.");
  for (const entry of excludes) {
    lines.push(`In der Datei steht ${entry}.`);
  }
  return {
    kind,
    title,
    dataClass,
    dataClassLabel: DATA_CLASS_LABEL[dataClass],
    inventoryPath: inventoryPath.path,
    inventoryRetention: inventoryPath.retention,
    retentionText,
    contents,
    destination,
    excludes,
    text: lines.join("\n"),
  };
}

/**
 * Builds the notice of a print. The paper leaves the app and stays outside of
 * it: the app can neither delete nor recall it.
 */
export function printNotice(options: PrintNoticeOptions): PrintNotice {
  const contents = printContents(options);
  const destination = options.destination ?? "an den Drucker, den Sie im Druckdialog auswählen";
  const retentionText =
    "Das Papier liegt danach außerhalb der App. Die App kann es nicht löschen. " +
    "Wenn Sie den Ausdruck nicht behalten wollen, entsorgen Sie das Papier selbst.";
  const title = "Drucken: Diese Inhalte kommen auf das Papier.";
  const text = [
    title,
    contents,
    DATA_CLASS_SENTENCE["user-data"],
    retentionText,
    `Der Druckauftrag geht ${destination}.`,
  ].join("\n");
  return {
    title,
    dataClass: "user-data",
    dataClassLabel: DATA_CLASS_LABEL["user-data"],
    contents,
    destination,
    retentionText,
    text,
  };
}

/**
 * Builds the notice of the offline preparation. Only the application shell
 * is cached; the board data stays in the local storage of the page.
 */
export function offlinePreparationNotice(options: { shellCached?: boolean } = {}): OfflineNotice {
  const shellCached = options.shellCached === true;
  const contents =
    "Nur die Anwendung selbst wird zwischengespeichert: die Startseite und das Programm. Sonst nichts.";
  const localStorageText =
    "Ihre Tafeln, Routinen und Symbolpakete bleiben im lokalen Speicher der Seite. " +
    "Sie werden nicht in den Zwischenspeicher kopiert und nicht an ein anderes Gerät gesendet.";
  const retentionText = RETENTION_SENTENCE.cache;
  const title = "Offline-Vorbereitung: Nur die Anwendung wird zwischengespeichert.";
  const text = [
    title,
    contents,
    localStorageText,
    retentionText,
    shellCached
      ? "Die Anwendung ist jetzt ohne Netzwerk verfügbar."
      : "Die Anwendung ist noch nicht ohne Netzwerk verfügbar.",
  ].join("\n");
  return {
    title,
    cachedDataClass: "cache",
    cachedDataClassLabel: DATA_CLASS_LABEL.cache,
    localDataClass: "user-data",
    localDataClassLabel: DATA_CLASS_LABEL["user-data"],
    shellCached,
    boardDataCached: false,
    contents,
    localStorageText,
    retentionText,
    text,
  };
}

/** The path of the inventory that describes the exported content. */
function inventoryPathFor(kind: ExportKind): InventoryPath {
  const name = kind === "board" ? "board" : kind === "routine" ? "tile-speech-text" : "backup";
  const found = INVENTORY_PATHS.find((entry) => entry.path === name);
  if (found === undefined) {
    throw new Error(`the inventory has no path "${name}"`);
  }
  return found;
}

/** German headline of the export notice. */
function titleText(kind: ExportKind, options: ExportNoticeOptions): string {
  if (kind === "board") {
    return `Tafel exportieren: ${options.board?.title ?? "ohne Titel"}`;
  }
  if (kind === "routine") {
    return `Routine exportieren: ${options.routine?.title ?? "ohne Titel"}`;
  }
  return `Sicherung exportieren: ${options.backup?.name ?? "ohne Namen"}`;
}

/** German sentence that names the content of the file. */
function contentsText(kind: ExportKind, options: ExportNoticeOptions): string {
  if (kind === "board") {
    const board = options.board;
    const tiles = board?.tiles.length ?? 0;
    return `Die Datei enthält die Tafel „${board?.title ?? "ohne Titel"}“ mit ` +
      `${tiles} ${tiles === 1 ? "Feld" : "Feldern"}, den Sprachtexten und den Verweisen auf die Symbole.`;
  }
  if (kind === "routine") {
    const routine = options.routine;
    const steps = routine?.steps.length ?? 0;
    return `Die Datei enthält die Routine „${routine?.title ?? "ohne Titel"}“ mit ` +
      `${steps} ${steps === 1 ? "Schritt" : "Schritten"} und den zugehörigen Sprachtexten. ` +
      "Die Symbole stehen als Text in der Datei und werden als Bild eingebettet.";
  }
  const counts = options.backup?.counts;
  const boards = counts?.boards ?? 0;
  const routines = counts?.routines ?? 0;
  const packs = counts?.packs ?? 0;
  const settings = counts?.settings === 1 ? "die Einstellungen" : "keine Einstellungen";
  return `Die Datei enthält ${boards} ${boards === 1 ? "Tafel" : "Tafeln"}, ` +
    `${routines} ${routines === 1 ? "Routine" : "Routinen"}, ` +
    `${packs} ${packs === 1 ? "Symbolpaket" : "Symbolpakete"} und ${settings}.`;
}

/** German sentence about the place the person chose. */
function destinationText(destination: string): string {
  return `Sie haben festgelegt, dass die Datei hier gespeichert wird: ${destination}`;
}

/** German sentence that names the content that reaches the paper. */
function printContents(options: PrintNoticeOptions): string {
  if (options.routine !== undefined) {
    const steps = options.routine.steps.length;
    return `Auf das Papier kommen die Routine „${options.routine.title}“ mit ` +
      `${steps} ${steps === 1 ? "Schritt" : "Schritten"} und den zugehörigen Sprachtexten.`;
  }
  if (options.board !== undefined) {
    const tiles = options.board.tiles.length;
    return `Auf das Papier kommen die Tafel „${options.board.title}“ mit ` +
      `${tiles} ${tiles === 1 ? "Feld" : "Feldern"}: ` +
      "die Beschriftung und der Sprachtext jedes Feldes, ohne Symbole.";
  }
  return "Auf das Papier kommt der aktuell sichtbare Inhalt des Boards.";
}
