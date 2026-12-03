# PhairCom · Requirements Specification v0.1

Status: active draft requirements baseline, 2 December 2026. **MUST** requirements are acceptance conditions. Numerical targets are not test results.

## 1. Purpose and product decisions

PhairCom helps people of all ages express themselves using symbols. Supporters can make routines and choices visible without restricting self-directed communication. Intended settings include school, family, supported settings, and independent everyday life. No age, diagnosis, or school profile is required. Speaking and reading are not prerequisites. PhairCom does not replace an established communication aid. A routine strip shows what is happening during a lesson; the communication board remains separately available as the child's voice. Neither should obscure the other.

Lead scenario: A teacher prepares a board on a computer, uses it on a tablet, and prints the same board as a fallback. During a transition, a child can say «Stopp» or «Pause» and then return to the previous view without looking for familiar cells again.

**Best-in-class goal:** Communication and routine aids from the same editable template, reliably available without internet access, an account, or vendor lock-in.

## 2. MVP and acceptance

| ID | MUST | Acceptance before the pilot |
|---|---|---|
| COM-01 | MUST: Provide an uncluttered communication mode with symbols and optional labels. Core utterances (e.g. Nein, Stopp, Hilfe, Pause) remain reachable on pilot boards. | Open three prepared boards, find all four utterances on each, and trigger them without returning to the editor. No schedule or dialog covers them. |
| COM-02 | MUST: Keep fixed cell positions per board. Do not shift cells automatically or sort by frequency. Layout changes are deliberate actions by the teacher. | Hide a cell, restart, rotate the display, and switch boards. Existing fields keep their grid positions and mappings. |
| COM-03 | MUST: Support single utterances and an optional sentence bar with speak, undo, and clear. Do not keep a persistent communication history. | Build «Ich möchte» + «Pause», undo the last entry, add it again, and speak the phrase. The sentence bar is empty after restart. |
| COM-04 | MUST: Provide intelligible offline German speech on devices confirmed for the pilot. Verify device capability before the pilot. If no voice is available, the visual view remains usable and teachers get a clear notice. | Turn off Bluetooth and networking; cold start and trigger 20 German pilot utterances. Speech onset p95 is at most 800 ms on the pilot device; no cloud dependency. A device without working local audio does not meet the pilot audio criterion. |
| COM-05 | MUST: Offer extensible vocabulary for rejecting, asking, commenting, expressing wishes, and correcting without changing familiar core positions when new words are added. | Use synthetic boards for at least one utterance per intent; add a sub-board and words. Verify identical core slot IDs and positions before and after. |
| EDU-01 | MUST: Provide a separate editor for choosing and duplicating templates, searching symbols, replacing cells, editing text and position, and undoing edits. Keyboard operation must not require drag and drop. | Two teachers each edit a choice board without help and prepare A4 within two minutes, measured from the open template. |
| EDU-02 | MUST: Provide four templates: everyday communication, «Jetzt–Danach» (now–next), visual daily schedule, and choice board. Nobody has to complete a routine before being allowed to communicate. | A teacher switches from the daily schedule to communication and back; the current step is preserved. |
| EDU-03 | MUST: Export A4 for printing in color and grayscale, keeping the positions, symbols, and text associated consistently. | Print pilot boards and compare them with the tablet. Normal A4 printing does not clip content. Print preview is available without a network. |
| SYM-01 | MUST: Target an initial de-AT set of 48 terms: approximately 24 cross-context and 24 situational terms, initially for the school pilot. Each term has a stable ID, visible label, speech text, search variants, and traceable provenance. | Every shipped symbol has an ID, author, source, license, version, and review status. «Jause», «Toilette/Klo», and «Pause» lead to the agreed matches. Check symbols in grayscale. |
| SYM-02 | MUST: Test critical and easily confused symbols for comprehension in context before release. | Test Hilfe/Stopp and Pause/Fertig at two sizes and in grayscale. Correct repeatedly confused critical symbols or add a clear alternative, then retest. |
| ACC-01 | MUST: Support touch, keyboard, and screen readers. Provide targets at least 44 × 44 CSS pixels on the main board, visible focus, no color-only meaning, and no forced animation. WCAG 2.2 AA is a target, not a pre-emptive conformance claim. | Run core flows on the pilot device and on desktop with keyboard and screen reader. No loss of focus or unlabeled controls. Run both automated and manual checks. |
| LOC-01 | MUST: No account, advertising, telemetry, or cloud sync. Keep boards and settings local. Provide explicit backup and restore, including offline. | Enable airplane mode, restart the app and device, open and edit a board, and import the export on a second installation. Check speech and export paths for outbound network traffic. |
| INT-01 | MUST: Provide a documented, versioned local exchange format that preserves layout, references, and provenance on round-trip. Open Board Format (.obf/.obz) is a separate milestone, not a compatibility claim. | Export and import a test board and compare. Reject corrupt or unknown packages with a clear error and without altering existing boards. No remote assets in pilot imports. |
| INT-02 | MUST: In M2, exchange OBF and OBZ with at least one independent application and explicitly identify fields that cannot be represented losslessly. | Test one OBF and one OBZ package in each direction. Compare slots, symbol references, and representable navigation. Verify that unsupported fields trigger a warning and a safe cancellation option before import or export. |
| GEN-01 | MUST: The core app and vocabulary are independent of age, diagnosis, and setting. School is a template pack. Use the home board and labels without school terminology; the interface should not look childish. | Create an adult board for «unterwegs / Arztbesuch» from the general template. Use utterances such as «Ich möchte etwas fragen», «Bitte langsamer», and «Ich entscheide selbst» and print without school references. In a second test, use the same general template for family/home. |
| GEN-02 | MUST: Independent users can edit their own boards and settings; supporters can protect the editor from accidental changes when needed. | Test the same installation with self-managed editing and with protected use. Protection does not hinder communication or returning to the home board. |
| PLT-01 | MUST: Deliver an independently launchable app for macOS, Windows, Linux, Android, and iOS/iPadOS, without opening a website in a browser to start it. | On every released platform, install through the intended method, launch, open a board offline, and demonstrate the offered OS integrations, data migration, and supported assistive technology. |
| PLT-02 | MUST: Also provide a standalone web version with no installation or account required. | Open via URL in a supported browser, use a board, and export it. After documented offline setup, reopen without a network where the browser profile being released supports it. Show limitations, local backup, and missing voice; no silent cloud fallback. |

