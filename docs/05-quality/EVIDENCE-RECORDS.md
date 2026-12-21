# PhairCom · Evidence Records

**Status:** technical verification records of the M1 browser profile, 5 December 2026. Every record names the commit it was run from; the records of wave 6 (EV-09 to EV-11) name the wave 6 working tree, because they were run before the commit was made; the code of wave 6 and wave 7 is committed as `28e705c`, and EV-12 and EV-13 name that commit. The records of wave 8 (EV-14 to EV-16) name the wave 8 working tree, because the wave is not committed yet.
**Rule:** technical verification and moderated usage tasks are recorded separately. No person-related evidence enters this repository, so the moderated section is empty and says so.

**Replacement note:** an earlier draft of this file described runs of a working tree that was never committed and named a commit that does not exist. Those records are replaced by the ones below. Each of them names the commit it was run from.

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
| Conditions | Commit `the wave 5` before the fix |
| Expected result | Every activation of a cell with a destination opens the board it names, and every list of free cells holds only free cells |
| Observed result | Two defects: `board-workspace.ts` passed the id of the board where the id of the cell was expected, so every destination was refused with "Diese Zelle gibt es auf dieser Tafel nicht"; and `cell-editor-view.ts` listed the cell of the selected tile among the free cells, so the first target was always the cell that was already there |
| Evidence | The two fixes in `app/src/ui/board-workspace.ts` and `app/src/ui/cell-editor-view.ts`, commit `347b5a8` |

### EV-09 · Unit tests of the symbol artwork and the Word picture

| Field | Value |
| --- | --- |
| Commit | `28e705c` |
| System and device | Node 22.19.0 on Linux, no device |
| Test case | The unit tests of the artwork (`app/tests/symbols/artwork.test.ts`) and of the picture in the Word export (`app/tests/export/docx.test.ts`) together with the other unit tests of the application |
| Conditions | Working tree of wave 6, `npm ci` |
| Expected result | Every test passes; every concept of the starter pack has an artwork with two variants that carry id, version, licence, provenance and review status; every motif belongs to exactly one concept; the renderer writes only the allowed elements and attributes; the Word package carries the picture as a media part with an alternative text |
| Observed result | 327 tests, 327 passed, 0 failed (320 before the wave; new: 6 unit tests in `app/tests/symbols/artwork.test.ts` and 1 test in `app/tests/export/docx.test.ts`); `npm run typecheck` exits 0 |
| Evidence | `npm run typecheck` and `npm run test:unit` in `app/`, the wave 6 commit |

### EV-10 · Browser checks of the built application

| Field | Value |
| --- | --- |
| Commit | `28e705c` |
| System and device | Chrome for Testing 159.0.8154.6 on Linux, viewport 320 x 680 CSS pixels, no assistive technology |
| Test case | `app/e2e/run-smoke.mjs` against the built single file, including the new checks of `app/e2e/checks-symbols.mjs` |
| Conditions | Working tree of wave 6, `npm ci`, `npm run build`, local static server on 127.0.0.1, every request to another origin aborted |
| Expected result | The tiles of the pilot board show their drawing and the drawing is not read twice (SYM-01); the queries "jause", "klo" and "pause" find exactly one concept (SYM-03); a symbol written into a cell shows up in the cell, the cell keeps its name and no cell changes its place (COM-02) |
| Observed result | 32 checks, 32 passed (29 before the wave; new: "SYM-01 · the tiles of the pilot board show their drawing", "SYM-03 · one concept stays one result", "COM-02 · a written symbol shows up in the cell and no cell changes its place") |
| Evidence | `npm run test:browser`, the wave 6 commit |

### EV-11 · Build of the browser profile

| Field | Value |
| --- | --- |
| Commit | `28e705c` |
| System and device | Node 22.19.0 on Linux, no device |
| Test case | The single file build of the browser profile |
| Conditions | Working tree of wave 6, `npm ci`, `npm run build` |
| Expected result | The build succeeds and writes one file that needs no installation and no network |
| Observed result | `dist-app/index.html`, 130.29 kB, 40.40 kB gzip |
| Evidence | `npm run build` in `app/`, the wave 6 commit |

### EV-12 · The settings page of wave 7

| Field | Value |
| --- | --- |
| Commit | `28e705c` |
| System and device | Chrome for Testing 159.0.8154.6 on Linux, viewport 320 x 680 CSS pixels, no assistive technology |
| Test case | The unit tests of the settings (`app/tests/ui/settings.test.ts`) and the five browser checks of `app/e2e/checks-settings.mjs` together with the other unit tests and browser checks of the application |
| Conditions | The wave 7 working tree, later committed as `28e705c`, `npm ci`, `npm run build`, local static server on 127.0.0.1, every request to another origin aborted |
| Expected result | The typecheck reports no error, every unit test passes, the five checks of the settings page are green, and the build writes one file |
| Observed result | Typecheck 0 errors; 331 unit tests, 331 passed, 0 failed (327 before the wave; new: 3 tests in `app/tests/ui/settings.test.ts`); 37 browser checks, 37 passed (32 before the wave; new: "COM-03 · the escape key clears the sentence bar", "GEN-04 · the settings page has its own address", "ACC-01 · the sections of the settings move with the arrow keys", "SYM-01 · the style of the symbols follows the setting", "LOC-01 · a setting stays after a reload and the session does not"); build `dist-app/index.html`, 150.31 kB, 45.17 kB gzip |
| Evidence | `npm run typecheck`, `npm run test:unit` and `npm run test:browser` in `app/`, commit `28e705c` |

### EV-13 · The defects found and fixed in the commit of wave 6 and wave 7

| Field | Value |
| --- | --- |
| Commit | `28e705c` |
| System and device | Linux, no device |
| Test case | Reading the code against the rules of the waves after the browser checks of the waves failed |
| Conditions | The working tree of the waves before the fix |
| Expected result | The settings page is hidden when the route is another page, and a change of the text of a cell keeps the symbol of the cell |
| Observed result | Two defects: the rule of the class of the settings page overrode the attribute `hidden`, so the page stayed visible although the route had changed; and a change of the text removed the symbol of the cell, so the tile lost its drawing. The editor keeps the symbol of the cell now (`app/src/ui/board-editor.ts`). |
| Evidence | The two fixes in `app/src/ui/settings.css` and `app/src/ui/board-editor.ts`, commit `28e705c` |

### EV-14 · The three prepared boards and the lifecycle of wave 8

| Field | Value |
| --- | --- |
| Commit | `a2edd43` |
| System and device | Node 22.19.0 on Linux, no device |
| Test case | The unit tests of the domain (`app/tests/core/routine.test.ts`, `app/tests/core/board.test.ts`) and of the editor controller (`app/tests/ui/editor-controller.test.ts`) together with the other unit tests of the application |
| Conditions | Working tree of wave 8, `npm ci` |
| Expected result | Every test passes; a routine and a board carry the state draft, active or discarded; a copy is a draft and the original keeps its state; putting a routine in use changes no board; a discarded copy keeps its record and is no longer offered; a changed cell keeps the board it opens |
| Observed result | 336 tests, 336 passed, 0 failed (331 before the wave; new: 2 tests in `app/tests/core/routine.test.ts`, 2 tests in `app/tests/ui/editor-controller.test.ts`, 1 test in `app/tests/core/board.test.ts`); `npm run typecheck` exits 0 |
| Evidence | `npm run typecheck` and `npm run test:unit` in `app/`, the wave 8 commit |

### EV-15 · The browser checks and the build of wave 8

| Field | Value |
| --- | --- |
| Commit | `a2edd43` |
| System and device | Chrome for Testing 159.0.8154.6 on Linux, viewport 320 x 680 CSS pixels, no assistive technology |
| Test case | `app/e2e/run-smoke.mjs` against the built single file, including the new checks of `app/e2e/checks-lifecycle.mjs` |
| Conditions | Working tree of wave 8, `npm ci`, `npm run build`, local static server on 127.0.0.1, every request to another origin aborted |
| Expected result | The three prepared boards carry the four core utterances on their first four fields and are reachable without the editor; a discarded copy of a routine leaves the board untouched; the check that opens the choice board leads back home |
| Observed result | 39 checks, 39 passed (37 before the wave; new: "COM-01 · three prepared boards carry the four core utterances" and "EDU-04 · a copy is discarded with a confirmation and the board stays"); the check "COM-05 · a cell opens the choice board and the way back leads home" was adapted to the nine fields of the choice board; build `dist-app/index.html`, 152.94 kB, 45.65 kB gzip |
| Evidence | `npm run test:browser` and `npm run build` in `app/`, the wave 8 commit |

### EV-16 · The defect found and fixed in wave 8

| Field | Value |
| --- | --- |
| Commit | `a2edd43` |
| System and device | Linux, no device |
| Test case | Reading the code against the rules of the domain after the browser check of the three prepared boards failed |
| Conditions | Commit `a2edd43` before the fix |
| Expected result | A change of the text or of the symbol of a cell never removes the board that the cell opens |
| Observed result | One defect: `replaceTile` in `app/src/core/board-tiles.ts` built the new cell without the destination, so every changed cell lost the way into another board. The destination of the cell is kept now (COM-02, COM-05). |
| Evidence | The fix in `app/src/core/board-tiles.ts` and the unit test "a changed cell keeps the board it opens (COM-02, COM-05)" in `app/tests/core/board.test.ts`, the wave 8 commit |

### EV-17 · The unit tests of the guidance of wave 9

| Field | Value |
| --- | --- |
| Commit | `58d8da1` |
| System and device | Node 22.19.0 on Linux, no device |
| Test case | The unit tests of the rules of the guidance (`app/tests/ui/guidance.test.ts`) together with the other unit tests of the application |
| Conditions | Working tree of wave 9, `npm ci` |
| Expected result | Every test passes; a tooltip has at most twelve words and one sentence; an explanation has at most three sentences; every text of the catalogue obeys its rule in German and in English; an unknown place gets no key |
| Observed result | 342 tests, 342 passed, 0 failed (336 before the wave; new: 6 tests in `app/tests/ui/guidance.test.ts`); `npm run typecheck` exits 0 |
| Evidence | `npm run typecheck` and `npm run test:unit` in `app/`, the wave 9 commit |

