# PhairCom · The decisions that belong to the owner

**Status:** 6 December 2026 (wave 21). The work continues until M3 without waiting for these
answers (D-036). Every entry names what it blocks, where the preparation lies, and what
happens while the answer is missing. Nothing here asks the owner to decide something that
the team can decide.

## 1. The facts of the two reference devices

| Question | What it blocks | Preparation | While it is missing |
| --- | --- | --- | --- |
| The operating system version of the MacBook Air (Apple Silicon) and of the Samsung Galaxy S23, the full version of the browser, the exact name of the German local voice (and whether it works offline), and the print route including A4 | COM-04, AUD-01, REL-03, EDU-03, ACC-01, PLT-02, LOC-01, PERF-01 | The collection page [device-facts.html](../05-quality/device-facts.html) with the profile sheet [DEVICE-PROFILE-COLLECTION.md](../05-quality/DEVICE-PROFILE-COLLECTION.md); the steps of the run are in the [device test plan](../05-quality/DEVICE-TEST-PLAN.md) | Every one of these requirements stays NOT RUN; the platform matrix keeps the mobile browser as not supported and the native profiles as no build |

The sandbox has no device. This is the one input that no amount of engineering can replace.

## 2. The acceptance of the shared foundation (issue #8)

| Question | What it blocks | Preparation | While it is missing |
| --- | --- | --- | --- |
| Is the foundation accepted as it stands, with its named gaps, or are named parts to be changed first? | The acceptance of M1 and the start of the pilot preparation | [ACCEPTANCE-PACKAGE.md](../05-quality/ACCEPTANCE-PACKAGE.md) with the checklist and the gaps | The team continues to build the parts that need no decision; the pilot decision cannot name an accepted foundation |

## 3. The pilot decision (issue #13)

| Question | What it blocks | Preparation | While it is missing |
| --- | --- | --- | --- |
| May the browser profile be used with real people in a real setting - and with which conditions? | The use with real people and real data | [PILOT-DECISION-PACKAGE.md](../05-quality/PILOT-DECISION-PACKAGE.md), the teacher guide [TEACHER-GUIDE.md](../01-product/TEACHER-GUIDE.md) | The pilot stays NOT RUN; the inputs that are open are named in the package |

The decision depends on the device facts (1), on the tests with a person (recognition of the motifs, the help, the editor without help, the privacy review of issue #20) and on the acceptance (2).

## 4. The first native shell (PLT-01, D-014)

| Question | What it blocks | Preparation | While it is missing |
| --- | --- | --- | --- |
| Which platform is the first native profile, which candidate (A web view, B bundled engine, C the browser profile stays the pilot profile), what is the budget for signing and the store route, and how many native profiles must exist before the review of D-014 starts? | The native work of M3 | [NATIVE-SHELL-OPTIONS.md](../02-architecture/NATIVE-SHELL-OPTIONS.md) with the candidates, the criteria, the acceptance criteria of the first profile and what each failure decides | The native work stays NOT RUN; the browser profile continues alone |

## 5. The image language of the symbols (D-035)

| Question | What it blocks | Preparation | While it is missing |
| --- | --- | --- | --- |
| Do the 48 motifs in the line drawing language stay, or shall they be drawn again in another language? | SYM-01, SYM-03, F04-AC-01, F04-AC-02, and the review of the artwork | The 48 drawings as a draft in the repository, the comparison sheet and the blank [SYMBOL-REVIEW-SHEET.md](../05-quality/SYMBOL-REVIEW-SHEET.md) | The artwork stays a draft and the recognition of the motifs stays NOT RUN; nothing of the artwork goes into the pilot as approved |

## 6. The exchange format and the independent application (D-037, INT-02)

| Question | What it blocks | Preparation | While it is missing |
| --- | --- | --- | --- |
| Is the container profile of this project accepted as the format of the exchange, and which second, foreign program may be used for the proof? | The acceptance of INT-02 | The mapping [OBF-OBZ-MAPPING.md](../02-architecture/OBF-OBZ-MAPPING.md), the import and the export in the application, the independent reader under `scripts/independent/`, the [interoperability matrix](../05-quality/INTEROPERABILITY-MATRIX.md) | The exchange works inside the project, but the proof with a foreign program stays NOT RUN |

## 7. The language catalogues for French, Italian and Spanish (LAN-01)

| Question | What it blocks | Preparation | While it is missing |
| --- | --- | --- | --- |
| Shall the catalogues for fr, it and es be written, and who reviews them? | LAN-01, EDU-02 | The catalogue mechanism with de-AT and en, the translation report and the print warning for a missing translation | The interface stays German (de-AT) and English; the owner deferred the other catalogues |

## 8. The space of the bundle (PERF-01, D-058)

| Question | What it blocks | Preparation | While it is missing |
| --- | --- | --- | --- |
| Shall the five languages stay in one file and the limit of the bundle be raised, or shall a language be dropped, or shall the texts move into a second file that the offline preparation caches? | Every feature that needs space: the headroom under the limit of 330 KiB is 11.14 KiB | The measurement of 21 December 2026 in [PERFORMANCE-BUDGETS.md](../05-quality/PERFORMANCE-BUDGETS.md), section 12, with the price of every group of texts; the report `app/build/bundle-parts.json` | The bundle stays one file with a headroom of 11.14 KiB; the budget gate fails as soon as a feature needs more, and the wave that needs it names this decision |

The texts of the four extra languages cost 61.29 KiB of the 318.86 KiB of the bundle: the three extra interface catalogues 33.64 KiB, the names and the sentences of the symbols 11.19 KiB, the English interface catalogue 10.11 KiB and the help texts 6.35 KiB. The German base stays in every case, because it is the base of the catalogues.
## 9. What the team decides alone

The team decides the order of the work, the modules, the tests, the documentation and the evidence. It does not wait for an answer to write the part that does not depend on it: that is why the road map of [ROADMAP.md](ROADMAP.md) continues without a pause (D-036).
