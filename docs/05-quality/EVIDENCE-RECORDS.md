# PhairCom · Evidence Records

**Status:** technical verification records of the M1 browser profile, 5 December 2026, for commit `314f885`.
**Rule:** technical verification and moderated usage tasks are recorded separately. No person-related evidence enters this repository, so the moderated section is empty and says so.

**Replacement note:** an earlier draft of this file described runs of a working tree that was never committed and named a commit that does not exist. Those records are replaced by the ones below. Each of them was run from a fresh clone of the named commit.

## Record format

Every record names the commit, the app or system and device, the test case, the conditions, the expected result, the observed result, and the evidence that lets a reviewer repeat it.

## Technical verification

### EV-01 · Documentation gate

| Field | Value |
| --- | --- |
| Commit | `314f885` |
| System and device | Python 3.11 on Linux, no device |
| Test case | The traceability gate and the repository tests on the current `main` |
| Conditions | Fresh clone of `main`, no local change |
| Expected result | The generator finds current views, the gate refuses a fabricated verification, the repository tests pass |
| Observed result | `Requirement views: OK` (exit 0), 19 tests with 0 failures; with `status: Verified` and `evidence: TODO` the gate exits 1 with `COM-01: verification with placeholder evidence` |
| Evidence | `python3 scripts/generate_requirement_views.py --check`, `python3 -m unittest discover -s tests`, commit `314f885` |

### EV-02 · Requirement coverage of the application

| Field | Value |
| --- | --- |
| Commit | `314f885` |
| System and device | Python 3.11 on Linux, no device |
| Test case | `scripts/check_requirement_coverage.py` compares the register with the application sources |
| Conditions | Fresh clone of `main` |
| Expected result | Every registered ID is classified, a verified ID without an implementation trace is an integrity problem, and a documented merge is not reported as unknown |
| Observed result | 41 IDs classified: 35 with an implementation trace, 1 with a process record and 5 without; `--check` exits 0 because no ID is verified; `REL-04` is reported as merged into `COM-09` instead of as unknown |
| Evidence | `python3 scripts/check_requirement_coverage.py --check`, commit `314f885` |

### EV-03 · Unit tests of the application

| Field | Value |
| --- | --- |
| Commit | `314f885` |
| System and device | Node 22.19.0 on Linux, no device |
| Test case | The unit tests of the domain, the local data layer, the exchange format, the export, the catalog, the policies, the accessibility helpers, the offline preparation, the template library, the editor controller, the cell editor, the history, the navigation, the print profile, the restore preview, the reset, the export notice and the help |
| Conditions | Fresh clone of `main`, `npm ci` |
| Expected result | Every test passes, and every test area includes a negative case |
| Observed result | 295 tests, 295 passed, 0 failed |
| Evidence | `npm run typecheck` (exit 0) and `npm run test:unit`, commit `314f885` |

### EV-04 · Browser checks of the built application

| Field | Value |
| --- | --- |
| Commit | `314f885` |
| System and device | Chrome for Testing 159.0.8154.6 on Linux, viewport 320 x 680 CSS pixels, no assistive technology |
| Test case | `app/e2e/run-smoke.mjs` against the built single file |
| Conditions | Fresh clone, `npm ci`, `npm run build`, local static server on 127.0.0.1, every request to another origin aborted |
| Expected result | Target size and reachability (ACC-01), core utterances reachable (COM-01), one activation per gesture (COM-09), stable positions across the designs (COM-02), stored state after a reload without an outbound request (LOC-01), the editor leaves the board untouched (EDU-04), the symbol search finds the agreed match (SYM-01), the protected editor refuses a change and the board stays usable (GEN-02), the reason is visible without a voice (REL-03), the Word file is written (EDU-03), the package file carries the documented envelope (INT-01), the offline preparation registers its worker and shows a visible state (PLT-02), the prepared profile starts again without a network (PLT-02), the template library adds routines and keeps the open one (EDU-02), the focused cell is announced with its position (ACC-01), a change of a cell can be taken back (EDU-01), the print preview shows the pages (EDU-05), the help opens and closes (DOC-01), the way back to the home board stays visible (GEN-04), the export names the data class that leaves the device (PRV-02), a backup shows what it would replace (LOC-02) |
| Observed result | 21 checks, 21 passed |
| Evidence | `npm run test:browser`, commit `314f885` |

### EV-05 · Word export read back by a second reader

| Field | Value |
| --- | --- |
| Commit | `314f885` |
| System and device | Linux, no device |
| Test case | The exported DOCX is opened with `unzip -t` and with the Python `zipfile` module, and its document XML is read |
| Conditions | The first starter routine of the seed, built from the compiled sources of the clone |
| Expected result | The container is valid, the document holds the title, the content language and the numbered steps in order |
| Observed result | Entries `[Content_Types].xml`, `_rels/.rels`, `word/document.xml`, `word/_rels/document.xml.rels`, `word/numbering.xml`; `testzip()` returned no error; the text runs are `Morgen`, `Content language: de-AT`, `Aufstehen`, `Zähne putzen`, `Anziehen`, `Frühstück essen` |
| Evidence | The read-back of `word/document.xml` from the generated file, commit `314f885` |

### EV-06 · Clean reinstallation

| Field | Value |
| --- | --- |
| Commit | `314f885` |
| System and device | Node 22.19.0 on Linux |
| Test case | A fresh clone is installed with the locked versions and passes every check |
| Conditions | `git clone`, then `cd app && npm ci` |
| Expected result | The installation works without a manual step, and every check of the repository passes afterwards |
| Observed result | `npm ci` exit 0 with 0 vulnerabilities; typecheck exit 0; 295 unit tests with 0 failures; build exit 0 (`dist-app/index.html`, 100.33 kB, 31.49 kB gzip); 21 browser checks green; the documentation gate exit 0 with 19 tests; the coverage check exit 0 |
| Evidence | The run of the clean clone, commit `314f885` |

## Moderated usage tasks

None. No person-related evidence is collected for this repository, and no moderated task has been run. The first moderated task is a pilot question and belongs to #13.

## What is still NOT RUN

Device tests, offline speech onset, physical printing, screen-reader speech, interrupted updates, the independent OBF and OBZ round trip, and the symbol comprehension study. The pilot device profiles are missing (DECISION-LOG D-009). The help has not been followed by a person yet (DOC-01).

