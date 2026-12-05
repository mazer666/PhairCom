# F-04 · Symbol System

**Status:** Draft v0.2, not approved. **Tests:** NOT RUN. **Role:** Symbol system and QA. **Milestone:** M1. **IDs:** SYM-01, SYM-02, SYM-03.

## Purpose and Non-Goals

F04 defines the de-AT delivery target for the symbol system, the traceability of its provenance, and the assessment of critical symbols. Symbols generated automatically within the app, translation into additional languages, and final legal approval of the symbol design are out of scope. The core vocabulary is usable independently of age, diagnosis, and setting.

## Behavior and Technical Boundaries

The delivery target comprises 48 concepts: approximately 24 cross-context concepts and 24 situational concepts, initially for the school pilot. Each concept has a stable ID, a visible label, a spoken text, search variants, and traceable provenance. Search must return the agreed matches for “Jause”, “Toilette/Klo”, and “Pause”. The exact mapping of these concepts to the target matches remains open and must not be assumed.

Symbols must also be distinguishable in grayscale. Critical and easily confused symbols must be assessed in context before approval. Confusion patterns may require correction or a clearly recognizable alternative.

## Recommended artwork and optional alternatives

Show one recommended artwork per concept by default. Offer alternatives only when they help someone recognise or choose a representation, and only after each alternative has passed the same rights, recognition and size checks as the recommended artwork. Do not require alternatives for every concept. A different meaning or grammatical role (for example offering versus requesting help) is not an artwork variant.

Keep the stable concept ID, labels, spoken text, synonyms and tile slot separate from the artwork variant ID and version. Keep provenance, license and review evidence per variant; exactly one reviewed variant is recommended for a published concept. A search result remains one concept, not several near-identical results. In the editor, present the recommended artwork first and let users deliberately select, undo or restore the recommended artwork for that tile. Do not add a control, tap or tab stop to communication mode. A catalogue update may change the recommendation for new selections but must not silently replace any saved artwork choice.

Use the selected artwork for screen and symbol-bearing printed or exported material, where the format supports it. Keep the selection local and persistent; test reopening, offline use, and what happens if a variant is unavailable. An unavailable variant must never hide the tile, change its label or speech, or silently change the saved reference. Treat the artwork identifier and version as part of the public catalogue reference for the separate Feedback area, never a personal board identifier.

**Proposed checks (NOT RUN):** use a synthetic concept with one reviewed default, one reviewed alternative and one draft. Verify that only reviewed art can be chosen, keyboard and screen-reader access in the editor, undo/default restore, position/label/speech unchanged, offline restart, unchanged old boards after a recommendation update, and the same selected picture in a real supported export. Confirm recognisability without labels at actual tile size, in colour and grayscale, and on paper before approval. Keep the existing acceptance IDs and gates.

## Performance

Target profile: Search performance and editor loading performance are measured separately, from search request to stable search results and from opening the editor to the available symbol inventory, including cold and warm runs. No specific time or quantity limit will be invented without a measurement point. Before acceptance, a measurable starting state, an appropriate target value, and the test device must be defined.

## Interaction, Errors, and Recovery

Search considers the label and agreed search variants. Spoken text, visible label, and search variants are separate fields. Revised artwork retains its concept ID; the version change and retest are documented. Missing mandatory information in the delivery manifest prevents a symbol from being included in the acceptance-ready inventory. If a symbol is changed during an assessment, it receives a new version and must be assessed again.

## Privacy, Rights, and Exchange

For each delivered symbol, the ID, author, source, license, version, and review status are documented. Unclear license information is to be treated as an open review point. The legal assessment of individual licenses is carried out separately; this draft does not grant rights approval. Symbol export and import are governed by F06. Search remains local. Prepared spoken texts included in the package belong to the exported board; the current utterance does not belong to the symbol inventory.

## Proposed feedback loop

[Issue #21](https://github.com/mazer666/PhairCom/issues/21) tracks a dedicated optional Feedback area, entered from settings or navigation; no report controls on the communication board or symbol details, and no loss of board state when returning. Ask what the image meant to the observer before asking for the intended meaning. Review each report against the exact public asset ID and version, classify the confusion, and re-test the revision. Reports complement controlled recognition tests; they are not recognition-rate measurements.

Only public catalog metadata may prefill a GitHub form after explicit confirmation. No personal boards, custom/imported images, utterances, local paths, private free text, automatic requests or telemetry. The app must remain usable offline; an explicit copy of the public reference is a fallback. GitHub sign-in is required to submit a public issue, not to use PhairCom. This follow-up design does not change the acceptance IDs below.

## Acceptance

All test cases are NOT RUN. Approval requires a complete, traceable delivery scope and a successful retest of critical symbols that were confused.

### F04-AC-01 · SYM-01

- Precondition: The de-AT delivery inventory contains the intended 48 concepts with all mandatory metadata.
- Action: Manifests are checked for ID, author, source, license, version, and review status; searches are then performed for “Jause”, “Toilette”, “Klo”, and “Pause”. Symbols are viewed in grayscale.
- Expected result: The four inputs return the agreed matches; every symbol has complete metadata and is discernible in grayscale.
- Method/Target profile: Automated manifest check supplemented by manual visual inspection; no time limit until a measurement point has been defined.
- Evidence: Manifest, review report, search protocol, grayscale screenshots, and the open target-match definition.

### F04-AC-02 · SYM-02

- Precondition: Critical symbols, as well as the pairs Hilfe/Stopp and Pause/Fertig, are available in two agreed sizes and in grayscale.
- Action: The symbols are assessed for comprehensibility in each relevant context. If confusion occurs repeatedly, the symbol is corrected or replaced with a clearly recognizable alternative and then assessed again.
- Expected result: Critical symbols that were confused are not passed on unchanged for approval; every correction has a documented retest.
- Method/Target profile: Context-based assessment with volunteers using synthetic situations; the number of participants, contexts, and assessment criteria must be recorded in advance.
- Evidence: Assessment materials, rating sheets, error protocol, revisions, and retest results.

### F04-AC-03 · SYM-01, SYM-02
- Precondition: A synthetic test package without license documentation and an already used symbol with revised artwork are available.
- Action: Review the package for inclusion; then load the revision and open an existing board.
- Expected result: The unresolved asset is excluded from delivery, with the reason recorded. The ID and slot reference of the revised symbol remain stable. The revision is not considered approved until the retest has been completed.
- Method/Target profile: Negative manifest test and board comparison on the pilot device.
- Evidence: Manifest finding, version comparison, and retest status.

## Open Decisions

- Confirm the specific target matches and search variants, symbol sizes, assessment setting, and retest rules in #6.
- Define responsibility for manifest review and revision, as well as permitted package sizes.
