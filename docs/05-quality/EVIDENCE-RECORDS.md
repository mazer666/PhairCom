# PhairCom · Evidence Records

**Status:** technical verification records of the M1 browser profile, 5 December 2026, for commit `347b5a8`.
**Rule:** technical verification and moderated usage tasks are recorded separately. No person-related evidence enters this repository, so the moderated section is empty and says so.

**Replacement note:** an earlier draft of this file described runs of a working tree that was never committed and named a commit that does not exist. Those records are replaced by the ones below. Each of them was run from a fresh clone of the named commit.

## Record format

Every record names the commit, the app or system and device, the test case, the conditions, the expected result, the observed result, and the evidence that lets a reviewer repeat it.

## Technical verification

### EV-01 · Documentation gate

| Field | Value |
| --- | --- |
| Commit | `347b5a8` |
| System and device | Python 3.11 on Linux, no device |
| Test case | The traceability gate and the repository tests on the current `main` |
| Conditions | Fresh clone of `main`, no local change |
| Expected result | The generator finds current views, the gate refuses a fabricated verification, the repository tests pass |
| Observed result | `Requirement views: OK` (exit 0), 19 tests with 0 failures; with `status: Verified` and `evidence: TODO` the gate exits 1 with `COM-01: verification with placeholder evidence` |
| Evidence | `python3 scripts/generate_requirement_views.py --check`, `python3 -m unittest discover -s tests`, commit `347b5a8` |

### EV-02 · Requirement coverage of the application

| Field | Value |
| --- | --- |
| Commit | `347b5a8` |
| System and device | Python 3.11 on Linux, no device |
| Test case | `scripts/check_requirement_coverage.py` compares the register with the application sources |
| Conditions | Fresh clone of `main` |
| Expected result | Every registered ID is classified, a verified ID without an implementation trace is an integrity problem, and a documented merge is not reported as unknown |
| Observed result | 41 IDs classified: 35 with an implementation trace and 6 without; `--check` exits 0 because no ID is verified; `REL-04` is reported as merged into `COM-09` instead of as unknown |
| Evidence | `python3 scripts/check_requirement_coverage.py --check`, commit `347b5a8` |

### EV-03 · Unit tests of the application

| Field | Value |
| --- | --- |
| Commit | `347b5a8` |
| System and device | Node 22.19.0 on Linux, no device |
| Test case | The unit tests of the domain, the local data layer, the exchange format, the export, the catalog, the policies, the accessibility helpers, the offline preparation, the template library, the editor controller, the cell editor, the history, the navigation, the print profile, the restore preview, the reset, the export notice, the help, the text catalogue and the print language warning |
| Conditions | Fresh clone of `main`, `npm ci` |
| Expected result | Every test passes, and every test area includes a negative case |
| Observed result | 320 tests, 320 passed, 0 failed |
| Evidence | `npm run typecheck` (exit 0) and `npm run test:unit`, commit `347b5a8` |

### EV-04 · Browser checks of the built application

| Field | Value |
| --- | --- |
| Commit | `347b5a8` |
| System and device | Chrome for Testing 159.0.8154.6 on Linux, viewport 320 x 680 CSS pixels, no assistive technology |
| Test case | `app/e2e/run-smoke.mjs` against the built single file |
| Conditions | Fresh clone, `npm ci`, `npm run build`, local static server on 127.0.0.1, every request to another origin aborted |
| Expected result | Target size and reachability (ACC-01), core utterances reachable (COM-01), one activation per gesture (COM-09), stable positions across the designs (COM-02), stored state after a reload without an outbound request (LOC-01), the editor leaves the board untouched (EDU-04), the symbol search finds the agreed match (SYM-01), the protected editor refuses a change and the board stays usable (GEN-02), the reason is visible without a voice (REL-03), the Word file is written (EDU-03), the package file carries the documented envelope (INT-01), the offline preparation registers its worker and shows a visible state (PLT-02), the prepared profile starts again without a network (PLT-02), the template library adds routines and keeps the open one (EDU-02), the focused cell is announced with its position (ACC-01), a cell opens the choice board and the way back leads home (COM-05), the sentence bar speaks, undoes and clears itself (COM-03), the running output can be stopped without changing the board (COM-09), a change of a cell can be taken back (EDU-01), a cell moves to the chosen free cell and can be taken back (EDU-01), the print preview shows the pages (EDU-05), the help opens and closes (DOC-01), the way back to the home board stays visible (GEN-04), the export names the data class that leaves the device (PRV-02), a backup shows what it would replace (LOC-02), the interface language changes the interface (LAN-01), the interface language never rewrites the saved content (LAN-01), a missing content translation is flagged before printing (LAN-01), a language without a catalogue is not offered (LAN-01) |
| Observed result | 29 checks, 29 passed |
| Evidence | `npm run test:browser`, commit `347b5a8` |

