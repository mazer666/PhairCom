/**
 * The prototype of the line drawing style (SYM-01, F-04).
 *
 * The owner does not like the geometric motifs of the pilot. This module
 * holds the same meanings drawn in a different visual language: black line
 * drawing on white, one stroke weight, round ends, organic curves instead
 * of perfect circles and rectangles, and people as line figures.
 *
 * The language follows the drawing convention of well known symbol sets: it
 * is a drawing, not a pictogram of flat areas. The drawings here are
 * original work of this project; no artwork of another set is copied.
 *
 * The module is a prototype: it holds the drawings of the motifs that carry
 * the pilot, and the owner decides about the rest after seeing the sheet.
 *
 * The shapes are plain data: no DOM, no storage, no network.
 */

import type { ConceptArt, Shape } from "./shapes.js";
import { place } from "./shapes.js";

/** The width of a stroke of the line drawing. */
const STROKE = 2.4;
/** The width of a strong stroke, for a main contour. */
const CONTOUR = 3;

/** A stroke of the line drawing. */
function stroke(d: string, width = STROKE): Shape {
  return { kind: "path", d, role: "line", width };
}

/** The head of a line figure: an oval that is drawn, not a perfect circle. */
function headAt(cx: number, cy: number, r = 9): Shape[] {
  const k = r * 0.95;
  return [
    stroke(
      `M${cx} ${cy - r} C${cx + k} ${cy - r} ${cx + r} ${cy - k} ${cx + r} ${cy} `
      + `C${cx + r} ${cy + k} ${cx + k} ${cy + r} ${cx} ${cy + r} `
      + `C${cx - k} ${cy + r} ${cx - r} ${cy + k} ${cx - r} ${cy} `
      + `C${cx - r} ${cy - k} ${cx - k} ${cy - r} ${cx} ${cy - r} Z`,
      CONTOUR,
    ),
  ];
}

/** The eyes of a line figure: two small dots. */
function eyesAt(cx: number, cy: number, gap = 3.4): Shape[] {
  return [
    { kind: "circle", cx: cx - gap, cy, r: 1.3, role: "solid" },
    { kind: "circle", cx: cx + gap, cy, r: 1.3, role: "solid" },
  ];
}

/** The body of a line figure: shoulders, a trunk and a hem. */
function bodyAt(cx: number, top: number, half = 10, bottom = 58): Shape[] {
  return [
    stroke(
      `M${cx - half} ${bottom} L${cx - half} ${top + 12} C${cx - half} ${top + 3} ${cx - half + 4} ${top} ${cx} ${top} `
      + `C${cx + half - 4} ${top} ${cx + half} ${top + 3} ${cx + half} ${top + 12} L${cx + half} ${bottom}`,
      CONTOUR,
    ),
    stroke(`M${cx - half - 2} ${bottom} L${cx + half + 2} ${bottom}`, 2.4),
  ];
}

/** A heart, drawn with one closed curve. */
function heartAt(cx: number, cy: number, size = 1): Shape[] {
  const s = size;
  return [
    stroke(
      `M${cx} ${cy + 22 * s} C${cx - 20 * s} ${cy + 8 * s} ${cx - 22 * s} ${cy - 6 * s} ${cx - 12 * s} ${cy - 12 * s} `
      + `C${cx - 6 * s} ${cy - 15 * s} ${cx - 1 * s} ${cy - 10 * s} ${cx} ${cy - 6 * s} `
      + `C${cx + 1 * s} ${cy - 10 * s} ${cx + 6 * s} ${cy - 15 * s} ${cx + 12 * s} ${cy - 12 * s} `
      + `C${cx + 22 * s} ${cy - 6 * s} ${cx + 20 * s} ${cy + 8 * s} ${cx} ${cy + 22 * s} Z`,
      CONTOUR,
    ),
  ];
}

/** The open hand, palm towards the viewer, fingers spread. */
const openHand: Shape[] = [
  stroke(
    "M19 51 C13 47 10 41 10 34 L10 23 C10 20 14 20 14 23 L15 33 "
    + "L16 14 C16 11 21 11 21 14 L22 32 L24 9 C24 6 29 6 29 9 L29 31 "
    + "L32 13 C33 10 37 11 36 14 L33 32 L38 20 C39 17 43 18 42 21 "
    + "L35 42 C33 50 28 55 23 53 C21 53 20 52 19 51 Z",
    CONTOUR,
  ),
];

/** The hand that stops: palm towards the viewer, fingers together. */
const stopHand: Shape[] = [
  stroke(
    "M20 52 C14 48 12 42 12 34 L12 16 C12 13 17 13 17 16 L18 30 "
    + "L19 12 C19 9 24 9 24 12 L25 29 L27 11 C27 8 32 8 32 11 L32 29 "
    + "L34 13 C34 10 39 11 38 14 L35 32 L39 22 C40 19 44 20 43 23 L38 42 "
    + "C36 50 30 54 24 53 C22 53 21 53 20 52 Z",
    CONTOUR,
  ),
];

