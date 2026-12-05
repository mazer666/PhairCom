# PhairCom · Requirements Audit (Issue #2 · Coverage Review)

This audit records the state on 3 December 2026. See [current project status](../07-project/STATUS.md) for subsequent experimental evidence. Its proposals are not approved requirements.

**Follow-up (5 December 2026):** the duplication check against the canonical IDs, the gates and the feature drafts, and the prioritized baseline additions for #6, are in [BASELINE-ADDITIONS-PROPOSAL.md](BASELINE-ADDITIONS-PROPOSAL.md). It supersedes the recommended order in section 5 of this audit; the findings themselves are unchanged.

**Sources (all public):** Issue #2 “M0A · Elaborate usage flows and release requirements” (open, backlog, no comments), `AGENTS.md`, `docs/01-product/REQUIREMENTS-COVERAGE.md`, `docs/01-product/PRODUCT-REQUIREMENTS.md`; additionally consulted for grounding: `docs/05-quality/QUALITY-GATES.md`, `docs/05-quality/BEST-IN-CLASS-SPECIFICATION.md`, `docs/01-product/REQUIREMENTS-INDEX.md`, `docs/01-product/requirements-metadata.json`, and Issues #15 and #16.
**Scope:** 21 coverage-map areas checked against the 18 canonical IDs (COM-01…05, EDU-01…03, SYM-01/02, ACC-01, LOC-01, INT-01/02, GEN-01/02, PLT-01/02).
**Method:** focused review, documentation work only, no implementation. Published on 2026-12-03 directly to main (owner instruction: always use main, no other branches). No issue comment and no application code.
**Test status:** all 18 IDs are listed in `requirements-metadata.json` with `"status": "Draft"` and `"evidence": null`—there is not a single acceptance record, and all product checks are **NOT RUN**. The *repository* checks were run: `python3 scripts/generate_requirement_views.py --check` → `Requirement views: OK` (exit 0); `python3 -m unittest discover -s tests -v` → 4 tests, 0 failures (exit 0), state of `main` = `5d227fb`.

---

## 0 · What the GitHub access changed in the findings

The first version (based only on the three requested files) claimed that the identifiers `QG-03…QG-08` and `BIC-AC` named in the coverage map did not exist. **That was incorrect.** The GitHub code search shows that they are present in `docs/05-quality/QUALITY-GATES.md` and `BEST-IN-CLASS-SPECIFICATION.md`, respectively. Corrected and tightened under L1 below.

---

## 1 · The five largest gaps

**L1 — The coverage map confuses gate identifiers with requirement IDs; two gates are orphaned.**
Six areas (4, 14, 15, 16, 18, 19) refer only to **quality gates** (QG-03/05/06/07/08, BIC-AC), not to requirements: they have no acceptance-criterion anchor at product-ID level. Conversely, **QG-01 (documentation/traceability) and QG-02 (usability)** are **not referenced anywhere** in the map—precisely the gates that check the missing linkage obligation and the risks of focus loss or reordering. In addition, `QUALITY-GATES.md` itself states: “QG-02 through QG-08 are acceptance requirements that are **currently not executed**.” The result: the gates exist but do not run, and the map confuses the two layers.
→ Recommendation: explicitly separate the two anchor types (requirement ID / gate ID), include QG-01 and QG-02 in the map, and add gate assignments for each area.

**L2 — No requirement for the voice beyond “understandable output” (areas 6/15).**
COM-04 requires German-language output without an internet connection and p95 ≤ 800 ms, but does not require: voice selection, a device-capability check **before** the pilot, regional pronunciation, output order, interrupting/repeating, or “audio device lost.” These are precisely the everyday cases. QG-03/QG-04 address only part of this (missing voice, cancellation).
→ `AUD-01` (voice profile, capability check, fallback chain) and `COM-09` (interrupt/repeat/output order).

**L3 — No reliability/recovery requirement (area 16).**
Storage full, faulty import, no audio device, interrupted update, repeated inputs, and accidental deletion appear only in the map; `QG-03` exists but is **not executed** and is not a requirement.
→ `REL-01` (recovery matrix as an acceptance subject) and `REL-02` (repeated inputs, deletion with confirmation/Undo).

**L4 — Data sovereignty is too vague, and the license registry is not anchored (areas 13/14).**
LOC-01 prohibits accounts/advertising/telemetry/cloud services, but does not cover a data inventory, the app’s own retention periods, understandable deletion/reset, shared devices, or export boundaries. The license registry is part of `QG-04` (gate), not a requirement; `SYM-01` requires an ID/author/source/license/version/review status for each symbol, but without a process requirement for provenance and exchange.
→ `PRV-01`, `PRV-02`, `SEC-01` (security model: import/asset validation, content boundaries, reporting channel), and `SEC-02` (integrity/signing of delivery artifacts).

