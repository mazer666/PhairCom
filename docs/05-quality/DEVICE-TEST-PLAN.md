# PhairCom · Device Test Plan for the Pilot Reference Path

**Status:** Plan only. Every check in this document is **NOT RUN** until a person records an observed result on the named device. No measurement, version, voice name, or print result is invented here.
**References:** [D-009](../00-governance/DECISION-LOG.md), [PLATFORM-MATRIX](../02-architecture/PLATFORM-MATRIX.md), [F-07](../03-features/F-07-platform-delivery.md), [F-02](../03-features/F-02-offline-voice.md), [F-03](../03-features/F-03-materials-and-print.md), [F-05](../03-features/F-05-local-data.md), [REQUIREMENT-COVERAGE](REQUIREMENT-COVERAGE.md).

## 1. Confirmed devices

| Role | Device as named by the owner | Recorded state |
| --- | --- | --- |
| Desktop reference | MacBook Air (Apple Silicon, "M5") | Device named. Operating system version, browser, German voice and print route are **not yet confirmed**. |
| Mobile reference | Samsung Galaxy S23 (Android) | Device named. Android version, browser, German voice and print route are **not yet confirmed**. |

Only the device names and the browsers are facts so far: Chrome and Safari on the MacBook Air, Chrome on the Galaxy S23. Every other field is filled in on the device itself. Everything else in the tables below is a field to fill in during the run. Until a field is filled from an observed run, the corresponding check stays NOT RUN and the profile is not described as supported.

## 2. Profile sheet to complete before the first run

Record the values on the device itself; do not guess them from a marketing page or from another profile.

| Field | MacBook Air (M5) | Galaxy S23 |
| --- | --- | --- |
| Operating system and version | | |
| Architecture | | |
| Browser and full version | Google Chrome and Safari (version open) | Google Chrome (version open) |
| Rendering engine | | |
| Local German voice (exact name) | | |
| Voice works offline (yes/no, how verified) | | |
| Assistive technology and version | | |
| Print route (printer, driver, or "Save as PDF") | | |
| Physical A4 print possible (yes/no) | | |
| Available storage for the profile | | |
| Build under test (commit SHA) | | |

**Blocking rule:** a profile without a confirmed local German voice cannot produce an audio PASS for COM-04. The visual and accessible paths can still be recorded and stay separate from the audio result.

## 3. Preconditions for every run

- Use synthetic boards only (the seeded boards: "Start", "Auswahl", "Alltag"). Never personal content, names, photos, or documents.
- Record the build under test as a commit SHA and note the browser version beside it.
- Restart the device before the offline runs and disable the network and Bluetooth.
- Use the local voice only. A cloud voice or an online substitute is a FAIL of the offline requirement, not a fallback that may be accepted.
- Keep the visual feedback, the accessible feedback and the audio result as three separate records.
- Take no screenshots that contain personal data; the evidence consists of logs, timings and the filled tables.

## 4. Test steps

### 4.1 Desktop profile — MacBook Air (M5), browser

| ID | Step | Expected result | Requirement |
| --- | --- | --- | --- |
| D-M1 | Open the built page from a URL without an account and without an installation. | The board appears; no sign-in, no store, no external site opens. | PLT-02 |
| D-M2 | Use the board, then export it (file download). | Export produces a file; the board keeps its content. | PLT-02, EDU-03 |
| D-M3 | Close the browser completely, disconnect the network, reopen the same URL. | The prepared profile starts without a network and the board stays usable. | PLT-02, LOC-01 |
| D-M4 | With the network off, trigger the core utterances on the "Auswahl" board and observe the start of the speech. | Speech starts from the local voice only; the visible status changes at the same time. | COM-04 |
| D-M5 | Repeat the core utterances 20 times and note the time from activation to the start of the sound. | p95 is at most 800 ms; missing or failed outputs are listed individually. | COM-04, PERF-01 |
| D-M6 | With the network reachable, watch the connection attempts of the page while the voice plays. | No request leaves the device for the speech path. | REL-03 |
| D-M7 | Deactivate or remove the local voice, then trigger a basic utterance. | A clear visible notice appears, the board stays operable, no online substitute is used. | AUD-01, COM-04 |
| D-M8 | Re-enable the voice and repeat a failed utterance. | The text stays, the repeat uses only the local voice. | AUD-01 |
| D-M9 | Navigate the whole board with the keyboard only; then with the screen reader. | Accessible names and roles, visible focus, no accidental activation while browsing, one activation produces one expression. | ACC-01 |
| D-M10 | Open the print preview, compare the colour and the grayscale variant, then print on A4 paper. | Nothing is cut off; the physical print matches the preview. | EDU-03 |
| D-M11 | Save a change, interrupt the write deliberately (storage full or the tab is closed while writing), then reload. | The last confirmed state survives, or a clear restart path with a notice is offered. | LOC-01 |
| D-M12 | Delete the browser profile, then import an exported backup into a fresh profile. | The restore works from the external copy; nothing is promised beyond it. | LOC-01 |
| D-M13 | Measure the cold start of the prepared profile (open the URL, board visible) and the activation of a core utterance on the main board. | Cold start p95 is at most 2 s, the core utterance needs one activation on the main board and at most two on prepared subboards. | PERF-01 |