## 3. Symbols and openness

Develop an original visual language. Do not trace third-party symbols, copy an existing catalog, or use unlicensed graphics in design, training, or test material.

Start with abstracted, high-contrast vector artwork. Show verbs as actions and nouns as distinguishable objects. Test abstract or easily confused concepts in context; offer alternative symbols or text if needed. Original symbols are the long-term goal. A clearly separated and suitable third-party pack may accelerate the start if licensing, redistribution, and attribution are established per asset. One candidate for review: [Mulberry Symbols](https://github.com/mulberrysymbols/mulberry-symbols/blob/master/docs/README.md).

**Proposed initial licenses:** AGPL-3.0-or-later for code, as with Vocument; CC BY 4.0 for original artwork. Third-party material retains its own terms. Keep manifests and license files separate and check provenance in the build. Do not mix or relabel licenses.

## 4. Architecture and project boundaries

Target installable apps for five platform families and a separately verified web version. Share domain logic, formats, symbols, and design rules; use platform adapters where needed. Choose the app delivery model and toolchain after the feasibility comparison in [F-07](../03-features/F-07-platform-delivery.md).

Domain model: `Symbol` (ID and metadata), `SymbolPack` (version, provenance), `Board` (grid and slots), `Tile` (symbol reference, label, speech text, optional destination board), `Routine` (ordered steps), and `Preferences` (local). Keep templates, editor, runtime view, speech, printing, and exchange separate. Layout changes do not retroactively alter a board already used in lessons. Use test data to verify migration and recovery.

**Outside the MVP:** Student records, performance or behavior analytics, in-app AI symbol generation, cloud collaboration, distribution of student profiles, importing real photos, and custom eye-gaze or switch-scanning implementations. Verify access via existing assistive technology in the spike. Access routes required by individuals remain a pilot criterion even when not implemented by the MVP.

## 5. Milestones

1. **M0 · Technical and teaching spike:** 4×4 board with synthetic data, fixed positions, offline audio, and A4 on target devices. Outcomes: verified device/feature matrix, initial interaction trial, documented architecture decision, and evidence of an everyday board with no school context.
2. **M1 · Teaching MVP:** Editor, four templates, local data, printing, starter set, and test evidence for COM/EDU/SYM/ACC/LOC/INT. Release only after review of the [pilot plan](SCHOOL-PILOT.md).
3. **M2 · Open exchange:** Compare .obf/.obz with an independent test application; verify round-trip and warnings for unrepresentable fields. Benchmark materials preparation and offline use against an existing AAC app and the current school workflow.
4. **M3 · Expansion based on need:** Complete app and browser rollout, add regional languages and symbol packs, and extend access methods. Do not add a feature just to fill a comparison table.

**Engineering standard:** Small, understandable modules. Each requirement has a test or a manual verification record. CI checks the schema, licenses, and main user flows. The README, architecture decisions, and where-to-change notes are part of the release.

## Sources and comparisons

- [ASHA: AAC, core vocabulary, and modeling by communication partners](https://www.asha.org/Practice-Portal/Professional-Issues/Augmentative-and-Alternative-Communication/).
- [Cboard](https://github.com/cboard-org/cboard) as an open reference for browser boards and speech; [Open Board Format](https://www.openboardformat.org/) for interoperability.
- [W3C: WCAG 2.2](https://www.w3.org/TR/WCAG22/) and [44 × 44 target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced) as quality references.
- [GDPR, Article 5](https://eur-lex.europa.eu/eli/reg/2016/679) as background on data minimization. An offline design does not replace a review of the specific use in school.
