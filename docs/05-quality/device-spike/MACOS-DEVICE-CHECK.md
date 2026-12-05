# Issue #7 — PhairCom Native Apple Silicon M0B Device Check

## Scope and prerequisites

- [ ] Use synthetic data only; record no personally identifying device details.
- [ ] Test on an Apple Silicon Mac with Xcode, Command Line Tools, Python 3, and Rust 1.100.1.
- [ ] Do not download binaries, bypass Gatekeeper, disable security, or add signing beyond the current local ad-hoc development setup.
- [ ] Treat GitHub workflow [#2](https://github.com/mazer666/PhairCom/actions/runs/47377084252), tested commit `ed2eb19` (start probe introduced in `63043fb`), as build/process/WebView evidence only. It did not test Finder, VoiceOver, a physical Mac, offline behavior, or printing.

## Build locally

- [ ] **PASS / FAIL / NOT RUN — M0B-B01: Local ARM64 build**

```bash
rustup toolchain install 1.100.1 --profile minimal --target aarch64-apple-darwin
RUSTUP_TOOLCHAIN=1.100.1 bash experiments/m0-device-spike/desktop/package-macos.sh
```

- [ ] Bundle exists at `experiments/m0-device-spike/desktop/src-tauri/target/macos-bundle/`.
- [ ] Record build result and non-identifying macOS/WebKit version details.

## Physical-device acceptance

Disconnect the network before the first launch.

- [ ] **PASS / FAIL / NOT RUN — M0B-P01:** Launch the built `.app` from Finder, not from a terminal. The communication board must appear without a browser or development server.
- [ ] **PASS / FAIL / NOT RUN — M0B-P02:** Verify the 16 cells keep their positions before and after a theme change.
- [ ] **PASS / FAIL / NOT RUN — M0B-P03:** Cycle through all five themes; each must apply without moving cells.
- [ ] **PASS / FAIL / NOT RUN — M0B-P04:** Tab to a cell and use Enter or Space. Verify the selected phrase appears in the visual output.
- [ ] **PASS / FAIL / NOT RUN — M0B-P05:** With VoiceOver, verify focus order, meaningful accessible names, and activation for a communication cell and the theme selector.
- [ ] **PASS / FAIL / NOT RUN — M0B-P06:** Quit and relaunch while still offline; confirm the selected theme persists.
- [ ] **PASS / FAIL / NOT RUN — M0B-P07:** After relaunch, confirm the previous utterance is not restored.
- [ ] **PASS / FAIL / NOT RUN — M0B-P08:** Check that the prototype does not present native speech or print as supported.

## Optional separate Safari check

- [ ] **PASS / FAIL / NOT RUN — M0B-S01:** Open the [local routine experiment](../../../experiments/m0-device-spike/routine-browser/index.html) in Safari from the checkout, then copy and edit a template; do not treat this as native-app evidence.
- [ ] **PASS / FAIL / NOT RUN — M0B-S02:** Export via A4 print and Save as PDF. Open the PDF and check the title and all numbered steps.
- [ ] **PASS / FAIL / NOT RUN — M0B-S03:** If a printer is available, print and inspect actual paper; otherwise mark `NOT RUN`.

## Copyable physical-test evidence

| Case | Result | Evidence |
|---|---|---|
| M0B-B01 | NOT RUN | |
| M0B-P01 | NOT RUN | |
| M0B-P02 | NOT RUN | |
| M0B-P03 | NOT RUN | |
| M0B-P04 | NOT RUN | |
| M0B-P05 | NOT RUN | |
| M0B-P06 | NOT RUN | |
| M0B-P07 | NOT RUN | |
| M0B-P08 | NOT RUN | |
| M0B-S01 | NOT RUN | |
| M0B-S02 | NOT RUN | |
| M0B-S03 | NOT RUN | |

**Acceptance:** Do not claim release, platform, or product readiness from this checklist alone.

## Hosted native restart probe

The manual macOS workflow runs the debug bundle on a single-use Apple Silicon GitHub-hosted runner. It checks a fresh profile, a synthetic theme change and visual utterance, then reopens the same bundle to require the theme to persist and the utterance to be empty. It does not change networking, access a personal profile, or upload artifacts. Only three exact success markers and successful process exits count as a pass. Physical Mac use, VoiceOver, OS-offline behavior and printing remain separate.

**Observed on 5 December 2026:** [manual run 47490455225](https://github.com/mazer666/PhairCom/actions/runs/47490455225) at `8188b807ff65ef56e0b17455f90aeca385c2fa68` passed. Native output contained one marker for each of `fresh`, `write` and `read`; the shell required successful process exits. The separate launch marker also passed. This is hosted VM evidence only.
