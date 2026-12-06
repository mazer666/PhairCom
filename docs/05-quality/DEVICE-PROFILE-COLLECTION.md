# PhairCom · Collecting the Device Facts (D-009)

**Status:** instruction for the owner. Nothing here is a measurement. Every field stays empty until it is read from the device itself, and the matching check stays **NOT RUN** until a person records an observed result.

**Why this document exists:** the device path of [D-009](../00-governance/DECISION-LOG.md) is the last gate for the pilot. The blocker is not a technical problem but a missing list of facts: the operating system versions, the browsers, the exact name of the German local voice and the print route. This document turns that list into two short steps per device.

## Step 1 · Open the facts page on the device

Open `docs/05-quality/device-facts.html` on the device (a local file works; the page sends nothing, asks for nothing and stores nothing). It shows three blocks:

1. the browser, the platform, the screen size, the touch support and the state of the service worker,
2. the voices of the device with the exact name, the language, and the flag `localService` that says whether the voice works offline,
3. the whole report as one text, with a button that copies it.

Copy the text with the button and paste it into the profile sheet in the [device test plan](DEVICE-TEST-PLAN.md).

> On some browsers the list of voices is only filled after the page has been interacted with. Tap once on the page, reload it, and copy the text again. If a line says `Keine Stimme gemeldet`, the German voice of the device is not installed or not exposed to the browser: that is a finding for AUD-01, not a reason to guess a name.

## Step 2 · Two facts that the page cannot know

| Fact | macOS (MacBook Air) | Android (Galaxy S23) |
| --- | --- | --- |
| Operating system version | `sw_vers` in the terminal | Settings → About phone → Android version |
| Printer or print route | `lpstat -p -d` in the terminal | Print → Save as PDF (no printer) |
| Physical A4 print possible | yes / no | yes / no |

The exact names of the browsers are read from the page: the browser line contains the full version.

## Step 3 · What the owner sends back

The profile sheet of the [device test plan](DEVICE-TEST-PLAN.md) has one row per field. A filled row is enough; the raw copy of the facts page is welcome as the source. Nothing else is needed for the first run, and no personal data is involved: the facts describe the device, not the person.

## Step 4 · What the team does with the facts

The team records the profile in the decision log (D-009), generates the per-profile expectations and runs the device tests of the plan. The results are written into the [evidence records](EVIDENCE-RECORDS.md) with the commit under test, so every measurement of the pilot points at the build it came from.

**Not run until the facts are there:** COM-04 (onset), AUD-01 (voice profile), REL-03 (loss of the audio device), EDU-03 (physical print), ACC-01 (screen reader, magnification), PLT-02 (restart on the device), LOC-01 (restore on a second installation), PERF-01 (budgets on the device).
