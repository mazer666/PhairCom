# PhairCom · Click Demo Evidence

**Scope:** Private HTML design prototype “Leinen & Petrol,” as of December 3, 2026. Synthetic K4/U4 boards only; no real audio output, persistent storage, file sharing, or production code. The private access link does not belong in the repository.

| Case | Input and observed result in Chrome | Demo result |
| --- | --- | --- |
| UX-01 · Expression | “Nein,” “Hilfe,” and “Pause” were selected; the sentence bar displayed the three terms. Moving back by one word removed “Pause.” | PASS |
| UX-02 · Sub-board | “Mehr” opened the second board. “Ausgangsansicht” returned to the main board and restored focus to “Mehr.” | PASS |
| UX-03 · Editor and A4 | “Wasser” was replaced with “Jause,” undone, and then replaced again. A4 displayed “Jause” in the same slot; grayscale could be enabled. After returning to the active board, the original slot was still “Wasser.” | PASS |
| UX-04 · Without Voice | A simulated voice failure was enabled. The board remained clickable, “Pause” was added to the utterance, and the visual output remained visible. | PASS |

Desktop preview: 1363 × 936 CSS pixels. Additional Chrome viewport simulations at 390 × 844 (narrow), 768 × 1024 (portrait tablet), and 1024 × 768 (landscape tablet): four consistent columns, no horizontal page overflow, and accessible printing, navigation, voice guidance, and A4 output. Smallest measured page of an active speech target: 67, 84, and 113 CSS pixels, respectively, rounded. This is not a statement of WCAG conformance or device support.

**NOT RUN:** Android hardware and verified opening in the project owner’s client, real audio and offline functionality, screen-reader/zoom matrix, physical printing, device rotation of an installed app, user observation, and UX-05. Demo click paths are separate from device and release verification. The visual direction remains open pending owner approval in #6.
