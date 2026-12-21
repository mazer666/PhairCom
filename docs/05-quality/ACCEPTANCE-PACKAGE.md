# PhairCom · Acceptance Package for the Shared Foundation (Issue #8)

**Status:** ready for the owner's decision. This package collects everything a reviewer needs to decide about the shared foundation of the browser profile. It contains no measurement that was not made and no result that a person has not recorded.

## 1. What is offered for acceptance

The shared foundation is the part that every profile of PhairCom will use: the domain of boards, routines and symbols, the local data with backup and restore, the exchange format with its full validation, the Word export, the print profile, the symbol catalogue with its artwork, the settings page, the three prepared boards of the pilot, the guidance of the interface, the failure states and the template library.

The browser profile is the first delivery of that foundation. It is a pilot profile: one file, no account, no installation, no telemetry, no request that leaves the device.

## 2. How to look at it

| What | Where |
| --- | --- |
| The public demo of the current state | <https://phaircom-preview.volker-kowarsch.workers.dev/> |
| The source | <https://github.com/mazer666/PhairCom> (branch `main`) |
| The status of the work | [STATUS.md](../07-project/STATUS.md) |
| The evidence of every wave | [EVIDENCE-RECORDS.md](EVIDENCE-RECORDS.md) |
| The state of every requirement | [REQUIREMENT-COVERAGE.md](REQUIREMENT-COVERAGE.md) |
| The decisions and their reasons | [DECISION-LOG.md](../00-governance/DECISION-LOG.md) |
| The roadmap of the milestones | [ROADMAP.md](../07-project/ROADMAP.md) |

The demo page names the commit it was built from (`Stand: <commit> vom <date>`). Every push to `main` publishes a new build, so the page always shows the current state and nothing else.

## 3. What a reviewer can check without a device

| Check | How | Evidence |
| --- | --- | --- |
| The board works | Open the demo, tap a tile, press "Sprechen". The sentence bar collects the tiles and the voice reads them. | Browser checks `COM-03`, `COM-09` |
| The data stays on the device | Open the network panel of the browser while the page runs: no request leaves the origin. | Browser check `LOC-01` |
| The backup works | Export a backup in "Vorbereiten" → "Ausgabe, Druck und Daten", import it again. The restore shows what it would replace before anything is written. | Browser checks `LOC-02`, `INT-03` |
| The settings work | The gear opens `#/settings` with five sections; every change acts at once. | Browser check `GEN-04` |
| The failure states are named | A package that is not valid is refused with a reason; the protected editor refuses with a reason. | Browser checks `INT-03`, `GEN-02` |
| The page is quiet | The header can be hidden, the help opens and closes again, the settings close with "Speichern und zurück". | Browser checks `GEN-04`, `DOC-01` |
| The symbols are drawn in one language | The proof sheet shows all 48 motifs in both styles. | [Review sheet](SYMBOL-REVIEW-SHEET.md) |

## 4. What is not part of this acceptance, and why

| Item | State | Why |
| --- | --- | --- |
| The device path (COM-04, AUD-01, REL-03, EDU-03, ACC-01, PLT-02, LOC-01, PERF-01) | NOT RUN | The reference devices of D-009 have no confirmed facts yet. The collection is ready: [DEVICE-PROFILE-COLLECTION.md](DEVICE-PROFILE-COLLECTION.md). |
| The recognition of the motifs (F04-AC-01, F04-AC-02, SYM-02) | NOT RUN | The comprehension test needs people, and the image language is being worked on again (D-035). The review sheet is blank. |
| The tests with a person (help, texts, new interface) | NOT RUN | They need a person and are written down as moderated tasks. |
| The language catalogues for French, Italian and Spanish | Deferred | The owner postponed them. |
| The native shells (PLT-01, PLT-03, REL-08) | M3 | The native work starts when two native shells are approved. |
| The space of the bundle (PERF-01) | open | The bundle measures 318.86 KiB with a headroom of 11.14 KiB under the limit of 330 KiB. The price of every group of texts is measured, and the choice - five languages in one file with a raised limit, a language less, or a second file for the texts - belongs to the owner ([OWNER-DECISIONS.md](../07-project/OWNER-DECISIONS.md), section 8, D-058). |

## 5. The three decisions

The decision belongs to the owner. The possible answers are:

| Decision | What it means | What follows |
| --- | --- | --- |
| **Accept** | The shared foundation is accepted for the pilot. | The team continues with the device path and the pilot preparation; the acceptance is recorded in the issue and in the evidence records with the commit under test. |
| **Accept with conditions** | The foundation is accepted, but named points must be met first. | The named points are written down with their owner and their deadline; the acceptance is recorded with the conditions, and the work on them runs in the open. |
| **Reject** | A named part of the foundation does not meet the requirement. | The rejected part is named with the requirement it misses, the decision is recorded, and the next wave addresses exactly that part. Everything that was not named stays as it is. |

A rejection of the image language alone does not reject the foundation: the symbols are a separate part of the foundation and are already open again (D-035).

## 6. What the team does after the decision

1. The decision is written into the [decision log](../00-governance/DECISION-LOG.md) with its date and its reason, and into the issue as a comment with the evidence links.
2. The acceptance status of the requirement register is raised only for the parts that the decision covers; the rows of the [coverage](REQUIREMENT-COVERAGE.md) name what stays open.
3. The next wave follows the [roadmap](../07-project/ROADMAP.md): the device path of D-009, then the pilot, then M2 and M3.
