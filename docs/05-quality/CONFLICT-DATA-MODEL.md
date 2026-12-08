# PhairCom · Write conflict between tabs and app versions

**Status:** data model, decision path and evidence of the write conflict of issue #24 (LOC-01, LOC-03, SEC-01, REL-07), 8 December 2026.

The independent audit of 8 December 2026 named the gap: the whole application state was written as one value, and the write had no check of the revision, so a second tab that changed the state in the meantime was overwritten without a word. This document describes the model that closes the gap, what it decides, what it honestly cannot decide, and which checks were really run.

## 1. The problem in one sentence

A write replaces the whole persisted state, so two tabs of the same installation can overwrite each other without noticing it.

## 2. The revision model

The persisted payload carries a revision next to the data format version.

```
{ "version": 1, "revision": 7, "boards": [...], "routines": [...], "packs": [...] }
```

- `version` belongs to the **data format** and answers the question "can this build read the data" (REL-07).
- `revision` belongs to the **installation** and answers the question "which state is newer".

The state of the application carries the revision it was read with (`AppState.revision`). The storage keeps the same number as the revision it read or wrote last. The larger of the two is the revision the write believes it is writing, so that a state without a revision (the pilot boards of a fresh installation) does not look older than it is.

Every write raises the revision by one, also when the device was set back by another tab: a revision that goes back would hide a newer state.

Data of an older format carries no revision. It counts as the first revision and is migrated with the next write, which adds the field (REL-07).

## 3. The check at the final write

Before the state is written, the adapter reads the state of the device and compares the revision of the device with the revision the application believes it is writing.

| Situation | Result |
| --- | --- |
| The device holds the same revision | The write goes through, the revision rises by one. |
| The device holds a **newer** revision | The records are merged (section 4). If that is not possible, the write is **refused** and the person decides (section 5). |
| The device holds a **newer data format** | The write is **refused**. The bytes of the newer payload are not read and not overwritten (REL-07). |
| The device holds a broken payload | The write goes through, as before. The recovery of the last valid snapshot stays the way out (LOC-03). |
| The store reports a quota error or an interruption | The write fails as before, the last valid board stays startable (LOC-03). |

The check is atomic with respect to the write: the decision is taken from the state of the device that the same write then replaces.

## 4. Independent records are merged

The state is a list of records per kind: boards, routines and symbol packs, plus the settings as one record of their own. Two tabs that change **different** records can both be right, and the merge keeps both.

The merge compares three versions of the state:

- the **base** is what the application read when it started,
- the **own** version is what it wants to write,
- the **stored** version is what the device holds in the meantime.

For every record:

| Base → own | Base → stored | Result |
| --- | --- | --- |
| unchanged | unchanged | the record stays as it is |
| changed | unchanged | the own version is taken |
| unchanged | changed | the stored version is taken |
| changed | changed, same content | the own version is taken |
| changed | changed, different content | **conflict**: the record is named, nothing is written |

A deletion is a change like every other one: a record that one side removed and the other side did not touch is removed, a record that both sides removed differently is a conflict.

The order of the own list is kept, and the records that only the device has are added at the end, so that the first board stays the home board.

### Where a real merge is not possible

- **The same record on both sides.** Two tabs that change the same board differently cannot be merged. The record is named and the person decides (section 5).
- **No base.** A tab that has never read a state has no base. Then the revision of the record decides: the side with the higher revision changed the record later and keeps it, two records with the same revision and different content are a conflict. The application removes this case: when the store is empty, the pilot boards of the fresh installation are handed to the storage as the base, so that both tabs start from the same content.
- **The settings.** They are one record. Two tabs that change the settings differently are a conflict.

## 5. The conflict path

The refusal is not a dead end: the person gets a choice, and the open draft of the editor is never lost. The bar follows the pattern of the restore decision: it names the condition, it offers the options, and nothing changes before the person decides.

| Choice | Effect |
| --- | --- |
| **Keep the data on the device** | The data on the device stays unchanged. The open draft stays in the editor, but it is not saved. |
| **Overwrite with this state** | The state of this tab is written over the newer data of the device. The named records of the device are replaced by it. |
| **Cancel** | Nothing is saved. The open draft stays open, and the question comes again at the next save. |

The texts live in the interface catalogue in German (de-AT) and English (`app/src/ui/texts-catalog-de.ts`, `app/src/ui/texts-catalog-en.ts`), the decision itself is built by `app/src/ui/conflict-preview.ts` and shown by `app/src/ui/write-conflict.ts`. The bar sits above the board, so the communication stays usable while the decision is open (COM-01).

The data layer names the condition in German (`app/src/data/storage-messages.ts`), as the other conditions of the storage do.

## 6. The paths that use the check

| Path | Behaviour |
| --- | --- |
| **Save** | The check of section 3, with the merge of section 4. |
| **Delete** of a board or a routine | A removal is a change of a record and is merged or refused like every other change. |
| **Restore** of a backup | The restore builds a new state and writes it through the same path. A restore that only adds records is merged with the newer data of the device; a restore that replaces a record the other tab also changed is a conflict. The revision travels with the state, so the restore cannot lose the check. |
| **Reset** of the installation | The removal of the data is refused when the device holds a newer revision of the same format, so that a second tab does not lose its work. A payload of a newer data format can still be reset: that is the repair path of REL-07. |
| **Migration** of data of an older format | The payload without a revision is read as the first revision and is migrated with the next write. |

## 7. Data of a newer app version

The bytes of a payload of a newer data format are never read and never overwritten by a normal write. The condition is named, the raw data can still be exported to a file and the installation can still be reset. The repair path is unchanged and is covered by the existing browser check of REL-07.

## 8. The checks that were really run

| Check | Command | Result |
| --- | --- | --- |
| Type check | `cd app && npm run typecheck` | without an error |
| Unit tests | `cd app && npm run test:unit` | **465 of 465** passed (450 before this work, 15 new) |
| Production build | `cd app && npm run build` | built, `dist-app/index.html` 234.84 kB, gzip 69.49 kB |
| Browser checks | `cd app && npm run test:browser` | **82 of 82** passed (79 before this work, 3 new) |
| Repository suite | `python3 -m unittest discover -s tests` | **64 of 64** passed |

The new unit tests are in `app/tests/data/storage-conflict.test.ts` (11) and `app/tests/ui/conflict-preview.test.ts` (4). They cover two writers with different revisions, independent records that both survive, a delete and a restore against a newer revision, the quota error, the interrupted write, the reset, the migration of an older format and the newer data format.

The new browser checks are in `app/e2e/checks-conflict.mjs` (3). They drive two tabs of one browser profile: two tabs that change different records and keep both changes after a reload, two tabs that change the same record and get the bar with the three choices while the device keeps its data, and an interrupted write in a second tab that is named while the board stays usable.

## 9. What stays open

- **Two real devices and two real installations of the app are NOT RUN.** The device path of D-009 was not executed. The checks above ran in one Chromium profile of one machine.
- The merge is exact only with a base. Without a base the revision of the record decides; a conflict in that case is detected only when both sides changed the record to the same revision count.
- The settings are one record: two tabs that change them differently are a conflict and need the decision of the person.
- The conflict bar is shown above the board. A screen reader announces it as an alert; the accessible names of the three buttons are the catalogue texts. No test of a screen reader was run.
