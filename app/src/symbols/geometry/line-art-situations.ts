/**
 * The line drawings of the motifs of the everyday life (SYM-01, F-04, D-033).
 *
 * The same visual language as the motifs that work in every situation: black
 * line drawing on white, one stroke weight, organic curves, closed areas for
 * the parts that carry a colour in the flat style.
 *
 * The shapes are plain data: no DOM, no storage, no network.
 */

import type { ConceptArt, Shape } from "./shapes.js";
import { place } from "./shapes.js";
import {
  area,
  circle,
  contour,
  ellipse,
  eyesAt,
  headAt,
  openHand,
  stroke,
} from "./line-parts.js";

/** Mirrors a part of the drawing at the middle of the square. */
function mirror(shapes: readonly Shape[]): Shape[] {
  return shapes.map((shape) => ({ ...shape, transform: "translate(64 0) scale(-1 1)" }));
}

/** The bowl of a plate. */
const plate: Shape[] = [ellipse(32, 40, 20, 8, "body"), ellipse(32, 40, 11, 4, "accent")];

/** A speech bubble. */
const speechBubble: Shape[] = [
  area(
    "M8 14 C8 9 12 7 17 7 L47 7 C52 7 56 9 56 14 L56 34 C56 39 52 41 47 41 "
    + "L27 41 L16 55 L18 41 L17 41 C12 41 8 39 8 34 Z",
  ),
];

