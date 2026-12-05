# PhairCom · Reliability Requirements (Proposal for Issue #2)

**Status:** Draft, 3 December 2026. Specification work only — no implementation and no changes to the canonical baseline (`PRODUCT-REQUIREMENTS.md`, `requirements-metadata.json`, `REQUIREMENTS-COVERAGE.md` remain unchanged).
**Test status:** all checks below are **planned, NOT RUN**. No device test, user test, or acceptance evidence.
**References:** Issue #2, `AGENTS.md`, `PRODUCT-REQUIREMENTS.md`, `COVERAGE-REVIEW.md`, F-02/F-05/F-07.
**ID note:** `REL-03…REL-08` are **proposals**; `REL-01`/`REL-02` are already named in the coverage review. Assignment and priority confirmation are the responsibility of project management (#6).

## 1 · Local voice is missing or audio fails during use

**Gap.** COM-04 covers the visual interface only as an **initial condition**. The everyday case in which the voice **fails during** the session remains open (audio device disconnected, voice disabled, system audio blocked): What remains operable, what does the communicating person learn, and how does their selection remain identifiable? Accidental repetition is likewise unregulated: holding a field, double-tapping, or a delayed request can trigger the same utterance more than once. F-07 already requires “no cloud fallback”; no observable requirement safeguards this.

**REL-03 (MUST).** If the local voice fails or the audio device is disconnected, the board remains fully operable: all fields remain active, selection and navigation remain unchanged, and a visible non-modal notice states the cause. There is no network access, cloud fallback, or downloaded online voice.

**REL-04 (SHOULD).** An output starts at most once per intentional trigger; multiple events from the same input gesture are debounced; an explicitly selected repeat remains possible. Running output can be cancelled.

**Priority/milestone.** REL-03: P0, M1 (COM-04 for approved pilot devices; PLT-02 is a separate browser-delivery target in M3). REL-04: P1, M1.

**Acceptance (planned, NOT RUN — device test with synthetic boards, without network).**
- *Positive (REL-03):* **Given** a board with six fields and a local voice, **When** the audio device is disconnected during use, **then** the board remains operable, the notice is visible, and the device logs no outgoing connection attempt.
- *Negative (REL-03):* **Given** a disabled system voice, **When** a field is activated, **then** no remote voice is used and the content is not replaced by an error message.
- *Positive (REL-04):* **Given** running output, **When** an input gesture is triggered by holding a button or by multiple events from the same touch, **then** the utterance is spoken only once. A subsequent intentional trigger speaks the utterance again.
- *Negative (REL-04):* **Given** running output, **When** it is cancelled, **then** playback ends; the board view and focus position remain unchanged.

**Open decision.** What should the notice say, and what are the cancellation semantics (a discreet status line rather than a dialog)? Are field taps and the sentence bar handled identically? Which pilot device and audio path are the reference?

---

## 2 · Storage is full, a write is interrupted, or an import is invalid

**Gap.** LOC-01 requires explicit backup and restoration but mentions neither storage pressure nor an interrupted write. INT-01 requires that damaged or unknown packages be “rejected with a clear error message without modifying existing boards” — the only statement about fault tolerance, and it ends with imports. F-05 mentions “an interrupted save must not lose the last valid state” only as an acceptance scenario, without an ID. What is missing is a verifiable commitment against silent data loss and a defined path back to the last valid board.

**REL-05 (MUST).** If storage is insufficient or a write is interrupted, the last valid board remains unchanged and can always be started. The app reports the condition visibly and names the next step (free storage, choose another destination, restore). A partial or blank state is not saved as a valid board.

**REL-06 (MUST).** An invalid import is rejected in full: no existing board is modified, no partial state is created, and the feedback states the reason (unknown package version, unresolvable mandatory symbol, damaged package, impermissible remote asset). The import can subsequently be **explicitly** retried — never automatically and never silently.

**Priority/milestone.** REL-05: P0, M1. REL-06: P0, M1 (builds on INT-01; retryability affects INT-02 in M2 but remains independently testable).

**Acceptance (planned, NOT RUN — offline device test with synthetic boards and test packages).**
- *Positive (REL-05):* **Given** a saved board and a device with insufficient storage, **When** a change is saved, **then** the previous version remains startable, and the message states that storage is under pressure and names the next step.
- *Negative (REL-05):* **Given** an interrupted write, **When** the app is restarted, **then** the last valid board opens; no empty or damaged state is offered.
- *Positive (REL-06):* **Given** an existing board, **When** a package with an unknown package version is imported, **then** the board remains unchanged and no additional board entry is created.
- *Negative (REL-06):* **Given** the same package, **When** the import is triggered again, **then** the second attempt occurs only after visible feedback; there is no automatic retry attempt.

**Open decision.** How much free space is required before writing (the threshold at which writing is blocked)? Is storage pressure reported by the operating system or internally by the app? Leading restore-path candidate: a local, rotating snapshot set — the number of generations and storage location (device or exported file) remain to be decided. May restore use only the app’s own backup, or may it use arbitrary files?

---

## 3 · Update or migration is interrupted

**Gap.** PLT-01 requires five independently startable apps. PLT-02 describes the additional web entry point and the documented offline profile in the browser. PLT-01 mentions “data migration” only as a property to be demonstrated, without a requirement for the interrupted case; F-07 merely requires “an interrupted update and missing permission as negative cases; protect existing user data”. Three things are missing: **separate handling** of installed apps and the browser cache (two separate storage and update paths, previously mentioned only separately), recovery after an interrupted update, and a compatible path back (rollback) when the new version cannot read the data. INT-02 tests OBF/OBZ exchange with an independent application in M2; it does not provide a guarantee that old app versions can read new internal data.

**REL-07 (MUST).** An interrupted update or migration results in a deterministic restart: The app starts in a clearly named, repairable state and refuses normal operation only after offering “Fortsetzen” or a tested recovery path to the last compatible version of the data. The last valid version remains unrestored and unchanged. Reinstallation of the program is offered only if it is actually supported for the relevant target.

**REL-08 (MUST).** Installed apps and the browser cache are handled and updated separately: An app update never modifies browser data, and changing the browser’s offline state never affects an installed app. Both targets provide their own, named backup and restore path; the browser cache contains only reproducible application resources. User data is stored separately. For browser changes, clearing the local profile, or changing devices, an intentionally exported backup serves as the recovery path; protection against external deletion of the entire profile is not promised.

**Priority/milestone.** REL-07: P0 for preventing data loss on every pilot profile with migration (M1). REL-08: P0 for every app or browser profile offered at delivery (M3), provided that the profile has not already been used in the pilot. **Reinstallation of an older program version:** SHOULD, only where the delivery method supports it.

**Acceptance (planned, NOT RUN — update across two versions per target profile; not currently executable because no platform and device have been approved).**
- *Positive (REL-07):* **Given** an installed app with user data, **When** an update is interrupted during migration, **then** the app starts in a named state, offers “Fortsetzen”, and fully preserves the user data.
- *Negative (REL-07):* **Given** a data state that the new version cannot read, **When** startup occurs, **then** the app refuses normal operation, offers a verified data-recovery path or understandable export/support instructions, and does not modify any existing board.
- *Positive (REL-08):* **Given** an installed app and a browser profile with separate boards, **When** the app is updated, **then** the browser board remains unchanged; conversely, the installation remains unchanged when the browser state is reset.
- *Negative (REL-08):* **Given** a device with little storage, **When** the browser’s offline state is prepared, **then** the web version visibly reports the storage limit and offers the local backup path, insofar as the storage error is detectable. Separate evidence: after clearing the browser profile following an external export, import the board from the backup into a new profile.

**Open decision.** How long does a version remain the “last compatible state” (generations, time window)? Is a rollback path technically available for each target (App Store, package manager, browser) — and if not, how is that made visible to users and school IT? Do snapshot files (REL-05) and the update rollback path use the same storage foundation? Is cross-device restore across the six targets part of the MVP (INT-02, M2) or a separate scope?

---

## Scope boundaries and next steps

- **Not changed:** Product baseline, register, coverage map, feature files. The six proposals are recommendations within the meaning of the issue.
- **Dependencies:** REL-03/04 presuppose the pilot-device and audio-path decision; REL-08 depends on target prioritization from #16.
- **Order:** First decide the pilot device and audio path, then REL-03/05/06 (P0, M1); also verify REL-07 for profiles with migration before approval; complete REL-08 in parallel with platform qualification. REL-04 remains P1.
- **For the baseline:** Assign IDs, add register entries, map to features F-02 (voice), F-05 (data), and F-07 (delivery); then regenerate the index and matrix using `scripts/generate_requirement_views.py`.

*Draft within the scope of Issue #2. Prioritization, ID assignment, and baseline approval are the responsibility of project management (#6).*

**Independent documentation review:** Checked against COM-04, INT-01/02, PLT-01/02, and F-07. Diagnosis, recovery, and reinstallation are treated separately. This reviews the requirement text, not the actual functionality. Device, update, and user tests remain NOT RUN.
