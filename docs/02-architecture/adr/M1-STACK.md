# M1 · Decision: Browser-First Delivery with TypeScript and Vite

**Status:** accepted · 5 December 2026 · Responsible role: project owner (operator decision, DECISION-LOG D-013 and D-014).
**References:** #7, #16, [F-07](../../03-features/F-07-platform-delivery.md), [platform matrix](../PLATFORM-MATRIX.md), [M0B stack candidate](M0B-STACK-CANDIDATE.md).

## 1 · Context and affected requirements

The M0B spike produced browser evidence for the communication board, the routine editor, A4 and DOCX output, local storage, a one-routine file round trip and import rejection. It produced no evidence on target devices: no device profile is approved, so offline audio, physical printing, screen-reader speech and a native offline restart are **NOT RUN** (D-009).

The requirement register changed on 5 December 2026 (D-007): 41 IDs, nine new domains, four recorded amendments. The domain model is therefore still moving, and the M1 scope has to be decided with that in mind.

Affected requirements: PLT-01, PLT-02, PLT-03, COM-01, COM-02, COM-03, COM-09, ACC-01, ACC-02, GEN-04, EDU-01, EDU-02, EDU-04, EDU-05, LOC-01, LOC-02, LOC-03, INT-01, INT-03, PRV-01, PRV-02, SEC-01, QA-01, PERF-01, LAN-01, AUD-01, REL-03, REL-07, REL-08, OPS-02, DOC-01, DOC-02, SYM-03.

## 2 · Options

| Option | Consequence | Risk |
| --- | --- | --- |
| Do nothing | M0B stays an experiment, M1 never starts, no acceptance path exists | The project cannot reach a pilot at all |
| Browser-first M1 in TypeScript with Vite, no UI framework | Implementation can start now; the native shells stay M3 | The browser profile could block a native requirement later; kept reversible by the adapter boundary |
| Rust core compiled to WebAssembly plus a TypeScript interface | One core for browser and native shells | Adds a Rust toolchain to the critical path while the domain model is still unstable, and no device evidence exists to justify the boundary work |
| Native interfaces per platform (Swift, Compose) | Best native accessibility | Duplicates the domain before it is stable and discards the proven browser work |
| A UI framework (React, Vue, Svelte) | Faster editor development | Conflicts with COM-01 and GEN-01 (an uncluttered, age-neutral communication surface) and with the small offline bundle; the spike already proved plain semantic HTML and CSS |

## 3 · Measurements and outstanding evidence

Measured in the spike environment (Chromium 158 and WPE WebKit 26.5): keyboard operation and ARIA names, stable slots, enlarged text and 320 CSS pixel width, one activation per gesture, A4 and DOCX output, ordered multi-page output, local storage behaviour, an explicit file round trip, non-destructive rejection of malformed packages, and a prepared offline restart.

Outstanding and therefore NOT RUN: p95 speech onset on a confirmed device (COM-04), physical A4 printing (EDU-03), screen-reader speech output (ACC-01), an interrupted native update (REL-07), and any evidence of the five app shells (PLT-01). No comparative measurement against another AAC product exists (#5).

## 4 · Decision and reasoned consequences

1. **Delivery order.** M1 delivers the browser profile only. PLT-01 (five independently launchable apps) stays M3, PLT-02 becomes the M1 pilot target, PLT-03 publishes the profile matrix in M1 so that no profile is claimed without evidence.
2. **Toolchain.** TypeScript with Vite, no UI framework. The interface is semantic HTML with native controls, focus management and separately styled print. The domain core is plain TypeScript modules without platform dependencies; storage, speech, files, printing and exchange sit behind the ports in `app/src/core/ports.ts`.
3. **Tests.** Unit tests with `node:test` on compiled output, browser smoke tests with Playwright against the system Chromium, and the existing documentation gate. No test framework dependency is added.
4. **Dependencies.** Only development dependencies: typescript (Apache-2.0), vite (MIT), playwright (Apache-2.0), @types/node (MIT). They are recorded in the [license review](../../04-security/DEPENDENCY-LICENSE-REVIEW.md). No runtime dependency ships with the application.
5. **The Rust core is deferred, not rejected.** The M0B candidate stays open as the option for the native shells at M3. Renewed review if two native shells are approved, or if a measured WebView limitation appears in the device evidence of D-009.
6. **Scope limits for M1.** The pilot profile is the browser profile on a desktop and a mobile browser. Audio acceptance stays open until a device is named; the visual path must remain fully usable without sound. No pilot approval and no public release follow from this decision.

## 5 · Rollback path and condition for renewed review

The adapter ports are the rollback seam: a native shell replaces the browser adapters for storage, speech, files and printing without touching the domain. The domain core stays plain TypeScript, so a later Rust core can replace it behind the same ports if the M3 review demands it. This decision is reviewed when a device profile is approved (D-009), when the first native shell is started (M3), or when a measured WebView limitation blocks a MUST requirement.
