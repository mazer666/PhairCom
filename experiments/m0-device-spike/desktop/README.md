# PhairCom · M0B Desktop Experiment

An isolated Tauri shell for the same synthetic 4×4 board. It has a separate app identifier and an embedded interface, with no development server, service worker, Tauri commands, or user account. It provides five designs and a visual utterance, but no desktop adapter for voice, export, or printing. This is not product or platform approval.

## Building on Apple Silicon

Prerequisites: an Apple Silicon Mac, Xcode and the installed command-line tools, Python 3, and Rust 1.100.1 for `aarch64-apple-darwin`. In the repository:

```bash
rustup toolchain install 1.100.1 --profile minimal --target aarch64-apple-darwin
RUSTUP_TOOLCHAIN=1.100.1 bash experiments/m0-device-spike/desktop/package-macos.sh
```

On the Mac, this command generates and verifies a local `.app` package under `desktop/src-tauri/target/macos-bundle/`, relative to the experiment. The build uses the pinned Tauri dependency tree of the Android spike with its own package name and builds using `--locked`. The minimal bundle serves only as a technical check. There is no developer identity or notarization; it uses a local ad hoc signature and is not intended for public distribution.

## Separate Evidence

- **PASS on the Linux test host, 3 December 2026:** Desktop resources were tested in Chromium 158. Five designs, 16 fixed cells, keyboard output, theme persistence after reload, no persisted utterance, no external requests, and no service worker. Reproducible with Playwright/Chromium: in the desktop subdirectory, run `bash prepare.sh && node smoke.cjs`. No native app launch.
- **PASS for configuration:** `cargo metadata --locked --filter-platform aarch64-apple-darwin` on Linux resolved the pinned dependency tree. Bundle metadata and the workflow were checked statically; the build script explicitly rejects Linux.
- **PASS for the macOS build, 3 December 2026:** [manual GitHub run #1](https://github.com/mazer666/PhairCom/actions/runs/47166829358) for `a9acaa8` on `macos-15`, macOS 15.8.2, Xcode 16.4. `cargo build --locked` succeeded (1 min 42 s), `.app` metadata and the ARM64 Mach-O were checked, and the local ad hoc signature was validated. GitHub reported no published artifacts. The app was not launched, and VoiceOver was not tested on this runner.
- **Physical device: NOT RUN.** First launch without a network from Finder, 16 fixed cells, all five designs, keyboard, and VoiceOver. Terminate and reopen the app: the selected design persists, but the last utterance does not. Record the macOS/WebKit version, device category, and results without any identifying information.
- Local voice, file operations, printing, and update recovery remain separate tasks. The desktop spike does not meet these criteria.

The manual [macOS runner test #2](https://github.com/mazer666/PhairCom/actions/runs/47377084252) passed on 4 December 2026: it built and started the ARM64 bundle and observed the embedded WebView load without publishing artifacts. See the [physical Mac device check](../../../docs/05-quality/device-spike/MACOS-DEVICE-CHECK.md) for the separate Finder, VoiceOver and Safari print cases.

## Linux Launch Test (Separate Evidence)

On Ubuntu 24.04 with the [Tauri system packages](https://v2.tauri.app/start/prerequisites/), Rust 1.100.1, Python 3, Xvfb, xauth, xdotool, and dbus-run-session:

```bash
RUSTUP_TOOLCHAIN=1.100.1 bash experiments/m0-device-spike/desktop/launch-linux.sh
```

The manual-only Linux workflow builds on the standard Ubuntu runner. It starts the compiled program on a newly created virtual X11 display, without a web server and without disabling any sandbox features. PASS requires a live process, a visible window, and the WebKit load event for the embedded app page. The load event does not prove a visual inspection of the board, offline isolation, Orca, or persistence. No public binary artifacts are produced.

**PASS for the virtual Linux launch, 3 December 2026:** [manual GitHub run #1](https://github.com/mazer666/PhairCom/actions/runs/47170476497) on Ubuntu 24.04.5 LTS, x86_64, WebKitGTK 2.52.6. `cargo build --locked` succeeded (58 s). The native process remained active, the X11 window was visible, and WebKit reported completion of the load of the embedded `tauri://localhost` page. No web server was started, no sandbox features were disabled, and no artifacts were published. A physical Linux desktop, keyboard/Orca testing, offline measurement, persistence, voice, and printing remain NOT RUN.

### Desktop asset restart regression on Linux

With Playwright and Chromium available, run `bash prepare.sh && node restart-smoke.cjs` from this directory. The test opens the exact staged desktop files offline without a server. Three fresh Chromium processes show that the same profile keeps its selected theme without keeping the last visual utterance, and a separate profile starts with the default theme. The test also checks the board order, actual storage keys and absence of external page requests. This is Chromium evidence on Linux, not a native WebKitGTK restart or Orca test.

### Native WebKitGTK restart test

The manual Linux workflow now also runs three independent processes on fresh
virtual X11 displays after the existing start check, using a single debug
build. The first process selects the contrast theme through the board's
normal change handler and triggers a synthetic utterance. The second process
uses the same isolated XDG profile and checks that only the theme remains.
The third uses a new profile and checks the default theme and empty storage.
The probe is opt-in and compiled only on Linux debug builds. It uses no
Tauri commands, development server or external endpoints. Synthetic DOM
activation is not proof of keyboard access, Orca, or physical-device behavior.

**PASS on the virtual Linux runner, 4 December 2026:** [manual run #2](https://github.com/mazer666/PhairCom/actions/runs/47394645614) at `b48bcf6`, WebKitGTK 2.52.6. The native startup and all three restart phases passed; no artifacts were published. The repeated profile preserved only the selected theme, and the fresh profile started with the default. Physical hardware, Orca and native keyboard interaction remain untested.

### Windows x64 start check

The manual `m0b-windows-launch.yml` workflow stages the embedded board, builds
the locked debug executable and checks the native window and embedded
WebView2 load on the standard Windows Server 2022 x64 runner. The runner
does not publish binaries. The Windows icon is a 32 px ICO rendition of
the existing synthetic test icon, not final branding. An installer,
physical Windows hardware, Narrator, offline isolation, persistence,
voice, print and updates are outside this check.

**PASS on the virtual Windows x64 runner, 4 December 2026:** [manual run #1](https://github.com/mazer666/PhairCom/actions/runs/47398757358) at `0a227b5`, Windows Server 2022 (build 20348). The locked build passed, the native window was visible, and the embedded WebView2 navigation completed. No artifacts were published. The result is not a physical-device, Narrator, installer, offline, printing or persistence check.

### Optional Linux keyboard and AT-SPI probe

For issue #7, manually run **PhairCom M0B Linux native start check** with
`native_accessibility` selected on the GitHub-hosted Ubuntu runner. The probe
uses a fresh virtual X11 display, session bus and synthetic profile. It
targets only the native debug executable's focused window. It looks for the
16 named board buttons, verifies the four core buttons are focusable, and
checks the native key sequence from Nein through Stopp to Hilfe, using the
accessible status with the known utterance ID rather than reading the DOM or
selecting the status by its expected text.

A missing bridge or unmatched accessibility tree is not a pass. Inspect the
run for native markers and record the runner, commit and result on #7.
This probe does not test audible Orca output, physical keyboard or touch,
local speech, offline behavior, or printing. Do not run it in a personal
display or profile.
