/**
 * The settings of the running session (LOC-03).
 *
 * Some values belong to one session only, for example the file format of a
 * symbol picture that is saved right now. They are never written to the
 * storage, so they are gone when the app is closed. Every other setting
 * lives in the state and is written with it.
 */

/** The file formats a symbol picture can be saved in (SYM-01). */
export type SymbolFileFormat = "svg" | "png";

/** The values that belong to one session only. */
export interface SessionSettings {
  /** The file format a symbol picture is saved in. */
  symbolFormat: SymbolFileFormat;
  /** True when the header of the page is hidden (D-032). */
  quietHeader: boolean;
}

/** The values a session starts with. */
export const DEFAULT_SESSION_SETTINGS: SessionSettings = { symbolFormat: "svg", quietHeader: false };

let current: SessionSettings = { ...DEFAULT_SESSION_SETTINGS };

/** The settings of the running session. */
export function sessionSettings(): SessionSettings {
  return current;
}

/** Changes the file format of the session; nothing is written to the storage. */
export function setSessionFormat(format: SymbolFileFormat): void {
  current = { ...current, symbolFormat: format };
}

/**
 * Hides or shows the header of the page (D-032).
 *
 * The value belongs to the session and is never written, so a shared device
 * does not stay in the quiet mode after the session is over (LOC-03).
 */
export function setQuietHeader(hidden: boolean): void {
  current = { ...current, quietHeader: hidden };
}

/** Puts the session back to its start values. */
export function resetSessionSettings(): void {
  current = { ...DEFAULT_SESSION_SETTINGS };
}