### EV-05 · Word export read back by a second reader

| Field | Value |
| --- | --- |
| Commit | `347b5a8` |
| System and device | Linux, no device |
| Test case | The exported DOCX is opened with `unzip -t` and with the Python `zipfile` module, and its document XML is read |
| Conditions | The first starter routine of the seed, built from the compiled sources of the clone |
| Expected result | The container is valid, the document holds the title, the content language and the numbered steps in order |
| Observed result | Entries `[Content_Types].xml`, `_rels/.rels`, `word/document.xml`, `word/_rels/document.xml.rels`, `word/numbering.xml`; `testzip()` returned no error; the text runs are `Morgen`, `Content language: de-AT`, `Aufstehen`, `Zähne putzen`, `Anziehen`, `Frühstück essen` |
| Evidence | The read-back of `word/document.xml` from the generated file, commit `314f885` |

### EV-06 · Clean reinstallation

| Field | Value |
| --- | --- |
| Commit | `347b5a8` |
| System and device | Node 22.19.0 on Linux |
| Test case | A fresh clone is installed with the locked versions and passes every check |
| Conditions | `git clone`, then `cd app && npm ci` |
| Expected result | The installation works without a manual step, and every check of the repository passes afterwards |
| Observed result | `npm ci` exit 0 with 0 vulnerabilities; typecheck exit 0; 320 unit tests with 0 failures; build exit 0 (`dist-app/index.html`, 110.14 kB, 34.33 kB gzip); 29 browser checks green; the documentation gate exit 0 with 19 tests; the coverage check exit 0 |
| Evidence | The run of the clean clone, commit `347b5a8` |

### EV-07 · The gaps closed in wave 5

| Field | Value |
| --- | --- |
| Commit | `347b5a8` |
| System and device | Chrome for Testing 159.0.8154.6 on Linux, viewport 320 x 680 CSS pixels, no assistive technology |
| Test case | The four browser checks of the wave: a cell opens the choice board and the way back leads home (COM-05), the running output can be stopped without changing the board (COM-09), a cell moves to the chosen free cell and can be taken back (EDU-01), and the four checks of the interface language (LAN-01) |
| Conditions | Fresh clone, `npm ci`, `npm run build`, local static server on 127.0.0.1 |
| Expected result | The sub-board opens and leads back home, the output stops without changing the board, the move goes to the chosen free cell and can be taken back, the interface language changes the interface, and a missing content translation is named before printing |
| Observed result | 8 checks, 8 passed; before the fix the navigation and the move failed with a timeout and a disabled undo |
| Evidence | `npm run test:browser`, commit `347b5a8` |

### EV-08 · The defects found and fixed in wave 5

| Field | Value |
| --- | --- |
| Commit | `347b5a8` |
| System and device | Linux, no device |
| Test case | Reading the code against the domain rules after the browser checks of wave 5 failed |
| Conditions | The working tree of wave 5 before the fix |
| Expected result | Every activation of a cell with a destination opens the board it names, and every list of free cells holds only free cells |
| Observed result | Two defects: `board-workspace.ts` passed the id of the board where the id of the cell was expected, so every destination was refused with "Diese Zelle gibt es auf dieser Tafel nicht"; and `cell-editor-view.ts` listed the cell of the selected tile among the free cells, so the first target was always the cell that was already there |
| Evidence | The two fixes in `app/src/ui/board-workspace.ts` and `app/src/ui/cell-editor-view.ts`, commit `347b5a8` |

## Moderated usage tasks

None. No person-related evidence is collected for this repository, and no moderated task has been run. The first moderated task is a pilot question and belongs to #13.

## What is still NOT RUN

Device tests, offline speech onset, physical printing, screen-reader speech, interrupted updates, the independent OBF and OBZ round trip, and the symbol comprehension study. The pilot device profiles are missing (DECISION-LOG D-009). The help has not been followed by a person yet (DOC-01). The text catalogue has not been checked by a fluent person, and the help topics and the content of the boards are still German only.

