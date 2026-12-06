# Roadmap

Track individual acceptance checks in the [live GitHub project checklist](https://github.com/mazer666/PhairCom/issues/3#live-acceptance-checklist). See [current evidence and blockers](STATUS.md).

| Milestone | Outcome | Exit gate |
| --- | --- | --- |
| M0A · Baseline | Review needs, risks, platform matrix and criteria; walk through a [usable visual design](../01-product/UI-UX-DESIGN.md) | Independent baseline review and permission for the isolated experiment |
| M0B · Feasibility | Test communication board, offline speech, storage, routine exports and assistive interaction in the browser and on reference devices | Review documented measurements, gaps and the architecture decision before starting the product foundation |
| M1 · Core and pilot readiness | Reliable communication, original recognizable symbols, editable routines, local data and backup on chosen reference platforms | Verify MUST requirements and real user paths; independent privacy/accessibility review and separate pilot approval |
| M2 · Open exchange | Independent OBF/OBZ round trip and comparison with current workflows | Reproducible exchange and documented compatibility limits |
| M3 · Delivery | Browser first, then macOS, Linux and Windows; Android and iOS/iPadOS remain in scope | [Platform gate](../03-features/F-07-platform-delivery.md) met separately for each delivery profile |

Use GitHub issues as work packages and [product requirements](../01-product/PRODUCT-REQUIREMENTS.md) as the product source. A narrow experiment can inform a later milestone but does not close it. Rank incoming community work against the existing plan using impact, user evidence, regression risk, accessibility, privacy and security.

## The way from here to M3 (decided on 6 December 2026, D-036)

The owner decided that the work continues without a pause until M3 is reached, and that the team stops only at a real blocker. The order below follows the [requirement coverage](../05-quality/REQUIREMENT-COVERAGE.md); every wave closes what can be closed without a device, a person or a decision of the owner.

| Wave | Content | Requirement | Gate |
| --- | --- | --- | --- |
| 14 | The update path of the profile and the repairable state of data of a newer version | REL-07 | Browser check and unit tests |
| 15 | The quiet page: header, help and settings hide themselves, "Speichern und zurück" | GEN-04, DOC-01 | Browser checks |
| 16 | The prototype of the line drawing language of the symbols | SYM-01 | Proof sheet and owner decision |
| 17 | All 48 motifs drawn in the new language; the image language is open again (D-035) | SYM-01, SYM-03 | Proof sheet; recognition stays NOT RUN |
| 18 | The provenance register of the shipped artefacts, the performance budgets, the change preview of the editor, the independent exchange program | SEC-01, PERF-01, EDU-01, INT-01, INT-02 | Gates and tests |
| 19 | The support channels and the end of life of a profile, the version matrix and the integrity evidence, the platform matrix | DOC-02, OPS-02, PLT-03 | Documents and gates |
| 20 | The acceptance package for the shared foundation, the device facts of the reference devices | all M1 rows | Decision of the owner |

**The two gates that need the owner:**

- **The device path of D-009** needs the facts of the two reference devices. The collection is ready and takes two steps per device: [DEVICE-PROFILE-COLLECTION.md](../05-quality/DEVICE-PROFILE-COLLECTION.md).
- **The acceptance of the shared foundation** is prepared in the [acceptance package](../05-quality/ACCEPTANCE-PACKAGE.md). The three possible decisions and what follows from each are written down there.

**What the team does not stop for:** a missing person test, a missing device measurement or a missing recognisability result. These stay **NOT RUN** and are named in the evidence, while the work continues on everything else.
