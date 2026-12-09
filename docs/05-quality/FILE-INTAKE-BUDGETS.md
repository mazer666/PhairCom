# File intake budgets (INT-03, LOC-03)

The budgets of the files that come in and of the files that go out are named
in one place: `app/src/ui/file-budgets.ts`. Every path that reads a file
checks the size of the file against the budget of the path **before** the
content is read, so a file that is too large is refused with a named reason
and the memory of the device is never filled with it.

The budgets are consistent with the limits of the formats behind them and
never weaker than those. The limits of the container reader
(`app/src/exchange/obf/zip.ts`) are **not** weakened by this work.

## The budgets of the paths that read a file

| Path | Module | Budget | Limit of the format behind it |
| --- | --- | --- | --- |
| Backup import | `FILE_BUDGETS.backup` | 8 MiB (8 388 608 bytes) | none; the budget is the only limit of the path |
| Native package import | `FILE_BUDGETS.nativePackage` | 4 MiB (4 194 304 bytes) | payload limit 2 MiB (`NATIVE_MAX_PAYLOAD_BYTES`) |
| OBF file / OBZ package import | `FILE_BUDGETS.obzPackage` | 8 MiB (8 388 608 bytes) | package limit 8 MiB (`OBF_MAX_PACKAGE_BYTES`) |

Why these numbers:

- The door of the native package is wider than the payload limit of the
  format, so the check of the format still runs and names its own reason
  (`Der Inhalt ist groesser als die erlaubten 2097152 Bytes.`). The budget
  is therefore never the reason for a package that the format refuses.
- The door of the OBF file and the OBZ package uses the package limit of the
  reader itself, so the two numbers cannot drift apart.
- The backup carries the whole installation in one file, so its budget is
  four times the payload limit of one native package.

## The limits that stay where they are

The container reader keeps its own limits, and the intake does not replace
them:

| Limit | Value | Module |
| --- | --- | --- |
| Number of entries of a container | 512 | `ZIP_LIMITS.maxEntries` |
| Size of one entry after unpacking | 8 MiB | `ZIP_LIMITS.maxEntryBytes` |
| Total size of a container | 24 MiB | `ZIP_LIMITS.maxTotalBytes` |
| Number of documents in a package | 64 | `OBF_MAX_DOCUMENTS` |
| Payload of a native package | 2 MiB | `NATIVE_MAX_PAYLOAD_BYTES` |

## The files that go out

A file that the application writes stays inside the limits of the reader, so
that it can be read back by the application itself:

- The OBF file and the OBZ package: the number of entries and the total size
  stay inside `ZIP_LIMITS` (`app/src/exchange/obf/export.ts`). A file over
  the limit is not written at all; the notice names the reason.
- The Word file: the pictures of the steps together stay below 8 MiB
  (`EXPORT_MAX_PICTURE_BYTES`).

## How a read runs

1. The size of the file is compared with the budget of the path. A file
   above the budget is refused with a named reason, before a byte is read.
2. The file is read in pieces of 64 KiB. The pieces are counted, so a file
   that lies about its size is refused while it is read.
3. Between the pieces the reader gives the interface the turn, so the board
   stays usable while a file is read (the four core cells answer at any
   moment).
4. The read can be stopped: the escape key and the button `cancel-intake`
   of the interface stop it. A stopped read changes nothing at all.

The texts a person reads come from the catalogue of the interface, in
de-AT and in English: `intake.reading`, `intake.tooLarge`,
`intake.limit`, `intake.size`, `intake.cancelled`,
`intake.unreadable`, `intake.exportTooLarge` and `button.cancelIntake`.

## The checks

- Unit tests (`app/tests/ui/file-intake.test.ts`,
  `app/tests/ui/file-import-budget.test.ts`): a file above the budget of
  every path is refused with a named reason, a file below the budget is
  read, a file that lies about its size is refused while it is read, and a
  read can be stopped.
- Browser checks (`app/e2e/checks-file-intake.mjs`, registered in
  `app/e2e/run-smoke.mjs`): a file above the budget of every path is
  refused, a file just below the budget is read and the format names the
  reason, the board keeps its cells and stays usable after a refusal and
  after a cancel, the board answers while a file is read, and an import with
  a full storage names the reason.

## Not run

- The behaviour on a real device with a real large file: **NOT RUN**. The
  sandbox has no device; the browser checks ran in Chromium on Linux with
  synthetic files.
- The memory pressure of a device: **NOT RUN**. The sandbox has no device.
  The checks cover a full storage in the browser, not a device under memory
  pressure.
