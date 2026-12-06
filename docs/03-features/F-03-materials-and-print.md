# F-03 · Templates, Editor, and Printing

**Status:** Draft v0.2, not approved. **Tests:** NOT RUN. **Role:** Product/AAC and QA. **Milestone:** M1. **IDs:** EDU-01, EDU-02, EDU-03, GEN-01, EDU-04, EDU-05.

## Purpose and Non-Goals

The F03 document describes the user interface for templates, symbol-based communication, and A4 printing. Diagnostic features and a separate editorial system outside the product are out of scope. The requirements from ACC-01 apply unchanged; the primary editing and printing workflows have named interactive elements and visible focus. The core app and core vocabulary are usable independently of age, diagnosis, and setting. School is offered as a template package, not as a prerequisite.

## Behavior and Technical Boundaries

The templates “Kommunikation im Alltag”, “Jetzt–Danach”, “Visueller Tagesablauf”, and “Auswahltafel” are available. The editor provides template selection, duplication, symbol search, field replacement, text and position changes, and undo functions. All interactions can be completed using the keyboard; drag-and-drop is not required. Access to the communication board never depends on progress through the template workflow. Symbols, text, and empty spaces are carried over into the print output from the same version of the board.

Adult and family workflows are maintained separately. The general communication template contains no school-related terminology and can be used by adults as well as for family and home use. The scope of exchange formats and backups is described in F06 and F05.

## Performance

Target profile: Two teachers create an A4 print version from an already open template, without assistance, in no more than two minutes. Timing begins with the template already open and ends when the A4 print version is ready, excluding the wait time for the physical printer. Physical output is tested separately. A measurement point for editing responsiveness remains to be defined and must be established before acceptance.

## Interaction, Errors, and Recovery

When switching between the daily routine and communication, the current step is preserved. If print preparation fails, the board remains editable and unchanged. After an export is cancelled or fails, the previous working state is preserved. An example message is: “Druckfassung konnte nicht erstellt werden. Deine Tafel ist unverändert.” (Literal app message.)

## Privacy, Rights, and Exchange

The app operates without an account, advertising, telemetry, or cloud synchronization. Boards and settings remain local. Export and import follow F06. Rights to templates, symbols, and text are not governed by this document; corresponding evidence is to be maintained in F04.

## Acceptance

All test cases are NOT RUN. Approval will be granted only after documented evidence has been provided and all open decisions have been resolved.

### F03-AC-01 · EDU-01

- Precondition: A template is open; two teachers are available without subject-matter guidance.
- Action: Each teacher duplicates the already open template, edits the synthetic selection board, and generates the A4 print version. The complete feature list, including symbol search, position changes, and undo, is tested separately using only the keyboard.
- Expected result: Every action is accessible without drag-and-drop; undo reverses the respective latest effective change.
- Method/Target profile: Observed individual tests using a stopwatch; the target profile is no more than two minutes per person, measured from the pre-opened template until the A4 print version is ready. The separate keyboard test has no time limit.
- Evidence: Test protocol, timing values, task list, screenshots, and A4 printouts.

### F03-AC-02 · EDU-02

- Precondition: The visual daily routine is open.
- Action: A teacher switches to the template “Kommunikation im Alltag” and then switches back.
- Expected result: The previously active step is preserved when switching back and forth; the four-template selection is available without any hidden prerequisite.
- Method/Target profile: Functional test with no time limit.
- Evidence: Before-and-after recording, test protocol, and error report.

### F03-AC-03 · EDU-03

- Precondition: Color and grayscale pilot boards containing positions, symbols, and text are ready; the available print preview is reachable without network access.
- Action: The boards are printed as A4 pages in color and grayscale and compared with the on-screen display or a tablet.
- Expected result: Position, symbol, and text remain consistently associated; long text, intentionally empty spaces, and symbols retain their associations and order; no elements are cut off during standard A4 printing.
- Method/Target profile: Functional acceptance and visual comparison test; the printer and settings must be documented in the test protocol.
- Evidence: Printouts in both modes, comparison photos, association protocol, and discrepancy list.

### F03-AC-04 · GEN-01

- Precondition: The general template with no school-related content is available.
- Action: An adult creates a board for “unterwegs / Arztbesuch” from it, containing “Ich möchte etwas fragen”, “Bitte langsamer”, and “Ich entscheide selbst”. A second test creates a board for family and home use from the same template.
- Expected result: Both workflows are possible without age, diagnosis, or setting selection; both boards are usable and printable without school-related terminology. Age neutrality is additionally assessed through a structured UI review.
- Method/Target profile: Two separate scenarios with no time limit.
- Evidence: Both board drafts, printed outputs, visual inspection protocol, and symbol provenance evidence used.

### F03-AC-05 · EDU-01, EDU-02, EDU-03
- Precondition: An active board and a separate copy are open in the editor; in one workflow, step 2 is active.
- Action: Edit the copy, check switching to communication, cancel the print preview, and then simulate an unavailable output path.
- Expected result: The active board remains unchanged and accessible, the workflow returns to step 2, the copy is not lost, and the error is reported without creating a focus trap.
- Method/Target profile: Keyboard and screen reader in the confirmed desktop profile; a second run using touch on the pilot device.
- Evidence: Synthetic board states and focus/error protocol.

## Lifecycle of a Routine (wave 8)

The lifecycle is explicit in the data model and not only in the interface. `Lifecycle` in `app/src/core/types.ts` is `draft`, `active` or `discarded`, and a routine as well as a board carry it as `status`. The rules live in `app/src/core/routine.ts`:

- A new routine is a draft.
- A copy is a draft, and the original keeps its own state.
- `activateRoutine` puts one routine into use; the routine that was in use becomes a draft, and no board changes.
- `discardRoutineCopy` sets the state to `discarded`. The record stays, so nothing is lost silently, but the copy is no longer offered (`visibleRoutines`).

In the interface the state is part of the name of the copy (`Morgen · Aktiv`), the row `Status der Routine` names it, and the button `In Gebrauch nehmen` puts the open routine in use. The exchange format carries `status` as an optional field, so packages of older versions stay readable.

The acceptance of this section is still open: no teacher has walked through the three states, and the state is not yet exchanged with a reader outside the application (INT-01).

## Open Decisions

- Define the measurement point and threshold for general editor response time.
- Define supported A4 printers and permissible layout deviations.
- Confirm the scope and prioritization of the undo function across multiple levels.
- Approval and legal assessment are not based on this document.
