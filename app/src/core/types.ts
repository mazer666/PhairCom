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

/** User settings. Interface language, content language and voice stay separate (LAN-01). */
export interface Preferences {
  locale: Locale;
  contentLocale: Locale;
  theme: ThemeId;
  speechVoiceUri?: string;
  protectedEditor: boolean;
}

export interface AppState {
  boards: Board[];
  routines: Routine[];
  packs: SymbolPack[];
  preferences: Preferences;
}

/** The four core utterances every pilot board keeps reachable (COM-01, BIC-AC-01). */
export const CORE_UTTERANCES = ["Nein", "Stopp", "Hilfe", "Pause"] as const;
export type CoreUtterance = (typeof CORE_UTTERANCES)[number];

/** Grid of the pilot board: four by four, stable slot ids (COM-02). */
export const PILOT_GRID = { columns: 4, rows: 4 } as const;