/** The drawings of the motifs of the everyday life. */
export const SITUATION_LINE_ART: readonly ConceptArt[] = [
  {
    id: "situation.jause",
    shapes: [
      area("M32 24 C40 15 52 19 52 33 C52 49 42 58 32 58 C22 58 12 49 12 33 C12 19 24 15 32 24 Z"),
      stroke("M32 24 C32 17 33 12 37 9", 2.2),
      area("M37 12 C43 5 51 8 51 14 C51 20 43 22 37 16 Z", "accent"),
    ],
  },
  {
    id: "situation.essen",
    shapes: [
      ...plate,
      stroke("M16 26 L16 54", 2.2),
      stroke("M11 12 L11 21", 2),
      stroke("M16 12 L16 21", 2),
      stroke("M21 12 L21 21", 2),
      stroke("M11 21 C11 25 21 25 21 21", 2),
      stroke("M16 26 L16 30", 2.2),
      stroke("M48 12 C52 18 52 26 50 32 L50 54", 2.2),
    ],
  },
  {
    id: "situation.trinken",
    shapes: [
      area("M20 18 L24 54 C30 56 34 56 40 54 L44 18 Z"),
      stroke("M22 36 L42 36", 2),
      stroke("M30 18 L38 5", 2.4),
    ],
  },
  {
    id: "situation.toilette",
    shapes: [
      area("M12 28 C12 20 21 16 32 16 C43 16 52 20 52 28 C52 38 43 44 32 44 C21 44 12 38 12 28 Z"),
      ellipse(32, 28, 20, 6, "accent"),
      stroke("M26 44 L26 55", 2.4),
      stroke("M38 44 L38 55", 2.4),
      stroke("M22 55 L42 55", 2.4),
    ],
  },
  {
    id: "situation.haende-waschen",
    shapes: [
      stroke("M12 8 L24 8 L24 16", 2.6),
      stroke("M18 20 L18 30", 2),
      stroke("M26 20 L26 33", 2),
      stroke("M34 20 L34 30", 2),
      ...place(openHand, 2, 22, 0.62),
      ...place(mirror(openHand), 0, 22, 0.62),
    ],
  },
  {
    id: "situation.zaehne-putzen",
    shapes: [
      { kind: "rect", x: 34, y: 10, w: 16, h: 12, rx: 4, role: "body", width: 3 },
      stroke("M38 14 L38 19", 1.8),
      stroke("M42 13 L42 19", 1.8),
      stroke("M46 14 L46 19", 1.8),
      stroke("M34 20 L16 52", 2.6),
    ],
  },
  {
    id: "situation.schlafen",
    shapes: [
      area("M4 40 L50 40 L58 54 L4 54 Z"),
      area("M24 28 L48 28 L48 40 L24 40 Z", "accent"),
      circle(16, 30, 8, "accent"),
      stroke("M11 28 L13 28 M15 28 L17 28", 2),
      stroke("M44 12 L52 20 L44 28 L52 36", 2),
    ],
  },
  {
    id: "situation.spielen",
    shapes: [
      circle(32, 34, 18),
      stroke("M15 30 C23 24 41 24 49 30", 2),
      stroke("M32 16 C27 25 27 43 32 52", 2),
    ],
  },
  {
    id: "situation.draussen",
    shapes: [
      area("M8 30 L32 10 L56 30 L52 31 L52 56 L12 56 L12 31 Z"),
      stroke("M26 40 L38 40 L38 56 L26 56 Z", 2.2),
      circle(50, 12, 5, "accent"),
      stroke("M50 3 L50 6", 1.8),
      stroke("M41 12 L44 12", 1.8),
      stroke("M56 12 L59 12", 1.8),
    ],
  },
  {
    id: "situation.bewegen",
    shapes: [
      ...headAt(30, 12, 8),
      ...eyesAt(30, 12, 3),
      contour(
        "M30 21 C37 21 42 26 42 33 L42 39 L34 39 L32 29 L27 39 L19 39 L25 25 C26 22 28 21 30 21 Z",
      ),
      stroke("M28 38 L21 54 L12 58", 2.8),
      stroke("M35 38 L43 50 L54 54", 2.8),
      stroke("M6 18 L14 16", 2),
      stroke("M5 28 L13 27", 2),
    ],
  },
  {
    id: "situation.warten",
    shapes: [
      circle(32, 32, 19),
      stroke("M32 32 L32 19", 2.4),
      stroke("M32 32 L42 37", 2.4),
      stroke("M32 15 L32 17", 1.6),
      stroke("M49 32 L47 32", 1.6),
    ],
  },
  {
    id: "situation.aufstehen",
    shapes: [
      ...headAt(28, 11, 7),
      ...eyesAt(28, 11, 2.6),
      contour("M21 19 C28 17 34 19 36 25 L40 40 L28 42 L20 34 L18 25 C18 22 19 20 21 19 Z"),
      stroke("M28 42 L24 57", 2.6),
      stroke("M36 40 L44 54", 2.6),
      stroke("M8 42 L46 42", 2.4),
      stroke("M46 42 L46 24", 2.4),
      stroke("M10 42 L10 57", 2.4),
    ],
  },
  {
    id: "situation.hinlegen",
    shapes: [
      area("M4 40 L58 40 L58 54 L4 54 Z"),
      area("M22 26 C32 20 46 22 52 28 L52 40 L22 40 Z", "accent"),
      circle(14, 30, 8, "accent"),
      stroke("M9 28 L11 28 M13 28 L15 28", 2),
    ],
  },
  {
    id: "situation.waesche",
    shapes: [
      { kind: "rect", x: 10, y: 8, w: 44, h: 48, rx: 6, role: "body", width: 3 },
      circle(32, 36, 13, "accent"),
      stroke("M16 16 L21 16", 2.2),
      stroke("M44 16 L48 16", 2.2),
    ],
  },
  {
    id: "situation.duschen",
    shapes: [
      stroke("M32 4 L32 12", 2.4),
      area("M20 12 L44 12 L40 22 L24 22 Z"),
      stroke("M26 28 L26 34", 2),
      stroke("M32 28 L32 36", 2),
      stroke("M38 28 L38 34", 2),
      stroke("M28 42 L28 48", 2),
      stroke("M36 42 L36 48", 2),
    ],
  },
  {
    id: "situation.kleidung",
    shapes: [
      area("M24 10 L34 10 L40 15 L53 21 L47 32 L43 29 L43 56 L21 56 L21 29 L17 32 L11 21 L24 15 Z"),
      stroke("M24 10 C26 16 32 16 34 10", 2),
    ],
  },
  {
    id: "situation.oeffnen",
    shapes: [
      stroke("M12 8 L12 56 M12 8 L40 8", 2.6),
      area("M40 11 L54 17 L54 51 L40 45 Z", "accent"),
      circle(46, 30, 2, "solid"),
    ],
  },
  {
    id: "situation.schliessen",
    shapes: [
      area("M14 8 L50 8 L50 56 L14 56 Z"),
      circle(43, 33, 2.4, "solid"),
    ],
  },
  {
    id: "situation.weglegen",
    shapes: [
      area("M10 20 L34 20 L34 38 L44 38 C48 38 48 44 44 44 L22 44 C14 44 10 40 10 34 Z", "accent"),
      stroke("M6 54 L58 54", 2.6),
    ],
  },
  {
    id: "situation.mitnehmen",
    shapes: [
      area("M12 34 L34 34 L34 24 C34 20 40 20 40 24 L40 30 L44 24 C46 21 51 23 49 27 L46 40 C44 48 38 52 30 52 L24 52 C16 52 12 46 12 40 Z", "accent"),
      area("M42 10 L58 10 L58 28 L42 28 Z"),
    ],
  },
  {
    id: "situation.fragen",
    shapes: [
      ...speechBubble,
      stroke("M27 17 C27 13 36 13 36 17 C36 20 31 21 31 25", 2.4),
      circle(31, 29, 1.8, "solid"),
    ],
  },
  {
    id: "situation.antworten",
    shapes: [
      ...speechBubble,
      circle(22, 23, 2.2, "solid"),
      circle(32, 23, 2.2, "solid"),
      circle(42, 23, 2.2, "solid"),
    ],
  },
  {
    id: "situation.laut",
    shapes: [
      area("M8 24 L20 24 L32 13 L32 51 L20 40 L8 40 Z"),
      stroke("M38 21 C43 28 43 36 38 43", 2.4),
      stroke("M46 15 C53 26 53 38 46 49", 2.4),
    ],
  },
  {
    id: "situation.leise",
    shapes: [
      area("M8 24 L20 24 L32 13 L32 51 L20 40 L8 40 Z"),
      stroke("M38 26 C40 29 40 35 38 38", 2.2),
    ],
  },
];