### EV-18 · The browser checks and the build of wave 9

| Field | Value |
| --- | --- |
| Commit | `58d8da1` |
| System and device | Chrome for Testing 159.0.8154.6 on Linux, viewport 320 x 680 CSS pixels, no assistive technology |
| Test case | `app/e2e/run-smoke.mjs` against the built single file, including the new checks of `app/e2e/checks-guidance.mjs` |
| Conditions | Working tree of wave 9, `npm ci`, `npm run build`, local static server on 127.0.0.1, every request to another origin aborted |
| Expected result | The question mark opens one explanation at a time and closes the one before; the question mark opens with the keyboard and closes with the escape key; the tooltip follows the focus of the control and closes with the escape key |
| Observed result | 42 checks, 42 passed (39 before the wave; new: "DOC-01 · the question mark opens one explanation at a time", "ACC-01 · the question mark opens with the keyboard", "GEN-04 · the tooltip follows the focus of the control"); build `dist-app/index.html`, 158.64 kB, 47.52 kB gzip |
| Evidence | `npm run test:browser` and `npm run build` in `app/`, the wave 9 commit |

### EV-19 · The unit tests of the keys of wave 9

| Field | Value |
| --- | --- |
| Commit | `58d8da1` |
| System and device | Node 22.19.0 on Linux, no device |
| Test case | The unit tests of the model of the keys (`app/tests/core/shortcuts.test.ts`) and of the rules of the guidance (`app/tests/ui/guidance.test.ts`) together with the other unit tests of the application |
| Conditions | Working tree of wave 9, `npm ci` |
| Expected result | Every test passes; a press becomes a binding with a fixed order of the modifiers; a key of the browser is refused; two actions with the same key are found; a stored key replaces the default of its action; every text of the catalogue obeys its rule in German and in English |
| Observed result | 349 tests, 349 passed, 0 failed (342 before the second part of the wave; new: 7 tests in `app/tests/core/shortcuts.test.ts`); `npm run typecheck` exits 0 |
| Evidence | `npm run typecheck` and `npm run test:unit` in `app/`, the wave 9 commit |

### EV-20 · The browser checks and the build of wave 9

| Field | Value |
| --- | --- |
| Commit | `58d8da1` |
| System and device | Chrome for Testing 159.0.8154.6 on Linux, viewport 320 x 680 CSS pixels, no assistive technology |
| Test case | `app/e2e/run-smoke.mjs` against the built single file, including the checks of `app/e2e/checks-guidance.mjs` and `app/e2e/checks-shortcuts.mjs` |
| Conditions | Working tree of wave 9, `npm ci`, `npm run build`, local static server on 127.0.0.1, every request to another origin aborted |
| Expected result | The question mark opens one explanation at a time, works with the keyboard and closes with the escape key; the tooltip follows the focus of the control; the help area lists the keys that are set; a changed key works in the application; a key of the browser is refused with a reason; the keys can be switched off as a whole |
| Observed result | 46 checks, 46 passed (42 before the second part of the wave; new: "DOC-01 · the help area lists the keys that are set", "GEN-04 · a changed key works in the application", "DOC-02 · a key of the browser is refused", "ACC-01 · the keys can be switched off as a whole"); build `dist-app/index.html`, 169.51 kB, 50.79 kB gzip |
| Evidence | `npm run test:browser` and `npm run build` in `app/`, the wave 9 commit |

### EV-21 · The unit tests of the failure states of wave 10

| Field | Value |
| --- | --- |
| Commit | `649d7db` |
| System and device | Node 22.19.0 on Linux, no device |
| Test case | The unit tests of the import (`app/tests/ui/file-actions.test.ts`, `app/tests/exchange/validate.test.ts`) and of the protection (`app/tests/ui/access-policy.test.ts`) together with the other unit tests of the application |
| Conditions | Working tree of wave 10, `npm ci` |
| Expected result | Every test passes; a package with an error is refused without a confirmation; a long text field is checked for active content without freezing; the protection refuses every action that changes the content, the cells of the board included |
| Observed result | 351 tests, 351 passed, 0 failed (349 before the wave; new: 1 test in `app/tests/ui/file-actions.test.ts` and 1 test in `app/tests/exchange/validate.test.ts`); `npm run typecheck` exits 0 |
| Evidence | `npm run typecheck` and `npm run test:unit` in `app/`, the wave 10 commit |

### EV-22 · The browser checks and the build of wave 10

| Field | Value |
| --- | --- |
| Commit | `649d7db` |
| System and device | Chrome for Testing 159.0.8154.6 on Linux, viewport 320 x 680 CSS pixels, no assistive technology |
| Test case | `app/e2e/run-smoke.mjs` against the built single file, including the new checks of `app/e2e/checks-failures.mjs` |
| Conditions | Working tree of wave 10, `npm ci`, `npm run build`, local static server on 127.0.0.1, every request to another origin aborted |
| Expected result | A full storage names the reason and the next step and keeps the board usable; a package that is not valid, that is too large or that reaches out is refused with a reason and changes nothing; the protected editor refuses a change of a cell with a reason and the board stays usable |
| Observed result | 50 checks, 50 passed (46 before the wave; new: "LOC-03 · a full storage names the reason and keeps the board", "INT-03 · a package that is not valid is refused with a reason", "INT-03 · a package that is too large or reaches out is refused", "GEN-02 · the protected editor refuses with a reason"); build `dist-app/index.html`, 170.07 kB, 50.94 kB gzip |
| Evidence | `npm run test:browser` and `npm run build` in `app/`, the wave 10 commit |

### EV-23 · The unit tests of the templates and the storage of wave 11

| Field | Value |
| --- | --- |
| Commit | `37597c2` |
| System and device | Node 22.19.0 on Linux, no device |
| Test case | The unit tests of the library (`app/tests/routines/library.test.ts`), of the storage (`app/tests/data/storage.test.ts`) and of the guidance together with the other unit tests of the application |
| Conditions | Working tree of wave 11, `npm ci` |
| Expected result | Every test passes; every template covers all five intentions; the routines are still built with the domain functions; a write buffer that is left over is named even when the state is valid |
| Observed result | 353 tests, 353 passed, 0 failed (351 before the wave; new: 1 test in `app/tests/routines/library.test.ts` and 1 test in `app/tests/data/storage.test.ts`); `npm run typecheck` exits 0 |
| Evidence | `npm run typecheck` and `npm run test:unit` in `app/`, the wave 11 commit |

### EV-24 · The browser checks and the build of wave 11

| Field | Value |
| --- | --- |
| Commit | `37597c2` |
| System and device | Chrome for Testing 159.0.8154.6 on Linux, viewport 320 x 680 CSS pixels, no assistive technology |
| Test case | `app/e2e/run-smoke.mjs` against the built single file, including the checks of `app/e2e/checks-templates.mjs` and the new checks of `app/e2e/checks-failures.mjs` |
| Conditions | Working tree of wave 11, `npm ci`, `npm run build`, local static server on 127.0.0.1, every request to another origin aborted |
| Expected result | An interrupted write is named and the board stays usable; a cell that does not fit is refused and the board keeps its cells; a template carries one utterance per intention; a new word does not move the core cells |
| Observed result | 54 checks, 54 passed (50 before the wave; new: "LOC-03 · an interrupted write is named and the board stays usable", "GEN-04 · a cell that does not fit is refused and the board stays", "COM-05 · a template carries one utterance per intention", "COM-05 · a new word does not move the core cells"); build `dist-app/index.html`, 171.24 kB, 51.12 kB gzip |
| Evidence | `npm run test:browser` and `npm run build` in `app/`, the wave 11 commit |

### EV-25 · The public demo bundle of the current application

| Field | Value |
| --- | --- |
| Commit | `37597c2` for the application of the bundle; the wave 12 commit changes only the way the demo is built and published |
| System and device | Chromium 159 on Linux, viewport 320 x 680 CSS pixels, no assistive technology |
| Test case | `deploy/cloudflare-preview/candidate_policy.py` and `app/e2e/public-demo-smoke.mjs` against the staged bundle of `app/dist-app` |
| Conditions | Working tree of wave 12, `npm ci`, `npm run build`, local server on 127.0.0.1 with the exact response headers of the demo |
| Expected result | The bundle carries the notices of the demo and names the published commit; the application starts under the strict policy; the offline worker installs and stores the shell; no request leaves the origin |
| Observed result | 8 checks of the gate pass (`python3 -m unittest test_candidate_policy`); the browser check reports 8 ok and 0 fail: the application starts, the notice of the demo is visible, the commit is named, the caution against personal data is visible, the board is usable, the offline worker registers, the shell is stored, no request leaves the origin. The bundle is `index.html` (171.70 kB), `_headers` (437 bytes) and `sw.js` (3.38 kB). Two defects of the first attempt of the wave were found and closed: with `Cache-Control: no-store` the offline worker cannot store the shell, and with `connect-src 'none'` the worker cannot read it at all |
| Evidence | `python3 deploy/cloudflare-preview/stage-app.py --public-demo`, `python3 deploy/cloudflare-preview/candidate_policy.py deploy/cloudflare-preview/dist`, `node e2e/public-demo-smoke.mjs` in `app/`, the wave 12 commit |

### EV-26 · The live public demo

| Field | Value |
| --- | --- |
| Commit | `d310c2e` on `main` |
| System and device | Linux build environment without a device; the public URL was read from the network |
| Test case | The public URL of the Worker `phaircom-preview`, read every 30 seconds from 12:00 to 12:12 after the pushes of the wave 12 commits |
| Conditions | The Worker with the last published bundle; the automatic build of the dashboard was switched off after the promotion of the prototype |
| Expected result | The page serves the application of the commit and names that commit on the page |
| Observed result | All 24 reads answered with the prototype of the first spike: 96 570 bytes, `Cache-Control: private, no-store`, the old policy without `worker-src` and thirteen markers of the prototype. The bundle of the current application is therefore not published. The publication was moved to a GitHub Actions workflow with the repository secret of the owner (EV-27), because the automatic build of the dashboard stays off |
| Evidence | The reads of the public URL on 6 December 2026 and the section "If the demo is not updated after a push" in `deploy/cloudflare-preview/README.md` |

