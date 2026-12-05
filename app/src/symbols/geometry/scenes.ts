/**
 * The things of the everyday situations (SYM-01, F-04).
 *
 * The objects in this module are the things a person meets in a
 * situation: food, clothes, rooms and devices. Every object is drawn
 * once, so the same thing always looks the same, and every object
 * fills its square, so it stays readable at the size of a tile.
 *
 * Every part is drawn in its own 64 unit square and placed into the
 * motif by `place`. The parts are plain data, so a motif can be
 * checked without a browser.
 */

import type { Shape } from "./shapes.js";

/** A glass with a drink in it. */
export const glass: readonly Shape[] = [
  {
    kind: "path",
    d: "M16 8 L48 8 L43 58 L21 58 Z",
    role: "body",
  },
  {
    kind: "path",
    d: "M18 30 L46 30 L43 56 L21 56 Z",
    role: "accent",
  },
];

/** A toothbrush with bristles. */
export const toothbrush: readonly Shape[] = [
  { kind: "rect", x: 27, y: 34, w: 10, h: 26, rx: 5, role: "body" },
  { kind: "rect", x: 20, y: 8, w: 24, h: 28, rx: 6, role: "accent" },
  { kind: "line", x1: 26, y1: 16, x2: 26, y2: 28, role: "ground", width: 3 },
  { kind: "line", x1: 32, y1: 16, x2: 32, y2: 28, role: "ground", width: 3 },
  { kind: "line", x1: 38, y1: 16, x2: 38, y2: 28, role: "ground", width: 3 },
];

/** A bed, seen from the side. */
export const bed: readonly Shape[] = [
  { kind: "rect", x: 6, y: 34, w: 52, h: 12, rx: 3, role: "body" },
  { kind: "rect", x: 6, y: 26, w: 16, h: 10, rx: 3, role: "accent" },
  { kind: "rect", x: 6, y: 46, w: 6, h: 12, rx: 2, role: "accent" },
  { kind: "rect", x: 52, y: 46, w: 6, h: 12, rx: 2, role: "accent" },
];

/** A plate with a fork and a knife, for eating. */
export const plateWithCutlery: readonly Shape[] = [
  { kind: "circle", cx: 32, cy: 34, r: 20, role: "body" },
  { kind: "circle", cx: 32, cy: 34, r: 12, role: "ground" },
  { kind: "line", x1: 9, y1: 4, x2: 9, y2: 20, role: "accent", width: 3 },
  { kind: "path", d: "M5 4 L13 4 M5 10 L13 10 M5 16 L13 16", role: "accent", width: 2.5 },
  { kind: "line", x1: 55, y1: 4, x2: 55, y2: 20, role: "accent", width: 3 },
  { kind: "path", d: "M51 4 L59 4 L55 18 Z", role: "accent" },
];

/** A bowl of food. */
export const bowl: readonly Shape[] = [
  {
    kind: "path",
    d: "M6 30 L58 30 C58 48 46 58 32 58 C18 58 6 48 6 30 Z",
    role: "body",
  },
  { kind: "rect", x: 2, y: 22, w: 60, h: 9, rx: 4, role: "accent" },
];

/** An apple, the everyday snack. */
export const apple: readonly Shape[] = [
  {
    kind: "path",
    d: "M32 22 C40 13 56 17 56 32 C56 49 43 60 32 60 C21 60 8 49 8 32 C8 17 24 13 32 22 Z",
    role: "accent",
  },
  { kind: "path", d: "M32 22 L32 10", role: "line", width: 3.5 },
  {
    kind: "path",
    d: "M33 12 C39 5 48 8 48 8 C48 15 41 18 33 12 Z",
    role: "body",
  },
];

/** A toilet, seen from the front. */
export const toilet: readonly Shape[] = [
  { kind: "rect", x: 12, y: 4, w: 40, h: 16, rx: 3, role: "body" },
  { kind: "rect", x: 46, y: 8, w: 10, h: 8, rx: 2, role: "ground" },
  { kind: "path", d: "M10 22 L54 22 L48 34 L16 34 Z", role: "accent" },
  { kind: "path", d: "M20 34 L44 34 L41 50 L23 50 Z", role: "body" },
  { kind: "rect", x: 10, y: 50, w: 44, h: 9, rx: 3, role: "body" },
];

/** Water with drops, for washing. */
export const waterDrops: readonly Shape[] = [
  {
    kind: "path",
    d: "M18 6 C25 16 29 23 29 29 C29 35 24 39 18 39 C12 39 7 35 7 29 C7 23 11 16 18 6 Z",
    role: "accent",
  },
  {
    kind: "path",
    d: "M46 18 C53 28 57 35 57 41 C57 47 52 51 46 51 C40 51 35 47 35 41 C35 35 39 28 46 18 Z",
    role: "body",
  },
];

/** Soap, a bar with bubbles. */
export const soap: readonly Shape[] = [
  { kind: "rect", x: 10, y: 30, w: 42, h: 22, rx: 9, role: "accent" },
  { kind: "circle", cx: 24, cy: 19, r: 8, role: "body" },
  { kind: "circle", cx: 42, cy: 14, r: 5.5, role: "body" },
];

