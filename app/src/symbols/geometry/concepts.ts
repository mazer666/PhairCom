/**
 * The motifs of the 48 concepts of the pilot (SYM-01, F-04, D-034).
 *
 * Every concept is drawn in the line drawing language: black line drawing on
 * white, one stroke weight, organic curves instead of perfect circles and
 * rectangles, people as line figures with a clear silhouette, and every
 * motif drawn as an action instead of a geometric sign.
 *
 * The closed areas of a motif carry the role "body" or "accent", so the flat
 * style fills them and the line style leaves them open. Both styles show the
 * same picture.
 *
 * Every concept has its own picture. Two meanings never share one, because a
 * motif that is used for two meanings is ambiguous and is not delivered
 * (SYM-03).
 *
 * The motifs are plain data. A concept keeps its id, so the artwork can be
 * revised without changing the concept (F-04, SYM-03).
 */

import type { ConceptArt } from "./shapes.js";
import { LINE_ART } from "./line-art-all.js";

/** Every motif of the pilot. */
export const CONCEPT_ART: readonly ConceptArt[] = LINE_ART;
