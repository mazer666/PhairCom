/**
 * Local persistence for the pilot profile (LOC-01, LOC-03).
 *
 * This module is the public surface of the storage. The adapter lives in
 * `storage-adapter.ts`, the write protocol in `storage-write.ts`, the
 * settings in `storage-preferences.ts`, the user visible texts in
 * `storage-messages.ts` and the conditions in `storage-notices.ts`.
 *
 * The class never touches a platform API: it receives a KeyValueStore and
 * writes strings to it. The browser adapter that really uses localStorage
 * belongs to a later work package, so the domain stays testable.
 *
 * Write protocol (LOC-03): the new state goes into a temporary key first,
 * the previous valid state is copied into a snapshot key and only then the
 * main key is replaced. An interruption leaves the previous valid board
 * startable and never stores a partial state as valid.
 *
 * The payload carries the version of the data. A payload of a newer version
 * is never read and never overwritten; the condition is named and the person
 * decides (REL-07).
 *
 * User visible messages are German (default locale de-AT). */
export { DEFAULT_PREFERENCES } from "./storage-preferences.js";
export { isQuotaError } from "./storage-quota.js";
export { LocalStateStorage } from "./storage-adapter.js";
export { mergeStates } from "./storage-merge.js";
export type { MergeInput, MergeOutcome } from "./storage-merge.js";
export { compareRevisions, isNewerRevision, nextRevision } from "./storage-revision.js";
export type {
  ClearOptions,
  LocalStateStorageOptions,
  ResetOptions,
  StorageNotice,
  StorageNoticeCode,
} from "./storage-notices.js";
