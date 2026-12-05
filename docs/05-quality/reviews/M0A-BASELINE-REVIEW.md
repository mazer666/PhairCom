# M0A · Review before baseline approval

**Reviewed state:** `1b73715fba995865f3926a831282e45b757ecd1d`. **Recommendation:** Do not yet submit for approval. First document click paths, make the PLT test cases unambiguous, and resolve the open boundaries in the decision package. This is not an implementation or pilot acceptance review.

This is a historical review of the commit above. The later [baseline decision](https://github.com/mazer666/PhairCom/issues/6) authorized the isolated M0B feasibility work, not a pilot or product release. See [current project status](../../07-project/STATUS.md) for updated evidence.

## Traceability

The 18 canonical MUST IDs agree with the metadata and the mapping to seven feature files. All remain at draft status, without executed product evidence. F-01 through F-06 contain 26 unique test case IDs for 16 requirements. F-07 and the platform matrix describe procedures and profiles, but at the reviewed state do not contain individual stable test keys for the two PLT IDs. Other supplementary cases remain separate. This review covers the existence of the mapping, not whether the tests have passed.

| Requirement | Feature / milestone | Explicit test mapping |
| --- | --- | --- |
| COM-01 | F-01 / M1 | F01-AC-01, F01-AC-07 |
| COM-02 | F-01 / M1 | F01-AC-02 |
| COM-03 | F-01 / M1 | F01-AC-03 |
| COM-04 | F-02 / M1 | F02-AC-01, F02-AC-02, F02-AC-03, F02-AC-04, F02-AC-05 |
| COM-05 | F-01 / M1 | F01-AC-06 |
| EDU-01 | F-03 / M1 | F03-AC-01, F03-AC-05 |
| EDU-02 | F-03 / M1 | F03-AC-02, F03-AC-05 |
| EDU-03 | F-03 / M1 | F03-AC-03, F03-AC-05 |
| SYM-01 | F-04 / M1 | F04-AC-01, F04-AC-03 |
| SYM-02 | F-04 / M1 | F04-AC-02, F04-AC-03 |
| ACC-01 | F-01 / M1 | F01-AC-04 |
| LOC-01 | F-05 / M1 | F05-AC-01, F05-AC-02, F05-AC-03 |
| INT-01 | F-06 / M1 | F06-AC-01 |
| INT-02 | F-06 / M2 | F06-AC-02, F06-AC-03 |
| GEN-01 | F-03 / M1 | F03-AC-04 |
| GEN-02 | F-01 / M1 | F01-AC-05, F01-AC-07 |
| PLT-01 | F-07 / M3 | Procedure exists; stable test key missing |
| PLT-02 | F-07 / M3 | Procedure exists; stable test key missing |

**Executed on the reviewed snapshot:** comparison of the ID sets and uniqueness of the test cases; `generate_requirement_views.py --check` and four unit tests for the requirements documentation passed. **NOT RUN:** real communication, audio, accessibility, A4 printing, import/recovery, benchmark, format interfaces, platform, and device testing.

## Findings

| Priority | Finding | Correction or decision |
| --- | --- | --- |
| Approval blocker U-01 | UX-01–04 are described, but the mandatory paths are not fully evidenced through actual clicking. Static views do not establish transitions or return navigation. | #15: document a verifiable click demonstration (main board, subboard and back, editor and A4, offline without voice) in portrait and landscape orientations and a narrow profile. Check visible states and real assistive technology separately. |
| Follow-up P-01 | F-07 / PLT-01/02: references to profile procedures exist, but there are no individual test keys or reproducible pass/fail conditions for each target. | Add stable ACs to the responsible feature/profile documents for app launch without the website, web URL without an account, prepared offline restart, profile-dependent restore, and negative cases. |
| Follow-up P-02 | The proposed devices are not confirmed reference profiles. Deviations between the pilot MUST COM-04, purely visual use, and later approval are misleading in the product descriptions. | Before the spike, define a concrete real mobile and desktop target, including the browser. Demonstrate voice, screen reader, print path, and network testing for each profile. The fallback preserves expression but does not replace an audio PASS. |
| Follow-up R-01 | REL-03–08 from #2 and NT-01–08 from #4 overlap with F-01/02/05/06/07 without yet being normative IDs themselves. Several open rules affect test outcomes. | First clarify the existing IDs: gesture versus deliberate repetition (COM-03/04); no data loss during a controlled write error and explicit restore after deleting the browser profile (LOC-01/PLT-02); reject invalid packages before writing (INT-01). Clearly decide the package boundary/import conflict, deliberate confirmation, and asset release instead of specifying them twice. |
| Follow-up R-02 | “Offline” differs by path: a prepared URL, app launch, voice, operating-system printing, and export are not one shared measurement. | Test offline and with reachable network under instrumentation; separately assess speech output without a network fallback and the selected OS print path. Prepared tile text remains part of the board; a transient utterance/history is not part of export, backup, or the log. |
| Decision Q-01 | The two-activation limit, p95 for visible feedback and prepared cold start, and the 20% comparison target have not yet been approved. | Explicitly decide the target values and measurement profiles. COM-04 (p95 of 800 ms over 20 pilot utterances) is already a draft MUST; do not remove missing outputs from the success check. For benchmarks, use identical tasks and assistance, a lower success rate, and no blanket overall ranking. |
| Note I-01 | The internal backup run in M1 and the independent OBF/OBZ exchange in M2 are separate and verifiably described. | Record the independent counterparty and both directions for each format as evidence; specify product and format versions and fields that cannot be represented. |

## Separate counter-check

A separately briefed, read-only MiniMax review confirmed the gaps concerning PLT test keys, the scope of offline operation, and missing click evidence. Its suggestions were checked against the source and scope. A single binding primary case per requirement is not necessary: independent paths may have multiple cases. The 48 terms actually delivered, 120-second tasks in a real A4 workflow, and real assistive technology are later M1 evidence, not grounds for treating a documentation draft as a product defect. The missing PLT test definitions must be supplied before approval; their execution follows only in the intended milestone.

## Handover

[#15](https://github.com/mazer666/PhairCom/issues/15) validates the design paths, while [#16](https://github.com/mazer666/PhairCom/issues/16) and [F-07](../../03-features/F-07-platform-delivery.md) specify the profile checks. Follow-up work and the order of decisions are recorded in [Open Decisions](../../07-project/OPEN-DECISIONS.md). Selecting a reference profile is a planning step; concrete feasibility evidence will only follow in #7. This review makes no changes to the canonical requirements.

## Recheck before submission for approval

- **U-01 · Design click evidence:** [UX-01–04](../../../design/ux/CLICK-DEMO-EVIDENCE.md) confirmed on the draft in Chrome, at desktop width and in three simulated phone/tablet sizes. No Android hardware, audio, printing, screen reader, or user testing; no visual approval by the project owner.
- **P-01 · PLT test definitions:** [F-07](../../03-features/F-07-platform-delivery.md) contains F07-AC-01 through F07-AC-05. Together with the other 26 ACs, each of the 18 canonical IDs has an assignable test specification. The five new IDs and plaintext mapping to both PLT IDs were statically checked and confirmed on `main`. All five are NOT RUN.
- **P-02 / R-01 / R-02 / Q-01:** Concrete recommendation concerning device gates, candidates, and measured values in the [decision package](../../07-project/OPEN-DECISIONS.md). No claim that real devices are suitable, no architecture decision, and no new normative IDs. Evidence states: click demonstration `8ce908fa4c9b9abce0297021f16e69ff8585d29e`, F-07 `8913756a43279c167d5ae6e4770de7555e96f7d0`.

**Current recommendation:** The three decisions D-01 through D-03 can be submitted. If the project owner approves D-03, #7 will begin with device prequalification; only confirmed reference profiles will be tested. The initial review recommendation above documents the historical source state.
