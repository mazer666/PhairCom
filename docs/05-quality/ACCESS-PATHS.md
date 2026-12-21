# PhairCom · Access paths of the delivered profiles

**Status:** published access paths per profile, 5 December 2026 (ACC-02). A path is only called *verified* when a recorded run on that profile proves it; everything else stays *promised* or *not implemented*. The same rule is implemented in the application (`accessPathStatus` in `app/src/ui/access-policy.ts`): a path that claims to be verified without an evidence reference is reduced to *promised*.

The evidence references point to the [evidence records](EVIDENCE-RECORDS.md) and to the issue comments of the runs. A run in an experiment (M0B) is not a run of the M1 application; such a path stays *promised* for the product.

## Browser profile, desktop (M1)

| Access path | Status | Evidence or reason |
| --- | --- | --- |
| Keyboard | verified | EV-04: focus order, Enter activation and the visible focus of the browser checks in Chrome for Testing 159.0.8154.6; EV-40: the file input, the confirmation bar and the two export buttons of the import and the export of wave 21 are reached and used with the keyboard only |
| Pointer | verified | EV-04: every check drives the board with the pointer or with the keyboard |
| Touch | promised | Native buttons of at least 44 CSS pixels (EV-04); a run with an emulated finger in Chromium shows that a tap reaches the board, the explanation of the question mark and the way home, and that a device with a finger gets no tooltip (EV-55); no run on a touch device |
| Screen reader | promised | The board announces its visible cells and the focused cell with its position (EV-04 checks the text); no run with VoiceOver, NVDA, Narrator or Orca; the import and the export of wave 21 are not covered by a run either (EV-40) |
| Magnification (200 percent root text) | promised | A browser run at 200 percent root text shows that the four core cells stay inside a screen of 320 CSS pixels in every design and in both orientations and that the open help stays inside it in every language (EV-51, EV-55); the whole interface, the settings and the import and the export of wave 21 are not covered by such a run (EV-40); no run on a device |
| Switch and gaze control | not implemented | Outside the scope of M1; no decision taken |

## Browser profile, mobile (M1)

| Access path | Status | Evidence or reason |
| --- | --- | --- |
| Touch, keyboard, screen reader, magnification | promised | No mobile device run exists; the reference devices of D-009 are named (a MacBook Air with Apple Silicon and a Samsung Galaxy S23), but their operating system version, their browser, the local German voice and the print route are still to be confirmed on the devices themselves |

## Native profiles (PLT-01, milestone M3)

No native application exists yet, so no access path is verified. Every path below is *promised* for the profile it names.

| Profile | Access paths | Status | Evidence or reason |
| --- | --- | --- | --- |
| macOS | Touch, keyboard, VoiceOver, Zoom | promised | No build, no install and no run (PLT-01 is M3) |
| Windows | Touch, keyboard, Narrator, NVDA, scaling | promised | No build, no install and no run (PLT-01 is M3) |
| Linux | Touch, keyboard, Orca | promised | No build, no install and no run (PLT-01 is M3) |
| Android | Touch, TalkBack, external keyboard, large display | promised | No build, no install and no run (PLT-01 is M3) |
| iOS and iPadOS | Touch, VoiceOver, external keyboard, large display | promised | No build, no install and no run (PLT-01 is M3) |

## What is needed to raise a status

- A recorded run on the named profile with the commit, the system and device, the case, the conditions and the observed result (QA-01).
- A run of the M1 application, not of an experiment; an experiment can support the design, but it does not prove the product.
- For a screen reader: the spoken output, not only the presence of a label.
- For a print path: paper, not a preview (EDU-03).
- A run with an emulated finger, an emulated screen reader or an emulated root text is a run in the browser: it raises the evidence of a path, but the status stays promised until a run on the device (D-057).

## Related

- [Requirement coverage of the browser profile](REQUIREMENT-COVERAGE.md) names the gap of every requirement ID.
- [Platform matrix](../02-architecture/PLATFORM-MATRIX.md) names the profile of each target and its evidence status (PLT-03).
- [Data inventory of the browser profile](DATA-INVENTORY.md) names what a profile stores (PRV-01).
