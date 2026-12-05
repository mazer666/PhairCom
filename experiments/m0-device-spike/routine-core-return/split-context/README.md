# Editor and board split-context feasibility

This harness serves the reviewed routine editor and the separate 4 × 4 technical board as two loopback frames. It does not alter either source. It is not application integration, and the shipped editor does not have Help or Stop controls.

Use the reviewed editor HTML (the anonymous demo payload delivered at e1539fb), the separate board directory (index.html, app.js, style.css), and an installed Playwright browser:

```sh
node verify-sidecar.cjs /absolute/path/to/reviewed/index.html /absolute/path/to/experiments/m0-device-spike
```

Set `PHAIRCOM_BROWSER_ENGINE=webkit` for WebKit and optionally `BROWSER_EXECUTABLE` for an installed browser binary. The harness binds only to loopback, blocks service workers and off-harness requests, and uses temporary browser contexts. Do not serve it publicly.

Chromium 158 and WPE WebKit 26.5 each passed separate Help and Stop cases: a real button click caused one board text update, explicit editor refocus preserved the value and selection of the last field of a synthetic 16-step draft, and new input replaced only the selected text. The other fields and browser storage were unchanged.

The harness supplies the explicit refocus, not a feature in the app. A native software keyboard, screen reader, speech, modal interruption, independent devices, and production behavior were **not tested**.
