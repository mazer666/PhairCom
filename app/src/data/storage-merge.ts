/**
 * The merge of two versions of the local state (LOC-03).
 *
 * A second tab can change the installation while the first one works. When
 * the first one saves, the storage compares three versions of the state:
 *
 * - the base is what the application read when it started,
 * - the own version is what it wants to write,
 * - the stored version is what the device holds in the meantime.
 *
 * A record that only one side changed is taken from that side, so both saves
 * survive. A record that both sides changed differently cannot be merged:
 * the name of the record is reported and the person decides (LOC-03).
 *
 * The module is pure: no DOM, no storage, no network.
 */

import type { AppState, ConflictingRecord, Preferences } from "../core/types.js";

/** What the merge needs to know. */
export interface MergeInput {
  /** The state the application read; null when it never read one. */
  base: AppState | null;
  /** The state the application wants to write. */
  own: AppState;
  /** The state that is stored on the device. */
  stored: AppState;
}

/** The two outcomes of a merge. */
export type MergeOutcome =
  | { kind: "merged"; state: AppState }
  | { kind: "conflict"; records: ConflictingRecord[] };

/** A record of the state, as the merge handles it. */
interface MergeRecord {
  id: string;
  title?: string;
}

/** The result of merging one list of records. */
interface ListOutcome<T> {
  merged: T[];
  conflicts: ConflictingRecord[];
}

/**
 * The text of a value with sorted keys.
 *
 * Two equal records compare equal, whatever order their keys have.
 */
function stableText(value: unknown): string {
  return JSON.stringify(value, (_key, entry: unknown) => {
    if (entry === null || typeof entry !== "object" || Array.isArray(entry)) {
      return entry;
    }
    const source = entry as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(source).sort()) {
      sorted[key] = source[key];
    }
    return sorted;
  });
}

/** True when two values hold the same content. */
function sameValue(left: unknown, right: unknown): boolean {
  return stableText(left) === stableText(right);
}

/** The record with the given id, or undefined. */
function findRecord<T extends MergeRecord>(list: T[] | null, id: string): T | undefined {
  return list?.find((entry) => entry.id === id);
}

/** The ids of both sides: the own ones first, then the ones only the device has. */
function recordIds(own: MergeRecord[], stored: MergeRecord[]): string[] {
  const ownIds = own.map((entry) => entry.id);
  const storedIds = stored
    .filter((entry) => !ownIds.includes(entry.id))
    .map((entry) => entry.id);
  return [...ownIds, ...storedIds];
}

/**
 * The name a person sees for a record.
 *
 * The name of the version that was read comes first: it names the record
 * that both sides worked on, even when both sides changed the name.
 */
function titleOf(before: MergeRecord | undefined, mine: MergeRecord | undefined, theirs: MergeRecord | undefined, id: string): string {
  return before?.title ?? mine?.title ?? theirs?.title ?? id;
}

/**
 * Merges one list of records.
 *
 * The order of the own list is kept, and the records that only the device
 * has are added at the end, so that the first board stays the home board.
 */
function mergeList<T extends MergeRecord>(
  kind: ConflictingRecord["kind"],
  base: T[] | null,
  own: T[],
  stored: T[],
): ListOutcome<T> {
  const merged: T[] = [];
  const conflicts: ConflictingRecord[] = [];
  for (const id of recordIds(own, stored)) {
    const before = findRecord(base, id);
    const mine = findRecord(own, id);
    const theirs = findRecord(stored, id);
    const outcome = chooseRecord(before, mine, theirs, base !== null);
    if (outcome.kind === "conflict") {
      conflicts.push({ kind, id, title: titleOf(before, mine, theirs, id) });
      continue;
    }
    if (outcome.record !== undefined) {
      merged.push(outcome.record);
    }
  }
  return { merged, conflicts };
}

/** Chooses the record of a list for one id. */
function chooseRecord<T extends MergeRecord>(
  before: T | undefined,
  mine: T | undefined,
  theirs: T | undefined,
  baseKnown: boolean,
): { kind: "ok"; record: T | undefined } | { kind: "conflict" } {
  if (!baseKnown) {
    return chooseWithoutBase(mine, theirs);
  }
  const mineChanged = !sameValue(before, mine);
  const theirsChanged = !sameValue(before, theirs);
  if (mineChanged && theirsChanged && !sameValue(mine, theirs)) {
    return { kind: "conflict" };
  }
  if (mineChanged) {
    return { kind: "ok", record: mine };
  }
  if (theirsChanged) {
    return { kind: "ok", record: theirs };
  }
  return { kind: "ok", record: mine ?? theirs ?? before };
}

/**
 * Chooses a record without the version that was read.
 *
 * The revision of a record counts the deliberate changes of it. The side
 * with the higher revision changed the record later and keeps it. Two
 * records with the same revision and different content were changed on both
 * sides: that needs the decision of the person (LOC-03).
 */
function chooseWithoutBase<T extends MergeRecord & { revision?: number }>(
  mine: T | undefined,
  theirs: T | undefined,
): { kind: "ok"; record: T | undefined } | { kind: "conflict" } {
  if (sameValue(mine, theirs)) {
    return { kind: "ok", record: mine };
  }
  const myRevision = mine?.revision;
  const theirRevision = theirs?.revision;
  if (typeof myRevision === "number" && typeof theirRevision === "number") {
    if (myRevision > theirRevision) {
      return { kind: "ok", record: mine };
    }
    if (theirRevision > myRevision) {
      return { kind: "ok", record: theirs };
    }
  }
  return { kind: "conflict" };
}

/** Merges the settings; they are one record of their own. */
function mergeSettings(
  base: Preferences | null,
  own: Preferences,
  stored: Preferences,
): { preferences: Preferences; conflicts: ConflictingRecord[] } {
  if (base === null) {
    const equal = sameValue(own, stored);
    return {
      preferences: own,
      conflicts: equal ? [] : [{ kind: "settings", id: "preferences", title: "" }],
    };
  }
  const ownChanged = !sameValue(base, own);
  const storedChanged = !sameValue(base, stored);
  if (ownChanged && storedChanged && !sameValue(own, stored)) {
    return { preferences: own, conflicts: [{ kind: "settings", id: "preferences", title: "" }] };
  }
  return { preferences: ownChanged ? own : storedChanged ? stored : own, conflicts: [] };
}

/**
 * Merges the own state with the stored one.
 *
 * The result carries the records of both sides, as long as no record was
 * changed differently on both sides.
 */
export function mergeStates(input: MergeInput): MergeOutcome {
  const base = input.base;
  const boards = mergeList("board", base?.boards ?? null, input.own.boards, input.stored.boards);
  const routines = mergeList("routine", base?.routines ?? null, input.own.routines, input.stored.routines);
  const packs = mergeList("pack", base?.packs ?? null, input.own.packs, input.stored.packs);
  const settings = mergeSettings(base?.preferences ?? null, input.own.preferences, input.stored.preferences);
  const records = [...boards.conflicts, ...routines.conflicts, ...packs.conflicts, ...settings.conflicts];
  if (records.length > 0) {
    return { kind: "conflict", records };
  }
  return {
    kind: "merged",
    state: {
      boards: boards.merged,
      routines: routines.merged,
      packs: packs.merged,
      preferences: settings.preferences,
      revision: input.stored.revision,
    },
  };
}
