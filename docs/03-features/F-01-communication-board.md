# F-01 · Communication Board

**Status:** Draft v0.2, not approved. **Role:** Product/AAC and Accessibility. **Milestone:** M1. **Requirements:** COM-01, COM-02, COM-03, ACC-01, GEN-02, COM-05, COM-09, GEN-04, ACC-02. **Results:** NOT RUN.

## Purpose and Boundaries
The communication board provides fixed core positions, an optional sentence bar, expandable vocabulary, and self-managed or protected access to the editor. Only current inputs and technically necessary device settings are captured. A permanent communication history, usage statistics, personal profiles, and layouts automatically rearranged based on usage are excluded. Navigation is kept separate from historical usage data.

## Design

### Board and Editor
The board version in use keeps the grid, slot IDs, and assignments stable. A deliberately saved layout change creates a new state; the preview does not alter the active board. Core positions are not shifted or reassigned when adding cells, hiding cells, restarting the app, rotating the display, or switching boards. Additions receive their own IDs and positions. Changes to the layout or vocabulary are made exclusively in the editor and are displayed there.

The editor has two operating modes:

- **Self-managed:** Boards, labels, vocabulary, and layout can be edited.
- **Protected:** Changes require deliberate unlocking by the authorized person. Communication, sentence bar, undo, delete, and return to the home board remain available.

A restart restores the last deliberately saved board state; the sentence bar is empty. A failed save leaves the previous board unchanged and shows an understandable notice.

### Sentence Bar
The optional sentence bar shows only the current draft. It provides controls to speak, undo, and clear the sentence. Undo removes the last entry from the current sentence without revealing an earlier speech history. Deliberate reactivation of the same cell remains possible. Focus, selection, and triggered action are not treated as equivalent.

### States
- **Ready:** Core cells are reachable; the sentence bar is empty or contains the current draft.
- **Editing:** Visible focus; inputs are announced clearly.
- **Feedback:** Speech status, errors, or save notices are made visible and available to screen readers.
- **Protected:** Editing is locked; communication remains available.
- **Error state:** The last valid board remains operable.

## Synthetic Fixtures
At least three boards each contain Nein, Stopp, Hilfe, and Pause. Additional boards each contain at least one rejection, question, comment, request, and correction, as well as a sub-board. For extension checks, synthetic slot IDs such as `K-01` to `K-04`, `E-01` to `E-05`, and `U-01` are used. All labels and audio files are entirely fictional and contain no personal data.

## Error Messages and Recovery
- **Saving failed:** „Änderungen konnten nicht gespeichert werden. Die vorherige Tafel ist weiterhin verfügbar. Bitte erneut versuchen.“
- **Layout not possible:** „Die neue Position passt nicht in das Raster. Die bestehende Anordnung bleibt erhalten.“
- **Protection prevents changes:** „Der Editor ist geschützt. Kommunikation bleibt verfügbar.“

**Positive Recovery:** After a failed save, saving is attempted again or the changes are discarded; the communication board remains operable at all times. **Negative Recovery:** An invalid layout attempt produces neither a rearrangement nor a silent discard of the changes; the specific error is displayed.

## Accessibility, Privacy, and Interoperability
All main targets are at least 44 × 44 CSS pixels in size, can be operated by touch, keyboard, and screen reader, and have visible focus and understandable names. Color is never the only means of conveying meaning. Forced animations and time-based interactions are avoided. The target is WCAG 2.2 AA; no certification is claimed. Board and slot data are stored locally and in a documented, versioned schema so that exchange and later migration remain verifiable. Exports contain neither speech history nor hidden usage data.

## Performance Measurement Point
When opening a board and successfully activating a cell, the time until the visible response is recorded; when speaking, the time until local speech starts is additionally recorded. Evaluation: median and p95 for each pilot device; additionally, the number of detected focus losses. Measurements are performed with synthetic fixtures without personal data. The suggestions for visible feedback and cold start are provided in the [Best-in-Class Profile](../05-quality/BEST-IN-CLASS-SPECIFICATION.md); thresholds and devices are to be confirmed in #6.

## Acceptance Criteria and Evidence
All results are **NOT RUN** until real app and device versions are used. Evidence is tracked in the quality planning under unique evidence IDs.

