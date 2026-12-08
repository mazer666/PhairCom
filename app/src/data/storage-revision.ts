/**
 * The revision of the local state (LOC-03).
 *
 * The installation counts its writes: every write carries the number of the
 * revision it creates. The storage compares the revision of the device with
 * the revision the application read, so that a second tab cannot overwrite
 * newer data without a decision of the person.
 *
 * Plain data: no DOM, no storage, no network.
 */

/** The revision of the first write of an installation. */
export const FIRST_REVISION = 1;

/** The revision of data that comes from an older format without a revision. */
export const LEGACY_REVISION = 0;

/**
 * Compares two revisions.
 *
 * Returns a negative number when the first one is older, zero when both are
 * the same and a positive number when the first one is newer.
 */
export function compareRevisions(left: number, right: number): number {
  if (left === right) {
    return 0;
  }
  return left < right ? -1 : 1;
}

/** True when the device holds a newer revision than the application knows. */
export function isNewerRevision(stored: number, own: number): boolean {
  return compareRevisions(stored, own) > 0;
}

/**
 * The revision of the next write.
 *
 * The write always moves forward, also when the device was set back by
 * another tab: a revision that goes back would hide a newer state.
 */
export function nextRevision(own: number, stored: number): number {
  return Math.max(own, stored) + 1;
}
