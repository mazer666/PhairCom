# PhairCom · M0B Browser Experiment

The verification table below describes the isolated browser board at the time of those tests. Later routine, native and device evidence is summarized in the [project status](../../docs/07-project/STATUS.md); these results still do not establish product or release readiness.

An isolated, disposable 4×4 prototype for #7. It is not a product app and does not involve a Tauri/Rust build. The board uses synthetic, fixed text fields. The icon library, editor, speech adapter, and user data are intentionally omitted. The owl icon uses the colors of the selected design.

## Starting the Experiment

In this directory, run `python3 -m http.server 8766 --bind 127.0.0.1` and open `http://127.0.0.1:8766/`. Wait for the offline-preparation notice. The prepared startup requires a service worker (localhost or HTTPS); a file URL is not sufficient. Other browser profiles or browsers whose site data has been deleted require a new preparation. Whenever an offline resource is deliberately published with a change, increment the cache version in sw.js. Update and recovery are not implemented in this experiment.

For automated testing, provide Node.js and Playwright (no app runtime dependencies). Run `node smoke.cjs` for Chromium or set `PHAIRCOM_BROWSER_ENGINE=webkit` for WebKit or `PHAIRCOM_BROWSER_ENGINE=firefox` for Firefox. Each run uses its own temporary profile and loopback server. Set `NODE_PATH` for a non-local Playwright installation, and optionally `CHROMIUM_EXECUTABLE`, `WEBKIT_EXECUTABLE` or `FIREFOX_EXECUTABLE` for the selected engine. `PHAIRCOM_PRINT_PDF` is supported only with Chromium; the smoke checks print CSS separately. The Firefox run is a desktop keyboard profile, not a touch-emulation result. Select the optional board check on the existing manual Firefox routine workflow to run it on a standard Ubuntu host. This does not deploy or upload artifacts. Firefox board evidence is documented below.

### WebKit evidence · 5 December 2026

Linux x86_64 with the Playwright WPE WebKit runner passed the same five-theme, keyboard, 200% root text, print CSS and storage checks as Chromium. It also reopened the prepared board from the same profile after a process restart with the loopback server stopped. Chromium additionally enabled Playwright's simulated offline state. On WPE WebKit that extra simulation caused an internal navigation error; the stopped-origin run passed without it. Both engines also passed browser-emulated touch at 320 CSS px with the origin stopped and storage blocked: a real touch pointer event per tap, one visual status update for each of the four core tiles, and a deliberate repeat. These are not physical touchscreen, real Safari/iOS, audible screen reader, physical printer, or OS network-state results.

### Firefox evidence · 5 December 2026

The [optional hosted Firefox 153 check](https://github.com/mazer666/PhairCom/actions/runs/47497583732) on Ubuntu passed at commit `4af5146c022febdce3136d8a4ba2f059babd1560`: five themes, stable slots and keyboard focus, deliberate and held-key behavior, doubled root text at 320 CSS px, grayscale print CSS, blocked storage and a prepared process restart with the loopback origin stopped. The same run verified the separate routine keyboard path, local reopen and editable DOCX; its print check is a handoff, not a Firefox PDF or physical print. The [earlier run](https://github.com/mazer666/PhairCom/actions/runs/47497334481) measured 339 px scroll width against a 320 px viewport; the bounded theme picker removed that failure. Touch emulation, device accessibility and audio remain outside this Firefox profile.

## Observed · 3 December 2026

Linux x86_64, Headless Chromium 158.0.8127.0; 320 × 740 and 390 × 844 CSS pixels; no physical mobile devices. JavaScript syntax checks succeeded.

| Evidence | Result |
| --- | --- |
| ACC-01 / COM-02, browser subset | Five designs; identical 16 slots and geometry; focus remained stable while switching; minimum 44 px target at the 390 px viewport; six selected contrast pairs per design. Enter/Space activated the visual output. Repeating the action produced another status change, but screen-reader output was not tested. |
| LOC-01 / PLT-02, browser subset | Local profile restart with the server stopped and in offline mode: the prepared URL opened, the selected design persisted, the last utterance was not persisted, and the board remained usable. An unknown design value fell back to the default; locked storage blocked neither switching nor printing. |
| EDU-03, PDF subset | Single-page A4 PDF in the test browser; all 16 texts were extractable; monochrome print layout without settings or the current utterance. No physical print test. |
| Not run (NOT RUN) | F07-AC-01/03/04; the complete F07-AC-02/05; real app builds; physical Android/macOS/iOS/Windows/Linux devices; TalkBack/VoiceOver; local voice and speech latency; external backups; update recovery; physical printing. Browser subset evidence is not a platform PASS. |

Next step: record the actual devices and versions, the installed local German voice, and the print route; separately test launchable Android/macOS app shells and the browser run against the complete criteria. Do not make an architectural decision based solely on this browser experiment.

**Keyboard repeat:** Holding Enter on a focused tile activates it once. Separate Enter presses, Space and click still activate it repeatedly when intended. The isolated browser test counts visible updates and verifies focus; it does not verify audible announcements or physical assistive devices.

**Large text:** At 320 CSS px, doubling the CSS root text size leaves sixteen buttons in their original 4×4 slots and the first four core messages reachable in keyboard order. The theme picker wraps instead of forcing the entire page to scroll sideways. This is a layout check, not browser-zoom, physical screen-reader, or device acceptance.

Below 360 CSS px the browser experiment places the native theme picker below its label rather than using its longest option to size a flex row. The strict large-text smoke reports overflowing static elements on failure; it does not suppress overflow or shrink text. The offline shell cache version changes with this stylesheet.
