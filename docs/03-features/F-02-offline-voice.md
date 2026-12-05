# F-02 · Offline Voice

**Status:** Draft v0.2, not approved. **Role:** Platform and QA. **Milestone:** M1. **Requirements:** COM-04, AUD-01, REL-03. **Results:** NOT RUN.

## Purpose and Boundaries
F-02 uses exclusively an offline German voice already present on the device. An online voice, network synthesis, or transmission of text to external services is excluded. The communication board remains fully operable when the voice is missing, disabled, or faulty. Missing local audio functionality prevents audio pilot approval, but does not prevent communication.

## Design

### States
- **Ready:** A local German voice is available; speech playback is permitted.
- **Disabled:** The voice is present but switched off. The board remains operable; a clear notice is visible.
- **Unavailable:** No functional local German voice was found. The board remains operable; audio pilot approval is not possible.
- **Error:** Speech playback failed. The error is reported visibly; the symbol display remains usable.
- **Offline:** Bluetooth and the network are disconnected or airplane mode is active. No network access may occur.

Before playback, the feature checks local availability. If no voice is available or playback has been disabled, no speech playback is simulated. The visible fallback displays the selected or current utterance and explains the audio status.

## Synthetic Fixtures
The test inventory consists of exactly 20 synthetic German pilot utterances: “Nein”, “Stopp”, “Hilfe”, “Pause”, “Ja”, “Ich möchte”, “Ich brauche Hilfe”, “Bitte warte”, “Weiter”, “Zurück”, “Ja bitte”, “Nein danke”, “Ich verstehe nicht”, “Kannst du wiederholen?”, “Bitte sprich langsamer”, “Ich möchte eine Pause”, “Ich möchte Hilfe”, “Ich möchte etwas anderes”, “Bitte mach das noch einmal” and “Danke”. No personal data or third-party brands are used.

## Error Messages and Recovery
- **Voice not available:** “Offline-Sprache ist auf diesem Gerät nicht verfügbar. Die Kommunikationstafel bleibt nutzbar.”
- **Voice disabled:** “Offline-Sprache ist deaktiviert. Die Kommunikationstafel bleibt nutzbar.”
- **Playback failed:** “Die Äußerung konnte nicht gesprochen werden. Der Text bleibt sichtbar. Bitte erneut versuchen.”

**Positive recovery:** After a playback error, the same current utterance is triggered again. A voice that becomes available later can be used without changing the board. **Negative recovery:** When the voice is disabled or missing, the fallback remains visible; no automatic network attempt occurs and the disabled state is not bypassed. If the voice is removed or disabled during playback, playback ends in a controlled manner with an error notice.

## Accessibility, Privacy and Interoperability
The audio status is not communicated solely through audio or color; it is also presented as visible text and announced by screen readers. Controls have unique names, sufficient size and visible focus. The symbol display shows the same content as the speech output. The target is WCAG 2.2 AA; no certification seal is claimed. Speech data, text and output states remain local; no speech logs, usage data or personal information are stored. Output uses a documented local interface that supports multiple device profiles and device reselection without creating an external dependency.

## Performance Measurement Point
On every confirmed pilot device, all 20 synthetic pilot utterances are played after an offline cold start. Measurement covers the time from the confirmed speech trigger event to the detected start of intelligible local audio output. Twenty individual values, the median and p95 (nearest rank: 19th sorted value from 20 valid measurements) are reported separately for each device and profile. The measurement point is the audible start, not the invocation of the speech adapter; a missing or failed attempt prevents acceptance, even if the remaining attempts have good latency. **Acceptance criterion:** p95 no greater than 800 ms. This is not an across-the-board best-in-class or manufacturer comparison. Every missed target is clearly identified in the report; results must neither be averaged across devices nor presented as successful if individual triggers are missing or fail. All previous results are **NOT RUN**.

## Acceptance Criteria and Evidence
Evidence is tracked in quality planning under unique evidence IDs.

### F02-AC-01 — COM-04, Offline Capability
**Precondition:** A confirmed pilot device with a local German voice; Bluetooth and the network are off; the device has been restarted. **Action:** Trigger the 20 synthetic pilot utterances. **Expected result:** All utterances are played locally and intelligibly; no network connection is required. **Method:** Manual triggering with an offline cold start; additionally, when the network is reachable, inspect relevant connection attempts by the speech path. **Evidence:** Device log, network log and test log containing 20 records.

### F02-AC-02 — COM-04, Speech Start
**Precondition:** The same offline state as F02-AC-01. **Action:** Measure the local speech start for each of the 20 utterances. **Expected result:** p95 no greater than 800 ms; missing or failed outputs are identified individually and are not hidden. **Method:** Repeated local timing measurement on the pilot device. **Evidence:** Raw data, analysis table and test report. **Status:** NOT RUN.

### F02-AC-03 — COM-04, Missing Voice
**Precondition:** A pilot device without a functional local audio solution. **Action:** Select and trigger a basic utterance. **Expected result:** A clear visible notice appears; the communication board remains operable; audio pilot approval is not possible; no online substitute is used. **Method:** Visual inspection and network monitoring. **Evidence:** Screenshot, state log and network log.

### F02-AC-04 — COM-04, Disabled Voice
**Precondition:** The local voice is present but disabled; the network is off. **Action:** Attempt to trigger playback and observe the state. **Expected result:** The notice “Offline-Sprache ist deaktiviert” is visible; the board remains operable; neither speech output nor network access occurs. **Method:** Manual testing with network monitoring. **Evidence:** Screenshot and network log.

### F02-AC-05 — COM-04, Recovery
**Precondition:** Speech playback raises an error during an utterance. **Action:** Repeat the trigger, then disable the voice and trigger it again. **Expected result:** The visible text is retained; repeated output uses only the local voice; after it is disabled, the specific notice appears without network access or board lockout. **Method:** Fault injection and visual inspection. **Evidence:** Error log, screenshots and network log.

## Open Design Decisions
- Permissible local voices, device profiles and detection logic.
- Procedure for measuring speech start on the confirmed devices.
- Visible design and operation of the fallback.
- Handling of devices without usable offline speech during the pilot.
- Limits of local voice installation and verification of provenance, usage rights and possible network behavior.