### 4.2 Mobile profile — Galaxy S23, browser

| ID | Step | Expected result | Requirement |
| --- | --- | --- | --- |
| D-A1 | Open the same URL on the phone without an account and without an installation. | The board appears and is operable by touch. | PLT-02 |
| D-A2 | Use the board, then export it through the system dialog. | The export file is written; the board content is unchanged. | PLT-02, EDU-03 |
| D-A3 | Restart the phone, keep the network off, open the same URL again. | The prepared profile starts without a network and the board stays usable. | PLT-02, LOC-01 |
| D-A4 | With the network off, trigger the core utterances of the "Auswahl" board. | Speech starts from the local voice only; the visible status changes. | COM-04 |
| D-A5 | Repeat the core utterances 20 times and note the time to the start of the sound. | p95 is at most 800 ms; every missing or failed output is listed. | COM-04, PERF-01 |
| D-A6 | With the network reachable, watch the connection attempts while the voice plays. | No request leaves the device for the speech path. | REL-03 |
| D-A7 | Switch the local voice off (or disable the offline voice pack), then trigger a basic utterance. | A visible notice appears, the board stays operable, no online substitute is used. | AUD-01, COM-04 |
| D-A8 | Navigate the board by touch and with the screen reader; check the external keyboard as a separate path. | Names and roles are announced, focus is predictable, one activation produces one expression. | ACC-01 |
| D-A9 | Open the print preview, then use the available print path; if a physical A4 print is possible, print it. | Nothing is cut off; the paper result is recorded separately from the preview. | EDU-03 |
| D-A10 | Save a change, simulate a failed write, then reload. | The last confirmed state survives, or a clear restart path with a notice is offered. | LOC-01 |
| D-A11 | Import an exported backup on the phone. | The restore works from the external copy. | LOC-01 |
| D-A12 | Measure the cold start of the prepared profile and the activation of a core utterance. | Cold start p95 is at most 2 s, the core utterance needs one activation on the main board. | PERF-01 |

## 5. Requirement status after this plan

| Requirement | Verification | Status |
| --- | --- | --- |
| COM-04 | Offline device test and benchmark | NOT RUN |
| AUD-01 | Voice profile review and offline device test | NOT RUN |
| REL-03 | Fault injection and network observation | NOT RUN |
| EDU-03 | Physical print test | NOT RUN |
| ACC-01 | Manual accessibility test | NOT RUN |
| PLT-02 | Browser matrix, offline and restart test | NOT RUN |
| LOC-01 | Offline and restore device test | NOT RUN |
| PERF-01 | Per-profile benchmark | NOT RUN |

## 6. Result recording

| Check | Result (PASS/FAIL/BLOCKED/NOT RUN) | Build | Observer | Date | Note |
| --- | --- | --- | --- | --- | --- |
| D-M1 | NOT RUN | | | | |
| D-M2 | NOT RUN | | | | |
| D-M3 | NOT RUN | | | | |
| D-M4 | NOT RUN | | | | |
| D-M5 | NOT RUN | | | | |
| D-M6 | NOT RUN | | | | |
| D-M7 | NOT RUN | | | | |
| D-M8 | NOT RUN | | | | |
| D-M9 | NOT RUN | | | | |
| D-M10 | NOT RUN | | | | |
| D-M11 | NOT RUN | | | | |
| D-M12 | NOT RUN | | | | |
| D-M13 | NOT RUN | | | | |
| D-A1 | NOT RUN | | | | |
| D-A2 | NOT RUN | | | | |
| D-A3 | NOT RUN | | | | |
| D-A4 | NOT RUN | | | | |
| D-A5 | NOT RUN | | | | |
| D-A6 | NOT RUN | | | | |
| D-A7 | NOT RUN | | | | |
| D-A8 | NOT RUN | | | | |
| D-A9 | NOT RUN | | | | |
| D-A10 | NOT RUN | | | | |
| D-A11 | NOT RUN | | | | |
| D-A12 | NOT RUN | | | | |

## 7. Rules for the result

- PASS means an observed result on the named device, with the build and the observer recorded.
- BLOCKED means a prerequisite was missing (for example no printer, no local German voice). A blocked check is not a PASS and does not lower the requirement.
- A headless browser, a simulator, or a run on another device is not evidence for these profiles.
- One profile's result never carries over to another profile (PLT-03).
- From the recorded runs the support range may only be derived afterwards; a single run is not a range.
