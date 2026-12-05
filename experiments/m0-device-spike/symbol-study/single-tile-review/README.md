# Single-tile review cards

Use this optional, local-only procedure for an independent first impression of one candidate motif. It is separate from the [four-image facilitated review](../blind-review/README.md), product UI and public demo. It does not collect answers and ships no symbols.

1. Prepare one already reviewed, 72 × 72 pixel PNG. With Python and Pillow, run `python3 prepare.py source.png K4M6X2.html`. Use a different opaque six-character output name for every participant variant. Add `--gray` for a color-independent check. Existing files are not overwritten.
2. Keep the mapping of codes to motifs and formats in a separate facilitator-only record. Give the participant **only one** opaque HTML file from a folder without any source, alternate card, expected meaning, or key. Use fresh participants for each format where feasible; avoid repeating an already revealed motif. Do not send the contact sheet or describe the expected meaning in advance. Use 100% browser zoom for the 72 CSS-pixel display; OS display and physical paper tests are separate.
3. Invite an optional first interpretation without suggesting choices or correcting it. “Unsure” is valid. Do not collect names, diagnoses, images of participants or usage information. Keep only non-identifying aggregates of first impressions and specific confusions. A prepared card does not count as a recognition result, independent acceptance, or a release decision.

The self-contained card has only one generic image and does not display the motif name, load network resources, or contain scripts, forms, storage or an answer key. Its alternate text intentionally does not convey a visual answer; this is a facilitator-led visual study, **not** an assistive-technology test.

For local verification: `node smoke.cjs /absolute/path/to/K4M6X2.html` using Playwright and its Chromium installation. Set `PHAIRCOM_BROWSER_ENGINE=webkit` and optionally `WEBKIT_EXECUTABLE` for WPE WebKit, or `CHROMIUM_EXECUTABLE` for Chromium.

Run `python3 -m unittest -q` in this directory to verify rejection, metadata removal, grayscale and preservation of existing files.
