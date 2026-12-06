/**
 * The figures of the motifs (SYM-01, F-04).
 *
 * A person, a hand and a body are the parts that carry a person in the
 * meaning of a symbol. They are drawn once and used in every motif that
 * needs them, so the person looks the same in every picture.
 *
 * Every part is drawn in its own 64 unit square and placed into the motif
 * by `place`. The parts are plain data, so a motif can be checked without
 * a browser.
 */

import type { Shape } from "./shapes.js";

/** The head of a person. */
export const head: readonly Shape[] = [
  { kind: "circle", cx: 32, cy: 16, r: 11, role: "body" },
];

/** The body of a person, seen from the front. */
export const torso: readonly Shape[] = [
  {
    kind: "path",
    d: "M32 30 C41 30 47 36 47 45 L47 62 L17 62 L17 45 C17 36 23 30 32 30 Z",
    role: "body",
  },
];

/** The face of a person: two eyes and a mouth. */
export const face: readonly Shape[] = [
  { kind: "circle", cx: 27, cy: 15, r: 2.2, role: "ground" },
  { kind: "circle", cx: 37, cy: 15, r: 2.2, role: "ground" },
  { kind: "path", d: "M27 21 C30 24.5 34 24.5 37 21", role: "ground", width: 2.4 },
];

/** A person with the head, the face and the body. */
export const person: readonly Shape[] = [...head, ...face, ...torso];

/** A raised hand with the palm towards the viewer. */
export const raisedHand: readonly Shape[] = [
  {
    kind: "path",
    d: "M20 40 L20 18 C20 15 24 15 24 18 L24 30 L26 12 C26 9 30 9 30 12 L31 28 L34 14 C35 11 39 12 38 15 L36 31 L40 20 C41 17 45 18 44 21 L40 40 C38 48 33 52 26 52 C21 52 20 46 20 40 Z",
    role: "accent",
  },
];

/** An open hand, seen from above, with the fingers spread. */
export const openHand: readonly Shape[] = [
  {
    kind: "path",
    d: "M14 46 L14 30 C14 27 18 27 18 30 L19 38 L19 22 C19 19 23 19 23 22 L24 36 L25 18 C25 15 29 15 29 18 L30 35 L32 20 C33 17 37 18 36 21 L34 37 L38 26 C39 23 43 24 42 27 L36 46 C34 52 30 55 24 55 C19 55 14 52 14 46 Z",
    role: "accent",
  },
];

/** Two hands that reach towards each other. */
export const helpingHands: readonly Shape[] = [
  {
    kind: "path",
    d: "M4 40 L16 30 L26 32 L34 38 C37 41 34 45 31 44 L24 41 L15 52 L4 45 Z",
    role: "body",
  },
  {
    kind: "path",
    d: "M60 22 L49 18 L40 26 L35 30 C32 32 34 36 37 35 L41 32 L46 37 L52 35 L59 26 Z",
    role: "accent",
  },
];

/** A person that walks, with the legs in motion. */
export const walkingPerson: readonly Shape[] = [
  { kind: "circle", cx: 32, cy: 12, r: 9, role: "body" },
  { kind: "circle", cx: 28.5, cy: 11, r: 1.8, role: "ground" },
  { kind: "circle", cx: 35.5, cy: 11, r: 1.8, role: "ground" },
  {
    kind: "path",
    d: "M32 22 C39 22 44 27 44 34 L44 40 L36 40 L34 30 L28 40 L20 40 L26 26 C27 23 29 22 32 22 Z",
    role: "body",
  },
  { kind: "path", d: "M30 38 L22 56 L12 56", role: "line", width: 5 },
  { kind: "path", d: "M36 38 L44 50 L54 50", role: "line", width: 5 },
];

/** A person that gets up, with one arm raised. */
export const personGettingUp: readonly Shape[] = [
  { kind: "circle", cx: 26, cy: 16, r: 10, role: "body" },
  { kind: "circle", cx: 22.5, cy: 15, r: 1.8, role: "ground" },
  { kind: "circle", cx: 29.5, cy: 15, r: 1.8, role: "ground" },
  {
    kind: "path",
    d: "M26 28 C34 28 40 34 40 42 L40 60 L12 60 L12 42 C12 34 18 28 26 28 Z",
    role: "body",
  },
  { kind: "path", d: "M40 34 L54 22", role: "line", width: 5 },
  { kind: "path", d: "M18 40 L6 34", role: "line", width: 5 },
];

/** A person that shrugs, with both arms open. */
export const shrugPerson: readonly Shape[] = [
  { kind: "circle", cx: 32, cy: 18, r: 10, role: "body" },
  {
    kind: "path",
    d: "M32 30 C40 30 45 35 45 43 L45 60 L19 60 L19 43 C19 35 24 30 32 30 Z",
    role: "body",
  },
  { kind: "path", d: "M19 36 L4 28", role: "line", width: 5 },
  { kind: "path", d: "M45 36 L60 28", role: "line", width: 5 },
  { kind: "circle", cx: 28, cy: 17, r: 1.8, role: "ground" },
  { kind: "circle", cx: 36, cy: 17, r: 1.8, role: "ground" },
];

