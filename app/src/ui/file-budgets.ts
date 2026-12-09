/**
 * The budgets of the files that come in and of the files that go out
 * (INT-03, LOC-03).
 *
 * Every path that reads a file has a budget: the largest file the path may
 * read. The size of the file is checked before the content is read, so a
 * file that is too large is refused with a named reason and the memory of
 * the device is never filled with it (INT-03).
 *
 * The budgets are consistent with the limits of the formats behind them and
 * never weaker than those:
 * - The native package: the budget is twice the payload limit of the
 *   format (NATIVE_MAX_PAYLOAD_BYTES), so the check of the format still
 *   runs and names its own reason.
 * - The OBF file or the OBZ package: the budget is the package limit of the
 *   reader (OBF_MAX_PACKAGE_BYTES). The reader keeps its own limits for the
 *   number of entries, the size of one entry and the total size of the
 *   container (ZIP_LIMITS); none of them is weakened here.
 * - The backup: the whole installation in one file. The format names no
 *   limit of its own, so the budget of the path is the only limit.
 * - The written files: a file that the application writes stays inside the
 *   limits of the reader, so that it can be read back (INT-02).
 *
 * The limits of the container are not weakened by this module; they stay
 * where they are and are checked by the reader itself.
 */

import { OBF_MAX_PACKAGE_BYTES } from "../exchange/obf/import.js";
import { NATIVE_MAX_PAYLOAD_BYTES } from "../exchange/validate.js";

/** The path that reads a file. */
export type FileBudgetId = "backup" | "nativePackage" | "obzPackage";

/** One budget of the file intake. */
export interface FileBudget {
  /** The name of the path, for the message of a refusal. */
  readonly id: FileBudgetId;
  /** The largest file the path may read, in bytes. */
  readonly maxBytes: number;
  /** The limit of the format behind the path; null when the format names none. */
  readonly formatMaxBytes: number | null;
}

/** One kibibyte in bytes. */
const KIB = 1024;

/** One mebibyte in bytes. */
const MIB = 1024 * KIB;

/**
 * The budgets of the paths that read a file.
 *
 * The budget is the door in front of the reader. The reader keeps its own
 * limits, so a file that passes the door is still checked completely.
 */
export const FILE_BUDGETS: Readonly<Record<FileBudgetId, FileBudget>> = {
  backup: {
    id: "backup",
    maxBytes: 8 * MIB,
    formatMaxBytes: null,
  },
  nativePackage: {
    id: "nativePackage",
    maxBytes: 4 * MIB,
    formatMaxBytes: NATIVE_MAX_PAYLOAD_BYTES,
  },
  obzPackage: {
    id: "obzPackage",
    maxBytes: OBF_MAX_PACKAGE_BYTES,
    formatMaxBytes: OBF_MAX_PACKAGE_BYTES,
  },
};

/** The largest total of picture bytes that goes into one Word file. */
export const EXPORT_MAX_PICTURE_BYTES = 8 * MIB;
