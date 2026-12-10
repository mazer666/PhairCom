# The measurement of the narrow board (#32)

**Finding.** The audit of 8 December 2026 replayed the published bytes in Chromium and measured a
document of 616 px width in a viewport of 320 CSS px with 200% root text: the cells "Hilfe" and
"Pause" were completely outside the screen. At the default text size the four cells fit. The
layout check of the repository could stand in for the first tile only, so it did not see the
defect.

## The measurement

The script `app/scripts/measure-narrow-board.mjs` drives the built bundle in Chromium and writes
the report to `app/build/narrow-board-report.json`. It walks every design, both orientations and
both text sizes and measures the four core cells of the board:

| Run | Viewport | Root text | Document width | Horizontal scrolling |
| --- | --- | --- | --- | --- |
| portrait | 320 CSS px | 16 px (100%) | 320 px | none |
| portrait | 320 CSS px | 32 px (200%) | 320 px | none |
| landscape | 680 CSS px | 16 px (100%) | 680 px | none |
| landscape | 680 CSS px | 32 px (200%) | 680 px | none |

Five designs (`hell`, `dunkel`, `leinen-petrol`, `graphit-kobalt`, `kontrast-plus`) times two
orientations times two text sizes are 20 runs with 80 measured core cells.

## The result

- No run scrolls sideways; the width of the document is the width of the viewport.
- All 80 core cells lie inside the viewport, the smallest hit target is 60 x 106 CSS px, and no
  label is cut off.
- The order of the four cells stays the same in every run: "Nein", "Stopp", "Hilfe", "Pause" from
  left to right.

Before the correction the same measurement gave a document of 616 px in the viewport of 320 px with
200% root text, with "Hilfe" and "Pause" completely outside the screen.

The correction is in `app/src/ui/narrow.css`: the grid of the board is
`repeat(4, minmax(0, 1fr))` with `min-height: 0`, the drawing of a cell is
`width: min(var(--symbol-size), 100%)`, the text of a cell breaks anywhere
(`overflow-wrap: anywhere`), the buttons of the navigation get `min-width: 0`, a small padding
and a small type size, and the navigation keeps its space with `padding-inline`.

The browser checks `app/e2e/checks-narrow-board.mjs` keep the two facts that the audit named: the
four core cells stay inside a screen of 320 pixels, and they keep their order on a narrow screen.

## What stays NOT RUN

The measurement runs in Chromium on the reference machine. A real phone, a real screen reader and
the magnification of a real device are not part of it, so the device path of D-009 stays open for
ACC-01 and COM-01.