**L5 — Platform, update, and support paths lack product requirements (areas 17/18/20).**
PLT-01/02 are each a single MUST for six targets (five apps + browser)—support boundaries, native accessibility aids per platform, web offline behavior, feature differences, updates without loss of boards, rollback path, reporting channel, and EOL policy are nowhere captured as requirements. QG-08 covers only the “published feature scope per target.”
→ `PLT-03` (platform profile matrix), `PLT-04` (web boundaries, local backup, missing voice visibly indicated), `OPS-01` (update/migration/rollback), `OPS-02` (version matrix, signing), `DOC-01`, and `DOC-02`.

### Open decisions (owner)
1. **Pilot device and audio path:** COM-04 requires a “confirmed device”; which device, audio path, and voice? Without those, the P0 acceptance tests cannot be validated. (Must be settled before M1.)
2. **Gate or requirement layer:** will the six gate-anchored areas (4, 14, 15, 16, 18, 19) additionally be backed by requirement IDs (recommended), or has a deliberate decision been made to use gates alone? The current state has neither.
3. **Multipage output and accessible PDF** (area 10): separate scope or part of EDU-03?
4. **Commitment to access paths** (area 5): switch scanning/gaze control as a pilot criterion with status “not implemented”—is this firmly committed or not?
5. **Retention periods and reset** (area 13): periods for each data class; who decides for shared devices?
6. **OBF/OBZ deadline:** INT-01 calls .obf/.obz an “own milestone,” while INT-02 assumes M2—does M2 remain the only deadline?
7. **Layer ownership:** `requirements-metadata.json` assigns PLT-01/02 to milestone **M3**, although PLT-02 is a MUST and within the scope of #16 (“five apps plus browser”). Is the web version deliberately M3, or was the M3 assignment merely a default? *(This question therefore answers the one from the first version—the assignment is M3, not M1.)*
8. **Release criterion for area 21:** what condition would have to occur before live sync, photos, extensive i18n, or AI could be negotiated? (Document the need rather than a trend.)

---

## 2 · Results matrix (21 areas)

Columns: **Area** · **existing requirement ID** · **gate anchor** (actual) · **gap** · **proposal (existing ID or new requirement)** · **priority** · **test/verification method** · **milestone**.
Test column = **planned, NOT RUN**. Existing IDs carry the verification type from `requirements-metadata.json`; new proposals state the planned verification.

