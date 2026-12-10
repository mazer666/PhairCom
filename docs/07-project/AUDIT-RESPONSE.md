# PhairCom · Response to the independent audit of 8 December 2026

**Status:** working document of the team, 8 December 2026. The audit itself is
[docs/07-project/AUDIT-2026-12-08.md](AUDIT-2026-12-08.md); the findings are GitHub issues #22 to
#34. This document names, for every finding, what the team did, what the proof is and what stays
open. A finding that needs a person, a device or a program outside this project stays **NOT RUN**
and is named as such - the audit is not the acceptance of the product.

## The order of the work

The audit names the order: first the ability to communicate (the four core intents), then the
trustworthiness of the publication and the recovery, then the proof in real tasks, then the
expansion. The team follows that order and works on everything that does not need a person, a
device or a decision of the owner.

## The findings

| Finding | Priority | What the team does | Proof | State |
| --- | --- | --- | --- | --- |
| [#32 Core communication on narrow screens](https://github.com/mazer666/PhairCom/issues/32) | P0 | All four core controls stay visible and usable at 320 CSS px with 200% root text, without horizontal page scrolling and with hit targets of at least 44 x 44 CSS px; every control is measured, not only the first tile. | Browser checks that measure the bounding box of every core control in every theme, in portrait and landscape; the document `docs/05-quality/NARROW-BOARD-MEASUREMENT.md`. | **done** (the real phone and a screen reader stay NOT RUN) |
| [#33 Core intents through editing](https://github.com/mazer666/PhairCom/issues/33) | P0 | The four core intents get stable semantic ids; every mutation that could remove one keeps it reachable, with a safe alternative and without losing the draft; the wording and the symbol stay free. | Unit tests of the model and browser checks of the editor, the template, the import and the restore, tested by the semantic id; the evidence record EV-45, the document `docs/05-quality/CORE-INTENT-GUARD.md`, the decision D-047. | **done** |
| [#34 Pictogram contrast in dark mode](https://github.com/mazer666/PhairCom/issues/34) | P0 | The informative parts of both symbol styles reach at least 3:1 against the surface they stand on, in every theme, in the active and the focused state and in the forced-colors mode. The shapes and the ids stay stable. | Four browser checks that measure the rendered contrast of the four core pictograms in every theme and in both styles, the evidence record EV-42, the document `docs/05-quality/SYMBOL-CONTRAST-2026-12-08.md`, the decision D-045. | **done** (lowest value 3.46:1, the audit measured 1.00:1) |
| [#22 Local-only speech](https://github.com/mazer666/PhairCom/issues/22) | P0 | Every utterance needs an explicitly resolved local voice of the right language; there is no default and no remote fallback; without a valid voice the visual utterance stays and a clear notice is announced. | Unit tests with synthetic voices and a browser check of the refusal path. | in work |
| [#24 Local data across tabs and versions](https://github.com/mazer666/PhairCom/issues/24) | P0 | The final write checks the revision; a newer stored revision is never overwritten silently; independent records of two tabs both survive; a conflict offers a clear choice without losing the open draft; the bytes of a newer schema stay untouched. | Unit tests against the store doubles and a browser check with two tabs. | in work |
| [#28 Keyboard focus and accessible names](https://github.com/mazer666/PhairCom/issues/28) | P0 | The skip link keeps the route and focuses the main content of that route; the focus is restored after a route change and after a closed bar; the accessible name of a cell always contains the visible label, even with a personal spoken phrase. | Browser checks of the three routes and of the accessible names. | in work |
| [#23 Reproducible release gate](https://github.com/mazer666/PhairCom/issues/23) | P1 | The publication runs in two jobs: every check without a credential in the build job, the publication of the checked bundle in the second job. The credential is read in the deploy step alone, the tool is installed before it, the bundle is verified against the manifest and the commit before it is published, and the published page is checked anonymously afterwards. The Worker configuration is derived from the committed baseline. | `tests/test_publication_gate.py`, `tests/test_demo_override.py`, the CI policy, the anonymous live check, the evidence record EV-41, the successful run `48013212274` and the closed issue. | **done and closed** (commits `6cc5795`, `282b68c`, `0e8eda5`, `da7250f`, `d8e0130`) |
| [#25 Offline updates over two releases](https://github.com/mazer666/PhairCom/issues/25) | P1 | The service worker becomes version aware, the last usable version survives an incomplete update, the version in use is named, and the rollback works. | Three browser checks with two real builds served from one origin, the evidence record EV-43, the document `docs/05-quality/RELEASE-UPDATE-EVIDENCE.md`. | **done** |
| [#26 Bounded file intake](https://github.com/mazer666/PhairCom/issues/26) | P1 | Every read path checks the size before the content is read, refuses an oversize file with a named reason and supports the cancellation; the communication stays responsive. | Seven browser checks with synthetic fixtures, the unit tests of the budgets, the evidence record EV-44, the document `docs/05-quality/FILE-INTAKE-BUDGETS.md`. | **done** |
| [#29 Language journeys](https://github.com/mazer666/PhairCom/issues/29) | P1 | The interface language, the content language and the voice language stay separate, the core slots keep their place, the saved text is never rewritten, and the mixed content is marked for the assistive technology. | Browser checks of the language settings and of the print and Word output. | in work (technical part) |
| [#30 Pictograms and feedback](https://github.com/mazer666/PhairCom/issues/30) | P1 | The recognition of the motifs at the real tile size without labels and on paper, and the comparison with a foreign symbol set, need people. | The [symbol review sheet](../05-quality/SYMBOL-REVIEW-SHEET.md) is the form; it is empty. | **NOT RUN** (needs people and a device) |
| [#27 Cross-application OBF/OBZ](https://github.com/mazer666/PhairCom/issues/27) | P1 | The published specification of the Open Board Format, its fixtures and a second implementation are needed for the proof. The sandbox has no network and no second implementation. | The internal reader and the [interoperability matrix](../05-quality/INTEROPERABILITY-MATRIX.md) show what this project does; they are not the proof of the audit. | **NOT RUN** (needs the published fixtures and a foreign program) |
| [#31 Best-in-class comparison](https://github.com/mazer666/PhairCom/issues/31) | P1 | A comparative run with real participants needs people and a paper baseline. | The [benchmark plan](../05-quality/COMPETITIVE-BENCHMARK-PLAN.md) names the scenarios; no run exists. | **NOT RUN** (needs people) |

## What this response does not claim

- Four findings of the audit are closed: #23 (the publication gate, EV-41), #24 (the data of two tabs), #25 (the update between two releases, EV-43) and #26 (the bounded file intake, EV-44). #34 (the contrast of the core pictograms) is closed as well, with the evidence record EV-42 of the contrast; the drawing stays a draft because the review with a person is NOT RUN.
- The findings #22 (local speech), #28 (focus and names), #29 (language journeys), #30 (the artwork), #31 (the comparison) and #27 (the interoperability) stay open: the team did the part that needs no person and no device, and every one of these issues carries a comment that names the done work, the proof and the open part. #32 (the narrow screen) and #33 (the core meanings through editing) are done in the repository; #32 keeps its open part, because a real phone and a screen reader belong to it, and #33 is closed with the evidence record EV-45.
- The device path of D-009 stays **NOT RUN**: the operating system version, the browser, the local
  German voice and the print route of the two reference devices are still missing, so the airplane
  mode of the speech, the print on paper, the screen reader and the 200% text on a real phone stay
  open.
- The project states no claim of compliance with a data protection law. The application sends no
  telemetry; the hosting may add metadata of its own; the legal question belongs to the owner
  ([security model](../04-security/SECURITY-MODEL.md)).
- The pilot is not approved by this document, and no release is authorised by it.
