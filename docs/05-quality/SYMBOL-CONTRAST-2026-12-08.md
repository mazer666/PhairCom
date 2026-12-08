# Symbol contrast of the core pictograms (issue #34)

**Date:** 2026-12-08 · **Issue:** [#34](https://github.com/mazer666/PhairCom/issues/34) · **Requirements:** SYM-01, SYM-03, ACC-01, GEN-04 · **State:** fixed in the working copy, not reviewed and not committed.

## What was wrong

The audit of 2026-12-08 measured about **1.00:1** between the line drawing of the four core utterances and the tile of the dark design. The stroke of the motif and the ground of the tile had almost the same lightness, so the picture was invisible for a person who reads the picture and not the label. The measurement of this document reproduces that number and finds a second gap that the audit did not name: in **every** design the second colour of the flat style (the accent) reached only 2.87:1 to 2.92:1 against the tile, also below the 3:1 that a meaningful part of a pictogram has to reach.

## How the numbers were measured

The numbers come from the rendering of the browser, not from two values of the palette:

1. The drawing of a cell is shown on the tile of the design. The browser paints a picture of it.
2. The same drawing is painted a second time on a known ground (magenta). The difference of the two pictures is the part of the ground that the paint does not cover, so the coverage of the paint is known for every pixel.
3. A third picture without any paint shows the surface of the tile.
4. The pixels that the paint covers completely carry the colour of the paint. The ratio of that colour to the surface of the tile is the measured contrast (WCAG 2.2 formula).

Every role of a motif is measured on its own, so a part of the motif that has no contrast at all is found as well. The soft edge of a stroke is a blend of the paint and its ground; a blend is not a colour of the motif and does not count. The measurement runs with four device pixels per CSS pixel, so that a thin stroke has pixels that the paint covers completely.

The measurement lives in [`app/e2e/contrast-measurement.mjs`](../../app/e2e/contrast-measurement.mjs) and the checks in [`app/e2e/checks-symbol-contrast.mjs`](../../app/e2e/checks-symbol-contrast.mjs).

## The decision

**The pictogram stands on the paper of the drawing in every design.** The interface paints the ground of the picture with `--symbol-paper` (the ground colour of the artwork, `#f6f1e8`), and the print profile lets the paper through, so that the printed sheet carries the drawing on white paper.

The reason is a fact of arithmetic. The tile of the dark design has a relative lightness of 0.021. Every colour that reaches 3:1 against it has to be lighter than 0.17. Two fills of a motif (the body and the accent) that are both lighter than 0.17 stand at most 1.4:1 from each other, so `cross.hilfe` (two helping hands, one of them the accent) would lose one hand in the flat style, and the contour of a light fill would disappear into it. A colour solution for the dark design therefore costs the meaning of the motif. A surface costs nothing: the shapes, their places and their ids stay the same.

**The second colour of the flat style was deepened** from `#C48C4B` to `#AD7626`. The old sand reached 2.92:1 on white and 2.59:1 on the paper of the drawing; no ground can lift it to 3:1 (2.92:1 on pure white is the best a colour can do). The deeper sand reaches 3.89:1 on white paper and 3.46:1 on the paper of the drawing. The distance between the body and the accent falls from 2.75:1 to 2.06:1; both shapes carry their own contour, so the border between them stays visible. The contour of the body against its own fill stays at the old 1.85:1, which was not changed by this work.

## The measured table

The surface of the tile before the work and the paper of the drawing after it. The value is the **lowest** ratio of the four core pictograms in that design and style; the parts behind it are named.

### Before the work

| Design | Surface of the tile | Style | Nein | Stopp | Hilfe | Pause | Lowest |
| --- | --- | --- | --- | --- | --- | --- | --- |
| hell | `#ffffff` | Strichzeichnung | 14.81 | 14.81 | 14.81 | 14.81 | **14.81** |
| hell | `#ffffff` | Ruhige Farbflächen | 14.81 | 8.02 | **2.92** | 14.81 | **2.92** |
| dunkel | `#1d2a29` | Strichzeichnung | **1.00** | **1.00** | **1.00** | **1.00** | **1.00** |
| dunkel | `#1d2a29` | Ruhige Farbflächen | **1.00** | **1.00** | **1.00** | **1.00** | **1.00** |
| leinen-petrol | `#fffdf9` | Strichzeichnung | 14.58 | 14.58 | 14.58 | 14.58 | **14.58** |
| leinen-petrol | `#fffdf9` | Ruhige Farbflächen | 14.58 | 7.90 | **2.87** | 14.58 | **2.87** |
| graphit-kobalt | `#ffffff` | Strichzeichnung | 14.81 | 14.81 | 14.81 | 14.81 | **14.81** |
| graphit-kobalt | `#ffffff` | Ruhige Farbflächen | 14.81 | 8.02 | **2.92** | 14.81 | **2.92** |
| kontrast-plus | `#ffffff` | Strichzeichnung | 14.81 | 14.81 | 14.81 | 14.81 | **14.81** |
| kontrast-plus | `#ffffff` | Ruhige Farbflächen | 14.81 | 8.02 | **2.92** | 14.81 | **2.92** |

In the dark design the body of the flat style reached 1.85:1 and the accent 5.09:1; the line drawing of every motif reached 1.00:1. The number of the audit is reproduced.

### After the work

The pictogram stands on the paper `#f6f1e8` in every design, so the numbers are the same in every design.

| Concept | Parts of the motif | Colour | Strichzeichnung | Ruhige Farbflächen |
| --- | --- | --- | --- | --- |
| `cross.nein` | the two strokes | `#182b2a` | 13.17 | 13.17 |
| `cross.stopp` | the contour of the hand | `#182b2a` | 13.17 | 13.17 |
| `cross.stopp` | the hand | `#145a53` | not painted | 7.13 |
| `cross.hilfe` | the contour of both hands | `#182b2a` | 13.17 | 13.17 |
| `cross.hilfe` | the lower hand | `#145a53` | not painted | 7.13 |
| `cross.hilfe` | the upper hand | `#ad7626` | not painted | **3.46** |
| `cross.hilfe` | the two short strokes | `#182b2a` | 13.17 | 13.17 |
| `cross.pause` | the two bars | `#182b2a` | 13.17 | 13.17 |

The lowest value of the whole table is **3.46:1** (the accent of `cross.hilfe` in the flat style), the highest is 13.17:1.

### The active tile, the focused tile and the forced colours mode

| State | Surface | Lowest before | Lowest after |
| --- | --- | --- | --- |
| active tile (dark design) | `#1d2a29` before, `#f6f1e8` after | **1.00:1** | 3.46:1 |
| focused tile (dark design) | `#1d2a29` before, `#f6f1e8` after | **1.00:1** | 3.46:1 |
| forced colours mode | `#ffffff` (the own paper of the drawing) | **2.92:1** | 3.89:1 |

The active tile and the focused tile keep the ground of the tile, so the picture of the cell does not change with the state; the check measures both states in all five designs. In the forced colours mode the drawing keeps its own paper and its own colours, so the contrast does not depend on the colours of the system.

## Grayscale and paper

The print profile prints in black and white. The grayscale rendering follows the mapping of the sheet tool (`app/scripts/build-symbol-sheet.py`): the ink `#182b2a` to `#222222`, the body `#145a53` to `#3A3A3A`, the accent `#ad7626` to `#818181`, the ground `#f6f1e8` to `#f1f1f1`.

| Part of the motif | Colour | Grayscale | On white paper | On the gray paper |
| --- | --- | --- | --- | --- |
| contour and strokes | `#182b2a` | `#222222` | 15.91:1 | 14.09:1 |
| body | `#145a53` | `#3A3A3A` | 11.37:1 | 10.07:1 |
| accent | `#ad7626` | `#818181` | 3.90:1 | 3.45:1 |

The meaning of the four core pictograms survives the grayscale: `cross.nein` is a cross of two strokes, `cross.stopp` a raised hand, `cross.pause` two bars, and `cross.hilfe` two hands that reach for each other. In the grayscale the two hands of `cross.hilfe` stay apart (10.07:1 against the paper), because the accent became darker together with the body and did not come closer to it in lightness.

The pictures of the dark design show the four core pictograms after the work:

![the four core pictograms of the dark design in the line drawing](symbol-core-dunkel-outline.png)

![the four core pictograms of the dark design in the flat style](symbol-core-dunkel-fill.png)

![the four core pictograms of the dark design in grayscale](symbol-core-dunkel-fill-gray.png)

## What was checked

| Check | Result |
| --- | --- |
| `npm run typecheck` (app) | green, no output |
| `npm run test:unit` (app) | **454 of 454** tests green (450 before, 4 new) |
| `npm run build` (app) | green, 224.70 kB, 66.85 kB gzip |
| `npm run test:browser` (app) | **83 of 83** checks green (79 before, 4 new) |
| `python3 -m unittest discover -s tests` (root) | **70 of 70** tests green, 47.6 s |
| The new contrast checks against the code before the work | **3 of 4 fail** with 2.92:1 (hell, flat style), 1.00:1 (dark design, active tile) and 2.92:1 (forced colours) |

The new checks are registered in `app/e2e/run-smoke.mjs`: the matrix of the five designs and the two styles, the active and the focused tile, the forced colours mode and a check that the four core cells keep their id, their place and their shapes.

## What stays NOT RUN

- **The recognition of the motifs with a person.** The sandbox has no person. The review sheet is not filled (F04-AC-01, F04-AC-02, SYM-02). The pictures above show what was painted, not that a person understands it.
- **The print on paper.** The print profile was measured on the screen and in the values of the sheet; no sheet was printed and no printer was used.
- **The check with a screen reader.** The drawing stays decorative and the name of the cell stays next to it; no screen reader was run.

## Open points for the owner

- **The version of the artwork.** The colour of the accent changed, the shapes and the concept ids did not. The version of the artwork stays at `2.0.0`, because the version belongs to the drawings and the register of the provenance lists it. If the owner reads a change of the colour as a change of the artwork, the version has to go to `2.1.0` together with the register of the provenance, the fixtures of the independent reader and the decision log. That decision was not taken here, because the decision log and the register belong to the owner.
- **The contour against its own fill** stands at 1.85:1 and was not changed. The contour is the edge of a fill that already stands at 7.13:1 against the paper; the border between the body and the accent of a motif is drawn by the contour of the accent.
- **The paper of the drawing in the light designs** is a warm square that is only weakly visible against the white tile (1.13:1). A design that wants the paper to be invisible can set `--symbol-paper` to the colour of the tile; the contrast of the pictogram would then have to be checked again.
