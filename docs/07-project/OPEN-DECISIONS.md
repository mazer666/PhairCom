# M0A Decisions and Approval for M0B

**Status:** Approved for the isolated technical spike. References: [M0A review](../05-quality/reviews/M0A-BASELINE-REVIEW.md) and [#6](https://github.com/mazer666/PhairCom/issues/6). References: click evidence `8ce908fa4c9b9abce0297021f16e69ff8585d29e`, platform test cases `8913756a43279c167d5ae6e4770de7555e96f7d0`.

## Decision of 3 December 2026

- **D-01 approved and expanded:** Leinen & Petrol as the starting design. Five manually selectable designs: **Hell**, **Dunkel**, **Leinen & Petrol**, **Graphit & Kobalt**, and **Kontrast+**. The names and precise design of the latter two are implementable design proposals, not separate owner approval. Selection is available locally/offline and is retained after restart. It does not change tiles, symbols, order, core utterances, the active board, or speech logic. It can be operated by keyboard and screen reader without color codes as the sole state indication. Print remains light and separately optimized. Kontrast+ supplements but does not replace contrast and focus checks for all five designs.
- **D-02 approved as test targets**, not as measured performance.
- **D-03 approved for the isolated #7 technical spike.** No architecture, product, pilot, or delivery approval. All device checks not yet executed remain NOT RUN.

## Original recommendation and boundaries

| Decision | Recommendation | Not approved at the same time |
| --- | --- | --- |
| D-01 · Visual direction | **Leinen & Petrol** as the default direction for the spike. Graphit & Kobalt remains a comparison design. Four required flows tested in the private click-through demo; device sizes simulated. | No statement about the accessibility or functionality of the later product. |
| D-02 · Measurement boundaries | **Adopt as targets for the tested profiles:** core utterance in 1 activation on the main board, in at most 2 on prepared subboards. Visible feedback p95 ≤100 ms, prepared operable cold start p95 ≤2 s. COM-04 p95 ≤800 ms already applies in the draft baseline. The 20% target remains an internal comparison hypothesis with at least an equal success rate, not a sales promise. | No measured value is claimed. Blocked communication, data loss, or an untested required access path cannot be offset by good timing values. |
| D-03 · M0B start | **Approve the baseline for the isolated #7 technical spike.** First confirm a real Android device with TalkBack, an Apple Silicon Mac with VoiceOver, and Chrome as a separate web run, and record OS/version data, the German voice, and the print route. If hardware is unavailable, test only demonstrable paths and identify the gap. | No architecture, product, pilot, or store approval. No new release, purchase, or use of a private device without existing authorized access. |

## Adopt for the spike and verify later

- **COM-03/04:** A physical input gesture should not accidentally trigger more than once; intentionally activating the same utterance again must remain possible. A missing voice must not block visual expression, but it is not an audio PASS. Offline functionality testing and an instrumented network test with network access available are separate pieces of evidence.
- **LOC-01 / PLT-01/02:** On write and update errors, preserve the last confirmed data or provide a traceable restart. Browser storage can be lost; after an explicit profile cleanup, plan for restoration only from an external copy. Deliberately initiated file and print routes each constitute a separate operating-system boundary. Prepared tile text belongs to the board; transient utterances and speech history do not belong in backups or support material.
- **INT-01 / SYM-01:** Reject invalid/unknown or non-permitted packages before write operations. Recommended conflict dialog: cancel safely by default, deliberately import as a copy, and replace only with a clearly stated impact. Establish exact size limits only for the import adapter after a documented resource check. Unresolved image, font, voice, or data rights block the respective delivery, but not the spike using self-created synthetic test data.
- **Evidence planning:** REL-03–08 and NT-01–08 remain candidates and additional tests, not new baseline IDs. No permanent duplicate registration. Decide and document additional rules under the affected IDs only if the spike reveals a material gap. OBF/OBZ interoperability remains M2 and is not part of the spike go/no-go decision.

**Approval scope:** D-01 through D-03 were answered together; the decision above is authoritative. Product code and delivery are not part of this decision.