/** The hand that points to the right. */
const pointingHand: Shape[] = [
  stroke(
    "M12 58 L12 46 C12 40 15 36 21 36 L27 36 L27 29 L47 29 C50 29 50 33 47 33 "
    + "L35 33 L35 41 C35 47 31 51 25 51 L22 51 L22 58 Z",
    CONTOUR,
  ),
  stroke("M21 38 C25 38 27 40 27 44", 2.2),
];

/** The thumb up. */
const thumbUp: Shape[] = [
  stroke(
    "M14 34 C14 30 18 28 22 28 L24 14 C24 10 30 10 30 14 L30 26 "
    + "L40 26 C46 26 48 30 48 34 L48 44 C48 50 44 54 38 54 L26 54 "
    + "C18 54 14 46 14 40 Z",
    CONTOUR,
  ),
  stroke("M24 30 L36 30", 2),
];

/** The thumb down. */
const thumbDown: Shape[] = [
  stroke(
    "M14 30 C14 26 18 24 22 24 L24 40 C24 44 30 44 30 40 L30 28 "
    + "L40 28 C46 28 48 32 48 36 L48 46 C48 52 44 56 38 56 L26 56 "
    + "C18 56 14 48 14 42 Z",
    CONTOUR,
  ),
  stroke("M24 34 L36 34", 2),
];

/** Two hands that hold each other. */
const helpingHands: Shape[] = [
  stroke(
    "M3 42 C9 35 16 31 24 31 L34 31 C38 31 38 35 34 36 L27 37 "
    + "L31 41 C33 43 31 46 28 45 L21 43 L13 49 L3 49 Z",
    CONTOUR,
  ),
  stroke(
    "M61 22 C55 15 48 11 40 11 L31 11 C27 11 27 15 31 16 L38 17 "
    + "L34 21 C32 23 34 26 37 25 L44 23 L52 29 L61 29 Z",
    CONTOUR,
  ),
  stroke("M24 36 L31 21", 2.2),
];

/** The prototype drawings of the motifs that carry the pilot. */
export const LINE_ART: readonly ConceptArt[] = [
  {
    id: "cross.nein",
    shapes: [stroke("M13 13 C22 21 40 40 51 51", CONTOUR), stroke("M51 13 C42 21 24 40 13 51", CONTOUR)],
  },
  {
    id: "cross.ja",
    shapes: [stroke("M11 33 C16 43 21 49 26 51 C33 40 42 25 53 13", CONTOUR)],
  },
  { id: "cross.danke", shapes: heartAt(32, 22, 1) },
  { id: "cross.bitte", shapes: openHand },
  { id: "cross.hilfe", shapes: helpingHands },
  { id: "cross.stopp", shapes: stopHand },
  {
    id: "cross.pause",
    shapes: [
      { kind: "line", x1: 24, y1: 12, x2: 24, y2: 52, role: "line", width: 5 },
      { kind: "line", x1: 40, y1: 12, x2: 40, y2: 52, role: "line", width: 5 },
    ],
  },
  {
    id: "cross.fertig",
    shapes: [
      stroke("M32 8 C47 8 57 19 57 32 C57 46 46 56 32 56 C18 56 8 46 8 32 C8 19 18 8 32 8 Z", CONTOUR),
      stroke("M20 31 C24 39 28 43 32 45 C38 35 44 25 49 21", CONTOUR),
    ],
  },
  {
    id: "cross.noch-einmal",
    shapes: [
      stroke("M54 26 C47 12 29 7 18 17 C10 24 11 40 22 45", CONTOUR),
      stroke("M22 45 L11 41", 2.6),
      stroke("M22 45 L21 34", 2.6),
    ],
  },
  {
    id: "cross.ich-will",
    shapes: [...heartAt(32, 12, 0.62), ...place(openHand, 1, 16, 0.76)],
  },
  {
    id: "cross.ich-moechte",
    shapes: [
      ...headAt(20, 13, 8),
      ...eyesAt(20, 13, 3),
      ...bodyAt(20, 25, 10),
      stroke("M30 31 C36 29 41 26 45 22", 2.6),
      ...heartAt(48, 12, 0.42),
    ],
  },
  { id: "cross.kann-ich", shapes: pointingHand },
  { id: "cross.gut", shapes: thumbUp },
  { id: "cross.nicht-gut", shapes: thumbDown },
  {
    id: "situation.bewegen",
    shapes: [
      ...headAt(30, 12, 8),
      ...eyesAt(30, 12, 3),
      stroke("M30 21 C37 21 42 26 42 33 L42 39 L34 39 L32 29 L27 39 L19 39 L25 25 C26 22 28 21 30 21 Z", CONTOUR),
      stroke("M28 38 L21 54 L12 58", 2.8),
      stroke("M35 38 L43 50 L54 54", 2.8),
      stroke("M6 18 L14 16", 2),
      stroke("M5 28 L13 27", 2),
    ],
  },
];
