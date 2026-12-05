# Synthetic artwork-choice experiment

This isolated fixture explores [issue #9](https://github.com/mazer666/PhairCom/issues/9).
Open `index.html` locally. It uses circles as non-production fixtures, not
candidate communication symbols. There is one synthetic tile preview. No
network, account, public demo integration, or user content is involved.

The editor shows one recommended picture and one alternative. An unreviewed
fixture is deliberately absent. A saved versioned choice remains pinned
across a catalog recommendation change or removal; the preview keeps its
label and does not display a replacement when the old picture is missing.
Reset and undo are explicit. Clear storage for this isolated file origin to
restart the experiment.

Run `node smoke.cjs chromium` and `node smoke.cjs webkit` with Playwright and
the named browser installed (optionally set `PHAIRCOM_BROWSER_EXECUTABLE`).
The tests verify keyboard selection/undo, a stable label/voice/slot model,
320 CSS px with doubled text, offline local-file reopen, absent or changed
artwork and zero HTTP requests. Voice here is just an unchanged fixture text,
not an audio test. This is not a recognition, physical device, real screen
reader, export or production integration result.

## Chromium A4 output

Run `node print-smoke.cjs` with Chromium, Poppler (`pdfinfo`, `pdftotext`,
`pdftoppm`) and Python/Pillow. It makes three local PDF files (outline,
selected solid artwork after reopening, and saved artwork missing from
the catalog), checks one A4 page and the exact printed wording, then
rasterizes in grayscale and checks the artwork region. The print output
contains no chooser or editor controls. This does not test physical printing,
DOCX, a production symbol pack, or live deployment.
