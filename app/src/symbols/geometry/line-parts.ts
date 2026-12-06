/**
 * The parts of the line drawing language (SYM-01, F-04, D-033).
 *
 * The person, the hand, the heart and the arrows are drawn once and used in
 * every motif that needs them, so the set keeps one visual language.
 *
 * The shapes are plain data: no DOM, no storage, no network.
 */

import type { Shape } from "./shapes.js";

/** The width of a stroke of the line drawing. */
const STROKE = 2.4;
/** The width of a main contour. */
const CONTOUR = 3;

/** A stroke of the line drawing. */
export function stroke(d: string, width = STROKE): Shape {
  return { kind: "path", d, role: "line", width };
}

/** An open stroke of the line drawing. */
export function contour(d: string, width = CONTOUR): Shape {
  return { kind: "path", d, role: "line", width };
}

/**
 * A closed area of the line drawing.
 *
 * An area carries the colour in the flat style and stays an open contour in
 * the line style, so both styles show the same picture.
 */
export function area(d: string, role: "body" | "accent" | "solid" = "body"): Shape {
  return { kind: "path", d, role, width: CONTOUR };
}

/** A circle of the line drawing. */
export function circle(cx: number, cy: number, r: number, role: "body" | "accent" | "solid" = "body"): Shape {
  return { kind: "circle", cx, cy, r, role, width: CONTOUR };
}

/** An ellipse of the line drawing. */
export function ellipse(cx: number, cy: number, rx: number, ry: number, role: "body" | "accent" | "solid" = "body"): Shape {
  return { kind: "ellipse", cx, cy, rx, ry, role, width: CONTOUR };
}

/** The head of a line figure: an oval that is drawn, not a perfect circle. */
export function headAt(cx: number, cy: number, r = 9): Shape[] {
  const k = r * 0.95;
  return [
    area(
      `M${cx} ${cy - r} C${cx + k} ${cy - r} ${cx + r} ${cy - k} ${cx + r} ${cy} `
      + `C${cx + r} ${cy + k} ${cx + k} ${cy + r} ${cx} ${cy + r} `
      + `C${cx - k} ${cy + r} ${cx - r} ${cy + k} ${cx - r} ${cy} `
      + `C${cx - r} ${cy - k} ${cx - k} ${cy - r} ${cx} ${cy - r} Z`,
    ),
  ];
}

/** The eyes of a line figure: two small dots. */
export function eyesAt(cx: number, cy: number, gap = 3.4): Shape[] {
  return [circle(cx - gap, cy, 1.3, "solid"), circle(cx + gap, cy, 1.3, "solid")];
}

/** The body of a line figure: shoulders, a trunk and a hem. */
export function bodyAt(cx: number, top: number, half = 10, bottom = 58): Shape[] {
  return [
    area(
      `M${cx - half} ${bottom} C${cx - half} ${top + 20} ${cx - half + 2} ${top + 7} ${cx - half + 6} ${top + 2} `
      + `C${cx - half + 8} ${top} ${cx + half - 8} ${top} ${cx + half - 6} ${top + 2} `
      + `C${cx + half - 2} ${top + 7} ${cx + half} ${top + 20} ${cx + half} ${bottom}`,
    ),
    stroke(`M${cx - half - 1} ${bottom} L${cx + half + 1} ${bottom}`, 2.4),
  ];
}

/** A heart, drawn with one closed curve. */
export function heartAt(cx: number, cy: number, size = 1): Shape[] {
  const s = size;
  return [
    area(
      `M${cx} ${cy + 22 * s} C${cx - 20 * s} ${cy + 8 * s} ${cx - 22 * s} ${cy - 6 * s} ${cx - 12 * s} ${cy - 12 * s} `
      + `C${cx - 6 * s} ${cy - 15 * s} ${cx - 1 * s} ${cy - 10 * s} ${cx} ${cy - 6 * s} `
      + `C${cx + 1 * s} ${cy - 10 * s} ${cx + 6 * s} ${cy - 15 * s} ${cx + 12 * s} ${cy - 12 * s} `
      + `C${cx + 22 * s} ${cy - 6 * s} ${cx + 20 * s} ${cy + 8 * s} ${cx} ${cy + 22 * s} Z`,
    ),
  ];
}

