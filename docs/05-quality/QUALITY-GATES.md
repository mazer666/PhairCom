# Quality Gates and Evidence
A gate requires positive evidence and a negative case that genuinely fails. Only PASS means passed; FAIL, NOT RUN with a reason, and BLOCKED are not acceptance.

| Gate | What Counts as PASS? | Negative Example |
| --- | --- | --- |
| QG-01 Documentation/Traceability | Generator is current; every normative ID is linked to verification and a feature | A missing mapping stops the review |
| QG-02 Operability | Real primary paths tested with touch, keyboard, and screen reader; statements/slots remain stable | Focus loss or unintended reordering blocks the path |
| QG-03 Offline/Recovery | Cold start, audio, export, restore, and storage errors tested on the pilot device | Missing voice or interrupted write operation |
| QG-04 Provenance/Privacy | License register complete, synthetic fixtures, no unintended transmission | Asset without a license; audio attempts a network connection |
| QG-05 Performance/Printing | Planned COM-04/EDU-01 targets measured, actual A4 output compared | Network disconnected, long labels, grayscale |
| QG-07 Design and User Guidance | Clickable design and design rules approved before implementation; primary paths tested on real devices before M1/pilot | Communication requires the editor, core fields shift, or errors block the board |
| QG-06 Release | Independent release recommendation, fulfilled MUST requirements, no open blockers | Missing evidence prevents release |
| QG-08 Platforms and Browsers | Published feature scope for each target evidenced; standalone app launch or URL entry, offline/recovery path, and accessibility path tested | A web prototype is assessed as an installable app, or the browser deletes data without warning and traceable recoverability |

## What the repository checks today

The acceptance requirements above stay open until they are executed with a person or on a device. The repository carries the checks that can run without either:

| Check | Command | What it proves |
| --- | --- | --- |
| Requirement views and documentation tests | `python3 scripts/generate_requirement_views.py --check` and `python3 -m unittest discover -s tests` | The generated views are current and the documentation rules hold |
| Typecheck and unit tests | `npm run typecheck` and `npm run test:unit` in `app/` | The rules of the application hold without a browser |
| Browser checks | `npm run test:browser` in `app/` | The main paths of the browser profile hold in a real browser; the suite runs on the machine of the project and is **NOT RUN** in the workflow, because the runner image has no Chromium |
| Performance budgets of the browser profile | `npm run build` and `node scripts/measure-performance.mjs` in `app/` | The built bundle keeps the five budgets of the browser profile; the budgets of the named devices stay **NOT RUN** |
| Manifest of the artefact | `python3 scripts/build_release_manifest.py` | The artefact carries the commit, the size, the SHA-256 of the bundle and the versions of the toolchain |
| Provenance register | `python3 scripts/check_provenance.py` | Every dependency, symbol package and confidential reporting channel is registered with a licence (SEC-01, QG-04) |

A check that is green is evidence for the browser profile only. It never closes a gate that needs a device, a print, a screen reader or a person.

QG-01 exists as a repository check; QG-02 through QG-08 are acceptance requirements and have not currently been executed. Measurement protocol: commit, app/OS/device, test case, conditions, expected and observed result, and reproducible evidence. No person-related evidence in the repository.

Test cases and visual guardrails: [UI/UX Design](../01-product/UI-UX-DESIGN.md).

The [Best-in-Class acceptance profile](BEST-IN-CLASS-SPECIFICATION.md) specifies the quality objectives for each task. A published comparison is governed by the [benchmark plan](COMPETITIVE-BENCHMARK-PLAN.md). An untested platform path or provider finding is not a PASS.
