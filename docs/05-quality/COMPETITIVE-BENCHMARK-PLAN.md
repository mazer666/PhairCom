# PhairCom · Competitive and Usage Benchmark

**Status:** Protocol v0.1. Provider sources were reviewed for this specification; no competing products were practically tested. Objective: support better decisions for [Issue #5](https://github.com/mazer666/PhairCom/issues/5), the baseline, and pilot acceptance.

## References with a Clear Role

| Reference | Documented Strength | Consequence for PhairCom |
| --- | --- | --- |
| [AssistiveWare Proloquo2Go](https://www.assistiveware.com/products/proloquo2go) and [fixed core-word positions](https://www.assistiveware.com/support/proloquo2go/vocabulary-grammar/edit-template) | Expansion from single words to more complex statements, shared core positions, alternative operation | A growing vocabulary without reorientation is a quality benchmark, not a claimed unique selling point. Account for speech and OS differences. |
| [Smartbox Grid 3](https://hub.thinksmartbox.com/knowledgebase/alternative-access-in-grid-3/) | Adaptation for alternative access methods, including switches and eye-gaze control | Use as a benchmark for predictable navigation and settings. Do not claim equivalence if an access method is missing. |
| [Cboard](https://www.cboard.io/en/help/) and [documented offline support](https://www.cboard.io/en/) | Open boards, OBF, PDF output, and offline support in named browser profiles | Primary comparison for browsers, output, and exchange. Openness, printing, and OBF alone are not an advantage. |
| Existing analog workflow | No technical device required; comparison of preparation and familiarity | Paper is a genuine fallback layer and a fair process baseline, not a comparison of speech capabilities. |

If a system does not offer the same language, platform, or feature for a run, mark the cell as not comparable. Announce a strength in another profile only if that profile was measured. Product documentation confirms features, not quality or speed.

## Standardized Tasks

| Run | Task | Metrics and Termination |
| --- | --- | --- |
| B1 · Express and Correct | Find «Stopp» or «Hilfe» from the main board; make a self-chosen statement, correct one part, and go back. Repeat on a prepared subboard. | Reachability, activations, incorrect paths, assistance required, and expression options. Do not assess communication speed or the person’s speech performance. |
| B2 · Prepare and Print | Duplicate a template, replace two tiles with the provided test concepts, undo one error, and export A4 in grayscale. | Measure from the opened template and separately from a cold start; record success, time, intermediate steps, assistance, and errors. Conduct a physical A4 comparison for the offered print profiles. |
| B3 · The Network Drops | Complete setup; disable the network before restarting. Use an existing board. Make speech available once and unavailable once. | Ready for operation, visible response, audible onset if applicable, error message, and remaining paths. Record the app and web separately; label the web cold start as «bereits vorbereitet». |
| B4 · Change Device | Export from one target, import on a second target, and export again; then deliberately reject a corrupted copy. | Unexpected slot/content changes, navigation/assets, export-loss warning, steps, and duration. Test OBF separately with an independent app; PhairCom-to-PhairCom transfer is not interoperability evidence. |
| B5 · Access and Contrast | Exercise the same key functions on a suitable device with a keyboard, touch, and screen reader; to the extent desired and suitable for the person. Additionally, test enlarged display, no sound, and grayscale. | Inaccessible focus, labels, unintended input, missing return paths, and differences in the grid. Do not simulate a nonexistent access method and report it as tested. |
| B6 · Symbol Decision | Present representative concrete and abstract concepts individually and in context; query easily confused concepts in pairs rather than in sequence. | Initial interpretation, feedback on alternatives, and repeated confusion. Do not publish person-related observations; a finding counts against the symbol, not against the person. |

## B1 technical preflight (PhairCom only)

From the repository root, run `node experiments/m0-device-spike/visual-timing.cjs` with Playwright available on Node's module path. For WPE WebKit select `PHAIRCOM_BROWSER_ENGINE=webkit` (optionally provide `WEBKIT_EXECUTABLE`; Chromium accepts `CHROMIUM_EXECUTABLE`). Run one engine at a time. The script opens the unchanged experimental board from a local file at 390 × 844 CSS px, blocks HTTP and service workers, and uses synthetic trusted browser clicks. After 10 warm-ups, it records 100 attempts across the four core tiles and a deliberate repeat. Start: capture-phase click handler clock. End: the second animation frame; this is a rendering opportunity, **not an observed pixel or an audio timestamp**.

A wrong or duplicate click, unexpected output change, or unavailable frame ends the run with a nonzero exit and no percentile summary. A valid run prints the raw samples, browser version, viewport, operating-system family, p50, p95 and worst result. Keep separate results by engine and build. Treat measurements as local diagnostics, not pass thresholds or release evidence. No sub-board, sentence composition, human task time, assistive technology or physical output is measured. The practical B1–B6 comparison with Cboard and paper remains **NOT RUN**.

## B3 prepared restart technical diagnostic (PhairCom only)

From the repository root, run `PHAIRCOM_RESTART_TIMING=1 node experiments/m0-device-spike/smoke.cjs` with the same Playwright configuration as the board smoke test. Use one engine at a time. The local synthetic board is first prepared in a disposable profile. The loopback origin is closed before all 20 measured browser-process restarts, using the same profile. Chromium additionally uses simulated browser offline mode; this is not an OS network check.

A monotonic host clock starts immediately before requesting browser launch and ends after the first synthetic click on **Nein** produces the correct visible output. The host/browser-driver overhead is included; OS caches are not reset, and the initial profile preparation and final process shutdown are excluded. The diagnostic requires an activated service-worker controller and empty visual output on each restart. The terminal report includes individual attempts, monotonic offsets after process launch, navigation and active worker observation, failed stages, unrun count and nearest-rank summary of successful durations; three failures stop the run, and any incomplete series exits nonzero. This is a local technical diagnostic, not speech, user task time, a release threshold or evidence against Cboard and paper.

## Execution and Evaluation

1. **Register in advance:** Candidates/builds, hardware, OS, browser, display and zoom, language and voice, offline/cache state, print profile, synthetic boards, metrics, and exclusion reasons. Comparability takes precedence over the number of products. For human tests, offer the same goals and short, equivalent introductions; vary the order so that learning does not always favor the second product. Compare in familiar access and separately during first use; do not withdraw necessary support.
2. **Test with users, not only about users:** For the first formative round, 6–10 voluntary AAC users with different confirmed access requirements and, additionally, 4–6 people for preparation/support is a planning target, not a statistical minimum required to demonstrate superiority. Participation is voluntary and may be stopped at any time, and familiar communication paths must be preserved. Put only aggregated observations and synthetic data in the repository. Report results from users and support persons separately. Testing with a keyboard, screen reader, and, depending on the target, OS assistive technologies does not replace participation, and participation does not replace standard testing.
3. **Technical Repetitions:** At least 20 cold starts per profile and, in accordance with COM-04, 20 speech activations as a pilot sample; name the target profiles. For visible response, measure at least 100 predefined activations after a documented warm-up. Use p95 as the rank position in ascending order, rounded up; also provide p50 and the worst value. Measure input and display/audio timestamps consistently. Do not provide comparison times for missing features. Do not aggregate offline and view variants.
4. **Count Regressions:** Record cancellation, assistance, wrong target, lost state, and untested path as separate categories. For each task, show success and the distribution of times; do not remove failed runs from the report. Individuals’ times serve product analysis, not a ranking of people.
5. **Internal advantage objective:** In a valid paired comparison for preparation/printing, achieve a median of successful completion times at least 20% lower than the reference **and no lower success rate**, while also ensuring no newly blocked core utterance, no deterioration in the tested access method, and no data loss. For a small group, report only as a directional signal with n, range, individual findings, and limitations. If the difference is unclear or assistance has increased, formulate a new hypothesis and repeat the test instead of claiming a winner.
6. **Evidence:** Anonymized summaries, raw timing values from synthetic technical runs, screen/print references without private data, and a test protocol with version, responsibility, and reproduction method. Status: PASS, FAIL, BLOCKED, NOT RUN, or INCONCLUSIVE. Keep provider information separate from observed results. Record critical findings individually with severity and the associated requirement ID.

| Severity | Classification | Action |
| --- | --- | --- |
| Blocker | Critical utterance unreachable; necessary assistive technology missing; data loss; unintended transmission | Do not release the target profile or pilot; retest on the same path and on a suitable second path. |
| Significant | Wrong path or assistance regularly required; frequent pairwise confusion; discrepancy in printing/exchange | Fix, retest with a record, or explicitly limit the scope and provide a rationale. |
| Minor | Understandable visual or speech refinement without a usage blocker | Prioritize according to benefit and include it. |

Result format per run: **ID · Versions and Profile · Task · n/Attempts · Success/Assistance/Incorrect Paths · Times · Findings · Evidence · Status · Next Step**. Independently reproduce a release comparison; do not replace it with a single overall ranking.