/** Two people, one next to the other. */
export const twoPeople: readonly Shape[] = [
  { kind: "circle", cx: 18, cy: 16, r: 8, role: "body" },
  { kind: "circle", cx: 15, cy: 15, r: 1.6, role: "ground" },
  { kind: "circle", cx: 21, cy: 15, r: 1.6, role: "ground" },
  {
    kind: "path",
    d: "M18 26 C24 26 28 31 28 37 L28 58 L8 58 L8 37 C8 31 12 26 18 26 Z",
    role: "body",
  },
  { kind: "circle", cx: 46, cy: 16, r: 8, role: "accent" },
  { kind: "circle", cx: 43, cy: 15, r: 1.6, role: "ground" },
  { kind: "circle", cx: 49, cy: 15, r: 1.6, role: "ground" },
  {
    kind: "path",
    d: "M46 26 C52 26 56 31 56 37 L56 58 L36 58 L36 37 C36 31 40 26 46 26 Z",
    role: "accent",
  },
];

/** A person that lies down, with the head on the pillow. */
export const lyingInBed: readonly Shape[] = [
  { kind: "rect", x: 2, y: 34, w: 60, h: 12, rx: 5, role: "body" },
  { kind: "circle", cx: 15, cy: 26, r: 8, role: "accent" },
  { kind: "rect", x: 24, y: 24, w: 30, h: 10, rx: 4, role: "ground" },
  { kind: "rect", x: 4, y: 46, w: 7, h: 14, rx: 2, role: "accent" },
  { kind: "rect", x: 53, y: 46, w: 7, h: 14, rx: 2, role: "accent" },
];

/** A person that sleeps, with the head on the pillow and closed eyes. */
export const sleepingInBed: readonly Shape[] = [
  { kind: "rect", x: 4, y: 32, w: 56, h: 13, rx: 5, role: "body" },
  { kind: "circle", cx: 17, cy: 24, r: 9, role: "accent" },
  { kind: "path", d: "M12 24 L16 24 M18 24 L22 24", role: "solid", width: 2.5 },
];

/** A hand that puts something down. */
export const puttingDownHand: readonly Shape[] = [
  {
    kind: "path",
    d: "M12 20 L34 20 L34 40 L44 40 C48 40 48 46 44 46 L24 46 C16 46 12 42 12 36 Z",
    role: "accent",
  },
  { kind: "line", x1: 8, y1: 54, x2: 56, y2: 54, role: "solid", width: 5 },
];

/** A hand that takes something. */
export const takingHand: readonly Shape[] = [
  {
    kind: "path",
    d: "M14 34 L36 34 L36 22 C36 18 42 18 42 22 L42 30 L46 22 C48 19 53 21 51 25 L48 40 C46 48 40 52 32 52 L26 52 C18 52 14 46 14 40 Z",
    role: "accent",
  },
  { kind: "rect", x: 44, y: 8, w: 14, h: 16, rx: 3, role: "body" },
];

/** A small box, for the thing that is taken. */
export const smallBox: readonly Shape[] = [
  { kind: "rect", x: 40, y: 34, w: 18, h: 18, rx: 3, role: "body" },
];

/** Two hands under running water. */
export const handsUnderWater: readonly Shape[] = [
  { kind: "rect", x: 18, y: 6, w: 28, h: 8, rx: 3, role: "body" },
  { kind: "line", x1: 24, y1: 18, x2: 24, y2: 30, role: "accent", width: 5 },
  { kind: "line", x1: 32, y1: 18, x2: 32, y2: 32, role: "accent", width: 5 },
  { kind: "line", x1: 40, y1: 18, x2: 40, y2: 30, role: "accent", width: 5 },
  { kind: "path", d: "M4 46 L4 36 C4 33 8 33 8 36 L9 42 L9 32 C9 29 13 29 13 32 L14 42 L15 30 C15 27 19 27 19 30 L19 44 L15 52 C12 56 4 54 4 46 Z", role: "accent" },
  { kind: "path", d: "M60 46 L60 36 C60 33 56 33 56 36 L55 42 L55 32 C55 29 51 29 51 32 L50 42 L49 30 C49 27 45 27 45 30 L45 44 L49 52 C52 56 60 54 60 46 Z", role: "accent" },
];

/** A finger that lies on the lips, for silence. */
export const fingerOnLips: readonly Shape[] = [
  {
    kind: "path",
    d: "M14 30 C14 20 22 12 32 12 C42 12 50 20 50 30 C50 40 42 48 32 48 C22 48 14 40 14 30 Z",
    role: "body",
  },
  { kind: "line", x1: 18, y1: 33, x2: 46, y2: 33, role: "ground", width: 4 },
  { kind: "path", d: "M26 30 L26 12 L34 12 L34 30 Z", role: "accent" },
];

/** Two small z, for sleep. */
export const sleepMarks: readonly Shape[] = [
  { kind: "path", d: "M40 12 L52 12 L40 24 L52 24", role: "solid", width: 3 },
  { kind: "path", d: "M28 22 L40 22 L28 34 L40 34", role: "solid", width: 3 },
];
