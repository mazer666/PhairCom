/**
 * The payload of the local state (REL-07).
 *
 * The payload carries the version of the data, so a profile that was written
 * by a newer version of the app can be recognised before it is read. Three
 * outcomes are possible:
 *
 * - "ok": the payload belongs to this version and can be read.
 * - "newer": the payload belongs to a newer version. It is never read and
 *   never overwritten; the app starts with the pilot board and names the
 *   condition (REL-07).
 * - "broken": the payload is not a state at all, so the recovery of the last
 *   valid snapshot applies (LOC-03).
 *
 * Plain data: no DOM, no storage, no network.
 */

import type { AppState, Board, Routine, SymbolPack } from "../core/types.js";
import { STATE_SCHEMA_VERSION } from "./schema.js";

/** The stored content of the profile. */
export interface StatePayload {
  /** The version of the data format. */
  version: number;
  /**
   * The revision of the state, as the installation counts it.
   *
   * It increases with every write. The storage compares it with the revision
   * the application read, so that a second tab cannot overwrite newer data
   * without a decision of the person (LOC-03).
   */
  revision: number;
  boards: Board[];
  routines: Routine[];
  packs: SymbolPack[];
}

/** The three outcomes of reading a payload. */
export type PayloadOutcome =
  | { kind: "ok"; payload: StatePayload }
  | { kind: "newer"; version: number }
  | { kind: "broken" };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isItemList(value: unknown): value is Array<Record<string, unknown>> {
  return Array.isArray(value) && value.every((item) => isRecord(item) && typeof item.id === "string");
}

/**
 * True when a state has the three lists the profile needs.
 *
 * The check runs before every write, so an incomplete state is never written
 * and the last valid board stays (LOC-03).
 */
export function hasStateShape(state: AppState): boolean {
  return (
    isItemList(state.boards) &&
    isItemList(state.routines) &&
    isItemList(state.packs)
  );
}

/**
 * Builds the payload of a state.
 *
 * The version belongs to the data format, the revision to the installation.
 * A state without a revision is written with the first one, so that data of
 * an older format is migrated with the next write (REL-07).
 */
export function buildStatePayload(state: AppState, revision: number = 0): string {
  const payload: StatePayload = {
    version: STATE_SCHEMA_VERSION,
    revision: Math.max(0, Math.floor(revision)),
    boards: state.boards,
    routines: state.routines,
    packs: state.packs,
  };
  return JSON.stringify(payload);
}

/**
 * Reads a payload.
 *
 * A payload without a version comes from a profile of the first format and
 * counts as the current one, because the fields of that format are still
 * read the same way.
 */
export function parseStatePayload(raw: string): PayloadOutcome {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { kind: "broken" };
  }
  if (!isRecord(parsed)) {
    return { kind: "broken" };
  }
  const version = parsed["version"];
  if (typeof version === "number" && version > STATE_SCHEMA_VERSION) {
    return { kind: "newer", version };
  }
  const { boards, routines, packs } = parsed;
  if (!isItemList(boards) || !isItemList(routines) || !isItemList(packs)) {
    return { kind: "broken" };
  }
  return {
    kind: "ok",
    payload: {
      version: STATE_SCHEMA_VERSION,
      revision: revisionOf(parsed["revision"]),
      boards: boards as unknown as Board[],
      routines: routines as unknown as Routine[],
      packs: packs as unknown as SymbolPack[],
    },
  };
}

/**
 * The revision of a stored payload.
 *
 * Data of an older format carries no revision and counts as the first one,
 * so that it is migrated with the next write (REL-07).
 */
export function revisionOf(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    return 0;
  }
  return Math.floor(value);
}

/**
 * The version of a stored payload, or null when there is none.
 *
 * A payload of a newer version reports its own version, so the interface can
 * name it.
 */
export function payloadVersion(raw: string | null): number | null {
  if (raw === null) {
    return null;
  }
  const outcome = parseStatePayload(raw);
  if (outcome.kind === "ok") {
    return outcome.payload.version;
  }
  return outcome.kind === "newer" ? outcome.version : null;
}
