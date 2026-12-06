/**
 * Version of the local data (REL-07).
 *
 * The version belongs to the format of the stored data, not to the build of
 * the application. A profile that was written by a newer version of the app
 * carries a higher number, and this version of the app must not read it and
 * must not overwrite it: the condition is named and the person decides.
 *
 * Plain data: no DOM, no storage, no network.
 */

/** The version of the data that this version of the app writes. */
export const STATE_SCHEMA_VERSION = 1;

/**
 * Compares two versions of the data.
 *
 * Returns a negative number when the first version is older, zero when both
 * are the same and a positive number when the first version is newer.
 */
export function compareSchemaVersions(left: number, right: number): number {
  if (left === right) {
    return 0;
  }
  return left < right ? -1 : 1;
}

/**
 * True when the stored data comes from a newer version of the app.
 *
 * Only a newer version is a problem: an older payload is read and migrated
 * by the app that reads it.
 */
export function isNewerVersion(stored: number, supported: number): boolean {
  return compareSchemaVersions(stored, supported) > 0;
}
