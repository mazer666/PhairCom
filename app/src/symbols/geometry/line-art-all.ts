/**
 * The line drawings of all motifs of the pilot (SYM-01, F-04, D-033).
 *
 * The module joins the motifs that work in every situation with the motifs of
 * the everyday life, so the proof sheet and the application read one set.
 */

import type { ConceptArt } from "./shapes.js";
import { CROSS_LINE_ART } from "./line-art.js";
import { SITUATION_LINE_ART } from "./line-art-situations.js";

/** Every motif of the pilot, drawn in the line drawing language. */
export const LINE_ART: readonly ConceptArt[] = [...CROSS_LINE_ART, ...SITUATION_LINE_ART];
