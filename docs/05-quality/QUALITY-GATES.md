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

QG-01 exists as a repository check; QG-02 through QG-08 are acceptance requirements and have not currently been executed. Measurement protocol: commit, app/OS/device, test case, conditions, expected and observed result, and reproducible evidence. No person-related evidence in the repository.

Test cases and visual guardrails: [UI/UX Design](../01-product/UI-UX-DESIGN.md).

The [Best-in-Class acceptance profile](BEST-IN-CLASS-SPECIFICATION.md) specifies the quality objectives for each task. A published comparison is governed by the [benchmark plan](COMPETITIVE-BENCHMARK-PLAN.md). An untested platform path or provider finding is not a PASS.
