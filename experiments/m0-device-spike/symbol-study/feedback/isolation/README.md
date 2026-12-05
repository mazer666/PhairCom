# Off-board feedback isolation test

A private loopback harness loads the reviewed routine editor, separate 4 × 4 test board, and existing Feedback experiment unchanged in three same-origin frames. The harness provides separate open/close controls; the live editor does not implement this integration. The catalog IDs are synthetic public test references, not approved vocabulary.

```sh
node smoke.cjs /absolute/path/to/reviewed/index.html \
  /absolute/path/to/experiments/m0-device-spike \
  /absolute/path/to/experiments/m0-device-spike/symbol-study/feedback/index.html
```

Use a Playwright installation, optionally `BROWSER_EXECUTABLE`. Set `PHAIRCOM_BROWSER_ENGINE=webkit` for WebKit. Contexts are ephemeral; no third-party routing or issue submission is allowed. Do not serve the harness publicly.

At 320 CSS px, Chromium 158 and WPE 26.5 exercised a keyboard sequence to open the separate area, select a test reference, preview the destination as text, cancel, and return focus to the launcher. No external request was attempted. The URL contained exactly the issue template name, allowlisted symbol ID and catalog ID. A deliberate extra query field failed the URL assertion. Unicode test text in an unsaved draft and in a saved routine did not enter the URL; browser storage and the exact draft selection remained unchanged after explicit editor refocus. The board output was unchanged until a later positive-control Help click.

This verifies a test seam, not product integration, actual public reporting, screen reader behavior, clipboard permissions, or physical devices.
