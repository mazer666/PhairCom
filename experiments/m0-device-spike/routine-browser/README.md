# PhairCom · Browser routine-print experiment

An isolated M0B experiment for #7 and #12, not the product implementation. Open `index.html` directly in a modern browser. Choose **Vorlage kopieren**, edit the title or any of the five steps, move a step using the named buttons, and choose **A4 drucken / PDF**. Disable browser-added headers and footers in its print dialog if they are enabled. Nothing persists after reload; the original never changes. It works without a web server, account, network, or external image assets. It is not connected to the communication board.

Smoke test: provide Node.js, Playwright/Chromium, and Poppler's `pdfinfo`/`pdftotext`. Run `node smoke.cjs`; if necessary, provide `NODE_PATH` and `CHROMIUM_EXECUTABLE`. Set `PHAIRCOM_PRINT_PDF` to retain the synthetic PDF. The smoke checks Chromium's pagination and PDF content. It intercepts the call to `window.print` and does not automate the actual print dialog or physical printer.

This experiment has one five-step template, drafts only in memory, a single de-AT UI, no symbols, and monochrome print. No screen-reader, physical mobile browser, physical printer, backup, or long multi-template acceptance is claimed.
