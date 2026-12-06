/**
 * The conditions the storage reports to the user (LOC-03).
 *
 * Every condition has a code, a message and, where a person can do
 * something about it, a next step. The notice callback of the adapter
 * carries them to the interface.
 */

/** The conditions the storage can report. */
export type StorageNoticeCode =
  | "interrupted-write" | "corrupt-state" | "recovered-from-snapshot"
  | "no-valid-state" | "invalid-settings" | "storage-full" | "write-failed"
  | "newer-state";

/** One condition that the user has to see. */
export interface StorageNotice {
  code: StorageNoticeCode;
  /** Message shown to the user. */
  message: string;
  /** The concrete next step the user can take. */
  nextStep?: string;
}

/** The options of the local state storage. */
export interface LocalStateStorageOptions {
  /** Prefix of every key the app owns. */
  namespace?: string;
  /** Called for every condition the user has to see (LOC-03). */
  onNotice?: (notice: StorageNotice) => void;
}

/** The options of removing the user data. */
export interface ClearOptions {
  keepBackups?: boolean; // keeps the local copies of exported backup files
}

/** The options of removing the user data and the settings. */
export interface ResetOptions {
  keepSettings?: boolean; // by default a reset removes the settings too
}
