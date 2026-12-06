/**
 * The objects of the motifs (SYM-01, F-04).
 *
 * The objects are the things of the everyday situations and the signs that
 * carry an abstract meaning. Every object is drawn once, so the same thing
 * always looks the same, and every object fills its square, so it stays
 * readable at the size of a tile.
 *
 * Every part is drawn in its own 64 unit square and placed into the motif
 * by `place`. The parts are plain data, so a motif can be checked without
 * a browser.
 */

import type { Shape } from "./shapes.js";

/** A question mark in a speech bubble. */
export const questionBubble: readonly Shape[] = [
  {
    kind: "path",
    d: "M8 10 L56 10 L56 40 L38 40 L24 54 L26 40 L8 40 Z",
    role: "body",
  },
  {
    kind: "path",
    d: "M25 19 C25 13 39 13 39 20 C39 26 32 27 32 33",
    role: "line",
    width: 4,
  },
  { kind: "circle", cx: 32, cy: 37, r: 2.8, role: "solid" },
];

/** A speech bubble with three lines, for an answer. */
export const answerBubble: readonly Shape[] = [
  {
    kind: "path",
    d: "M8 10 L56 10 L56 40 L38 40 L24 54 L26 40 L8 40 Z",
    role: "body",
  },
  { kind: "line", x1: 18, y1: 20, x2: 46, y2: 20, role: "ground", width: 4 },
  { kind: "line", x1: 18, y1: 30, x2: 38, y2: 30, role: "ground", width: 4 },
];

/** A heart. */
export const heart: readonly Shape[] = [
  {
    kind: "path",
    d: "M32 58 C32 58 6 41 6 25 C6 16 13 10 21 10 C26 10 30 13 32 18 C34 13 38 10 43 10 C51 10 58 16 58 25 C58 41 32 58 32 58 Z",
    role: "accent",
  },
  { kind: "path", d: "M15 24 C15 18 19 14 24 14", role: "ground", width: 3 },
];

/** A clock face with two hands. */
export const clock: readonly Shape[] = [
  { kind: "circle", cx: 32, cy: 32, r: 26, role: "body" },
  { kind: "circle", cx: 32, cy: 32, r: 20, role: "ground" },
  { kind: "line", x1: 32, y1: 32, x2: 32, y2: 18, role: "solid", width: 3.5 },
  { kind: "line", x1: 32, y1: 32, x2: 43, y2: 38, role: "solid", width: 3.5 },
];

/** A clock with a plus, for "more time". */
export const clockWithPlus: readonly Shape[] = [
  { kind: "circle", cx: 26, cy: 32, r: 22, role: "body" },
  { kind: "circle", cx: 26, cy: 32, r: 16, role: "ground" },
  { kind: "line", x1: 26, y1: 32, x2: 26, y2: 21, role: "solid", width: 3 },
  { kind: "line", x1: 26, y1: 32, x2: 35, y2: 37, role: "solid", width: 3 },
  { kind: "line", x1: 50, y1: 18, x2: 50, y2: 40, role: "solid", width: 5 },
  { kind: "line", x1: 39, y1: 29, x2: 61, y2: 29, role: "solid", width: 5 },
];

/** A door that stands open, for "open". */
export const openDoor: readonly Shape[] = [
  { kind: "rect", x: 8, y: 6, w: 28, h: 52, rx: 3, role: "body" },
  { kind: "rect", x: 42, y: 6, w: 14, h: 52, rx: 2, role: "accent" },
  { kind: "circle", cx: 31, cy: 34, r: 2.8, role: "solid" },
];

/** A closed door with a handle, for "close". */
export const closedDoor: readonly Shape[] = [
  { kind: "rect", x: 12, y: 6, w: 40, h: 52, rx: 3, role: "body" },
  { kind: "rect", x: 20, y: 14, w: 24, h: 20, rx: 2, role: "ground" },
  { kind: "circle", cx: 45, cy: 38, r: 3, role: "solid" },
];

/** A speaker with sound waves, for "loud". */
export const speaker: readonly Shape[] = [
  { kind: "path", d: "M6 26 L18 26 L32 14 L32 50 L18 38 L6 38 Z", role: "body" },
  { kind: "path", d: "M40 22 C47 28 47 36 40 42", role: "line", width: 4 },
  { kind: "path", d: "M48 13 C60 24 60 40 48 51", role: "line", width: 4 },
];