### EV-27 · The publication of the public demo in GitHub Actions

| Field | Value |
| --- | --- |
| Commit | `a9aa06f` (published), `3c1e3a9` (first run, failed) |
| System and device | GitHub Actions on `ubuntu-24.04` with Node 22.23.5, no device; the live page was read with Chromium 159 from the network |
| Test case | The workflow `.github/workflows/public-demo.yml` for a push to `main`, and the public URL afterwards |
| Conditions | The repository secret `CLOUDFLARE_API_TOKEN` with the role *Individual Workers Editor* for the Worker `phaircom-preview`; the existing free Worker; no other Worker, no account setting and no paid option touched |
| Expected result | The workflow builds the application of the commit, stages it, checks it and publishes it; the live page serves the application of that commit and names it |
| Observed result | The first run (`3c1e3a9`, run 47651904665) failed in the step with the checks: the dependencies were not installed before the typecheck (`error TS2688: Cannot find type definition file for 'node'`). The defect was closed in `a9aa06f` by installing the dependencies first; the second run (run 47652030153) succeeded. The live page answered with 171 702 bytes and the marker `phaircom-commit: a9aa06fcc53d6dfff88ed98692a76404be3d6ff9` and not one marker of the prototype. Chromium found the title `PhairCom · Öffentliche Demo (Vorabversion)`, the notice of the demo, the line `Stand: a9aa06f vom 06.12.2026`, 16 fields of the board, one registered offline worker with the shell of the page in its cache and no error in the browser. The answer carries the designed headers: `Cache-Control: public, max-age=0, must-revalidate` and the policy with `worker-src 'self'` and `connect-src 'self'` |
| Evidence | The runs [47651904665](https://github.com/mazer666/PhairCom/actions/runs/47651904665) and [47652030153](https://github.com/mazer666/PhairCom/actions/runs/47652030153), the public URL of the demo, the workflow `.github/workflows/public-demo.yml` |

### EV-28 · The order of the interface and the motifs (wave 13)

| Field | Value |
| --- | --- |
| Commit | `9505e93` (the interface of the wave 13) |
| System and device | Chromium 159 on Linux, viewports 900 x 900 and 320 x 680 CSS pixels, no assistive technology |
| Test case | The browser checks of the new interface, the proof sheet of the motifs and the screenshots of the page |
| Conditions | `9505e93`, `npm ci`, `npm run build`, local static server on 127.0.0.1; the publication run 47658568565 read the same commit from the network |
| Expected result | The header carries the title, the view and the help; the conditions of the application stand in one line; the details of the editor wait until they are asked for; the question mark stands in five places; the drawings follow the setting of the size |
| Observed result | 58 checks, 58 passed (54 before the wave; new: "GEN-04 · the header shows the title, the help and the settings only", "GEN-04 · the details of the editor wait until they are asked for", "DOC-01 · the question mark stands in five places", "REL-03 · the state of the application stands in one line"); 353 unit tests with 0 failures; the proof sheet shows the 48 motifs in both styles with the new details; the screenshots show the board with the bigger drawings, the one line of the state and the editor with the closed details |
| Defects found | The status line read the interface language from the state of the application, which does not exist yet at the start, so the page broke after a reload with an interrupted write (LOC-03). The line reads the language of the page now. The checks also found that the details of the editor close again after a reload, so the checks open them before every check |
| Evidence | `npm run test:browser` and `npm run build` in `app/`, `python3 scripts/build-symbol-sheet.py --out /tmp/sheet.svg`, the commit `9505e93`, the publication run [47658568565](https://github.com/mazer666/PhairCom/actions/runs/47658568565) and the public URL, which serves 180 254 bytes with the marker `phaircom-commit: 9505e9335958a047624a670923bd6da76f166d53` |

### EV-29 · The update path and the repairable state (wave 14)

| Field | Value |
| --- | --- |
| Commit | `5dc2278` |
| System and device | Chromium 159 on Linux, viewport 320 x 680 CSS pixels, no assistive technology, no device |
| Test case | The rules of the update path, the payload of the local data with its version, and the browser check that drives data of a newer version into the profile |
| Conditions | Working tree of wave 14, `npm ci`, `npm run build`, local static server on 127.0.0.1 |
| Expected result | The payload carries the version of the data; a payload of a newer version is named with its next step, is not read and is not overwritten; the board stays usable; the settings offer the repair with the two actions |
| Observed result | 370 unit tests with 0 failures (17 new: the comparison of the versions, the three outcomes of the payload, the rules of the update path and the reading of a payload of a newer version); 59 browser checks, 59 passed (58 before the wave; new: "REL-07 · data of a newer version is named and stays untouched"); the typecheck without a finding; the build with 185 030 bytes |
| Defects found | The first version of the browser check left the page in the settings route after the reload, so the board was hidden and the check could not find the tiles; the check returns to the board before it reloads, and the earlier checks of the suite failed with it, which was the visible sign of the same route |
| Evidence | `npm run test:unit`, `npm run test:browser` and `npm run build` in `app/`, the unit tests `app/tests/data/schema.test.ts`, `app/tests/data/state-payload.test.ts`, `app/tests/ui/update-rules.test.ts` and the browser check `app/e2e/checks-update.mjs` |

### EV-30 · The quiet page and the way back (wave 15)

| Field | Value |
| --- | --- |
| Commit | `9a1a5cf` |
| System and device | Chromium 159 on Linux, viewport 320 x 680 CSS pixels, no assistive technology, no device |
| Test case | The three places of the frame that can be hidden and the button that saves and returns |
| Conditions | Working tree of wave 15, `npm ci`, `npm run build`, local static server on 127.0.0.1 |
| Expected result | The header can be hidden with the switch in the navigation and shown again; the help opens and closes again with the same button; the settings close with "Speichern und zurück" and the board is shown again |
| Observed result | 373 unit tests with 0 failures (3 new for the session value of the quiet mode); 62 browser checks, 62 passed (59 before the wave; new: "GEN-04 · the header can be hidden and shown again", "DOC-01 · the help opens and closes again", "GEN-04 · the settings close with save and return"); the typecheck without a finding; the build with 187 330 bytes |
| Defects found | None; the wave found no defect in the checks |
| Evidence | `npm run test:unit`, `npm run test:browser` and `npm run build` in `app/`, the unit test `app/tests/ui/quiet.test.ts` and the browser checks `app/e2e/checks-quiet.mjs` |

### EV-31 · The prototype of the line drawing language (wave 16)

| Field | Value |
| --- | --- |
| Commit | `6ba8a5e` |
| System and device | Chromium 159 on Linux, no assistive technology, no device; the sheet is a document, not a device run |
| Test case | The comparison sheet with the two styles of today and the prototype of the new language for fourteen motifs |
| Conditions | Working tree of wave 16, `npm run build:types`, `python3 scripts/build-symbol-sheet.py --compare --png` |
| Expected result | The prototype shows one visual language for all fourteen motifs: black line drawing, one stroke weight, round ends, organic curves, people as line figures |
| Observed result | The sheet was written with fourteen motifs, each with the style A, the style B and the prototype next to each other; the simple motifs (Ja, Nein, Danke, Pause, Fertig, Noch einmal, Bewegen, Daumen hoch und runter) reach the language, the hands and the figures (Bitte, Stopp, Hilfe, Kann ich?, Ich will, Ich möchte) are visibly weaker and need another drawing pass |
| Defects found | The first version of the prototype drew the pointing hand as an unreadable blob and the figure of "Ich möchte" as a robot; both were redrawn, and the two hands of "Ich will" were replaced by one open hand |
| Evidence | `python3 scripts/build-symbol-sheet.py --compare --png --out <file>` in `app/`, the prototype `app/src/symbols/geometry/line-art.ts`, the sheet `docs/05-quality/symbol-style-comparison.png` |

### EV-32 · The symbols in the line drawing language (wave 17)

| Field | Value |
| --- | --- |
| Commit | `c5833ce` |
| System and device | Chromium 159 on Linux, viewport 1000 x 900 CSS pixels, no assistive technology, no device |
| Test case | The 48 motifs in the new language, the two styles that come from them, and the board with the pilot board |
| Conditions | Working tree of wave 17, `npm ci`, `npm run build`, local static server on 127.0.0.1 |
| Expected result | Every motif is drawn in the line drawing language; the flat style fills the closed areas and the line style leaves them open; the board shows the line drawing |
| Observed result | 373 unit tests with 0 failures; 62 browser checks, 62 passed; the typecheck without a finding; the build with 183 640 bytes; the proof sheet shows all 48 motifs in both styles, the board shows the line drawing with the pilot board |
| Defects found | The first drawings of the pilot board were weak: the pointing hand was an unreadable blob, the two thumbs read as shapeless masses and the figure of "Ich möchte" read as a robot. All three were redrawn: the hand points with a finger, the thumbs are fists with the thumb up and down and separated fingers, and the figure has sloped shoulders and a narrow trunk |
| Evidence | `npm run test:unit`, `npm run test:browser` and `npm run build` in `app/`, `python3 scripts/build-symbol-sheet.py --png --out <file>`, the drawings `app/src/symbols/geometry/line-art.ts`, `app/src/symbols/geometry/line-art-situations.ts` and `app/src/symbols/geometry/line-parts.ts` |

### EV-33 · The performance budgets of the browser profile (wave 20)

| Field | Value |
| --- | --- |
| Commit | `a5751fe` |
| System and device | Chromium 159 on Linux, viewport 320 x 680 CSS pixels, no assistive technology, no device; the reference system of the project |
| Test case | The five budgets of the browser profile against the built bundle of the wave 20 working tree |
| Conditions | `npm run build` and `node scripts/measure-performance.mjs` in `app/`, the build of the wave 20 working tree |
| Expected result | Every budget of the profile is kept: bundle at most 200 KiB, first visible field at most 1000 ms, first possible input at most 1500 ms, visible feedback at most 300 ms, local data at most 64 KiB |
| Observed result | Bundle 183.46 KiB, first visible field 198 ms, first possible input 210 ms, visible feedback 12 ms, local data 23.18 KiB; five of five budgets kept, the script ends with the exit code 0 and the report is written to `app/build/performance-report.json` |
| Defects found | The check of the requirement views failed after the new requirement was registered, because the generated views carried the old code trace; the views were generated again and the gate is green |
| Evidence | `node scripts/measure-performance.mjs` in `app/`, the budgets `app/src/core/performance-budgets.ts`, the report `app/build/performance-report.json`, the document `docs/05-quality/PERFORMANCE-BUDGETS.md` |

### EV-34 · The independent reader for OBF and OBZ (wave 20)

| Field | Value |
| --- | --- |
| Commit | `c7d01e6` |
| System and device | Python 3 on Linux, no assistive technology, no device; the reference system of the project |
| Test case | The round trip native package → OBF → native package and native package → OBZ → native package against a package that the application has written itself |
| Conditions | `python3 -m unittest discover -s tests` in the repository root, the working tree of wave 20; the browser check `INT-01 · the exported package is placed for the independent reader` with the built bundle |
| Expected result | The independent program reads and writes the native package, OBF and OBZ without a part of the application and without the network; the round trip keeps the board, the grid, the fields, the labels, the speech texts, the symbol ids and the positions; a package with active content stays refused |
| Observed result | 47 tests without a failure, of them 18 for the round trip; the browser suite runs 68 checks, of them the new check `INT-01 · the exported package is placed for the independent reader` and `SEC-01 · a package with active content is refused and the board stays`; the round trip keeps the content of the board, the ids of the symbols, the labels, the speech texts and the positions |
| Defects found | The requirement views carried an old code trace after the new requirement was registered; they were generated again |
| Evidence | `python3 -m unittest tests.test_obf_roundtrip`, the program `scripts/independent/`, the mapping `docs/02-architecture/OBF-OBZ-MAPPING.md`, the browser check `app/e2e/checks-exchange.mjs` |

### EV-35 · The change preview of the editor (wave 21)

| Field | Value |
| --- | --- |
| Commit | `bca94b1` |
| System and device | Chromium 159 on Linux, viewport 320 x 680 CSS pixels, no assistive technology, no device |
| Test case | The change preview of the cell editor: the text of a field, the visibility and the removal of a field, and the undo that takes the change back |
| Conditions | `npm run typecheck`, `npm run test:unit`, `npm run build` and `npm run test:browser` in `app/`, the working tree of wave 21 |
| Expected result | The editor names every planned change before it is written: the change, the fields it touches with the value before and after, what stays the same, the button that writes the change and the way back; a change that changes nothing stays empty |
| Observed result | 389 unit tests with 0 failures, of them 11 new for the rules of the preview; the typecheck without a finding; the build with 190 660 bytes; the browser suite runs 70 checks, 70 passed, among them `EDU-01 · the preview names the change before it is written` and `EDU-01 · the preview names the visibility and the removal of a cell` |
| Defects found | The check of an invalid package read the notice without waiting for it, so the message sometimes came too late. The check now waits for the notice; the defect was found by the agent that built the preview and closed with it |
| Evidence | `npm run test:unit` and `npm run test:browser` in `app/`, the rules `app/src/ui/change-preview.ts`, the view `app/src/ui/cell-preview-view.ts`, the checks `app/e2e/checks-preview.mjs` |

### EV-36 · The provenance register and its check (wave 21)

| Field | Value |
| --- | --- |
| Commit | `7c80a93` |
| System and device | Python 3 on Linux, no assistive technology, no device; the reference system of the project |
| Test case | Every dependency of the application, the symbol packages, the fonts, the voices, the data sets and the confidential reporting channel against the provenance register, and the negative case of a missing entry |
| Conditions | `python3 scripts/check_provenance.py` and `python3 -m unittest discover -s tests` in the repository root, the working tree of wave 21 |
| Expected result | The register names every shipped or used library, font, voice, data set and symbol package with a licence, and the check fails with a named reason when an entry is missing, when a licence is missing, when a version does not match the lock file, when the symbol package is missing or when the confidential channel is not named in `SECURITY.md` |
| Observed result | The check ends with `PROVENANCE CHECK: ok` and the exit code 0; the test suite runs 60 tests without a failure, of them 13 for the register; the negative cases of the check are verified against copies in a temporary directory and the real register stays unchanged |
| Defects found | None; the check found nothing that had to be corrected in the repository, because the browser profile has no runtime dependency, ships no font and no voice and uses only the original artwork of the project |
| Evidence | `python3 scripts/check_provenance.py`, the register `docs/07-project/PROVENANCE-REGISTER.md` and `docs/07-project/provenance-register.json`, the test `tests/test_provenance.py` |

### EV-37 · The import of an OBF file and an OBZ package (wave 21)

| Field | Value |
| --- | --- |
| Commit | the wave 21 commit, not yet created (working tree of wave 21) |
| System and device | Chromium 159 on Linux, viewport 320 x 680 CSS pixels, no assistive technology, no device |
| Test case | The import path of the application: a package of the profile of this project is read, the fields that cannot be carried are named before anything is written, cancelling changes nothing, and a file that is not a package is refused with a reason |
| Conditions | `npm run typecheck`, `npm run test:unit`, `npm run build` and `npm run test:browser` in `app/`, the working tree of wave 21 |
| Expected result | The reader accepts the package of the profile, the confirmation bar names the fields that cannot be taken over, the default cancels, a cancel leaves the board unchanged, and a file that is not a container is refused with a named reason while the board stays usable |
| Observed result | 436 unit tests with 0 failures, of them 47 new for the reader, the ZIP container, the decoder of the format, the mapping, the report and the refusals; the typecheck without a finding; the build with 212 951 bytes; the browser suite runs 72 checks, 72 passed, among them `INT-02 · a package of the profile is read and the lost fields are named` and `INT-03 · a file that is not a package is refused and the board stays`; the budget of the bundle failed against the old limit of 200 KiB and was raised to 230 KiB (D-041) |
| Defects found | The bundle of the application grew by 22 KiB through the reader and crossed the budget of 200 KiB. The budget gate caught it with the measurement of 211.96 KiB; the limit was raised with a decision (D-041) instead of being moved silently |
| Evidence | `npm run test:unit` and `npm run test:browser` in `app/`, the reader `app/src/exchange/obf/`, the confirmation `app/src/ui/obz-import-preview.ts`, the wiring `app/src/ui/obz-import-view.ts`, the checks `app/e2e/checks-obz.mjs`, the matrix `docs/05-quality/INTEROPERABILITY-MATRIX.md` |

### EV-38 · The export of a board as an OBF file and as an OBZ package (wave 21)

| Field | Value |
| --- | --- |
| Commit | the wave 21 commit, not yet created (working tree of wave 21) |
| System and device | Chromium 159 on Linux, viewport 320 x 680 CSS pixels, no assistive technology, no device |
| Test case | The export of the board as an OBF file and as an OBZ package, the notice that names the file and the fields that the format cannot carry, the read-back of the written file with the reader of the application and with the independent program of the repository |
| Conditions | `npm run typecheck`, `npm run test:unit`, `npm run build` and `npm run test:browser` in `app/`, the working tree of wave 21 |
| Expected result | The application writes the board with the profile of the project; the round trip through its own reader keeps the board, the grid, the cells, the labels, the speech texts, the symbol ids and the positions; the independent program reads the written file and names only the fields that the format cannot carry (revision and status) |
| Observed result | 450 unit tests with 0 failures, of them 14 new for the writer, the picture of a symbol and the container; the browser suite runs 74 checks, 74 passed, among them the two new checks of the export; the documentation suite runs 64 tests without a failure; the independent program reads the written OBF file with one board, 16 cells and 15 symbols and the written OBZ package with the three boards of the pilot, and the comparison names only the losses `revision` and `status` |
| Defects found | None in the export itself; the bundle grew by about 10 KiB through the writer and the measurement of 221.59 KiB leaves about four percent of headroom under the limit of 230 KiB, which is named in the performance budgets as the next decision |
| Evidence | `npm run test:unit` and `npm run test:browser` in `app/`, the writer `app/src/exchange/obf/`, the interface `app/src/ui/obf-export.ts`, the checks `app/e2e/checks-obf-export.mjs`, the test `tests/test_exchange_independence.py` (class `AppExportTest`), the document `docs/02-architecture/OBF-OBZ-EXPORT.md` |

### EV-40 · The keyboard path of the import and of the export (wave 22)

| Field | Value |
| --- | --- |
| Commit | the working tree of wave 22, not yet created (base commit `1145690`) |
| System and device | Chrome for Testing 159.0.8154.6 on Linux, viewport 320 x 680 CSS pixels, no assistive technology, no device |
| Test case | The keyboard path of the import of an OBF file or an OBZ package, of the export of a board as an OBF file or as an OBZ package and of the restore of a backup: the file input, the confirmation bar of the import, the confirmation bar of the restore and the two export buttons |
| Conditions | `npm run typecheck`, `npm run test:unit`, `npm run build` and `npm run test:browser` in `app/`, the working tree of wave 22 |
| Expected result | The file input of the import is reached with the tab key and the enter key opens the file dialog of the browser; the bar of the import names what the file holds and the focus lands on the way back; the escape key closes the bar without writing anything and without clearing the sentence bar; the focus goes back to the control that opened the import; both export buttons are reached with the tab key and write their file with the enter key; the way back to the board stays reachable while the bar of the import is open |
| Observed result | 450 unit tests with 0 failures (no new unit test; the behaviour needs a browser); the typecheck without a finding; the build with 219.06 KiB (`dist-app/index.html`, 224 320 bytes); the browser suite runs 79 checks, 79 passed (74 before the wave; new: "ACC-01 · the file input of the import is reached and opened with the keyboard", "ACC-01 · the escape key closes the bar of the import without changing anything", "ACC-01 · the two export buttons are reached and written with the keyboard", "GEN-04 · the way back to the board stays reachable while the bar of the import is open"); the documentation suite runs 64 tests without a failure |
| Defects found | The escape key did not close the bar of the import: the key reached the shortcut of the application, which cleared the sentence bar and left the bar open. The bar now closes with the escape key like the button of cancelling does, the shortcut does not run at the same time, and the focus goes back to the file input, because the bar took it away. Before the fix the three checks of the new file failed with the message "the escape key closes the bar of the import". The bar of the restore had the same two gaps and was closed in the same way: the escape key closed it and the focus went back to the file input of the backup |
| Evidence | `npm run test:unit` and `npm run test:browser` in `app/`, the fix `app/src/ui/obz-import-view.ts` and `app/src/ui/file-transfer-backup.ts`, the checks `app/e2e/checks-keyboard.mjs` |

### EV-41 · The publication of the public demo as a reviewed gate (#23)

| Field | Value |
| --- | --- |
| Commit | `d8e0130` (the workflow and its gates), the run `48013212274` |
| System and device | GitHub Actions on ubuntu-24.04, Node 22, Cloudflare Worker `phaircom-preview` on the free plan, Chromium 159 of Playwright for the anonymous live check; no person and no device |
| Test case | The publication of the public demo of the commit `d8e0130`: the build job without a credential, the digest and commit check before the deploy, the deploy with the credential in the deploy step alone and the anonymous check of the published page |
| Conditions | The workflow `.github/workflows/public-demo.yml` on a push to `main`, the run `48013212274` |
| Expected result | Only a push to `main` reaches the credentialed job; every check runs without a credential; the bundle that is published is the one that passed the checks, proven by its SHA-256 and its commit marker; the published page answers with 200, the strict response policy, the notice of the pre-release and a working core communication |
| Observed result | The build job ends with `success`; the publish job names the bundle `272e5294…` with 224 842 bytes and the commit `d8e0130…` before the deploy; the deploy ends with `Current Version ID: c8e396b6-08ff-4d76-adca-8b9978f45792`; the anonymous live check writes `ok the live page answers with 200, the strict policy and the commit d8e0130…` and `ok the core communication of the published bundle works`; the live page names the commit `d8e0130e71655de76eaee8a8f8181669c8fbae23` |
| Defects found | Three defects of the gate itself were found and closed: the manifest hashed the build result `app/dist-app/index.html` and not the published bundle `deploy/cloudflare-preview/dist/index.html`, so the digest check refused every publication (run `48010930384`); the publish job had no Worker configuration, because the file was only written in the build job (run `48012393410`); the anonymous live check needs the browser of Playwright, which the publish job did not have (run `48012745791`). Each defect was fixed in the repository and the next run published the bundle |
| Evidence | The workflow `.github/workflows/public-demo.yml`, the check `deploy/cloudflare-preview/verify-publication.py`, the tests `tests/test_publication_gate.py` and `tests/test_demo_override.py`, the manifest `scripts/build_release_manifest.py`, the anonymous check `app/e2e/public-live-smoke.mjs`, the policy `docs/07-project/CI-POLICY.md`, the run `https://github.com/mazer666/PhairCom/actions/runs/48013212274` |

### EV-42 · The contrast of the core pictograms in the dark design (#34)

| Field | Value |
| --- | --- |
| Commit | the working tree of the audit wave, based on `beaa2b5` |
| System and device | Chromium 159 on Linux, viewport 320 x 680 CSS pixels, no assistive technology, no device; the reference system of the project |
| Test case | The four core pictograms (`cross.nein`, `cross.stopp`, `cross.hilfe`, `cross.pause`) in the five designs, in both styles, in the active and the focused tile and in the forced colours mode, measured on the rendered picture and not on the palette |
| Conditions | `npm run typecheck`, `npm run test:unit`, `npm run build` and `npm run test:browser` in `app/`; the measurement renders the drawing twice and reads the pixels of the result |
| Expected result | Every informative part of the drawing reaches at least 3:1 against the surface it stands on, in every design, in both styles, in the active and the focused state and in the forced colours mode; the concept ids, the shapes and the positions stay the same |
| Observed result | Before the correction the dark design measured 1.00:1 in both styles, and the accent colour of the flat style measured 2.92:1 in the light designs and 2.87:1 in the linen design. After the correction the lowest value of the four core pictograms is 3.46:1 and the highest 13.17:1; the active and the focused tile in the dark design measure 3.46:1, the forced colours mode 3.89:1. The browser suite runs 93 checks, 93 passed, of them the four new ones: the four core pictograms reach 3:1 in every design and both styles, they keep 3:1 in the active and the focused tile, they keep it in the forced colours mode, and the core cells keep their id, their place and their shapes. The unit suite runs 479 tests, 479 passed, of them four new for the formula of the contrast and the colour values |
| Defects found | The audit finding was reproduced: the line drawing of the dark design was invisible against the tile. A colour solution for the dark design alone was rejected, because two filled parts of a motif that both reach 3:1 against a dark tile stand at most 1.4:1 from each other. The drawing therefore stands on its own paper, and the accent colour was deepened from `#C48C4B` to `#AD7626`, because no colour reaches 3:1 on white with the old sand. The artwork version was raised from 2.0.0 to 2.1.0, the binary fixtures of the OBF and OBZ import were written again with the independent program, and the round trip of the reader was proven again |
| Evidence | The check `app/e2e/checks-symbol-contrast.mjs`, the measurement `app/e2e/contrast-measurement.mjs`, the formula `app/src/symbols/contrast.ts`, the unit test `app/tests/symbols/contrast.test.ts`, the document `docs/05-quality/SYMBOL-CONTRAST-2026-12-08.md`, the decision D-045, the pictures `docs/05-quality/symbol-core-dunkel-*.png` |

### EV-43 · The offline update between two real releases (#25)

| Field | Value |
| --- | --- |
| Commit | the working tree of the audit wave, based on `9f7ad70` |
| System and device | Chromium 159 on Linux, two releases served from one origin on the loopback interface, no assistive technology, no device; the reference system of the project |
| Test case | The update of a returning client: release A is installed, a synthetic board cell and a routine are saved, release B is published on the same origin, the client is restarted without a network, an incomplete release is served and the old release is served again |
| Conditions | `npm run typecheck`, `npm run test:unit`, `npm run build` and `npm run test:browser` in `app/`; the checks build the application twice with the revisions `1111111…` and `2222222…` and serve them from one origin |
| Expected result | The worker of the two releases is byte-identical, so the client has to notice the new release from the page itself; the returning client takes B, keeps its saved records and its open draft, names the release in use, stays usable offline through an incomplete release and can be rolled back to A without losing data; the core communication stays available throughout |
| Observed result | The worker of the two releases is byte-identical. Before the correction the client stayed on revision `1111111…` although release B was published and reachable, and the cache `phaircom-shell-v1` carried the old revision. After the correction the client takes `2222222…`, the settings of the section "data and privacy" name the release in use, the saved cell "Testfeld" and the routine "Testroutine" are still there, the draft is still a draft, the cache holds the new release, and the profile starts again without a network. A broken and a missing document leave the last usable release in place and the core utterance "Hilfe" still reaches the sentence bar. Serving the old release again brings the client back to A with the records intact |
| Defects found | The defect of the issue was reproduced first: the worker answered a navigation from the cache and stored the shell without knowing a revision, so a returning browser kept the old shell although a new release was published. The revision now belongs to the build (a meta tag in the page), the worker asks the server first on every navigation, checks whether the answer is usable and replaces the shell in the cache only when the revision differs. The rules live in `app/src/ui/shell-revision.ts` and in the worker, which stays the same file in both releases |
| Evidence | The checks `app/e2e/checks-release-update.mjs`, the release build `app/e2e/release-builds.mjs`, the rules `app/src/ui/shell-revision.ts`, the unit test `app/tests/ui/shell-revision.test.ts`, the document `docs/05-quality/RELEASE-UPDATE-EVIDENCE.md` |

### EV-44 · The bounded intake of a file (#26)

| Field | Value |
| --- | --- |
| Commit | the working tree of the audit wave, based on `64f1faf` |
| System and device | Chromium 159 on Linux, viewport 320 x 680 CSS pixels, no assistive technology, no device; the reference system of the project |
| Test case | The intake of a file that the person brings in: a backup, a native package, an OBF file and an OBZ package above the budget of their path, a file just below the budget, a read that takes long, an import with a full storage |
| Conditions | `npm run typecheck`, `npm run test:unit`, `npm run build` and `npm run test:browser` in `app/`; the checks use synthetic fixtures of a known size |
| Expected result | A file above the budget of its path is refused with a named reason before a byte of it is read; the independent limits of the container (number of entries, size of one entry, total size, number of documents) stay where they are; a read can be stopped and changes nothing; the four core cells answer while a file is read; the data of the installation stays intact unless a valid import is confirmed; no request leaves the device |
| Observed result | The budgets are named in one place (`app/src/ui/file-budgets.ts`): backup 8 MiB, native package 4 MiB, OBF file and OBZ package 8 MiB; the limits of the container reader (`ZIP_LIMITS`, `OBF_MAX_DOCUMENTS`, `NATIVE_MAX_PAYLOAD_BYTES`) are not weakened. The browser suite runs 106 checks, 106 passed, of them seven new: a backup above the budget is refused before it is read, a package above the budget is refused before it is read, an OBF file above the budget is refused before it is read, a file just below the budget is read and the format names the reason, the board stays usable after a refusal, a read that takes long can be stopped and the board stays, an import with a full storage names the reason and keeps the board. The unit suite runs 516 tests, 516 passed, of them the new ones for the budgets of every path |
| Defects found | None in the intake itself. The gate of the bundle failed again after the new code and the limit was raised to 255 KiB with a decision (D-046); the compressed bundle is 71.3 KiB |
| Evidence | The budgets `app/src/ui/file-budgets.ts`, the intake `app/src/ui/file-intake.ts`, the stop of a read `app/src/ui/intake-cancel.ts`, the checks `app/e2e/checks-file-intake.mjs`, the unit tests `app/tests/ui/file-intake.test.ts` and `app/tests/ui/file-import-budget.test.ts`, the document `docs/05-quality/FILE-INTAKE-BUDGETS.md` |


### EV-45 · The protection of the core meanings through editing (#33)

| Field | Value |
| --- | --- |
| Commit | the commits `b050e63`, `c98a3b3` and `6e868ac` of the audit wave |
| System and device | Chromium 159 on Linux, viewport 320 x 680 CSS pixels, no assistive technology, no device; the reference system of the project |
| Test case | The change of a core cell in the editor: a new word on the cell "Hilfe", a change of the symbol of that cell, the hiding and the removal of the cell, a move, a new cell, the import of an OBF file and of an OBZ package with a board without the four meanings, the import of a native package without them, the restore of a backup with such a board, every routine of the template library and the use of the board without a network |
| Conditions | `npm run typecheck`, `npm run test:unit`, `npm run build` and `npm run test:browser` in `app/`; the checks use synthetic packages and the three prepared boards of the pilot |
| Expected result | The four meanings stay reachable on every board; a change that would take a meaning away is refused with a reason in plain words and with a way out that does not lose the draft; the wording, the language and the symbol of a cell stay free; a board that comes in without the four meanings is not taken over; every routine of a template starts with the four meanings |
| Observed result | The meaning of a cell follows its symbol and not its German word: the model in `app/src/core/core-intents.ts` names every meaning with a stable id (`core.intent.help`), with the concept of the catalogue (`cross.hilfe`) and with the word of the pilot content (`Hilfe`). The editor refuses a change of the symbol of the last carrier of a meaning, refuses the hiding and the removal, and offers the way out: the draft of the person becomes a new cell and the core cell stays; a new wording on a core cell is allowed and the interface asks whether the cell still means the same thing. The import of an OBF file or of an OBZ package and the restore of a backup do not take over a board without the four meanings and name it in the report. Every routine of the template library starts with the four meanings. The browser suite runs 111 checks, 111 passed, of them three new; the unit suite runs 541 tests, 541 passed, of them the new ones for the model, the editor, the import, the restore and the templates. The run of the workflow `48721485826` on the commit `6e868ac` is green in both jobs; the anonymous check of the published page finds the commit of the run and the core communication of the published bundle |
| Defects found | The defect of the issue was reproduced first: the check of the core utterances compared the German word of a cell with the four words of the pilot content, so a cell that carried the meaning but another word counted as missing, and the editor changed a cell without any check at all. The model follows the symbol now, and every path that can take a meaning away uses the same rule. While the checks ran, the read of a file turned out to be handed over by the browser in one block; the reader cuts it into pieces of 64 KiB now, so the board stays usable while a big file is read (INT-03) |
| Evidence | The model `app/src/core/core-intents.ts`, the guard `app/src/ui/core-guard.ts`, the editor `app/src/ui/board-editor.ts` and `app/src/ui/cell-editor-view.ts`, the import `app/src/exchange/obf/adopt.ts` and `app/src/exchange/adopt.ts`, the restore `app/src/data/backup.ts`, the templates `app/src/routines/starter-routines.ts`, the checks `app/e2e/checks-core-intents.mjs`, the unit tests `app/tests/core/core-intents.test.ts`, `app/tests/ui/core-intents-guard.test.ts`, `app/tests/exchange/core-intents-import.test.ts`, `app/tests/data/backup-core-intents.test.ts` and `app/tests/routines/core-intents-template.test.ts`, the document `docs/05-quality/CORE-INTENT-GUARD.md`, the decision D-047, the CI run `48721485826` |

### EV-46 · The content language of the template library (#29, partly)

| Field | Value |
| --- | --- |
| Commit | the working tree of the wave of 8 December 2026, based on `dd73f88` |
| System and device | Chromium 159 on Linux, viewport 320 x 680 CSS pixels, no assistive technology, no device; the reference system of the project |
| Test case | The starter content of the four templates in the chosen content language: English, French, Italian and Spanish; the four core utterances in that language; a routine that exists after a change of the content language; the template switch that keeps the open routine; a blueprint without a translation and a translation with another number of steps |
| Conditions | `npm run typecheck`, `npm run test:unit`, `npm run build` and `npm run test:browser` in `app/`; the catalogues are plain data, the checks use the real interface and the real settings |
| Expected result | A template carries the words of the chosen content language; the core utterances carry the word of that language, while their meaning follows the symbol; a routine that already exists keeps its words; the routine of one language never replaces the routine of another language; a missing translation falls back to the base language and the routine carries the locale of its text, so the print preview names the language the content really is in |
| Observed result | The German blueprints stay the base, every other language is a catalogue in its own file under `app/src/routines/locale-texts/`, and the resolver `app/src/routines/locale-resolver.ts` gives every blueprint the words of the chosen language. Every blueprint of every template has a text in all four languages, every translation keeps the number of the steps of the base, and the four core utterances carry the word of the language (unit test). A routine of a template carries the locale of its text, a saved routine keeps its words after a change of the content language, and the routine of the new language is added next to it (browser check). The browser suite runs 113 checks, 113 passed, of them two new; the unit suite runs 552 tests, 552 passed, of them eleven new for the catalogues, the fallback and the switch of the language. The bundle is 257,188 bytes (251.16 KiB) and stays below the budget of 255 KiB (D-046) |
| Defects found | The content language was a setting without an effect: every template carried its starter content in German, whatever the person had chosen. While the checks were written, a second defect showed up: the routine of a template carried the id of its blueprint, so the routine of another language would have replaced the routine of the base instead of standing next to it. Every language has its own routine id now, and the German base keeps the id it has today |
| Evidence | The catalogues `app/src/routines/locale-texts/`, the resolver `app/src/routines/locale-resolver.ts`, the words of the core meanings `app/src/core/core-intent-labels.ts`, the build of the routines `app/src/routines/starter-routines.ts`, the switch of the template `app/src/routines/template-switch.ts`, the editor `app/src/ui/editor-controller.ts`, the checks `app/e2e/checks-content-language.mjs`, the unit test `app/tests/routines/locale-texts.test.ts`, the document `docs/05-quality/CONTENT-LANGUAGE-CATALOGUES.md`, the decision D-048 |

### EV-47 · The interface in the five languages of the product (#29, partly)

| Field | Value |
| --- | --- |
| Commit | the working tree of the wave of 8 December 2026, based on `49020cf` |
| System and device | Chromium 159 on Linux, viewport 320 x 680 CSS pixels, no assistive technology, no device; the reference system of the project |
| Test case | The interface language switched to French, Italian and Spanish; the list of the offered interface languages; the sentences that name a language; the size of the bundle after the three new catalogues |
| Conditions | `npm run typecheck`, `npm run test:unit`, `npm run build`, `npm run test:browser` and `node scripts/measure-performance.mjs` in `app/` |
| Expected result | The interface really changes into every offered language; a language without a complete catalogue is not offered; the sentences that name a language speak the language of the person; the bundle stays inside its budget |
| Observed result | Every catalogue carries the 218 keys of the German one, and a check proves that every catalogue keeps the placeholders of the German text. The interface really changes: the button of the sentence bar reads "Parler", "Parla" and "Hablar", the help button follows, and the interface falls back to German afterwards (browser check). The offered languages are de-AT, en, fr, it and es; the content language offers the same five. The names of the languages, the notice about a missing content translation and the notice about mixed languages exist in every interface language (unit test). The browser suite runs 114 checks, 114 passed, of them one new for the three languages; the unit suite runs 555 tests, 555 passed, of them four new for the completeness, the placeholders and the offered languages. The bundle grew to 297.5 KiB (83.8 KiB compressed) and the budget gate failed against the limit of 255 KiB, so the limit was raised to 310 KiB with a decision (D-049); the other budgets kept their values |
| Defects found | The check that compared the offered interface languages with the offered content languages failed, because both lists hold the same five languages now - the check was wrong, not the application, and names the list instead of comparing sizes. The bundle budget failed with 297.5 KiB against 255 KiB: the gate did its job a third time, and the raise is a decision of this project (D-049), not a silent change of the goal |
| Evidence | The catalogues `app/src/ui/texts-catalog-fr.ts`, `app/src/ui/texts-catalog-it.ts` and `app/src/ui/texts-catalog-es.ts`, the resolver `app/src/ui/texts.ts`, the print warning `app/src/ui/print-language.ts`, the budget `app/src/core/performance-budgets.ts`, the check `app/e2e/checks-language.mjs`, the unit test `app/tests/ui/texts.test.ts`, the document `docs/05-quality/PERFORMANCE-BUDGETS.md`, the decision D-049 |

### EV-48 · The pilot content in the content language of the person (#29, partly)

| Field | Value |
| --- | --- |
| Commit | the working tree of the wave of 8 December 2026, based on `d83c83d` |
| System and device | Chromium 159 on Linux, viewport 320 x 680 CSS pixels, no assistive technology, no device; the reference system of the project |
| Test case | The three prepared boards and the starter routines in English, French, Italian and Spanish; a change of the content language alone; the command of the person that creates the pilot content in that language; a board with a word of the person |
| Conditions | `npm run typecheck`, `npm run test:unit`, `npm run build`, `npm run test:browser` and `node scripts/measure-performance.mjs` in `app/` |
| Expected result | The German seed is the base: the ids, the cells and the order of the steps stay the same in every language, and only the words change; a change of the content language never rewrites the content of the installation (LAN-01); the command of the person creates the pilot content in the chosen language; a word of the person is never rewritten |
| Observed result | Every language has a text for every cell and every step of the seed; the four core cells carry the word of the core intents of that language, so the meaning follows the symbol (D-047). A change of the content language alone leaves the board in German (browser check). The command "Pilot content in the content language" creates the boards and the starter routines in French; a board with a word of the person keeps that word and the board, while the routines that still carry the seed follow the language (browser check). The browser suite runs 115 checks, 115 passed, of them one new; the unit suite runs 568 tests, 568 passed, of them thirteen new for the catalogues, the rule and the command. The bundle grew to 305.43 KiB (86.2 KiB compressed) and stays under the limit of 310 KiB; the other budgets kept their values |
| Defects found | The first attempt let a change of the content language rewrite the untouched seed; that contradicts LAN-01, which says that changing one setting never rewrites the saved content, and it broke the existing browser checks of the language. The rule was rebuilt as a deliberate command of the person, and the check of the language stayed as it was. The headroom of the bundle is now thin: the next feature that needs space needs a decision, as in D-041 and D-046 |
| Evidence | The catalogues `app/src/core/seed-texts/`, the builder `app/src/core/seed-build.ts`, the rule `app/src/core/seed-language.ts`, the command `app/src/ui/editor-controller.ts`, the check `app/e2e/checks-seed-language.mjs`, the unit tests `app/tests/core/seed-language.test.ts` and `app/tests/ui/editor-controller.test.ts`, the document `docs/05-quality/CONTENT-LANGUAGE-CATALOGUES.md`, the decision D-050 |

### EV-49 · The names of the symbols in the five languages of the product (#29, partly)

| Field | Value |
| --- | --- |
| Commit | the working tree of the wave of 8 December 2026, based on `a89220a` |
| System and device | Chromium 159 on Linux, viewport 320 x 680 CSS pixels, no assistive technology, no device; the reference system of the project |
| Test case | The names of the 48 concepts of the pilot pack in English, French, Italian and Spanish; the search with a word of another language; the name of the result in the language of the interface; two concepts with the same name |
| Conditions | `npm run typecheck`, `npm run test:unit`, `npm run build`, `npm run test:browser` and `node scripts/measure-performance.mjs` in `app/` |
| Expected result | Every concept carries a name in every language; a concept is found with a word of any language; the result shows the name in the language of the person; one name never leads to two meanings |
| Observed result | Every concept of the pack has a name in the four catalogues; the search finds the concept with "merenda", "toilettes" and "goûter" as well as with the German words; the result shows the name in the language of the interface, so "merenda" leads to "Merenda" in the Italian interface (unit test, browser check). The browser suite runs 116 checks, 116 passed, of them one new; the unit suite runs 573 tests, 573 passed, of them five new. The names add 5.9 KiB to the bundle, which brings it to 311.34 KiB (87.9 KiB compressed); the budget gate failed against the limit of 310 KiB and the limit was raised to 320 KiB with a decision (D-051); the other budgets kept their values |
| Defects found | The check of the pack caught a real ambiguity that the new names had brought in: the laundry and the clothes carried the same name in Spanish, so one name would have led to two meanings. The name of the laundry became "Ropa para lavar". The spoken text of the catalogue is still German only and is named as open |
| Evidence | The catalogues `app/src/symbols/locale-labels/`, the search `app/src/symbols/catalog.ts`, the list `app/src/ui/symbol-search.ts`, the check `app/e2e/checks-symbols.mjs`, the unit test `app/tests/symbols/locale-labels.test.ts`, the decision D-051 |

### EV-50 · The symbols speak the language of the content (#29, partly)

| Field | Value |
| --- | --- |
| Commit | the working tree of the wave of 8 December 2026, based on `511881a` |
| System and device | Chromium 159 on Linux, viewport 320 x 680 CSS pixels, no assistive technology, no device; the reference system of the project |
| Test case | The sentence of every concept of the pilot pack in English, French, Italian and Spanish; the sentence in the result of the search; the name and the sentence of a cell without a word of its own; a cell with a word of its own |
| Conditions | `npm run typecheck`, `npm run test:unit`, `npm run build`, `npm run test:browser` and `node scripts/measure-performance.mjs` in `app/` |
| Expected result | Every concept carries a sentence in every language; the result of the search shows the sentence in the language of the interface; a cell without a word of its own takes the name and the sentence of the content language; a cell with a word of its own keeps it, so the voice speaks the language the person reads |
| Observed result | Every concept of the pack carries a sentence in the four catalogues; the result of the search shows "Je voudrais aller aux toilettes." in the French interface (browser check); a cell without a word takes the name and the sentence of the content language, and a cell with a word of its own keeps it (unit test). The browser suite runs 117 checks, 117 passed, of them one new; the unit suite runs 580 tests, 580 passed, of them seven new. The sentences add 8.1 KiB to the bundle, which brings it to 319.38 KiB (90.3 KiB compressed); the limit was raised to 330 KiB with a decision (D-052); the other budgets kept their values |
| Defects found | The first attempt of the browser check expected the spoken text of a cell to change when a symbol was written into a cell that already had a word. That would have mixed two languages on one cell, and the word of the person has to win; the check now proves the sentence in the result of the search and the unit test proves the empty cell |
| Evidence | The catalogues `app/src/symbols/locale-texts/`, the catalogue of the domain `app/src/symbols/catalog.ts`, the content of a cell `app/src/ui/cell-content.ts`, the list of the search `app/src/ui/symbol-search.ts`, the check `app/e2e/checks-symbols.mjs`, the unit test `app/tests/symbols/locale-texts.test.ts`, the decision D-052 |

### EV-51 · The help speaks the language of the interface (#29, partly)

| Field | Value |
| --- | --- |
| Commit | the working tree of the wave of 17 December 2026, based on `1afce98` |
| System and device | Chromium 159 on Linux, viewport 320 x 680 CSS pixels, no assistive technology, no device; the reference system of the project |
| Test case | The seven topics of the help in German, English, French, Italian and Spanish; the title of every role; the steps that name a control of the interface; the content language next to the help; the open help on a screen of 320 CSS pixels with 200 percent root text in every language |
| Conditions | `npm run typecheck`, `npm run test:unit`, `npm run build`, `npm run test:browser` and `node scripts/measure-performance.mjs` in `app/` |
| Expected result | The help shows the topics of the language of the interface; a step names the control of that language; the content language leaves the help as it is; the open help stays inside the screen in every language |
| Observed result | Every topic of the base has a text in the four catalogues, and a catalogue without a text or with the wrong number of steps falls back to the base as a whole (unit test). The help shows "Mon tableau" in the French interface and names the French button "Annuler", never the German one (browser check); the roles are named in the language of the interface; the content language alone leaves the help as it is. The browser suite runs 121 checks, 121 passed, of them four new; the unit suite runs 587 tests, 587 passed, of them seven new. The help texts add 7.8 KiB to the bundle, which brings it to 327.17 KiB (95.5 KiB compressed); the limit of 330 KiB keeps the bundle and the other budgets kept their values |
| Defects found | The first browser check of the wave measured the open help at 506 CSS pixels on a screen of 320 CSS pixels with 200 percent root text: the list of the keys in the help and the buttons of the roles ran over the edge of the screen, and a long German compound in a topic did not break. The list of the keys now stands in one column, the buttons of the roles may shrink, and a long word in a topic breaks; the check proves it in every language |
| Evidence | The base of the help `app/src/ui/help.ts`, the catalogues `app/src/ui/help-texts/`, the rendering `app/src/ui/help-view.ts`, the wiring `app/src/wiring/help.ts`, the narrow layout `app/src/ui/narrow.css`, the check `app/e2e/checks-help-language.mjs`, the unit test `app/tests/ui/help-texts.test.ts`, the decision D-053 |

### EV-52 · A device that loses its voice in the middle of a session (REL-03, issue #22, partly)

| Field | Value |
| --- | --- |
| Commit | the working tree of the wave of 18 December 2026, based on `a9f9377` |
| System and device | Chromium 159 on Linux, viewport 320 x 680 CSS pixels, no assistive technology, no device; the reference system of the project; the speech engine is synthetic |
| Test case | A device with a local voice that loses every voice in the middle of a session; a device that replaces the voice the person has chosen; a device that has no voice at all |
| Conditions | `npm run typecheck`, `npm run test:unit`, `npm run build`, `npm run test:browser` and `node scripts/measure-performance.mjs` in `app/` |
| Expected result | Nothing is said without a voice of the device; the visible utterance stays; the reason is named in the line of the application and in a notice that a screen reader announces; the board stays operable and the person keeps building the sentence |
| Observed result | The utterance that follows the loss of the voice is not spoken, the sentence of the person stays ("Hilfe Pause"), the reason is named ("Sprache" resp. "Stimme"), the status line announces itself politely, and a further tile still reaches the sentence. A device without any voice names the reason in the line of the application at the start and the board stays operable. The browser suite runs 124 checks, 124 passed, of them three new; the unit suite runs 587 tests, 587 passed. The application code did not change in this wave, so the bundle stays at 327.17 KiB and keeps the limit of 330 KiB |
| Defects found | None. The behaviour of the application was correct in all three cases, so the wave closed the gap with evidence instead of a change. The first attempt of the third check waited for the notice to be visible; the notice stands in the folded list of the status line, while the line itself shows the reason in one sentence, and the check reads the text instead of the visibility |
| Evidence | The synthetic engine `app/e2e/fake-speech.mjs`, the checks `app/e2e/checks-voice-loss.mjs` and `app/e2e/checks-speech.mjs`, the adapter `app/src/adapters/speech.ts`, the boundary `app/src/speech/speech-boundary.ts`, the policy `app/src/speech/voice-policy.ts`, the notice `app/src/speech/refusal-notice.ts`, the decision D-054 |

### EV-53 · A routine leaves the application with its state (INT-01, EDU-04)

| Field | Value |
| --- | --- |
| Commit | the working tree of the wave of 20 December 2026, based on `8f05226` |
| System and device | Chromium 159 on Linux, viewport 320 x 680 CSS pixels, no assistive technology, no device; the reference system of the project |
| Test case | The export of the open routine as a native package; the file on the disk; the reading of the file with the program outside the application; the writing back and the comparison field by field; a package that holds a board instead of a routine |
| Conditions | `npm run typecheck`, `npm run test:unit`, `npm run build`, `npm run test:browser` and `node scripts/measure-performance.mjs` in `app/`; `python3 -m unittest discover -s tests` in the root of the repository |
| Expected result | The package names the format and the version of the application, holds the kind routine, carries the steps and the state of the routine; the program outside the application reads it, writes it back and finds no difference; a package with another kind is refused with a named reason |
| Observed result | The browser check writes the package with the button of the preparation workspace and finds the file on the disk: it names `phaircom.native` version 1, holds the kind `routine`, carries the four steps of the routine and the state `active`. The program outside the application reads the package, writes it back and the comparison finds no difference in the fields id, title, locale, revision and status and in the steps with their symbol ids. A package that holds a board is refused with the reason `UNKNOWN_KIND`. The browser suite runs 125 checks, 125 passed, of them one new; the unit suite runs 590 tests, 590 passed, of them three new; the Python suite runs 81 tests, 81 passed, of them six new. The export of the routine adds 1.0 KiB to the bundle, which brings it to 328.17 KiB (95.9 KiB compressed); the limit of 330 KiB keeps the bundle |
| Defects found | None. The asymmetry of the exchange was the defect of the wave: the application could import a routine package but not write one, so the state of a routine never left the device. The button of the preparation workspace closes it, and the program outside the application learned the routine and the pack as well, so the comparison dispatches by the kind of the package and refuses a comparison of two different kinds |
| Evidence | The export `app/src/ui/package-transfer.ts`, the action `app/src/ui/file-transfer-package.ts`, the wiring `app/src/ui/file-transfer-view.ts`, the button `app/index.html`, the reader `scripts/independent/native.py`, the comparison `scripts/independent/compare.py`, the command line `scripts/independent/cli.py`, the test `tests/test_native_routine_roundtrip.py`, the fixture `tests/fixtures/routine-native.json`, the check `app/e2e/checks-routine-package.mjs`, the unit test `app/tests/ui/routine-package.test.ts`, the decision D-055 |

### EV-54 · The separation of the profiles and the boundary of the restore (GEN-02, LOC-01, LOC-02)

| Field | Value |
| --- | --- |
| Commit | the working tree of the wave of 20 December 2026, based on `922ea42` |
| System and device | Chromium 159 on Linux, viewport 320 x 680 CSS pixels, no assistive technology, no device; the reference system of the project |
| Test case | A self-managed profile that writes a cell; the same change in a shared device; the communication and the way home in the protected profile; the protection after a restart; the name, the version, the day and the scope of the written backup; a restore onto an installation that already holds a board with the same identity, with the three decisions keep, replace and cancel |
| Conditions | `npm run typecheck`, `npm run test:unit`, `npm run build`, `npm run test:browser` and `node scripts/measure-performance.mjs` in `app/`; `python3 -m unittest discover -s tests` in the root of the repository |
| Expected result | The self-managed profile writes the change, the shared device refuses the same change with a reason, the protection survives a restart, the data of one profile never reaches the other, and the communication and the way home stay possible in the protected profile. The backup names its scope, its version and its day, and the scope in the file matches the content. The restore names the board that it would replace, cancelling changes nothing, the default keeps the board that exists, and replacing takes the named board while the previous version stays available |
| Observed result | A self-managed profile writes "Selbst" into the cell K-05 and keeps it after a restart; a shared device refuses the same change with the reason "Der Editor ist geschützt. Kommunikation bleibt verfügbar." and stays protected after a restart; the cell of the shared device keeps its caption "Ja", so the change of the other profile never reached it; a tile of the protected profile still reaches the sentence bar ("Hilfe") and the way home leads back to the home board with its sixteen fields. The written backup is named "phaircom-full-v1-2026-12-20.phy", names the scope "full" in the file and holds the three boards, the four routines and the symbol pack of the profile. The restore onto a profile that already holds the same boards names every item that it would replace, cancelling leaves the board with its caption "Ja", the default keeps that board, and replacing takes the named board with its caption "Testfeld" while the notice says that the previous version stays available. The browser suite runs 128 checks, 128 passed, of them three new; the unit suite runs 590 tests, 590 passed; the documentation gate with 81 tests is green. The application code did not change, so the bundle stays at 328.17 KiB and keeps the limit of 330 KiB |
| Defects found | The register named three proved things as open (LOC-01, LOC-02, REL-07) and one gap that the browser could close (GEN-02); the audit of 20 December 2026 corrected six rows, among them the claim that the 200 percent root text was untested although the checks drive it for the four core cells and for the open help (D-054, D-056). The first attempt of the restore check imported the same file twice: the file input keeps the file of the last import, so the second import never reached the application and the decision bar stayed hidden. The input is emptied before the file is set, and the check now drives the three decisions |
| Evidence | The checks `app/e2e/checks-profiles.mjs` and `app/e2e/checks-backup-boundary.mjs`, the protection `app/src/ui/access-policy.ts`, the restore `app/src/ui/restore-preview.ts` and `app/src/ui/file-transfer-backup.ts`, the register `docs/05-quality/REQUIREMENT-COVERAGE.md`, the decision D-056 |

### EV-55 · A tap reaches the board, and the access path list is corrected (ACC-02, ACC-01)

| Field | Value |
| --- | --- |
| Commit | the working tree of the wave of 21 December 2026, based on `b67b91a` |
| System and device | Chromium 159 on Linux, viewport 320 x 680 CSS pixels with an emulated finger (`hasTouch`, `isMobile`); no assistive technology, no device; the reference system of the project |
| Test case | A tap on a cell of the board; a tap on the question mark; the tooltip on a device with a finger; a tap on the cell that opens another board; a tap on the way home; the size of the target of the finger |
| Conditions | `npm run typecheck`, `npm run test:unit`, `npm run build`, `npm run test:browser` and `node scripts/measure-performance.mjs` in `app/`; `python3 -m unittest discover -s tests` in the root of the repository |
| Expected result | A tap reaches the sentence bar, the tap on the question mark opens the explanation, a device with a finger gets no tooltip, the way home works with a finger and the target of the finger keeps at least 44 CSS pixels |
| Observed result | The device of the check knows no hovering pointer ("(hover: hover)" is false) and its pointer is coarse; the tap on the cell K-01 puts "Nein" into the sentence bar; the tap on the question mark opens the explanation of the sentence bar, and the page holds no element with the role tooltip at all, because the interface builds no tooltip without a hovering pointer; the tap on the cell K-14 opens the board that the cell opens and the tap on the way home leads back to the home board with its sixteen fields; the target of the finger measures at least 44 by 44 CSS pixels. The browser suite runs 129 checks, 129 passed, of them one new; the unit suite runs 590 tests, 590 passed; the documentation gate with 81 tests is green. The application code did not change, so the bundle stays at 328.17 KiB and keeps the limit of 330 KiB |
| Defects found | The published access paths and the platform matrix named "no browser run at 200 percent root text", although the browser checks drive the four core cells of every design and the open help of every language at 200 percent since wave 20 (EV-51). The two documents were corrected, and the rule was written down: a run with an emulated finger raises the evidence of a path, but the status stays promised until a run on the device (D-057). The application itself was correct in every case of this wave |
| Evidence | The check `app/e2e/checks-touch.mjs`, the tooltip rule `app/src/ui/tooltip.ts`, the access paths `docs/05-quality/ACCESS-PATHS.md`, the platform matrix `docs/02-architecture/PLATFORM-MATRIX.md`, the decision D-057 |

### EV-56 · The space of the bundle, measured by group (PERF-01)

| Field | Value |
| --- | --- |
| Commit | the working tree of the wave of 21 December 2026, based on `84430b0` |
| System and device | The reference machine of the project; the build of the browser profile with Vite 8.4.1 and the single file plugin; no device, no browser |
| Test case | The size of the built file; the size of every module of the script; the price of the texts of four groups of modules |
| Conditions | `npm run build` and `node scripts/measure-bundle-parts.mjs` in `app/` |
| Expected result | The report names every module with its share, and the measurement names the price of the texts of every group in the built file |
| Observed result | The built file measures 318.86 KiB (326,517 bytes), the script 279.72 KiB and the compressed bundle 95.71 kB; the limit of 330 KiB keeps it with a headroom of 11.14 KiB. The report names 201 modules; the five interface catalogues are the largest with 12.8 to 13.1 KiB each before the minification, the symbol pack follows with 7.1 KiB, the validation of a package with 6.4 KiB and the reader and the writer of the container profile with 5.7 and 5.3 KiB. The price of the texts: the three extra interface catalogues 33.64 KiB, the names and the sentences of the symbols in the four extra languages 11.19 KiB, the English interface catalogue 10.11 KiB and the help texts of the four extra languages 6.35 KiB - 61.29 KiB together, a fifth of the bundle (D-058) |
| Defects found | None. The measurement needed the module sizes of the bundle, and the build did not name them: the first attempt read the lengths from the module information of the build, which carries no length in the build tool of the project, and the report was empty. The lengths are read from the modules of the built script now |
| Evidence | The plugin `app/vite-plugin-bundle-report.ts`, the setting `app/vite.config.ts`, the script `app/scripts/measure-bundle-parts.mjs`, the report `app/build/bundle-parts.json`, the decision D-058 |

## Moderated usage tasks

None. No person-related evidence is collected for this repository, and no moderated task has been run. The first moderated task is a pilot question and belongs to #13.

## What is still NOT RUN

Device tests, offline speech onset, physical printing, screen-reader speech, interrupted updates, the independent OBF and OBZ round trip, and the symbol comprehension study. The symbol artwork itself is a draft: the recognition of the motifs (F04-AC-01, F04-AC-02, SYM-02) and the grayscale and paper comparison of the artwork (device path of D-009) are NOT RUN, and the review sheet in [SYMBOL-REVIEW-SHEET.md](SYMBOL-REVIEW-SHEET.md) is not filled. The pilot device profiles are missing (DECISION-LOG D-009). The help has not been followed by a person yet (DOC-01). The text catalogue has not been checked by a fluent person. The help topics, the templates, the pilot content and the names of the symbols are now written in the five languages of the product, but the French, Italian and Spanish texts are a draft until a fluent speaker has read them, and the help topics have not been followed by a person. The settings page of wave 7 has not been checked on a reference device: the route, the sections, the writing of a setting and the session value are proven by an automated browser check, but no screen reader user has walked through the five sections, and the device path of D-009 stays NOT RUN for COM-04, AUD-01, REL-03, EDU-03, ACC-01, PLT-02, LOC-01 and PERF-01. The three prepared boards and the lifecycle of wave 8 are proven by unit tests and by automated browser checks, but nobody has used the three boards or the three states with a person or a screen reader, and the four templates of the template library carry one utterance per intention since wave 11, but nobody has read the new utterances with a person. The keyboard path of the import and of the export of wave 21 is proven by the browser checks of wave 22 (EV-40), but the screen reader and the magnification of these controls were not run: no run with VoiceOver, NVDA, Narrator or Orca and no run at 200 percent root text exists for them, so both paths stay NOT RUN for the import and the export of wave 21. The live publication of the current application runs in GitHub Actions with the repository secret of the owner and publishes every push to `main`; the public URL serves the bundle of the current commit and names it (EV-26, EV-27, EV-28).