### F01-AC-01 — COM-01
**Precondition:** Three synthetic pilot boards. **Action:** Open each board and check all four basic utterances by touch, keyboard, and screen reader. **Expected result:** Each utterance is reachable and can be triggered without returning to the editor; no plan or dialog overlays the board. **Method:** Manual check. **Evidence:** Test protocol and screen recording for each board.

### F01-AC-02 — COM-02
**Precondition:** Board with core and extension cells. **Action:** Hide a cell, restart the app, rotate the display, and switch boards. **Expected result:** Grid positions, slot IDs, and assignments remain unchanged; no automatic reflow or frequency-based sorting occurs. **Method:** Before/after comparison. **Evidence:** Grid snapshots and state log.

### F01-AC-03 — COM-03
**Precondition:** Optional sentence bar. **Action:** Combine „Ich möchte“ and „Pause“, undo the last input, add it again and speak the sentence, then deliberately speak it a second time, clear the bar, and restart. **Expected result:** Undo removes exactly the last component; speaking can deliberately be repeated. Clearing the sentence bar and restarting leave the bar empty; no utterance appears in backup or diagnostic exports. **Method:** Manual sequence using keyboard and screen reader. **Evidence:** Synthetic state captures and operation log.

### F01-AC-04 — ACC-01
**Precondition:** Main board on confirmed pilot device and desktop versions. **Action:** Perform main paths using touch, keyboard, and screen reader. **Expected result:** Targets of at least 44 × 44 CSS pixels, visible focus, named controls, no color coding as the sole means of conveying information, no forced animations, no focus trap, and no activation solely by focusing. **Method:** Automated check plus manual check. **Evidence:** Test report, screen reader log, and video evidence.

### F01-AC-05 — GEN-02
**Precondition:** The same installation in self-managed and protected configurations. **Action:** Make or attempt changes in the editor, trigger communication, and switch to the home board. **Expected result:** Self-management is possible; protection prevents accidental changes, without blocking communication or switching to the home board. **Method:** Comparison of both configurations. **Evidence:** Configuration and operation log.

### F01-AC-06 — COM-05
**Precondition:** Synthetic board with the five intents and a sub-board. **Action:** Express one utterance for each intent, open the sub-board, and add words. **Expected result:** Before and after, the slot IDs and positions of the core cells are identical. **Method:** Structural before/after comparison. **Evidence:** Table export of both states.

### F01-AC-07 — COM-01/02 and GEN-02, failed change
**Precondition:** A valid active board and a separate draft. **Action:** Select an invalid slot, then simulate a write error for a valid change and return to communication. **Expected result:** Understandable notice without blocking communication; the old board and four core utterances remain available, and the old slot assignment is unchanged. **Method:** Error injection and reopening on a pilot profile. **Evidence:** Before/after slot list and error log.

## Prepared Boards of the Pilot (wave 8)

The data set holds three prepared boards of the pilot, all of them reachable from the communication view without the editor:

| Board | Id | Fields | Content |
| --- | --- | --- | --- |
| Start | `board.pilot.start` | 16 | the pilot board, unchanged |
| Auswahl | `board.pilot.auswahl` | 9 | the four core utterances, Ja, Bitte, Danke, the cell `Alltag` that opens the third board, and `Zurück` |
| Alltag | `board.pilot.alltag` | 9 | the four core utterances, Essen, Trinken, Toilette, Jause, and `Zurück` |

The four core utterances (Nein, Stopp, Hilfe, Pause) sit on the same first four cells (K-01 to K-04) of every board, so they stay reachable and easy to point at. The cell `Alltag` opens the third board and the cell `Zurück` leads back to the home board, so the way back always exists (COM-05, GEN-04).

A change of the text or of the symbol of a cell keeps the board that the cell opens (COM-02, COM-05). The defect that removed the destination on every change is documented in the [decision log](../00-governance/DECISION-LOG.md) (D-023) and in the [evidence records](../05-quality/EVIDENCE-RECORDS.md) (EV-16).

The acceptance of this section is still open: no person has opened the three boards with touch, keyboard and a screen reader, and the four templates of the template library do not yet carry one utterance per intention, so COM-05 stays partly open.

## Open Design Decisions
- Standard schema and versioning for board and slot data.
- Approval process and protection mechanism for supported use.
- Concrete measurement thresholds after confirmation of target devices.
- Handling of additional board groups and limited display space.
- Security and privacy review of local persistence.