/** A shirt, for the everyday clothing. */
export const shirt: readonly Shape[] = [
  {
    kind: "path",
    d: "M22 12 L30 8 L34 12 L38 8 L46 12 L56 24 L46 32 L46 56 L18 56 L18 32 L8 24 Z",
    role: "body",
  },
];

/** A washing machine with laundry in it. */
export const washingMachine: readonly Shape[] = [
  { kind: "rect", x: 8, y: 4, w: 48, h: 56, rx: 5, role: "body" },
  { kind: "circle", cx: 32, cy: 38, r: 16, role: "ground" },
  { kind: "circle", cx: 32, cy: 38, r: 9, role: "accent" },
  { kind: "circle", cx: 15, cy: 12, r: 3, role: "ground" },
  { kind: "rect", x: 24, y: 10, w: 22, h: 4, rx: 2, role: "ground" },
];

/** A basket of laundry. */
export const laundryBasket: readonly Shape[] = [
  {
    kind: "path",
    d: "M12 26 L52 26 L47 58 L17 58 Z",
    role: "body",
  },
  { kind: "rect", x: 8, y: 18, w: 48, h: 9, rx: 4, role: "accent" },
  { kind: "path", d: "M24 18 C24 8 40 8 40 18", role: "line", width: 3 },
];

/** A ball, for playing. */
export const ball: readonly Shape[] = [
  { kind: "circle", cx: 32, cy: 32, r: 26, role: "accent" },
  { kind: "path", d: "M32 6 L32 58 M6 32 L58 32", role: "line", width: 3.5 },
];

/** A house with a door, for the way outside. */
export const house: readonly Shape[] = [
  { kind: "path", d: "M2 34 L26 12 L50 34 Z", role: "accent" },
  { kind: "rect", x: 6, y: 34, w: 40, h: 26, rx: 3, role: "body" },
  { kind: "rect", x: 20, y: 42, w: 12, h: 18, rx: 2, role: "ground" },
];

/** The sun, for the weather outside. */
export const sun: readonly Shape[] = [
  { kind: "circle", cx: 32, cy: 32, r: 15, role: "accent" },
  { kind: "line", x1: 32, y1: 4, x2: 32, y2: 13, role: "solid", width: 4.5 },
  { kind: "line", x1: 32, y1: 51, x2: 32, y2: 60, role: "solid", width: 4.5 },
  { kind: "line", x1: 4, y1: 32, x2: 13, y2: 32, role: "solid", width: 4.5 },
  { kind: "line", x1: 51, y1: 32, x2: 60, y2: 32, role: "solid", width: 4.5 },
  { kind: "line", x1: 12, y1: 12, x2: 18, y2: 18, role: "solid", width: 4.5 },
  { kind: "line", x1: 46, y1: 46, x2: 52, y2: 52, role: "solid", width: 4.5 },
];

/** A pair of shoes, for going out. */
export const shoes: readonly Shape[] = [
  {
    kind: "path",
    d: "M4 44 L18 44 L22 26 L31 33 L37 42 L58 42 C62 42 62 50 58 50 L4 50 Z",
    role: "accent",
  },
];

/** A chair, for sitting down. */
export const chair: readonly Shape[] = [
  { kind: "rect", x: 12, y: 8, w: 9, h: 32, rx: 3, role: "body" },
  { kind: "rect", x: 12, y: 36, w: 34, h: 9, rx: 3, role: "accent" },
  { kind: "rect", x: 41, y: 45, w: 8, h: 15, rx: 2, role: "body" },
  { kind: "rect", x: 12, y: 45, w: 8, h: 15, rx: 2, role: "body" },
];

/** A mattress for lying down. */
export const mattress: readonly Shape[] = [
  { kind: "rect", x: 4, y: 26, w: 56, h: 16, rx: 6, role: "accent" },
  { kind: "rect", x: 4, y: 42, w: 6, h: 16, rx: 2, role: "body" },
  { kind: "rect", x: 54, y: 42, w: 6, h: 16, rx: 2, role: "body" },
];

/** A shirt on a hanger, for the clothes. */
export const clothesOnHanger: readonly Shape[] = [
  { kind: "path", d: "M32 4 L32 12", role: "line", width: 3 },
  { kind: "path", d: "M20 12 L44 12", role: "line", width: 3 },
  {
    kind: "path",
    d: "M22 12 L30 20 L32 16 L34 20 L42 12 L46 20 L40 24 L40 52 L24 52 L24 24 L18 20 Z",
    role: "accent",
  },
];

/** A towel, for drying. */
export const towel: readonly Shape[] = [
  { kind: "rect", x: 14, y: 8, w: 36, h: 48, rx: 4, role: "accent" },
  { kind: "rect", x: 14, y: 8, w: 36, h: 11, rx: 4, role: "body" },
];

/** A shower with the water running. */
export const shower: readonly Shape[] = [
  { kind: "path", d: "M6 4 L6 14 C6 20 12 22 18 22", role: "line", width: 5 },
  { kind: "path", d: "M16 22 L46 22 L40 34 L22 34 Z", role: "body" },
  { kind: "line", x1: 24, y1: 40, x2: 22, y2: 56, role: "accent", width: 4 },
  { kind: "line", x1: 32, y1: 40, x2: 32, y2: 58, role: "accent", width: 4 },
  { kind: "line", x1: 40, y1: 40, x2: 42, y2: 56, role: "accent", width: 4 },
];
