# PhairCom · Baseline Additions for Decision #6 (Issue #2)

**Status:** Decided on 5 December 2026 and applied to `main`. All 23 proposed IDs are registered; see [DECISION-LOG](../00-governance/DECISION-LOG.md) D-007 to D-011. The document is kept as the record of the check and the wording that entered the baseline.
**Base:** `main` at `c5fca38` (5 December 2026).
**Scope:** the next step named in [#2](https://github.com/mazer666/PhairCom/issues/2) — check the candidate IDs from [COVERAGE-REVIEW.md](COVERAGE-REVIEW.md) and [RELIABILITY-REQUIREMENTS-PROPOSAL.md](RELIABILITY-REQUIREMENTS-PROPOSAL.md) for duplication against the 18 canonical IDs, the quality gates and the feature drafts, and prepare prioritized baseline additions for #6.
**Out of scope:** registering IDs, `docs/03-features/` (owned by #1), `docs/00-governance/` (owner), `scripts/` and `tests/` (repository tooling).
**Test status:** every product, device, audio, print, update, privacy and accessibility check is **NOT RUN**. The repository checks that were actually run are listed in section 9.

---

## 1 · Sources and method

Read for this package: `PRODUCT-REQUIREMENTS.md`, `requirements-metadata.json`, the generated `REQUIREMENTS-INDEX.md` and `docs/07-project/TRACEABILITY-MATRIX.md`, `REQUIREMENTS-METHOD.md`, `PROJECT-STANDARDS.md`, `AGENTS.md`, `QUALITY-GATES.md`, `BEST-IN-CLASS-SPECIFICATION.md`, `TEST-STRATEGY.md`, `SECURITY-MODEL.md`, `PRIVACY-RELEASE-GATE.md`, `DATA-FLOWS-AND-RELEASE-CHECKLIST.md`, `DEPENDENCY-LICENSE-REVIEW.md`, `SECURITY.md`, `docs/02-architecture/PLATFORM-MATRIX.md`, `UI-UX-DESIGN.md`, `USER-JOURNEYS.md`, `docs/00-governance/DECISION-LOG.md`, the feature drafts F-01 to F-07 with the catalog and template, and the generator with its tests.

Method:

1. The mechanical constraints of the register were verified in throwaway copies of the repository, never in the working tree.
2. Every candidate ID was compared with the normative text of the 18 canonical IDs, with the eight quality gates, and with the acceptance criteria already written in the feature drafts.
3. The surviving set was applied to a throwaway copy and re-checked with the repository's own gate and unit tests.

## 2 · Mechanical constraints that shape the proposal

All findings were reproduced in a throwaway copy; the working tree and `main` were not touched.

| # | Finding | Evidence | Consequence for this proposal |
| --- | --- | --- | --- |
| 1 | The row grammar accepts only letter prefixes followed by at least two digits. | `I18N-01` and `NON-MVP-01` were added with metadata and a feature backlink; the generator exited 1 with `Requirement IDs and metadata keys differ`. | The language requirement is proposed as **LAN-01**. `NON-MVP-01` stays a process rule and never enters the register. |
| 2 | The metadata schema is closed: exactly `area`, `evidence`, `feature`, `milestone`, `status`, `verification`. | `scripts/generate_requirement_views.py` rejects any other field set. | Priority beyond MUST/SHOULD, owner, and open decisions cannot live in the register. They stay in this document and in the decision log. |
| 3 | Every ID must appear literally in exactly one feature file. | The generator aborts with `missing feature or backlink` otherwise. | The 23 IDs need backlinks in 8 feature files, which #1 owns. The exact lines are in section 6. |
| 4 | No controlled vocabulary for `milestone`, `area`, `status`, or `verification`. | `COM-01` was set to milestone `M9` and area `anything at all`; after regeneration the gate exited 0. | Decided and implemented (D-008): `milestone` is limited to M1, M2 and M3, `status` to Draft, Approved, Implemented and Verified. `area` and `verification` stay free text. No requirement uses `M0`: spike evidence is not requirement verification. |
| 5 | The gate checks the form of evidence, not its existence. | `COM-01` was set to `status: Verified` with `evidence: TODO`; the gate exited 0. The unit suite went red only incidentally, because its own negative control could no longer raise (`ValueError not raised`). No test covers a verified claim with a non-empty but meaningless evidence string. | QG-01 could be satisfied by a placeholder. Decided and implemented (D-008): placeholder evidence is rejected and covered by a negative control. |
| 6 | Two feature files share the prefix `F-03`. | The generated index renders `[F-03](../03-features/F-03-materials-and-print.md)` and `[F-03](../03-features/F-03-visual-routines-and-locales.md)` with the same label. | The links are correct, the label is ambiguous. #6 decides between renaming one file and accepting the ambiguity. |
| 7 | `COVERAGE-REVIEW.md` contains two stale statements. | It records the register status as `Entwurf` while `requirements-metadata.json` says `Draft`, and it counts "30 new proposals" while its own matrix names 34 requirement IDs. | Both sentences are corrected in this package; the candidate total in section 3 uses the matrix, not the summary line. |

## 3 · Duplication result

The two earlier documents name **40 candidate requirement IDs**: 34 in the matrix of `COVERAGE-REVIEW.md` and `REL-03` to `REL-08` in the reliability proposal. After the comparison:

- **23 IDs are proposed for registration** (18 MUST, 5 SHOULD; 20 in M1, 3 in M3).
- **17 candidates are dropped or merged**, with the reason and the place where the content now lives.
- **1 candidate is kept under a new ID**, because the original cannot be registered.
- **1 candidate stays outside the register** as a process rule.
- **5 existing IDs receive a recorded amendment** instead of a new ID, so that no meaning changes silently.

Duplication was material in four clusters: voice and output control, recovery and failure behaviour, import validation, and the boundary between gates and requirements.

### 3.1 Dropped or merged candidates

| Candidate | Original intent | Why it is not registered |
| --- | --- | --- |
| REL-01 | Recovery matrix as an acceptance subject | Meta-requirement over the concrete failure cases. The cases are covered by REL-03, LOC-03, INT-03, REL-07 and REL-08; the matrix itself is a test artifact under QA-01 and QG-03. |
| REL-02 | Repeated inputs and accidental deletion | Split into COM-09 (one output per gesture, deliberate repeat) and EDU-04 (confirmed deletion). No separate ID. |
| REL-04 | Debounced output and cancellation | Merged into COM-09. The deliberate-repeat half already exists in COM-03 and F01-AC-03. |
| REL-05 | Storage full and interrupted write | Identical in scope to LOC-03; registered once as LOC-03 in the existing LOC domain. |
| REL-06 | Invalid import rejected in full, no automatic retry | Merged into INT-03 together with the import-validation part of SEC-01. Rejection without modification is already INT-01. |
| INT-04 | Format versioning and migration boundary | Versioning is already normative in INT-01, an unknown version is rejected by INT-03, and data the new version cannot read is REL-07. No separate ID. |
| OPS-01 | Update and migration path without loss, with rollback | Covered by REL-07 (interrupted update) and REL-08 (separate app and browser paths). |
| SEC-02 | Integrity and signing of delivery artifacts | Identical in scope to OPS-02; registered once as OPS-02. |
| PLT-04 | Web boundaries, local backup, missing voice indicated | Already normative in PLT-02 (limitations, local backup, missing voice, no silent cloud fallback). No new ID. |
| QA-02 | Pilot release criteria based on evidence | Already a gate: QG-06 requires an independent release recommendation, fulfilled MUST requirements and no open blockers. |
| VIS-01 | Component and state model | A design deliverable of #15, not a product requirement. The observable part (no colour-only meaning, distinguishable states) is ACC-01 and BIC-AC-06. |
| VIS-02 | User test of core functionality on three device classes | Merged into QA-01, which separates technical verification from moderated usage tasks. |
| SYM-04 | Manifest with version, licence, provenance, review status | Already acceptance text of SYM-01, and reference stability after a revision is F04-AC-03. The process side (register before inclusion) is SEC-01. |
| GEN-03 | Interaction profiles without a diagnostic obligation | Covered by GEN-01 (independence from age, diagnosis and setting) and GEN-02 (self-managed and protected use). A profile concept needs an owner decision, not a new ID. |
| COM-06 | One expression per intention per template, plus text entry | One utterance per intention is already the acceptance of COM-05. Per-template coverage is a COM-05 acceptance extension; supplementary text entry is an open scope decision. |
| COM-07 | Visibility and intermediate states without focus or position jumps | Position stability is COM-02 and focus loss is already excluded by ACC-01. Proposed as a recorded COM-02 amendment instead of a new ID. |
| COM-08 | Behaviour with zoom, rotation and small displays | Rotation is COM-02, target size and contrast are ACC-01. Proposed as a recorded ACC-01 amendment (200 percent zoom, narrow width) instead of a new ID. |

### 3.2 Renamed candidate and process rule

| Candidate | Outcome | Reason |
| --- | --- | --- |
| I18N-01 | Registered as **LAN-01** | The generator row grammar accepts only letter prefixes followed by at least two digits, so the original ID cannot be registered at all. |
| NON-MVP-01 | Not registered | Process rule for the deliberately deferred areas (live sync, personal photos, advanced access methods, extensive internationalization, optional intelligent features). Not a product requirement and not parseable by the generator. It stays a process rule in coverage-map area 21. |

### 3.3 Recorded amendments to existing IDs

These change the acceptance of an existing ID and therefore need an explicit decision; they are not silent extensions.

| ID | Proposed amendment |
| --- | --- |
| COM-02 | Add intermediate states and focus stability to the acceptance: hiding, showing, or replacing a cell never moves another cell and never moves focus unexpectedly. |
| COM-05 | Add per-template coverage to the acceptance: each of the four templates offers at least one utterance per intention. |
| ACC-01 | Add 200 percent root text and a 320 CSS pixel width to the acceptance: core utterances stay reachable, and no control is obscured or silently rearranged. |
| SYM-01 | Add the process sentence: an asset without a complete register entry is not part of the delivery inventory. |
| PLT-01 | Confirm the milestone: the register says M3 while the browser path is already part of the M0B evidence. #6 decides whether PLT-01 and PLT-02 stay M3. |

## 4 · Proposed register rows

The rows below are ready to paste into the table in `PRODUCT-REQUIREMENTS.md`. They were applied to a throwaway copy and verified (section 9). Priority recommendation: **P0** blocks the pilot, **P1** does not.

| ID | Priority | Milestone | Feature | P0/P1 |
| --- | --- | --- | --- | --- |
| AUD-01 | MUST | M1 | F-02-offline-voice | P0 |
| COM-09 | MUST | M1 | F-01-communication-board | P0 |
| REL-03 | MUST | M1 | F-02-offline-voice | P0 |
| LOC-02 | MUST | M1 | F-05-local-data | P0 |
| LOC-03 | MUST | M1 | F-05-local-data | P0 |
| INT-03 | MUST | M1 | F-06-interoperability | P0 |
| REL-07 | MUST | M1 | F-07-platform-delivery | P0 |
| REL-08 | MUST | M3 | F-07-platform-delivery | P1 |
| PRV-01 | MUST | M1 | F-05-local-data | P0 |
| PRV-02 | MUST | M1 | F-05-local-data | P0 |
| SEC-01 | MUST | M1 | F-06-interoperability | P0 |
| OPS-02 | SHOULD | M3 | F-07-platform-delivery | P1 |
| PLT-03 | MUST | M1 | F-07-platform-delivery | P0 |
| DOC-01 | SHOULD | M1 | F-07-platform-delivery | P1 |
| DOC-02 | SHOULD | M3 | F-07-platform-delivery | P1 |
| QA-01 | MUST | M1 | F-07-platform-delivery | P0 |
| LAN-01 | MUST | M1 | F-03-visual-routines-and-locales | P0 |
| SYM-03 | SHOULD | M1 | F-04-symbol-system | P1 |
| EDU-04 | MUST | M1 | F-03-materials-and-print | P0 |
| EDU-05 | SHOULD | M1 | F-03-materials-and-print | P1 |
| GEN-04 | MUST | M1 | F-01-communication-board | P0 |
| ACC-02 | MUST | M1 | F-01-communication-board | P0 |
| PERF-01 | MUST | M1 | F-07-platform-delivery | P0 |

Normative rows, in the exact format the generator parses:

| ID | MUST | Acceptance before the pilot |
|---|---|---|
| AUD-01 | MUST: Name the local voice profile for each pilot device, including language variant and pronunciation region, and assign only tested voice profiles to an adapter. An untested or unknown voice is never presented as available. | For each confirmed pilot device, record voice name, version, language variant and source, play the 20 synthetic utterances offline, and show that an untested voice profile is not offered as available. |
| COM-09 | MUST: Start output at most once per intentional input gesture, allow deliberate repetition of the same utterance, and allow a running output to be cancelled without changing the board, the selection, or the focus position. | Hold a tile, double-tap it, and send several events from one gesture: exactly one output starts. Activate the same tile again deliberately and the utterance is spoken again. Cancel a running output: playback ends, and board, selection and focus are unchanged. |
| REL-03 | MUST: If the local voice fails or the audio device is disconnected during use, keep every tile active, keep navigation and selection unchanged, and show a non-modal notice naming the cause. No network access, cloud voice, or downloaded voice is used. | Disconnect the audio device during a session and trigger tiles: all tiles stay active, the notice names the cause, and a network capture shows no connection attempt. With the system voice disabled, no remote voice is used and the tile content is not replaced by an error. |
| LOC-02 | MUST: Define the backup name, scope, and restore boundary. A restore states what the backup contains and what it would replace, never overwrites an existing board without an explicit decision, and keeps the previous version available. | Restore a backup onto an installation that already holds a board with the same identity: the existing board is kept by default, the notice names what would be replaced, and cancelling changes nothing. Check that the backup name identifies version and date and that the stated scope matches the file content. |
| LOC-03 | MUST: If storage is insufficient or a write is interrupted, keep the last valid board unchanged and startable, report the condition visibly with the next step, and never store a partial or empty state as a valid board. | Fill the storage, save a change, and restart: the previous board version opens unchanged and the notice names the next step. Interrupt a write at a controlled point and restart: the last valid board opens and no empty or damaged board is offered. |
| INT-03 | MUST: Validate an import completely before any write, reject an invalid package in full with a stated reason and without automatic retry, and warn about fields that cannot be represented with a safe cancellation before any loss. | Submit packages with an unknown version, an unresolvable symbol, a damaged structure, an oversized payload and a remote asset: nothing is written, the reason is stated, and a second attempt happens only after an explicit action. For a package with an unrepresentable field, the warning names the field and cancelling leaves every board unchanged. |
| REL-07 | MUST: An interrupted update or migration leads to a deterministic restart in a named, repairable state that offers continuation or a tested recovery path, and never modifies the last valid version of the data. | Interrupt an update during migration on a profile with user data: the app starts in the named state, offers continuation, and the user data is complete. Start with data the new version cannot read: normal operation is refused, a recovery or export path is offered, and no board is modified. |
| REL-08 | MUST: Handle installed apps and browser profiles as separate storage and update paths. An app update never changes browser data, a browser reset never changes an installed app, each path has its own named backup and restore route, and the browser cache holds only reproducible application resources. | Update an installed app while a browser profile holds a separate board: the browser board is unchanged. Reset the browser profile: the installation is unchanged. After an explicit export, clear the browser profile and restore the board from that export in a new profile. |
| PRV-01 | MUST: Publish a data inventory for every storage and export path, with the data class, purpose, and retention period, before a pilot. Project evidence contains no personal data. | For each path (board, speech text, live utterance, voice, print, backup, support), the inventory names data class, purpose and retention, and matches the observed storage. Review the repository evidence for personal data and record the result. |
| PRV-02 | MUST: Provide understandable local deletion and reset, keep shared-device defaults separated, and state visibly what leaves the app when a file is exported or printed. | Delete a board and reset the app: the data is gone locally and is not silently re-created. On a shared device, the second person's data is not visible. Before an export or print, the notice names the content that leaves the app. |
| SEC-01 | MUST: Accept no active or externally loaded content in boards, packs, or exports, record every included library, font, voice, dataset, and symbol package in the provenance register before inclusion, and keep a confidential reporting channel. | Submit a package with an active or remote element: it is rejected before any write. Add a dependency or asset without a register entry: the inclusion is blocked and the reason is recorded. Verify that the confidential reporting channel named in SECURITY.md is reachable. |
| OPS-02 | SHOULD: Publish a version matrix for each release and integrity or signature evidence for every delivery artifact. | For a release candidate, compare the published version matrix with the built artifacts and verify the integrity or signature evidence for each artifact; a mismatch blocks the release. |
| PLT-03 | MUST: Publish a platform profile matrix for the six targets with entry point, supported OS or browser range, offline start and storage, local voice status, access paths, file and print integration, and update and recovery. A profile that is not evidenced is not claimed as supported. | For each of the six targets, the matrix names the profile and its evidence status. Compare the matrix with the recorded runs: an unevidenced profile is marked as not supported, and no target is described as supported on the basis of another target's evidence. |
| DOC-01 | SHOULD: Provide short onboarding help per role, available offline, including keyboard operation and restore help. | Open the help without a network on the pilot profile and follow the keyboard and restore instructions to a successful result; record missing or unclear steps. |
| DOC-02 | SHOULD: Name a support and reporting channel per platform and an end-of-life policy for each profile. | For each delivered profile, the channel and the end-of-life policy are published and reachable, and a test report reaches the named channel. |
| QA-01 | MUST: Record technical verification and moderated usage tasks separately, and give every acceptance record the commit, app or OS and device, test case, conditions, expected and observed result, and reproducible evidence. No person-related evidence enters the repository. | Review a sample of acceptance records: technical and moderated results are separate, all seven fields are present, and the evidence is reproducible. A record without a negative case is not accepted. |
| LAN-01 | MUST: Keep interface language, labels, spoken text, search variants, and voice as separate settings with their own change path. Changing one never rewrites saved content, and a missing translation is flagged before printing. | Change only the interface language: saved copies, tile positions and step order are unchanged. Change only the content language: the interface is unchanged. Print a routine with a deliberately missing translation: the preview flags it and no language is mixed silently. |
| SYM-03 | SHOULD: Define grammar and duplicate rules per concept, so that one concept remains one search result and an ambiguous motif is not used for two meanings. | Search the agreed variants for a concept: exactly one concept is returned. Review the draft motifs for two meanings: the ambiguous motif is withheld or corrected, and the decision is recorded. |
| EDU-04 | MUST: Give a routine or board an explicit lifecycle from draft to active to discarded, with a confirmed deletion that removes only the selected copy and a duplication that never changes the active board. | Delete one saved copy after confirmation: only that copy is removed, the draft and the active board are unchanged, and cancelling removes nothing. Duplicate a template: the active board and the saved copies are unchanged. |
| EDU-05 | SHOULD: Define the print profile and the rules for multi-page output, so that no step is split, clipped, or repeated and an oversized step is reported instead of silently shrunk. | Print a 16-step routine in color and grayscale on A4: order, numbering and text match the screen, no step is split or repeated, and an oversized step is reported with an offered change. |
| GEN-04 | MUST: Keep a visible return path to the home board available at all times, including when setup or editing fails. | Cause a failed save, an invalid layout, and an unavailable editor: in each case the four core utterances and the return to the home board remain available without a dialog that blocks communication. |
| ACC-02 | MUST: Publish the access paths for each target profile with the status promised, not implemented, or verified, and claim no access path that has not been verified on that profile. | For each profile, list touch, keyboard, screen reader, magnification, and any further path with its status. Compare the list with the recorded runs: an unverified path is not described as available. |
| PERF-01 | MUST: Define budgets for cold start, visible feedback, search, print preparation, and memory and storage for named minimum devices, measure them per profile, and report p95 without averaging across profiles. | For each named minimum device, record the five budgets and the measured p95 values separately. A missing or failed measurement is reported and is not replaced by a value from another profile. |

## 5 · Proposed metadata entries

Ready to merge into `requirements-metadata.json`. Every entry uses `status: Draft` and `evidence: null`; no verification is claimed.

```json
{
  "AUD-01": {
    "area": "Audio adapter",
    "evidence": null,
    "feature": "F-02-offline-voice.md",
    "milestone": "M1",
    "status": "Draft",
    "verification": "Voice profile review and offline device test"
  },
  "COM-09": {
    "area": "Communication view",
    "evidence": null,
    "feature": "F-01-communication-board.md",
    "milestone": "M1",
    "status": "Draft",
    "verification": "Input repetition test and regression"
  },
  "REL-03": {
    "area": "Audio adapter",
    "evidence": null,
    "feature": "F-02-offline-voice.md",
    "milestone": "M1",
    "status": "Draft",
    "verification": "Fault injection and network observation"
  },
  "LOC-02": {
    "area": "Storage adapter",
    "evidence": null,
    "feature": "F-05-local-data.md",
    "milestone": "M1",
    "status": "Draft",
    "verification": "Restore conflict and scope test"
  },
  "LOC-03": {
    "area": "Storage adapter",
    "evidence": null,
    "feature": "F-05-local-data.md",
    "milestone": "M1",
    "status": "Draft",
    "verification": "Storage pressure and interrupted-write test"
  },
  "INT-03": {
    "area": "Exchange",
    "evidence": null,
    "feature": "F-06-interoperability.md",
    "milestone": "M1",
    "status": "Draft",
    "verification": "Import validation and negative test"
  },
  "REL-07": {
    "area": "App packaging and OS adapters",
    "evidence": null,
    "feature": "F-07-platform-delivery.md",
    "milestone": "M1",
    "status": "Draft",
    "verification": "Interrupted update and migration test"
  },
  "REL-08": {
    "area": "App packaging and OS adapters",
    "evidence": null,
    "feature": "F-07-platform-delivery.md",
    "milestone": "M3",
    "status": "Draft",
    "verification": "Separate update and reset test per profile"
  },
  "PRV-01": {
    "area": "Privacy and data sovereignty",
    "evidence": null,
    "feature": "F-05-local-data.md",
    "milestone": "M1",
    "status": "Draft",
    "verification": "Data inventory review and network observation"
  },
  "PRV-02": {
    "area": "Privacy and data sovereignty",
    "evidence": null,
    "feature": "F-05-local-data.md",
    "milestone": "M1",
    "status": "Draft",
    "verification": "Deletion, reset and shared-device test"
  },
  "SEC-01": {
    "area": "Security and supply chain",
    "evidence": null,
    "feature": "F-06-interoperability.md",
    "milestone": "M1",
    "status": "Draft",
    "verification": "Content boundary and provenance review"
  },
  "OPS-02": {
    "area": "Updates and distribution",
    "evidence": null,
    "feature": "F-07-platform-delivery.md",
    "milestone": "M3",
    "status": "Draft",
    "verification": "Release integrity and version matrix check"
  },
  "PLT-03": {
    "area": "Platform profiles",
    "evidence": null,
    "feature": "F-07-platform-delivery.md",
    "milestone": "M1",
    "status": "Draft",
    "verification": "Profile matrix review against observed evidence"
  },
  "DOC-01": {
    "area": "Documentation and support",
    "evidence": null,
    "feature": "F-07-platform-delivery.md",
    "milestone": "M1",
    "status": "Draft",
    "verification": "Offline help and role walkthrough"
  },
  "DOC-02": {
    "area": "Documentation and support",
    "evidence": null,
    "feature": "F-07-platform-delivery.md",
    "milestone": "M3",
    "status": "Draft",
    "verification": "Channel and policy review"
  },
  "QA-01": {
    "area": "Quality evidence",
    "evidence": null,
    "feature": "F-07-platform-delivery.md",
    "milestone": "M1",
    "status": "Draft",
    "verification": "Evidence record review"
  },
  "LAN-01": {
    "area": "Language and localization",
    "evidence": null,
    "feature": "F-03-visual-routines-and-locales.md",
    "milestone": "M1",
    "status": "Draft",
    "verification": "Locale separation and print test"
  },
  "SYM-03": {
    "area": "Symbol pack",
    "evidence": null,
    "feature": "F-04-symbol-system.md",
    "milestone": "M1",
    "status": "Draft",
    "verification": "Catalogue review and search test"
  },
  "EDU-04": {
    "area": "Editor and print",
    "evidence": null,
    "feature": "F-03-materials-and-print.md",
    "milestone": "M1",
    "status": "Draft",
    "verification": "Lifecycle and deletion test"
  },
  "EDU-05": {
    "area": "Editor and print",
    "evidence": null,
    "feature": "F-03-materials-and-print.md",
    "milestone": "M1",
    "status": "Draft",
    "verification": "Multi-page print test"
  },
  "GEN-04": {
    "area": "Communication view",
    "evidence": null,
    "feature": "F-01-communication-board.md",
    "milestone": "M1",
    "status": "Draft",
    "verification": "Recovery path test"
  },
  "ACC-02": {
    "area": "Access paths",
    "evidence": null,
    "feature": "F-01-communication-board.md",
    "milestone": "M1",
    "status": "Draft",
    "verification": "Access path status review per profile"
  },
  "PERF-01": {
    "area": "Performance and resources",
    "evidence": null,
    "feature": "F-07-platform-delivery.md",
    "milestone": "M1",
    "status": "Draft",
    "verification": "Per-profile benchmark"
  }
}
```

## 6 · Feature backlinks required from issue #1

The generator rejects a register in which an ID is missing from its feature file. `docs/03-features/` is owned by #1, so this package does not edit it. After approval, #1 adds one line per file:

| Feature file | Line to add |
| --- | --- |
| `F-01-communication-board.md` | `**Proposed register IDs (issue #2, pending #6):** COM-09, GEN-04, ACC-02` |
| `F-02-offline-voice.md` | `**Proposed register IDs (issue #2, pending #6):** AUD-01, REL-03` |
| `F-03-materials-and-print.md` | `**Proposed register IDs (issue #2, pending #6):** EDU-04, EDU-05` |
| `F-03-visual-routines-and-locales.md` | `**Proposed register IDs (issue #2, pending #6):** LAN-01` |
| `F-04-symbol-system.md` | `**Proposed register IDs (issue #2, pending #6):** SYM-03` |
| `F-05-local-data.md` | `**Proposed register IDs (issue #2, pending #6):** LOC-02, LOC-03, PRV-01, PRV-02` |
| `F-06-interoperability.md` | `**Proposed register IDs (issue #2, pending #6):** INT-03, SEC-01` |
| `F-07-platform-delivery.md` | `**Proposed register IDs (issue #2, pending #6):** REL-07, REL-08, OPS-02, PLT-03, DOC-01, DOC-02, QA-01, PERF-01` |

## 7 · Governance amendment required from the owner

13 of the 23 proposed IDs use a prefix that `REQUIREMENTS-METHOD.md` does not define. Without an amendment the register would carry IDs outside the documented domain set. Proposed sentence to add to the domain list in `docs/00-governance/REQUIREMENTS-METHOD.md`:

> Domains: COM (communication), EDU (preparation and templates), SYM (symbols), ACC (access), LOC (local data), INT (exchange), GEN (cross-context use), PLT (platforms and delivery), AUD (audio output and voice profiles), REL (reliability, recovery, and failure behaviour), PRV (privacy and data sovereignty), SEC (security and supply chain), OPS (updates, distribution, and operation), DOC (documentation, support, and end-of-life), QA (quality evidence and acceptance records), LAN (language and localization), PERF (performance and resource budgets).

## 8 · Decisions for #6

| # | Decision | What it blocks | Recommendation |
| --- | --- | --- | --- |
| D1 | Pilot device and audio path | AUD-01, REL-03, PERF-01 and the COM-04 acceptance cannot be verified without it | Name one reference device per platform family before M1. Until then these IDs stay Draft and untestable. |
| D2 | Gate layer or requirement layer for the six gate-only areas | Whether PRV, SEC, REL, OPS and QA IDs exist at all | Register the requirements and keep the gates as the acceptance layer. The gate-only areas then have a normative anchor. |
| D3 | Multi-page output and accessible PDF | EDU-05 scope | EDU-05 covers multi-page rules in M1. Accessible PDF stays outside M1 unless a documented pilot need exists. |
| D4 | Commitment to access paths | ACC-02 wording | ACC-02 publishes the status promised, not implemented, or verified per profile. Switch scanning and gaze control are not promised. |
| D5 | Retention periods and reset | PRV-01 and PRV-02 acceptance | Require the inventory first. Proposed default: user data is kept until the user deletes it, live utterances exist only for the session, and no usage history is written. The concrete periods remain an owner decision. |
| D6 | OBF/OBZ deadline | INT-03 scope | M2 stays the only deadline. INT-03 keeps M1 import validation independent of OBF. |
| D7 | Milestone of PLT-01 and PLT-02 | Whether the browser path is an M1 or M3 commitment | Keep delivery at M3 and add PLT-03 at M1, so that boundaries are published before the pilot. M0B browser evidence is spike evidence, not delivery evidence. |
| D8 | Release criterion for the deferred areas | Whether NON-MVP-01 becomes an ID | Keep it a process rule. It is not a product requirement and the generator cannot parse it. |
| D9 | Domain vocabulary (section 7) | 13 of the 23 IDs | Amend `REQUIREMENTS-METHOD.md` in the same change that registers the IDs. |
| D10 | Generator hardening (findings 4 and 5) | Whether QG-01 can be satisfied by a placeholder | Add a negative control for a verified claim with meaningless evidence, and decide on allowed value lists for milestone, status and area. |
| D11 | Two feature files with the prefix F-03 | Readability of the generated index | Rename one file or accept the ambiguous label; the links are correct either way. |
| D12 | Size of the addition | How much of section 4 enters the baseline | Register all 23 IDs, with the 5 SHOULD IDs marked P1 so that they do not block the pilot. |
| D13 | Feature backlinks (section 6) | The generator rejects the register without them | #1 adds the lines in the same change; #2 and #1 must not be merged separately. |

## 9 · Verification actually run

| Check | Result |
| --- | --- |
| Working tree, `python3 scripts/generate_requirement_views.py --check` | Exit 0, `Requirement views: OK`, base `c5fca38` |
| Working tree, `python3 -m unittest discover -s tests -v` | 4 tests, 0 failures |
| Throwaway copy A: `I18N-01` and `NON-MVP-01` with metadata and backlink | Exit 1, `Requirement IDs and metadata keys differ` — confirms finding 1 |
| Throwaway copy B: `COM-01` as `Verified` with `evidence: TODO`, milestone `M9` | Gate exit 0 after regeneration; unit suite red with `ValueError not raised` — confirms findings 4 and 5 |
| Throwaway copy C: all 23 rows, metadata entries and backlinks applied | Regenerate exit 0, `--check` exit 0, 4 unit tests OK, index grew from 18 to 41 rows, all 23 IDs present |
| Product, device, audio, print, update, privacy and accessibility checks | **NOT RUN** — no product code, no approved device, no pilot |

| After the registration commit and the gate hardening | Generator `--check` exit 0 on the 41-ID register; 8 unit tests, 0 failures |

No requirement status was changed and no evidence was recorded. All 41 IDs are `Draft` with `evidence: null`.

## 10 · Boundaries and application

**Applied on 5 December 2026.** The rows of section 4 are in `PRODUCT-REQUIREMENTS.md`, the metadata of section 5 in `requirements-metadata.json`, the backlinks of section 6 in the eight feature files, and the domains of section 7 in `REQUIREMENTS-METHOD.md`. The amendments of section 3.3 were applied to COM-02, COM-05, ACC-01 and SYM-01; the milestone of PLT-01 and PLT-02 stays M3. The checklist item "#1 and #2" stays open, because the independent review of the feature specifications is still outstanding (D-011).

After approval, the change is five steps:

1. Paste the rows of section 4 into the table in `PRODUCT-REQUIREMENTS.md`.
2. Merge the metadata entries of section 5 into `requirements-metadata.json`.
3. Add the feature backlinks of section 6 (#1).
4. Amend the domain list in `REQUIREMENTS-METHOD.md` (section 7).
5. Run `python3 scripts/generate_requirement_views.py` and then `python3 -m unittest discover -s tests -v`.

*Draft within the scope of issue #2. ID assignment, prioritization and baseline approval are the responsibility of project management (#6).*
