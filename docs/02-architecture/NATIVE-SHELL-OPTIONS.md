# PhairCom · Options for the First Native Shell (PLT-01, D-014)

**Status:** decision paper, 6 December 2026. It names the candidates, the criteria that come from the requirements, the questions that are still open, and what the owner has to decide. It contains no measurement of a native build: no native build exists yet.

**Why now:** D-014 deferred the native work until two native shells are approved or a measured WebView limit blocks a MUST. The work towards M3 continues on everything that does not need that approval; this paper makes the approval possible by putting the options and their consequences side by side.

## 1. The question

The domain of PhairCom has no platform dependency: the board, the routines, the symbols, the storage and the exchange format are the same code as in the browser profile. A native shell therefore has two jobs: it carries that code on a platform, and it gives the platform what the browser cannot give (a local voice that is really local, a system print dialog, a secure local container, an install and an update path).

## 2. The candidates

| Candidate | How it works | What it brings | What it costs |
| --- | --- | --- | --- |
| **A · WebView shell** (for example Tauri or Wails) | The built application runs in the system web view of the platform; the shell only provides the window, the file dialogs, the storage container and the updater. | Small packages, the system web view is updated by the platform, the native access is done with small adapters. | The web view is not the browser of the reference run: its version differs per platform and per user, and the behaviour of the speech API and of the print dialog differs with it. Every difference has to be measured, not assumed. |
| **B · Bundled engine shell** (for example Electron) | The application runs in a bundled Chromium that the package carries. | One engine version for every user, the behaviour of the browser checks carries over, the print and the file dialogs behave like in the browser run. | Bigger packages, a second Chromium to maintain, more memory, and an update of the engine that the platform does not do for the user. |
| **C · The browser profile as it is** | The current pilot profile with a manifest, an installable prompt and a documented offline preparation. | Nothing new to build; the offline preparation and the update path of wave 14 already exist. | No installation, no system voice guarantee, no system print dialog, no entry in a store. It stays the fallback profile, not a delivery profile. |

## 3. The criteria that come from the requirements

| Criterion | Requirement | Consequence |
| --- | --- | --- |
| A local German voice that works offline | COM-04, AUD-01 | A shell must use the voice of the platform. A bundled engine (B) carries its own voices or none, so the voice of the system has to be reached through an adapter — a measured question, not a decision. |
| The data stays on the device in a secure container | LOC-01, SEC-01 | The storage path of a shell is its own; the browser profile keeps its own (REL-08). The two paths stay apart, and the backup works in both. |
| The print reaches the paper | EDU-03, PLT-02 | The shell has to hand the print profile to the system dialog of the platform, and the A4 result has to be compared with the paper. |
| The keyboard, the screen reader and the touch work | ACC-01, PLT-03 | The focus sequence and the announcements have to be walked on the platform with the named assistive technology, not inferred from the browser run. |
| No telemetry, no cloud, no account | SEC-01, LOC-01 | The shell may not add an update check that phones home with data, and the updater may only fetch the package from a route the user can see. |
| The package can be signed and delivered | OPS-02, PLT-01 | Signing, notarisation and the store route are questions of the platform, not of the code. They need an owner and a budget. |

## 4. What the sandbox can and cannot do

- **Can:** build and run a shell for the platform of the build machine, check that the application starts, that the storage path is its own, and that the offline preparation works inside the shell.
- **Cannot:** sign a package for macOS, produce a Windows installer with a certificate, publish into a store, or measure the voice of a device. These need the owner, a device and a budget.

## 5. The recommendation

The first native profile should be candidate **A (a WebView shell)** for one desktop platform, because the packages stay small and the platform keeps the web view up to date. The first profile must be built as an **experiment with its own run record**, and it may not close a product gate on its own (the rule of the orchestration document).

Before the work starts, two things have to be true:

1. **The owner approves the first native profile and the platform** — without that approval the work would be an experiment that nobody asked for.
2. **The web view of that platform is measured**: its version, its behaviour with the speech API, with the file dialog, with the print dialog and with the keyboard focus. If a MUST requirement fails on that web view, the measurement decides between A and B, and the decision is recorded.

## 6. The decision the owner has to make

| Question | Options |
| --- | --- |
| Which platform is the first native profile? | macOS (Apple Silicon), Windows, Linux (one named distribution) |
| Which candidate? | A (web view), B (bundled engine), C (the browser profile stays the only pilot profile) |
| What is the budget for the signing and the store route? | none (no store, the package is downloaded by the user) or a named amount with a store |
| How many native profiles must exist before the review of D-014 starts again? | one, or two as D-014 names |

**Until the owner answers, the native work stays NOT RUN and the platform matrix keeps every native profile as "no build".**
