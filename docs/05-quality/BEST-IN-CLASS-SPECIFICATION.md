# PhairCom · Best-in-Class Product Specification

**Status:** Draft quality baseline. The requirements and thresholds are development and acceptance targets, not the results of a test or a marketing claim. The technically binding IDs appear exactly once in the [Product Requirements](../01-product/PRODUCT-REQUIREMENTS.md). This document defines test cases, priorities, and the intended competitive advantage.

## 1. Category and Product Promise

We initially measure PhairCom as **open, locally usable Augmentative and Alternative Communication (AAC)** for people of any age who communicate with symbols and/or text. Core task: A person can say something themselves at the critical moment; their familiar board remains recognizable on another device and on paper. Delivery targets: macOS, Windows, Linux, Android, iOS/iPadOS, and browsers; verified per profile, rather than claimed on the basis of a shared codebase. Learning, independent use, and use with support are equally valid goals.

**Not the category:** Clinical efficacy, universal intelligibility of symbols, the largest symbol catalog, full parity among all access methods from day one, or a replacement for existing individual communication aids. Digital, printed, and other familiar forms of expression complement one another. AAC framework: [ASHA](https://www.asha.org/Practice-Portal/Professional-Issues/Augmentative-and-Alternative-Communication/).

## 2. The Three Advantages We Intend to Demonstrate

1. **Communication remains available and familiar.** Start directly in the board; do not hide “No,” “Stop,” “Help,” and “Pause” in the editor or behind a dialog. Core positions remain unchanged when expanding, hiding, rotating, and in compatible views; a different grid size is a deliberately chosen different board. Offline errors must not block the remaining communication path. What matters in comparison is whether someone can find their goal, not how quickly that person communicates.
2. **One template for the app, browser, and A4 printout.** Edit it yourself or prepare it with assistance, without accidentally restructuring the active board. The printout has the same order, empty spaces intentionally remain empty, and color is not a prerequisite. Preparation by other people must never become a prerequisite for self-directed communication.
3. **The board belongs to the person.** No account, advertising, telemetry, or permanent utterance history. Local backup, explicit transfer, and restoration. Independent exchange through OBF/OBZ is a separate acceptance goal and is not equivalent to proprietary backup.

## 3. Product Requirements by Quality Area

### Expression and Vocabulary (COM-01 through COM-05)

- The pilot vocabulary distinguishes cross-context words from situational words. Coverage: asking, declining, interrupting, commenting, asking a question, communicating feelings or preferences, and correcting a misunderstanding. No coercion to choose only from suggested responses. Example: «Nein» → «anders» → «ich möchte» + «Pause»; question example: «Wann» + «gehen wir?». Prepare demonstration paths for these; do not impose mandatory formulations on users.
- Expansion: Provide additional words, subboards, or supplementary text input as needed. Free-text input is not a replacement for accessible symbols, and a progress path must not automatically rearrange words. New or hidden fields must not unintentionally shift existing anchors and focus order.
- Output: The selection must be visually unambiguous and unambiguous through the available assistive technology, with undo available before the entire utterance is deleted. Quick access must not be lost in the selected state. Do not use an internet fallback for audio. If a voice is unavailable, clearly state that the board can still be displayed or operated.

### Interface and Access (ACC-01, GEN-01/02, and QG-07)

- **Kommunizieren** is the default surface, while **Vorbereiten** is a spatially and functionally separate workspace. Suggestions appear only on request; there must be no unnecessary banners, decorative animations, forced tours, or mandatory cloud use.
- Visual language: age-neutral, with consistent typography, spacing, and contours. Default, selected, focused, unavailable, and error states must be distinguishable even without color or sound. The difference between selected and currently focused must remain visible. Use dedicated design tokens for typography, spacing, status, and surfaces; do not use small helper text as a substitute for clear controls.
- Test touch, keyboard, and screen reader during the pilot. Do not describe optional eye-gaze control or switch access as available; if required for a participating person, use it only after the access path has been verified. When magnified, essential fields must not be obscured or silently rearranged. Contrast and target sizes must comply with the existing accessibility goal, verified through manual testing and testing on actual devices. [W3C: Include users in accessibility testing](https://www.w3.org/WAI/test-evaluate/involving-users/).

### Symbol Language (SYM-01/02)

- Treat the first approximately 48 concepts as a **curated starter set**, not as a ceiling on expression. Test verbs, social words, and abstract concepts alongside common nouns. Include regional search terms and alternative labels (for example, «Jause», «Toilette/Klo») without duplicating symbol IDs. Remain neutral with respect to age and life circumstances.
- Before release, test core concepts and especially similar pairs in context with volunteers; first without a prescribed label, then with a label or demonstrated situation. Document confusion between «Hilfe» and «Stopp», and between «Pause» and «Fertig», individually rather than hiding it in an average. Recheck perception in grayscale and at a small tile size. Abstract symbols are learnable; after repeated confusion, offer an alternative representation, text, or corrected graphic.
- Every asset entry must include creator, source, license, version, and review status. Maintain self-created symbols through editable vectors and comprehensible rules. Undocumented third-party assets must not enter the delivery or test evidence.

### Editor, Printing, and Protection Against Data Loss (EDU-01–03, LOC-01, INT-01/02)

- Fast path: Open template → duplicate/modify → preview → save or print A4; WYSIWYG relative to the defined grid, not to pixel dimensions. No expertise in file formats and no manual cleanup required.
- Make the comparison before/after the change visible; deliberately use a prepared board only afterward. Automatic restoration must never overwrite the last demonstrably valid version on its own. After cancellation, data migration, or an invalid import, the last valid state must remain usable or explicitly restorable.
- Native backup/round trip in M1; independent OBF/OBZ interoperability in M2. After a third-party import, do not check only the success dialog; also check slots, text, language settings where representable, navigation, and assets. Explicitly identify unsupported fields before a lossy import or export. No background transmission for validation. [OBF/OBZ specification](https://www.openboardformat.org/docs).

## 4. Acceptance Profile

| Evidence | Minimum Measure and Measurement Point | IDs |
| --- | --- | --- |
| BIC-AC-01 · Expression Immediately | On defined templates, “No,” “Stop,” “Help,” and “Pause” are reachable from every associated subboard in no more than two activations; from the main board, in one. No dialog, account, or editor in between. Demonstrate spontaneous expression, correction, and return separately using synthetic boards. | COM-01/02/03/05, GEN-02 |
| BIC-AC-02 · The Grid Remains | Zero unintended position changes when adding, hiding, switching subboards, rotating, restarting, or performing a backup round trip in the defined device/layout matrix. Use an exact slot comparison, not only visual inspection. | COM-02/05, EDU-03, INT-01 |
| BIC-AC-03 · Responsiveness | Target for baseline release: p95 ≤100 ms from successful activation to visible feedback and p95 ≤2 s until an already configured board is operable following a cold start on the defined minimum device. COM-04 separately: p95 ≤800 ms until audible speech onset, offline on qualified devices. | COM-04, QG-05, PLT-01/02 |
| BIC-AC-04 · No Network, with a Way Back | Restart the app, use the board, and print/export it, then restore a backup. On the web, first complete the officially prescribed offline setup. If speech is unavailable or the network connection is broken, the board must remain operable; there must be no silent network access for speech, symbols, or communication. | COM-04, EDU-03, LOC-01, PLT-01/02 |
| BIC-AC-05 · Template and Paper | Target in accordance with EDU-01: no more than 120 seconds from a pre-opened template to the A4 print version in both prescribed acceptance runs. The additional comparison separately records entry, assistance, errors, and total time. Color and grayscale without clipped cells; words, navigation, and grid order must match. | EDU-01/02/03 |
| BIC-AC-06 · Access and Quiet Operation | All primary paths are operable without color recognition, sound, dragging, or mandatory mouse use, provided the selected access path is supported; visible focus, accessible names, no focus trap, and no unintended activation upon cancellation. A missing necessary assistive technology blocks the claimed use. | ACC-01, GEN-01/02, QG-07 |
| BIC-AC-07 · Understanding | Consult on core concepts and test them at no fewer than two display sizes and in grayscale. Every repeatedly observed critical confusion must receive a correction and a retest, not merely an overall score. | SYM-01/02 |
| BIC-AC-08 · Retaining Data | Negative cases: corrupted package, interrupted update, and unavailable storage. Zero loss of previously confirmed boards in the tested failure-case matrix. Conduct the OBF/OBZ round trip separately with an independent application and documented format limitations. | LOC-01, INT-01/02, PLT-01/02 |

The two-activation limit and new latency targets are proposed release thresholds: decide on them together with the baseline and document any changes. Before releasing a device profile, there are no exceptions for lost boards, blocked communication, or hidden network substitutes. An untested browser, missing input device, or unavailable competitive access method means **NOT RUN**, not green.

## 5. Release Stages

- **M0A:** Review the [comparison plan](COMPETITIVE-BENCHMARK-PLAN.md), design draft, test profiles, and objectives. Include affected people before the technical specification is finalized; do not ask only support persons.
- **M0B:** Small feasibility chain on at least one mobile device, one desktop, and one browser. Record UI response, audio, grid, and recovery separately. Make no claim covering all six targets.
- **M1:** All M1 MUST criteria are met, with no critical access, communication, data, or privacy blockers for the pilot profiles. Formative feedback is a usability evaluation, not a clinical study.
- **M2/M3:** Independent format evidence, comparative evaluation, and release of each app/browser profile actually tested.
- **Public Comparison:** Name only the specifically measured strength, together with the tasks, versions, sample, devices, limitations, and date. “Best in Class” remains an internal development objective as long as there is no robust and reproducible comparison for the clearly named category.
