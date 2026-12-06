/**
 * The marks of the motifs (SYM-01, F-04).
 *
 * The marks are the simple signs: a cross, a check, arrows and a thumb.
 * They carry the meaning on their own and are never combined with a figure.
 *
 * Every mark is used by exactly one meaning, so two different meanings can
 * never share the same picture (SYM-03).
 *
 * Every part is drawn in its own 64 unit square and placed into the motif
 * by `place`. The parts are plain data, so a motif can be checked without
 * a browser.
 */

import type { Shape } from "./shapes.js";

/** A cross, for "no". */
export const crossMark: readonly Shape[] = [
  { kind: "circle", cx: 32, cy: 32, r: 28, role: "line", width: 4.5 },
  { kind: "line", x1: 18, y1: 18, x2: 46, y2: 46, role: "solid", width: 8 },
  { kind: "line", x1: 46, y1: 18, x2: 18, y2: 46, role: "solid", width: 8 },
];

/** A check mark, for "yes". */
export const checkMark: readonly Shape[] = [
  { kind: "line", x1: 12, y1: 34, x2: 26, y2: 48, role: "solid", width: 8 },
  { kind: "line", x1: 26, y1: 48, x2: 52, y2: 18, role: "solid", width: 8 },
];

/** A check mark inside a ring, for "done". */
export const checkInRing: readonly Shape[] = [
  { kind: "circle", cx: 32, cy: 32, r: 27, role: "body" },
  { kind: "circle", cx: 32, cy: 32, r: 21, role: "ground" },
  { kind: "line", x1: 21, y1: 33, x2: 29, y2: 42, role: "solid", width: 6 },
  { kind: "line", x1: 29, y1: 42, x2: 45, y2: 22, role: "solid", width: 6 },
];

/** Two vertical bars, for a pause. */
export const pauseBars: readonly Shape[] = [
  { kind: "rect", x: 14, y: 8, w: 13, h: 48, rx: 4, role: "solid" },
  { kind: "rect", x: 37, y: 8, w: 13, h: 48, rx: 4, role: "solid" },
];

/** An arrow that points to the right, for "next". */
export const arrowRight: readonly Shape[] = [
  { kind: "line", x1: 6, y1: 32, x2: 44, y2: 32, role: "solid", width: 7 },
  { kind: "path", d: "M38 18 L56 32 L38 46 Z", role: "solid" },
];

/** An arrow that points down, for "later". */
export const arrowDown: readonly Shape[] = [
  { kind: "line", x1: 32, y1: 6, x2: 32, y2: 44, role: "solid", width: 7 },
  { kind: "path", d: "M18 38 L32 56 L46 38 Z", role: "solid" },
];

/** An arrow that curves back to the start, for "once again". */
export const arrowBack: readonly Shape[] = [
  {
    kind: "path",
    d: "M52 40 C52 22 38 12 24 12 C12 12 6 20 6 30 L6 34",
    role: "line",
    width: 6,
  },
  { kind: "path", d: "M0 24 L12 40 L24 24 Z", role: "solid" },
];

/** A thumb that points up, for "good". */
export const thumbUp: readonly Shape[] = [
  {
    kind: "path",
    d: "M14 28 L25 28 L34 8 C36 2 43 5 43 12 L41 26 L54 26 C59 26 61 31 58 35 L49 57 L17 57 L17 30 Z",
    role: "accent",
  },
  { kind: "line", x1: 17, y1: 32, x2: 17, y2: 56, role: "solid", width: 3 },
];

/** A thumb that points down, for "not good". */
export const thumbDown: readonly Shape[] = [
  {
    kind: "path",
    d: "M14 36 L25 36 L34 56 C36 62 43 59 43 52 L41 38 L54 38 C59 38 61 33 58 29 L49 7 L17 7 L17 34 Z",
    role: "accent",
  },
  { kind: "line", x1: 17, y1: 32, x2: 17, y2: 8, role: "solid", width: 3 },
];

/** A circle with a bar, for "stop". */
export const stopSign: readonly Shape[] = [
  { kind: "circle", cx: 32, cy: 32, r: 27, role: "accent" },
  { kind: "rect", x: 16, y: 27, w: 32, h: 10, rx: 5, role: "solid" },
];

/** A star, for "achieved". */
export const star: readonly Shape[] = [
  {
    kind: "path",
    d: "M32 4 L41 24 L62 26 L46 40 L51 60 L32 49 L13 60 L18 40 L2 26 L23 24 Z",
    role: "accent",
  },
];

/** An open lock, for "open". */
export const unlockedLock: readonly Shape[] = [
  { kind: "rect", x: 14, y: 28, w: 36, h: 30, rx: 5, role: "body" },
  { kind: "path", d: "M24 28 L24 18 C24 8 40 8 40 18 L40 22", role: "line", width: 6 },
  { kind: "circle", cx: 32, cy: 42, r: 4, role: "ground" },
];

/** A closed lock, for "close". */
export const closedLock: readonly Shape[] = [
  { kind: "rect", x: 14, y: 28, w: 36, h: 30, rx: 5, role: "body" },
  { kind: "path", d: "M24 28 L24 18 C24 8 40 8 40 18 L40 28", role: "line", width: 6 },
  { kind: "circle", cx: 32, cy: 42, r: 4, role: "ground" },
];

/** A hand that points, for "may I". */
export const pointingHand: readonly Shape[] = [
  { kind: "line", x1: 6, y1: 34, x2: 40, y2: 34, role: "accent", width: 9 },
  { kind: "path", d: "M38 26 L56 34 L38 42 Z", role: "accent" },
  { kind: "path", d: "M12 30 L12 52 L28 52 L28 34", role: "body" },
  { kind: "line", x1: 12, y1: 32, x2: 12, y2: 50, role: "solid", width: 3 },
];

/** Two open hands below a heart, for "I want". */
export const heartInHands: readonly Shape[] = [
  { kind: "path", d: "M32 34 C32 34 14 25 14 16 C14 10 19 7 24 7 C27 7 30 9 32 12 C34 9 37 7 40 7 C45 7 50 10 50 16 C50 25 32 34 32 34 Z", role: "accent" },
  { kind: "path", d: "M2 48 L2 38 C2 35 6 35 6 38 L7 44 L7 30 C7 27 11 27 11 30 L12 42 L13 26 C13 23 17 23 17 26 L18 42 L20 30 C21 27 25 28 24 31 L22 46 C21 52 17 55 12 55 C7 55 2 52 2 48 Z", role: "body" },
  { kind: "path", d: "M62 48 L62 38 C62 35 58 35 58 38 L57 44 L57 30 C57 27 53 27 53 30 L52 42 L51 26 C51 23 47 23 47 26 L46 42 L44 30 C43 27 39 28 40 31 L42 46 C43 52 47 55 52 55 C57 55 62 52 62 48 Z", role: "body" },
];

/** A lightning bolt, for "right away". */
export const lightning: readonly Shape[] = [
  { kind: "path", d: "M36 4 L16 36 L28 36 L24 60 L48 26 L34 26 Z", role: "accent" },
];
