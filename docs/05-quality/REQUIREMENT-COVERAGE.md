# PhairCom · Requirement coverage of the M1 browser profile

**Status:** owner assessment of 5 December 2026 for the browser-first profile under [D-013](../00-governance/DECISION-LOG.md). The canonical source of the requirements stays [PRODUCT-REQUIREMENTS.md](../01-product/PRODUCT-REQUIREMENTS.md) together with `requirements-metadata.json`. This document changes no requirement and assigns no new ID.

## Method

The assessment combines two sources and keeps them apart:

- **Code trace** — a mechanical hint from `scripts/check_requirement_coverage.py`, which looks for the ID in `app/src`, `app/tests`, `app/e2e` and the evidence records. A trace is a hint, never a proof: a mention in a comment counts as well as a mention in code.
- **Assessment** — the owner's reading of what the code really does. The assessment decides the state; the trace only shows where to look.

Three states are used, and they are not the same as the status of the register:

| State | Meaning |
| --- | --- |
| **In code** | The behaviour exists in the browser profile and is covered by an automated check or a unit test. |
| **Partial** | A part of the requirement exists; the table names what is missing. |
| **Not started** | No code carries the requirement. |

A requirement that needs a device, a print, a screen reader or a person is **NOT RUN** and stays open even when the code exists. No entry in this table raises the status of the register.

## Summary

| State | IDs |
| --- | --- |
| In code | ACC-01 (partly), ACC-02, AUD-01 (partly), COM-01, COM-02, COM-03, COM-05 (partly), COM-09, EDU-01 (partly), EDU-02, EDU-04, GEN-01, GEN-02, GEN-04 (partly), INT-01, INT-03, LAN-01 (partly), LOC-01, LOC-02 (partly), LOC-03, PLT-02, PRV-01 (partly), PRV-02 (partly), REL-03 (partly), SEC-01 (partly), SYM-01 (partly), SYM-03 (partly) |
| Deferred by milestone | INT-02 (M2), PLT-01 (M3), OPS-02 (M3), REL-08 (M3 for the native path) |
| Not started | DOC-01, DOC-02, PERF-01, PLT-03, REL-07, SYM-02 |

## The 41 registered IDs