/** A small wave, for "quiet". */
export const smallWave: readonly Shape[] = [
  { kind: "path", d: "M40 24 C47 31 47 35 40 42", role: "line", width: 4 },
];

/** A mouth, for speaking. */
export const speakingMouth: readonly Shape[] = [
  {
    kind: "path",
    d: "M10 30 C19 15 45 15 54 30 C45 46 19 46 10 30 Z",
    role: "accent",
  },
  { kind: "path", d: "M22 31 L42 31", role: "solid", width: 4 },
];

/** A grid of four small squares, for "together". */
export const gridOfFour: readonly Shape[] = [
  { kind: "rect", x: 10, y: 10, w: 19, h: 19, rx: 3, role: "body" },
  { kind: "rect", x: 35, y: 10, w: 19, h: 19, rx: 3, role: "accent" },
  { kind: "rect", x: 10, y: 35, w: 19, h: 19, rx: 3, role: "accent" },
  { kind: "rect", x: 35, y: 35, w: 19, h: 19, rx: 3, role: "body" },
];

/** A single small square, for "alone". */
export const singleSquare: readonly Shape[] = [
  { kind: "rect", x: 18, y: 18, w: 28, h: 28, rx: 5, role: "body" },
];

/** An eye, for "look". */
export const eye: readonly Shape[] = [
  {
    kind: "path",
    d: "M4 32 C15 14 49 14 60 32 C49 50 15 50 4 32 Z",
    role: "body",
  },
  { kind: "circle", cx: 32, cy: 32, r: 10, role: "ground" },
  { kind: "circle", cx: 32, cy: 32, r: 5, role: "solid" },
];

/** A gear, for "wait a moment". */
export const gear: readonly Shape[] = [
  { kind: "circle", cx: 32, cy: 32, r: 17, role: "body" },
  { kind: "circle", cx: 32, cy: 32, r: 7, role: "ground" },
  { kind: "line", x1: 32, y1: 5, x2: 32, y2: 16, role: "solid", width: 6 },
  { kind: "line", x1: 32, y1: 48, x2: 32, y2: 59, role: "solid", width: 6 },
  { kind: "line", x1: 5, y1: 32, x2: 16, y2: 32, role: "solid", width: 6 },
  { kind: "line", x1: 48, y1: 32, x2: 59, y2: 32, role: "solid", width: 6 },
];

/** Three dots, for "more". */
export const moreDots: readonly Shape[] = [
  { kind: "circle", cx: 13, cy: 32, r: 7, role: "solid" },
  { kind: "circle", cx: 32, cy: 32, r: 7, role: "solid" },
  { kind: "circle", cx: 51, cy: 32, r: 7, role: "solid" },
];

/** A face that does not understand. */
export const puzzledFace: readonly Shape[] = [
  { kind: "circle", cx: 32, cy: 32, r: 26, role: "body" },
  { kind: "circle", cx: 22, cy: 25, r: 3, role: "ground" },
  { kind: "circle", cx: 42, cy: 25, r: 3, role: "ground" },
  { kind: "path", d: "M20 44 C28 38 36 38 44 44", role: "ground", width: 3.5 },
];

/** A face that does not know. */
export const unsureFace: readonly Shape[] = [
  { kind: "circle", cx: 32, cy: 32, r: 26, role: "accent" },
  { kind: "line", x1: 20, y1: 24, x2: 28, y2: 24, role: "solid", width: 3.5 },
  { kind: "line", x1: 36, y1: 24, x2: 44, y2: 24, role: "solid", width: 3.5 },
  { kind: "path", d: "M22 44 C28 40 36 40 42 44", role: "solid", width: 3.5 },
];

/** A face with closed eyes, for rest. */
export const restingFace: readonly Shape[] = [
  { kind: "circle", cx: 32, cy: 32, r: 26, role: "body" },
  { kind: "path", d: "M18 26 C22 30 26 30 30 26", role: "ground", width: 3.5 },
  { kind: "path", d: "M34 26 C38 30 42 30 46 26", role: "ground", width: 3.5 },
  { kind: "path", d: "M24 42 C29 46 35 46 40 42", role: "ground", width: 3.5 },
];