| # · Area | Existing ID | Gate | Gap | Proposal | Priority | Test (planned, NOT RUN) | Milestone |
|---|---|---|---|---|---|---|---|
| 1 · User profiles, self-determination, entry/exit | GEN-01, GEN-02 | QG-02 | Interaction profiles are missing; no return path to the board after faulty setup is required | **new GEN-03** Interaction profiles without a diagnostic obligation; **new GEN-04** Return path/recovery to the home board | P0 | GEN-01: Manual everyday-use test (adult + school). New: one profile task each without assistance | M0 (profile), M1 (return path) |
| 2 · Communicative intentions and vocabulary | COM-01…05 | QG-02 | Evidence for all five intentions per template; text entry is only a “possible route” | **new COM-06** At least one expression per template for each intention (reject, ask, comment, request, correct) + supplementary text entry | P0 | COM-05: Task probe + slot regression. New: 5 intentions × 4 templates, compare core slot IDs before/after | M1 |
| 3 · Grid, findability, input error tolerance | COM-02, ACC-01 | QG-02 (not in map) | Zoom, rotation, small displays, intermediate states, repeated/accidental activation | **new COM-07** Visibility/intermediate states without focus or position jumps; **new COM-08** Behavior with zoom/rotation/small display | P0 | COM-02: Device test + regression. New: hide cell → restart → rotate → switch boards, compare positions and focus | M1 |
| 4 · Visual quality and interaction design | — (only QG-07) | QG-07 | State system (focus vs. selection), failure notices, editor/home paths, user testing on 3 devices | **new VIS-01** Component and state model (normal/active/focused/disabled/error); **new VIS-02** User test of core functionality on phone/desktop/browser | P0 | VIS-01: Component review for each state (coincident with #15 design library); VIS-02: 2 teachers + 1 adult each, core task without assistance | M1 |
| 5 · Accessibility and alternative inputs | ACC-01 | QG-02 | Screen keyboard, magnification, switch scanning/gaze control, focus order are not committed | **new ACC-02** Access paths per target profile with status “zugesagt / nicht implementiert / geprüft” + test protocol | P0 (verification), P1 (scope) | ACC-01: Manual access test (primary paths on pilot device + desktop, keyboard/screen reader, 200 % zoom, screen keyboard) | M1 |
| 6 · Language, voice guidance, and failure | COM-03, COM-04 | QG-03, QG-04 | Voice selection, device-capability check before pilot, regional pronunciation, output order, interrupt/repeat, lost audio device | **new AUD-01** Voice profile + capability check before pilot + fallback chain; **new COM-09** Interrupt/repeat/output order | P0 | COM-04: Offline device test + benchmark (p95 ≤ 800 ms). New: device without local voice → symbol view remains usable + notice; disconnect audio device | M0 (capability check), M1 |
| 7 · German-language UI and multilingualism | SYM-01 | — | UI language, labels, spoken text, word search, and voice are not modeled separately | **new I18N-01** Five separate language dimensions, each with its own change path; extension without recreation of core fields | P0 (separation), P1 (de-AT expansion) | New: de-AT vs. en-US template—change only UI language, field IDs unchanged | M1 |
| 8 · Pictograms, findability, and rights | SYM-01, SYM-02 | QG-04 | Grammar/ambiguity, duplicates, recurring misinterpretations, grayscale inversion, version/license manifest, asset exchange without reference loss | **new SYM-03** Grammar and duplicate rules per concept; **new SYM-04** Manifest with version/license/provenance/review status + asset exchange without reference loss | P0 (manifest), P1 (grammar) | SYM-01: Manifest and comprehensibility test; SYM-02: moderated task probe + rendering check (2 sizes, grayscale) | M1 |
| 9 · Templates, editor, and protection of the active board | EDU-01, EDU-02, GEN-02 | — | Draft/active/discarded, Undo, change preview, confirmed deletion, duplication | **new EDU-04** Lifecycle draft→active→discarded with Undo, preview, confirmed deletion, duplication semantics | P0 | EDU-01: Task test + benchmark (2 teachers, A4 version ≤ 2 min). New: deletion/duplication flow, active board remains unchanged | M1 |
| 10 · Printing, document export, analog fallback | EDU-03 | QG-05 | Test boards, print profiles, multipage output, long-label edge cases, scale-accurate output, accessible PDF remain open | **new EDU-05** Print profile + multipage/overflow rules (A4 color + grayscale) | P1 | EDU-03: Physical print test (tablet ↔ A4, no section omitted for long labels) | M1 (A4), M2 (PDF, open) |
| 11 · Offline, local storage, device changes | LOC-01, PLT-01, PLT-02 | QG-03 | Storage classes, backup naming rules, restore/migration boundaries, storage pressure, restart after interrupted write, path to the last valid board | **new LOC-02** Storage and backup model with naming rules and restore boundaries; **new LOC-03** Storage pressure + recovery after interrupted write | P0 | LOC-01: Offline and restore device test (airplane mode, restart, storage full, interrupted write, restore on second installation) | M1 |
| 12 · File formats and interoperability | INT-01, INT-02 | — | Version policy, import sizes, unknown fields, subboards, embedded assets, loss warnings, independent round trips | **new INT-03** Import validation with loss warning before import (unknown fields, subboards, assets, remote-asset rejection); **new INT-04** Format versioning + migration boundary | P0 | INT-01: Format round trip + negative test (corrupted package, unknown field, remote asset, no import written). INT-02: third-party tool round trip using OBF/OBZ in M2 | M1 (INT-01), M2 (INT-02/04) |
| 13 · Privacy and data sovereignty | LOC-01 | QG-04 | Data inventory per path, retention period, understandable deletion/reset, shared device, export boundaries | **new PRV-01** Data inventory + retention period per data class; **new PRV-02** Delete/reset/device sharing/export boundaries | P0 | New: network check on voice and export path (no outbound traffic), complete reset, shared device separated, export boundaries visible | M1 |
| 14 · Security and supply chain | — (only “security model,” QG-04) | QG-04, QG-06 | Import/asset validation, embedded-content boundaries, dependency provenance, artifact integrity, confidential reporting channel | **new SEC-01** Security model (import/asset validation, content boundaries, license registry, reporting channel); **new SEC-02** Integrity and signing of delivery artifacts | P0 (validation), P1 (supply chain) | New: malicious-package/bomb-package test, asset without license, artifact signature verification | M1 (SEC-01), M3 (SEC-02) |
| 15 · Speed and resources | COM-04, EDU-01 | QG-05 | Cold start, UI feedback, search and print duration, RAM/storage budget for named minimum devices; latency must not be averaged across profiles | **new PERF-01** Budgets (cold start, search, print, RAM) per named minimum device, measurement per profile | P0 (pilot device), P1 (other profiles) | COM-04/EDU-01: Offline device test and benchmark. New: measurement per profile, p95 instead of mean | M0 (measurement), M1 |
| 16 · Reliability and user errors | — (only QG-03) | QG-03 | Recovery matrix (storage full, faulty import, no audio device, interrupted update, repeated inputs, deletion) | **new REL-01** Recovery matrix per failure case with defined transition; **new REL-02** Repeated inputs and accidental deletion with confirmation/Undo | P0 | New: play through every row of the matrix without a network and with synthetic boards | M1 |
| 17 · Platforms and browser | PLT-01, PLT-02 | QG-08 | Support boundaries, native accessibility aids per platform, data/voice paths, delivery per profile; web feature differences are not transparent | **new PLT-03** Platform profile matrix (six targets, support boundaries, accessibility aids, data/voice paths); **new PLT-04** Web boundaries, local backup, missing voice visibly indicated, no silent cloud fallback | P0 (matrix), P1 (each additional platform) | PLT-01: Installation and offline device test per target platform. PLT-02: Browser matrix, offline and restart test. To be delivered after #16 | M1 (matrix), M3 (rollout) |
| 18 · Updates, distribution, and operation | — (only QG-06/08) | QG-06, QG-08 | Signing, installation/uninstallation, update without loss of boards, backward data compatibility, version matrix, web offline asset changes, rollback path; store rules are deferred until release | **new OPS-01** Update and migration path without loss of boards + rollback; **new OPS-02** Version matrix and signing/integrity per release | P1 | New: update across 2 versions, uninstallation with notice about data handling, rollback test, version-matrix comparison | M3 |
| 19 · Quality evidence and responsible pilot | — (only BIC-AC, QG) | QG-01, QG-02, QG-06 | No separation of technical verification ↔ moderated usage task; pilot release based on self-declaration instead of evidence; measurement protocol (commit, device, test case) is not anchored as a requirement | **new QA-01** Evidence matrix: technical verification and moderated usage task separated, mandatory measurement-protocol fields; **new QA-02** Pilot release criteria based on evidence | P0 (evidence matrix), P1 (pilot criteria) | New: 2 moderated scenarios (adult + classroom) documented, criteria list fixed in advance | M1 |
| 20 · Documentation, project operation, and support | — (only “project standards”) | — | Role-specific onboarding aids, keyboard/restore help, offline-usable instructions, reporting channel, EOL/support policy, contribution guidance | **new DOC-01** Onboarding aids per role, available offline, including keyboard and restore help; **new DOC-02** Support/reporting channel and EOL policy | P1 | New: open help offline without a network; test reporting channel per platform | M1 (DOC-01), M3 (DOC-02) |
| 21 · Deliberately later areas | — (correctly no ID) | — | Live sync, personal photos, switch scanning/gaze control, extensive i18n, optional AI—without evidence of need and without an M1 commitment | **no requirement**; demand and release criterion as a process rule (NON-MVP-01), not a product requirement | later | Review criterion per milestone | after M3 |

**Count:** 18 canonical IDs used; 6 areas without a requirement ID (gate anchor only); **QG-01 and QG-02 without an area reference** (orphaned); 34 requirement IDs are named in this matrix; the first version of this line counted 30. The duplication check in [BASELINE-ADDITIONS-PROPOSAL.md](BASELINE-ADDITIONS-PROPOSAL.md) found material overlap in four clusters. No ID is assigned.

---

## 3 · What the new metadata source additionally reveals

`requirements-metadata.json` is the machine-readable registry of the 18 IDs (status, feature, milestone, verification, evidence). The following follows from it:

- **All 18 have `"status": "Entwurf"` and `"evidence": null`.** There is not a single documented acceptance test and no negative test case. Under the gate’s own rule (“A gate requires positive evidence and a negative case that genuinely fails”), the entire status is **NOT RUN**.
- **New IDs mandatorily require registry entries.** `QG-01` requires “every normative ID to be linked to verification and a feature”—each of the 30 recommendations therefore needs an entry in `requirements-metadata.json` (area, feature, milestone, verification) plus a feature file F-01…F-07. Without this, the map would be invalid under its own rule.
- **Milestone assignments from the registry:** all IDs are M1 except INT-02 (M2) and PLT-01/PLT-02 (M3). GEN-01 is assigned to the “Editor and Printing” area (F-03), although the requirement itself carries the core “communication without a school context”—the area name in the registry is imprecise (a note to the registry, not a new ID).
- **Verification types already named** (source of the test column): end-to-end (COM-01/03, EDU-02, GEN-02), device test + regression (COM-02), offline device test + benchmark (COM-04), task probe + slot regression (COM-05), task test + benchmark (EDU-01), physical print test (EDU-03), manual everyday-use test (GEN-01), manual access test (ACC-01), manifest and comprehensibility test (SYM-01), moderated task probe + rendering check (SYM-02), offline and restore device test (LOC-01), format round trip + negative test (INT-01), third-party tool round trip using OBF/OBZ + negative test (INT-02), installation/browser matrix (PLT-01/02).

## 4 · Cross-references #15 and #16 (required by the issue)

- **#15 (Visual/UX design):** provides the design library (tokens, states normal/active/focused/disabled/error) and clickable flows. → **VIS-01** cannot be verified without #15; #15 explicitly refers requirement changes to #2, so there is no parallel work. Assignments: VIS-01 → #15, VIS-02 → #15 acceptance plan, ACC-01/ACC-02 → #15 test characteristics (WCAG 2.2 AA contrast, focus order, without color/without sound).
- **#16 (Platform architecture):** provides the six-target matrix (download/store or web entry point, OS/browser range, offline start, local voice, access paths, file/print integration, update/recovery). → **PLT-03** is the requirement reflection of this matrix; open product questions from #16 belong to #2. PLT-01/02 remain M3.

## 5 · Recommended order

1. **Answer decisions 1, 2, 3, and 5** (pilot device, gate vs. requirement layer, PDF/multipage output, retention period)—without these, the P0 acceptance tests cannot be verified.
2. **Publish and register the P0 additions:** GEN-03/04, COM-06…09, VIS-01/02, AUD-01, ACC-02, I18N-01, SYM-03/04, EDU-04, LOC-02/03, INT-03/04, PRV-01/02, SEC-01, PERF-01, REL-01/02, PLT-03/04, QA-01—each with an entry in `requirements-metadata.json` and a feature assignment.
3. **Add the P1 items:** EDU-05, SYM-03 expansion, SEC-02, OPS-01/02, PLT-04 expansion, DOC-01/02.
4. **Regenerate the coverage map:** two anchor types (requirement / gate), anchor QG-01 and QG-02, specify non-scope and responsible role for each area, and take status from the registry rather than manual text.

## 6 · Open / not executed

- **Read:** Issue #2 (open, backlog, **0 comments**), AGENTS.md, REQUIREMENTS-COVERAGE.md, PRODUCT-REQUIREMENTS.md; additionally QUALITY-GATES.md, BEST-IN-CLASS-SPECIFICATION.md, REQUIREMENTS-INDEX.md, requirements-metadata.json, and Issues #15 and #16. Everything is public.
- **Not read:** `docs/00-governance/*` (PROJECT-STANDARDS, REQUIREMENTS-METHOD, AGENT-ROLES), `docs/03-features/*` (F-01…F-07), `docs/01-product/SCHOOL-PILOT.md`, `docs/01-product/UI-UX-DESIGN.md`, `docs/01-product/USER-JOURNEYS.md`, `docs/05-quality/COMPETITIVE-BENCHMARK-PLAN.md`, repository code, PRs, and remaining issues.
- **Executed (repository level):** repository cloned; generator check and unit tests locally green (see test status above), compliant with `.github/workflows/docs-check.yml`.
- **Not executed (product level):** all device, usage, and acceptance checks for the 18 IDs as well as QG-02 through QG-08—no product code, devices, or moderated usage tasks. These remain NOT RUN for this reason.
- **Published:** this document is located as `docs/01-product/COVERAGE-REVIEW.md` on `main` (commit directly on `main`, owner instruction: always commit directly to main, no other branches). No PR, branch, issue comment, or application code. `REQUIREMENTS-COVERAGE.md`, `REQUIREMENTS-INDEX.md`, and `requirements-metadata.json` were **not modified**—the map does not assign IDs, and the proposals are recommendations.
- **Boundary:** the issue requests a PR; the owner instead specified direct publication on `main` (commit `5d227fb` “Align PhairCom orchestration with direct main delivery” reflects this). Once the recommendations are incorporated, `REQUIREMENTS-COVERAGE.md`, `requirements-metadata.json`, and the generated views must be regenerated—the generator aborts as soon as an ID lacks metadata and feature entries.

*Draft within the scope of Issue #2; prioritization, ID assignment, and baseline release are the responsibility of project management (#6).*