| ID | M | Code trace | What the code does | What is missing | Next step |
| --- | --- | --- | --- | --- | --- |
| ACC-01 | M1 | `app/src/ui/accessibility.ts`, `app/src/ui/board-view.ts`, `app/src/ui/styles.css` | Native buttons of at least 44 CSS pixels, visible focus, skip link, a live region that names the focused cell with its position, and an announcement of the board with its visible cells. | Screen reader on a device, 200 percent root text and magnification are untested; the manual part of the acceptance is open. | Run the manual accessibility test on the pilot devices (D-009) and record it in the evidence file. |
| ACC-02 | M1 | `app/src/ui/access-policy.ts` | The access path status is reduced to `promised` when a `verified` path has no evidence reference; a path is never raised above its status. | The list of access paths per profile is not published, so only the rule exists. | Publish the path list of the browser profile in the platform matrix and name the evidence for every path. |
| AUD-01 | M1 | `app/src/speech/voice-policy.ts`, `app/src/adapters/speech.ts` | Only local voices of the pilot profile are offered; an unknown voice is never presented as available. | The voice profile of every pilot device (name, version, language variant, source) is not recorded, because no device is confirmed. | Record the voice profiles of the devices named in D-009. |
| COM-01 | M1 | `app/src/core/seed.ts`, `app/src/ui/board-view.ts` | The four core utterances sit on the first four cells of the pilot board and are reachable without the editor; the browser check finds them by name. | Only the pilot board is prepared; three prepared boards per the acceptance are not yet in the data set. | Add two further prepared boards to the seed and check the core utterances on each. |
| COM-02 | M1 | `app/src/core/board.ts`, `app/src/core/types.ts` | Cells carry stable slot ids and keep their grid position; hiding a cell does not move another one. The browser check proves that a design change moves no cell. | Showing and hiding cells has no interface; the change of a position and the rotation test are open. | Add the deliberate hide, show and move actions to the editor and check the focus stays in place. |
| COM-03 | M1 | `app/src/ui/sentence-state.ts`, `app/src/main.ts` | The sentence bar collects entries, undoes the last one and clears itself; the sentence lives in the session and is empty after a restart. | The browser checks cover the gesture and not the sentence bar itself. | Add a browser check for speak, undo, clear and the empty state after a reload. |
| COM-04 | M1 | `app/src/adapters/speech.ts`, `app/src/speech/voice-policy.ts` | Speech uses the local voice only; there is no cloud fallback and no downloaded voice. | The onset measurement (p95 at most 800 ms, 20 utterances, offline) needs a confirmed pilot device. | Measure on the devices of D-009 and record the measurement. |
| COM-05 | M1 | `app/src/core/seed.ts`, `app/src/symbols/starter-pack.ts` | The five intents are marked in the seed, and the catalog of 48 de-AT terms is extensible. | A sub-board has no navigation; the interface shows a notice instead. | Open sub-boards in the board view and keep the slot ids of the home board stable. |
| COM-09 | M1 | `app/src/ui/sentence-state.ts` | One gesture starts one output; a deliberate repetition after the window starts a new one. The browser check holds Enter and counts the outputs. | Cancelling a running output is not implemented in the adapter. | Add the cancel path to the speech adapter and a check for it. |
| DOC-01 | M1 | — | The application has a skip link and a status notice. | There is no offline help for the roles, no keyboard help and no restore help. | Write the help texts of the browser profile and make them reachable offline. |
| DOC-02 | M3 | — | `SECURITY.md` names a confidential reporting channel. | No support channel per platform and no end-of-life policy for a profile. | Publish the channels and the end-of-life policy with the first release of a profile. |
| EDU-01 | M1 | `app/src/ui/editor-view.ts`, `app/src/ui/editor-controller.ts` | The editor is separate from the board, every action works with the keyboard, and no action needs drag and drop. | No undo of an edit, no replacing of a cell and no editing of a position in the interface. | Add undo, cell replacement and the position edit to the editor. |
| EDU-02 | M1 | `app/src/routines/library.ts`, `app/src/main.ts` | The four templates carry their own de-AT starter content, the template switch keeps the open routine and its step ids, and the browser check proves both. | The templates are not linked to the resource catalogues of the other languages. | Link the language catalogues of F-03 to the template library. |
| EDU-03 | M1 | `app/src/export/docx.ts`, `app/src/ui/styles.css` | A routine is written as an editable Word file, and the print area keeps the order of the steps on A4 in black and white. | The physical print, the colour and grayscale comparison and the paper check are not done. | Print on the pilot device and compare with the screen (device path of D-009). |
| EDU-04 | M1 | `app/src/core/routine.ts`, `app/src/ui/editor-controller.ts` | A copy is a separate routine with new step ids, the deletion asks for a confirmation and removes only the selected copy; the board stays untouched. The browser check proves the board is unchanged. | The explicit states draft, active and discarded are not modelled as states of a routine. | Model the lifecycle of a routine and show it in the editor. |
| EDU-05 | M1 | `app/src/ui/styles.css`, `app/src/export/docx.ts` | The print area keeps the order and the numbering of the steps and breaks a section as a whole. | No rule for a routine that needs more than one page, and an oversized step is not reported. | Define the multi-page rules and report an oversized step in the print preview. |
| GEN-01 | M1 | `app/src/core/seed.ts`, `app/src/routines/library.ts` | The starter content avoids school terms and names, and the design is not childish. | No adult board was prepared and reviewed with a family or an adult user. | Prepare an adult board from the general template and check it with a user. |
| GEN-02 | M1 | `app/src/ui/access-policy.ts`, `app/src/ui/editor-controller.ts` | The protected editor refuses the actions that change content, names the reason and leaves the communication and the return to the home board possible. | The separation of a self-managed profile and a shared device is not tested. | Prepare a protected profile and a self-managed profile and compare them. |
| GEN-04 | M1 | `app/src/ui/accessibility.ts`, `app/src/main.ts` | The return to the home board is always visible, the error causes are named with the next step, and the focus follows the visible workspace. | The failure states (failed save, invalid layout, unavailable editor) are not driven in the browser. | Drive the three failure states in the browser and check the board stays usable. |
| INT-01 | M1 | `app/src/exchange/format.ts`, `app/src/exchange/validate.ts` | The envelope `phaircom.native` version 1 is documented and versioned, the layout and the provenance travel with the package, and the browser check reads the written file. | The round trip with a second program that reads the format is not done; OBF and OBZ are a separate milestone. | Write a reader outside the application and compare a round trip (INT-02 preparation). |
| INT-02 | M2 | — | — | Deliberately not in M1; OBF and OBZ need an independent program. | Start with M2 after the browser profile is accepted. |
| INT-03 | M1 | `app/src/exchange/validate.ts`, `app/src/ui/file-actions.ts` | The package is validated completely before any write, an invalid package is rejected with a reason and without an automatic retry, and a field that cannot be represented asks for a confirmation before the loss. | The oversized payload and the remote asset are covered by unit tests only, not by the interface. | Add the two negative cases to the browser checks. |
| LAN-01 | M1 | `app/src/core/types.ts`, `app/src/main.ts` | Interface language, content language, theme and voice are separate settings; a change never rewrites the saved content. | The interface texts exist only in German although five languages are offered; a missing translation is not flagged before printing. | Introduce a text catalogue per language and flag the missing translation in the print preview. |
| LOC-01 | M1 | `app/src/data/storage.ts`, `app/src/adapters/local-storage.ts`, `app/src/data/backup.ts` | The state lives in the local storage of the browser, no request leaves the device, and a backup can be written and read back. The browser check aborts every request to another origin. | The restore onto a second installation is not done. | Import an export into a second browser profile and compare (device path of D-009). |
| LOC-02 | M1 | `app/src/data/backup.ts` | The envelope names the scope and the version, and a restore keeps the previous version; the existing copies stay. | The interface restores without showing what would be replaced. | Show the report of the restore inspection before the decision. |
| LOC-03 | M1 | `app/src/data/storage.ts` | A write goes to a temporary place and is swapped afterwards; a full storage keeps the last valid state, and the reason with the next step is shown. | The interrupted write and the storage pressure are covered by unit tests only. | Drive a full storage in the browser and record the result. |
| OPS-02 | M3 | — | The build is reproducible and the version is written in the package. | No version matrix and no integrity evidence for a delivered artefact. | Publish the matrix with the first release of a profile. |
| PERF-01 | M1 | — | — | No budget and no measurement for the named minimum devices. | Define the budgets and measure them per profile; the device path is open. |
| PLT-01 | M3 | — | The domain has no platform dependency, so a native shell can reuse it. | No native application exists for macOS, Windows, Linux, Android or iOS. | Deferred by D-014; the new review starts when two native shells are approved or a measured WebView limit blocks a MUST. |
| PLT-02 | M1 | `app/public/sw.js`, `app/src/ui/offline.ts`, `app/src/adapters/offline.ts` | The profile is one file that needs no installation and no account, the service worker prepares the shell, the state of the preparation is visible, and the browser check starts the profile again without a network. | The browser matrix and the restart on a real device are open; the limitation on a missing voice is visible but untested on a device. | Run the browser matrix and the device restart (device path of D-009). |
| PLT-03 | M1 | — | `docs/02-architecture/PLATFORM-MATRIX.md` names the target profiles. | The matrix holds no evidence status per profile. | Fill the evidence column of the matrix with the runs that exist and mark the rest as not supported. |
| PRV-01 | M1 | `app/src/data/inventory.ts`, `app/src/data/storage.ts` | The inventory lists every storage and export path with its data class, its purpose and its retention; the storage adapter reuses the same descriptions, so the runtime and the list cannot drift apart. | The inventory is not published as a document and not compared with the observed storage. | Publish the inventory as a document of the profile and check it against the observed storage. |
| PRV-02 | M1 | `app/src/core/routine.ts`, `app/src/data/backup.ts` | A copy is deleted with a confirmation, a backup can be deleted, and the export names the file that leaves the app. | No full reset of the profile and no visible notice about the content of a print. | Add the reset and name the content that leaves the app on export and on print. |
| QA-01 | M1 | `docs/05-quality/EVIDENCE-RECORDS.md` | Technical records name commit, system, case, conditions, expectation, observation and evidence; the moderated section is empty and says so. | The records of the device paths are missing because no device run has happened. | Keep the records current with every wave and open the moderated tasks. |
| REL-03 | M1 | `app/src/adapters/speech.ts`, `app/src/ui/voice-control.ts` | A missing voice leaves every tile active and shows a non-modal notice with the reason; the browser check proves the board stays operable. | The loss of the audio device during a session is not tested. | Disconnect the audio device on the pilot device and record the run. |
| REL-07 | M1 | — | — | The browser profile has no update path, so an interrupted update cannot be shown. | Define the update path of a profile and the repairable state with it. |
| REL-08 | M3 | `app/src/data/storage.ts` | The browser profile has its own storage path with its own backup and restore route. | There is no installed application, so the separation of both paths cannot be shown. | Revisit with the first native shell. |
| SEC-01 | M1 | `app/src/exchange/validate.ts`, `app/src/symbols/catalog.ts` | Active and remote content is rejected before any write, and the catalogue checks the provenance fields of every symbol. | The provenance register of the shipped libraries, fonts and data sets is not published. | Write the register of the shipped artefacts and block an inclusion without an entry. |
| SYM-01 | M1 | `app/src/symbols/starter-pack.ts`, `app/src/symbols/catalog.ts` | 48 de-AT terms with a stable id, a label, a speech text, search variants and provenance; the browser check finds `Jause`. | No artwork is shipped, so the terms are text only; the grayscale check is not done. | Decide on the artwork of the pilot set and check the terms in grayscale. |
| SYM-02 | M1 | — | — | The comprehension test needs people, not code; it is a moderated task. | Run the moderated task with the confused pairs (issue #13). |
| SYM-03 | M1 | `app/src/symbols/catalog.ts`, `app/src/ui/symbol-search.ts` | The catalogue finds duplicate labels, ambiguous motifs and shared search terms; one concept stays one search result. | The decision about the motifs is not recorded for every concept. | Record the decision of every motif of the pilot set. |

## Blocked on the device path

These requirements cannot be closed in the sandbox. They need one mobile and one desktop reference device with the operating system version, a German voice and a print path (D-009):

COM-04 (onset p95 at most 800 ms), AUD-01 (voice profile per device), REL-03 (loss of the audio device), EDU-03 (physical print), ACC-01 (screen reader, magnification, 200 percent text), PLT-02 (restart on a real device), LOC-01 (restore onto a second installation), PERF-01 (budgets per device).

## Next steps in order

1. Publish the access path list (ACC-02) and the data inventory (PRV-01) as documents of the browser profile.
2. Fill the evidence column of the platform matrix (PLT-03) and name the profiles as not supported where no run exists.
3. Close the gaps that need no device: the undo in the editor (EDU-01), the restore preview (LOC-02), the multi-page print rules (EDU-05), the reset and the export notice (PRV-02), the sub-board navigation (COM-05) and the offline help (DOC-01).
4. Prepare the language catalogue, so that the interface language really changes (LAN-01).
5. Run the device path and fill the records of the blocked requirements.

The mechanical hint for every ID is reproducible with `python3 scripts/check_requirement_coverage.py`. The mechanical hint is not the assessment.