/** The open hand, palm towards the viewer, fingers spread. */
export const openHand: readonly Shape[] = [
  area(
    "M19 51 C13 47 10 41 10 34 L10 23 C10 20 14 20 14 23 L15 33 "
    + "L16 14 C16 11 21 11 21 14 L22 32 L24 9 C24 6 29 6 29 9 L29 31 "
    + "L32 13 C33 10 37 11 36 14 L33 32 L38 20 C39 17 43 18 42 21 "
    + "L35 42 C33 50 28 55 23 53 C21 53 20 52 19 51 Z",
  ),
];

/** The hand that stops: palm towards the viewer, fingers together. */
export const stopHand: readonly Shape[] = [
  area(
    "M20 52 C14 48 12 42 12 34 L12 16 C12 13 17 13 17 16 L18 30 "
    + "L19 12 C19 9 24 9 24 12 L25 29 L27 11 C27 8 32 8 32 11 L32 29 "
    + "L34 13 C34 10 39 11 38 14 L35 32 L39 22 C40 19 44 20 43 23 L38 42 "
    + "C36 50 30 54 24 53 C22 53 21 53 20 52 Z",
  ),
];

/** The hand that points to the right. */
export const pointingHand: readonly Shape[] = [
  area(
    "M4 40 L24 37 L24 29 L54 29 C57 29 57 33 54 33 L34 33 L34 41 "
    + "C34 47 30 51 24 51 L4 54 Z",
    "accent",
  ),
  stroke("M26 35 C30 35 32 37 32 41", 2.2),
  stroke("M6 47 L22 45", 2),
];

/** The thumb up. */
export const thumbUp: readonly Shape[] = [
  area(
    "M17 54 C13 48 12 40 15 34 C17 30 20 28 23 27 L24 12 C24 8 30 8 30 12 "
    + "L30 26 L41 26 C47 26 50 30 50 36 L50 44 C50 50 46 54 40 54 Z",
    "accent",
  ),
  stroke("M31 35 L47 35", 2),
  stroke("M31 42 L47 42", 2),
  stroke("M22 27 L22 33", 2),
];

/** The thumb down. */
export const thumbDown: readonly Shape[] = [
  area(
    "M17 10 C13 16 12 24 15 30 C17 34 20 36 23 37 L24 52 C24 56 30 56 30 52 "
    + "L30 38 L41 38 C47 38 50 34 50 28 L50 20 C50 14 46 10 40 10 Z",
    "accent",
  ),
  stroke("M31 29 L47 29", 2),
  stroke("M31 22 L47 22", 2),
  stroke("M22 37 L22 31", 2),
];

/** Two hands that hold each other. */
export const helpingHands: readonly Shape[] = [
  area(
    "M4 44 C10 37 18 33 26 33 L36 33 C40 33 40 37 36 38 L29 39 "
    + "L33 43 C35 45 33 48 30 47 L23 45 L15 51 L4 51 Z",
    "accent",
  ),
  area(
    "M60 20 C54 13 46 9 38 9 L28 9 C24 9 24 13 28 14 L35 15 "
    + "L31 19 C29 21 31 24 34 23 L41 21 L49 27 L60 27 Z",
  ),
  stroke("M16 40 L22 36", 2),
  stroke("M48 20 L42 16", 2),
];

/** An arrow that points to the right. */
export const arrowRight: readonly Shape[] = [
  contour("M8 32 C20 31 34 31 48 31"),
  contour("M40 22 C45 27 47 29 50 31 C47 33 45 35 40 40"),
];

/** An arrow that points down. */
export const arrowDown: readonly Shape[] = [
  contour("M32 8 C32 20 32 36 32 48"),
  contour("M23 40 C27 45 29 47 32 49 C35 47 37 45 41 40"),
];

