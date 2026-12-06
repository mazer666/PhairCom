# PhairCom · M1 application (browser-first pilot profile)

This directory holds the M1 application of PhairCom. The architecture decision is
[ADR M1-STACK](../docs/02-architecture/adr/M1-STACK.md); the scope is fixed by
DECISION-LOG D-013. The application serves the browser profile, which is the pilot
target of M1. The five app shells stay M3 (PLT-01).

## Requirements

- Node.js 22 or newer
- A Chromium or Chrome binary for the browser checks. The smoke test looks at
  `BROWSER_EXECUTABLE`, then `/usr/local/bin/chromium`, `/usr/bin/chromium`,
  `/usr/local/bin/google-chrome` and `/usr/bin/google-chrome`.

## Install

    cd app
    npm ci

`npm ci` installs exactly the versions of the lock file. Do not edit
`package-lock.json` by hand; run `npm install` after changing a dependency.

## Run

    npm run dev          # development server on http://127.0.0.1:5173
    npm run build        # offline build in dist-app/ (one self-contained file)

## Checks

    npm run typecheck    # TypeScript, no emit
    npm run test:unit    # unit tests on the compiled output
    npm run test:browser # browser checks against the built application

## Layout

| Path | Content |
| --- | --- |
| `src/core/` | Domain model: boards, slots, routines, seed content. No platform dependency. |
| `src/core/ports.ts` | Adapter interfaces: storage, speech, files, printing. |
| `src/data/` | Local persistence, backup and restore boundary, data inventory. |
| `src/exchange/` | The local exchange format and its validation. |
| `src/symbols/` | Symbol catalog, search, provenance. |
| `src/speech/` | Which voices may be offered. |
| `src/export/` | Word export and the zip writer of the package format. |
| `src/routines/` | The template library with the four templates of EDU-02. |
| `src/print/` | Print profile, pagination and the report before printing (EDU-05). |
| `src/core/history.ts` | Undo and redo over the application state (EDU-01). |
| `src/adapters/` | Browser adapters: local storage, speech, offline preparation. |
| `src/ui/` | Board view, preparation workspace, cell editor, navigation, accessibility helpers, help, policies, file actions. |
| `public/` | Service worker and web manifest of the offline preparation. |
| `src/main.ts` | Entry point of the application. |
| `src/wiring/` | Wiring of the application: the shared context, the actions, the views, the routes, the shortcuts, the voice and the start of the program. |
| `tests/` | Unit tests, one folder per area. |
| `e2e/` | Browser checks. |

## Rules

- The domain core never touches the DOM, the storage or the network.
- Every deliberate change raises the revision of the board or routine, so a stale
  write can be detected.
- No runtime dependency ships with the application; the development dependencies
  are recorded in the license review.
- The application never sends data out of the device. There is no account, no
  telemetry and no cloud speech.
- The service worker caches the application shell only. The board data stays in
  the local storage of the page and is never written into the cache.
- Every text that a person reads is German (de-AT). The language setting for
  the interface does not switch the texts yet; the gap is named as LAN-01 in
  the requirement coverage.
