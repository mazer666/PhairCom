# A4 cut-out routine cards (experiment)

Private print-format prototype for [#12](https://github.com/mazer666/PhairCom/issues/12). The list remains the default. Choose cards for an A4 portrait PDF with up to four outlined cards per page. Each card repeats the routine title and step number, so it remains identifiable after cutting. Body text is 18 pt and the layout requires no color or artwork. The print choice is session-only. The screen shows a labeled stack of cards rather than a miniature page; it deliberately does not preview pagination. Never publish this staging script or generated HTML as the demo.

Use Node and an unmodified local copy of `routine-browser/index.html`; use a new temporary output filename because the helper refuses to overwrite an existing file:

```sh
node stage.cjs /absolute/path/to/routine-browser/index.html /tmp/private-a4-cards.html
node smoke.cjs /tmp/private-a4-cards.html
node keyboard.cjs /tmp/private-a4-cards.html
```

The smoke needs Playwright Chromium and Poppler (`pdfinfo`, `pdftotext`), optionally `BROWSER_EXECUTABLE`. Chromium 158 generated fifteen A4 PDFs: 1, 15, and 16 steps in each of de-AT, English, French, Italian, and Spanish. The resulting page counts were 1, 4, and 4, and the complete numbered steps were on their expected pages in order. The 16-step cases included a wrapping 90-character unbroken step. A German DOCX was byte-identical across layouts, and routine storage was unchanged.

Use `PHAIRCOM_BROWSER_ENGINE=webkit` to select WebKit for the keyboard harness. Chromium 158 and WPE 26.5 both passed at 320 CSS px and 200% root text in German and French. The named native selector had a visible focus outline, the stacked list fit without horizontal overflow, and real keyboard input reached the intercepted Print handoff and an actual Word download. Switching back preserved the saved bytes, exact draft selection after refocus and ordinary list.

These are digital tests, not physical print tests, assistive-technology claims or browser-native print dialog results. WPE PDF, actual paper, other scripts and automatic full-page fallback for arbitrary oversized cards remain open.
