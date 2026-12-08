/**
 * PhairCom domain model (M1, browser-first pilot profile).
 *
 * Pure model: no platform APIs, no storage, no DOM. Every adapter receives
 * these types and never rewrites them, so the browser profile and a later
 * native shell share one identity for boards, slots, routines and symbols
 * (PLT-01, PLT-02, PLT-03, REL-08).
 */

/** Identifier and version of the local exchange format (INT-01, INT-03). */
export const NATIVE_FORMAT_ID = "phaircom.native";
export const NATIVE_FORMAT_VERSION = 1;

/** Identifier and version of the local backup envelope (LOC-01, LOC-02). */
export const BACKUP_FORMAT_ID = "phaircom.backup";
export const BACKUP_FORMAT_VERSION = 1;

export const LOCALES = ["de-AT", "en", "fr", "it", "es"] as const;
export type Locale = (typeof LOCALES)[number];

export const THEMES = ["hell", "dunkel", "leinen-petrol", "graphit-kobalt", "kontrast-plus"] as const;
export type ThemeId = (typeof THEMES)[number];

/**
 * The lifecycle of a routine or a board (EDU-04).
 *
 * A routine is a draft while it is written, active while it is in use and
 * discarded when the person removes it. A discarded copy keeps its record
 * but is no longer offered.
 */
export type Lifecycle = "draft" | "active" | "discarded";

/** The states of the lifecycle, in the order in which they are reached. */
export const LIFECYCLES: readonly Lifecycle[] = ["draft", "active", "discarded"];

/** Reference to an artwork variant; the concept id stays stable across revisions (SYM-01, SYM-03). */
export interface ArtworkRef {
  id: string;
  version: string;
}

/** A cell on a board. The slot id never changes, so positions stay stable (COM-02). */
export interface Tile {
  id: string;
  label: string;
  speechText?: string;
  artwork?: ArtworkRef;
  /** Id of the board opened when the tile is activated; absent for a plain utterance. */
  destinationBoardId?: string;
  hidden?: boolean;
  position: { row: number; column: number };
}

export interface Board {
  id: string;
  title: string;
  locale: Locale;
  columns: number;
  rows: number;
  tiles: Tile[];
  /** Increases on every deliberate change; used to detect a stale write (COM-02, EDU-04). */
  revision: number;
  /** The state of the board in its lifecycle (EDU-04). */
  status?: Lifecycle;
}

export interface RoutineStep {
  id: string;
  text: string;
  artwork?: ArtworkRef;
}

export interface Routine {
  id: string;
  title: string;
  locale: Locale;
  steps: RoutineStep[];
  revision: number;
  /** The state of the routine in its lifecycle (EDU-04). */
  status?: Lifecycle;
}

/** One symbol concept of a pack; provenance and review state travel with it (SYM-01, SEC-01). */
export interface Concept {
  id: string;
  label: string;
  speechText?: string;
  searchVariants?: string[];
  artwork?: ArtworkRef;
  license?: string;
  provenance?: string;
  reviewStatus?: "draft" | "reviewed" | "approved" | "blocked";
}

export interface SymbolPack {
  id: string;
  version: string;
  locale: Locale;
  concepts: Concept[];
}

/** The style of the symbol drawings the board and the print show (SYM-01). */
export type SymbolStyle = "fill" | "outline";

/** The size of the symbol drawings on the board (SYM-01, ACC-01). */
export type SymbolSize = "small" | "medium" | "large";

/** The font size of the print preview (EDU-05). */
export type PrintFontSize = "small" | "medium" | "large";

/**
 * User settings. Interface language, content language and voice stay separate (LAN-01).
 *
 * The settings that a person wants to keep are part of the state and are
 * written with it. A setting that belongs to one session only lives in the
 * session of the interface and is gone when the app is closed (LOC-03).
 */
export interface Preferences {
  locale: Locale;
  contentLocale: Locale;
  theme: ThemeId;
  speechVoiceUri?: string;
  protectedEditor: boolean;
  /** The style of the symbol drawings; the filled style is the default. */
  symbolStyle?: SymbolStyle;
  /** The size of the symbol drawings on the board. */
  symbolSize?: SymbolSize;
  /** The font size of the print preview. */
  printFontSize?: PrintFontSize;
  /** Larger buttons and tiles, for people who need them (ACC-01). */
  largeTargets?: boolean;
  /** The speed of the spoken text, from 0.5 to 1.5 (AUD-01). */
  speechRate?: number;
  /** Whether the keyboard shortcuts are active. */
  keyboardShortcuts?: boolean;
  /** The key of every action; the default is used for the ones that are not set (D-024). */
  shortcuts?: Readonly<Record<string, string>>;
}

export interface AppState {
  boards: Board[];
  routines: Routine[];
  packs: SymbolPack[];
  preferences: Preferences;
  /**
   * The revision of the stored state, as the application knows it.
   *
   * The revision increases with every write of the installation. It is the
   * number the storage compares with the revision on the device, so that a
   * second tab cannot overwrite newer data without a decision of the person
   * (LOC-03). A state without a revision comes from an older format and
   * counts as the first one.
   */
  revision?: number;
}

/**
 * The kinds of records the local state is made of.
 *
 * A record is the smallest part that two tabs can change on their own.
 */
export type RecordKind = "board" | "routine" | "pack" | "settings";

/** One record that two tabs changed differently (LOC-03). */
export interface ConflictingRecord {
  /** The kind of the record. */
  kind: RecordKind;
  /** The id of the record; the settings use "preferences". */
  id: string;
  /** The name a person sees, for example the title of a board. */
  title: string;
}

/**
 * The condition that stops a write, because the device holds newer data.
 *
 * The write is never silently overwritten: the application reports the
 * condition and the person decides what happens (LOC-03).
 */
export interface WriteConflict {
  /** The revision the application believes it is writing. */
  ownRevision: number;
  /** The revision that is stored on the device. */
  storedRevision: number;
  /** The records that both sides changed differently. */
  records: ConflictingRecord[];
}

/** The four core utterances every pilot board keeps reachable (COM-01, BIC-AC-01). */
export const CORE_UTTERANCES = ["Nein", "Stopp", "Hilfe", "Pause"] as const;
export type CoreUtterance = (typeof CORE_UTTERANCES)[number];

/** Grid of the pilot board: four by four, stable slot ids (COM-02). */
export const PILOT_GRID = { columns: 4, rows: 4 } as const;
