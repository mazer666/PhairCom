/**
 * The line drawing language of the symbols (SYM-01, F-04, D-033).
 *
 * The owner does not like the geometric motifs of the pilot and wants symbols
 * in the manner of a well known symbol set. The artwork of that set is
 * licensed, so nothing of it is copied: the drawings stay original work of
 * this project (D-003). What is taken over is the visual language:
 *
 * - black line drawing on white, one stroke weight, round ends,
 * - organic curves instead of perfect circles and rectangles,
 * - people as line figures with a clear silhouette,
 * - every motif drawn as an action instead of a geometric sign.
 *
 * The areas of a motif (head, trunk, palm, heart) are closed contours with
 * the role "body" or "accent", so the renderer can fill them for the flat
 * style and leave them open for the line style. The open strokes (arms,
 * motion lines, details of a face) carry the role "line".
 *
 * The shapes are plain data: no DOM, no storage, no network.
 */

import type { ConceptArt } from "./shapes.js";
import { place } from "./shapes.js";
import {
  area,
  arrowDown,
  arrowRight,
  bodyAt,
  contour,
  eyesAt,
  heartAt,
  headAt,
  helpingHands,
  openHand,
  pointingHand,
  stopHand,
  stroke,
  thumbDown,
  thumbUp,
} from "./line-parts.js";

/** The drawings of the motifs that work in every situation. */
export const CROSS_LINE_ART: readonly ConceptArt[] = [
  {
    id: "cross.ja",
    shapes: [contour("M11 33 C16 43 21 49 26 51 C33 40 42 25 53 13")],
  },
  {
    id: "cross.nein",
    shapes: [contour("M13 13 C22 21 40 40 51 51"), contour("M51 13 C42 21 24 40 13 51")],
  },
  { id: "cross.danke", shapes: heartAt(32, 22, 1) },
  { id: "cross.bitte", shapes: [...openHand] },
  { id: "cross.hilfe", shapes: [...helpingHands] },
  { id: "cross.stopp", shapes: [...stopHand] },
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
      area("M32 8 C47 8 57 19 57 32 C57 46 46 56 32 56 C18 56 8 46 8 32 C8 19 18 8 32 8 Z"),
      contour("M20 31 C24 39 28 43 32 45 C38 35 44 25 49 21"),
    ],
  },
  { id: "cross.weiter", shapes: [...arrowRight] },
  { id: "cross.spaeter", shapes: [...arrowDown] },
  {
    id: "cross.noch-einmal",
    shapes: [
      contour("M54 26 C47 12 29 7 18 17 C10 24 11 40 22 45"),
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
  { id: "cross.kann-ich", shapes: [...pointingHand] },
  { id: "cross.gut", shapes: [...thumbUp] },
  { id: "cross.nicht-gut", shapes: [...thumbDown] },
  {
    id: "cross.gleich",
    shapes: [
      area(
        "M35 6 C30 16 24 22 19 27 C26 29 32 31 35 38 C38 46 40 52 40 58 "
        + "C46 46 48 34 45 22 C43 32 40 24 35 6 Z",
        "accent",
      ),
    ],
  },
  {
    id: "cross.geschafft",
    shapes: [
      area(
        "M32 7 L38 23 L55 25 L42 36 L46 54 L32 44 L17 54 L22 36 L8 25 L26 23 Z",
        "accent",
      ),
    ],
  },
  {
    id: "cross.allein",
    shapes: [
      ...headAt(32, 13, 8),
      ...eyesAt(32, 13, 3),
      ...bodyAt(32, 25, 10),
      stroke("M22 32 L10 42", 2.6),
      stroke("M42 32 L54 42", 2.6),
    ],
  },
  {
    id: "cross.zusammen",
    shapes: [
      ...headAt(20, 13, 7),
      ...eyesAt(20, 13, 2.6),
      ...bodyAt(20, 23, 8, 58),
      ...headAt(44, 15, 7),
      ...eyesAt(44, 15, 2.6),
      ...bodyAt(44, 25, 8, 58),
      stroke("M28 34 C31 30 33 30 36 34", 2.6),
    ],
  },
  {
    id: "cross.weiss-nicht",
    shapes: [
      ...headAt(32, 24, 15),
      ...eyesAt(32, 22, 5),
      stroke("M22 33 C26 29 30 37 34 33 C38 29 42 37 44 33", 2.4),
      stroke("M24 12 C28 9 36 9 40 12", 2.2),
    ],
  },
  {
    id: "cross.nicht-verstanden",
    shapes: [
      ...headAt(24, 26, 14),
      ...eyesAt(24, 24, 5),
      stroke("M18 34 C22 31 26 37 30 34", 2.4),
      area("M46 16 C42 16 39 19 39 23 C39 27 42 30 46 34 C50 30 53 27 53 23 C53 19 50 16 46 16 Z", "accent"),
      stroke("M43 40 C43 44 46 45 49 45", 2.2),
      stroke("M46 48 C45 49 45 50 46 50", 2.2),
    ],
  },
  {
    id: "cross.ruhe",
    shapes: [
      ...headAt(32, 26, 15),
      stroke("M23 24 C26 27 29 27 32 24", 2.2),
      stroke("M34 24 C37 27 40 27 43 24", 2.2),
      stroke("M26 35 C29 37 35 37 38 35", 2.4),
      stroke("M50 8 L56 14 L50 20 L56 26", 2.2),
    ],
  },
  {
    id: "cross.mehr-zeit",
    shapes: [
      area("M32 10 C44 10 52 19 52 30 C52 42 43 51 31 51 C19 51 11 42 11 30 C11 19 20 10 32 10 Z"),
      stroke("M32 17 L32 30 L41 35", 2.4),
      stroke("M40 8 L40 20", 2.6),
      stroke("M34 14 L46 14", 2.6),
    ],
  },
];
