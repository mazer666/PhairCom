/**
 * The registry of the symbol artwork (SYM-01, F-04, SEC-01).
 *
 * Every concept of the pilot has one artwork with two variants: style A
 * ("ruhige Farbflächen") and style B ("Strichzeichnung"). The variants are
 * alternatives of the same meaning, not two meanings, so one concept stays
 * one search result (SYM-03). Both variants come from the same drawing of
 * the line drawing language (D-034).
 *
 * The registry is the only place that knows which variant belongs to which
 * concept. It carries the stable id, the version, the licence, the
 * provenance and the review state of every variant, so the inventory can be
 * written from it (F04-AC-01).
 *
 * Pure module: no DOM, no storage, no network.
 */

import { CONCEPT_ART } from "./geometry/concepts.js";
import type { ConceptArt } from "./geometry/shapes.js";
import { ARTWORK_STYLES, artworkSvg } from "./geometry/svg.js";
import type { ArtworkStyle } from "./geometry/svg.js";

/** The id prefix of the artwork of the pilot. */
export const ARTWORK_ID_PREFIX = "art.phaircom";

/** The version of the artwork of the pilot. */
export const ARTWORK_VERSION = "2.0.0";

/** The author of the original artwork. */
export const ARTWORK_AUTHOR = "PhairCom project team";

/** The source of the original artwork. */
export const ARTWORK_SOURCE = "PhairCom original symbol artwork";

/** The licence of the original artwork (D-003). */
export const ARTWORK_LICENSE = "CC BY 4.0";

/** The review state of the artwork; no person has checked it yet (F-04). */
export const ARTWORK_REVIEW_STATUS = "draft";

/** One variant of the artwork of a concept. */
export interface ArtworkVariant {
  /** The stable id of the variant; it never changes (SYM-03). */
  id: string;
  /** The version of the variant. */
  version: string;
  /** The concept the variant belongs to. */
  conceptId: string;
  /** The style of the variant. */
  style: ArtworkStyle;
  /** The licence of the variant. */
  license: string;
  /** The provenance of the variant: author, source and version. */
  provenance: string;
  /** The review state of the variant. */
  reviewStatus: string;
}

/** The artwork of one concept with all its variants. */
export interface ArtworkEntry {
  /** The concept the artwork belongs to. */
  conceptId: string;
  /** The variants of the artwork, in the order of the styles. */
  variants: readonly ArtworkVariant[];
}

/** The id of one variant. */
export function variantId(conceptId: string, style: ArtworkStyle): string {
  return `${ARTWORK_ID_PREFIX}.${conceptId}.${style}`;
}

/** The provenance of one variant. */
function provenanceOf(): string {
  return `author=${ARTWORK_AUTHOR}; source=${ARTWORK_SOURCE}; version=${ARTWORK_VERSION}`;
}

/** The variants of one concept. */
function variantsOf(art: ConceptArt): ArtworkVariant[] {
  return ARTWORK_STYLES.map((style) => ({
    id: variantId(art.id, style),
    version: ARTWORK_VERSION,
    conceptId: art.id,
    style,
    license: ARTWORK_LICENSE,
    provenance: provenanceOf(),
    reviewStatus: ARTWORK_REVIEW_STATUS,
  }));
}

/** Every concept of the pilot with its artwork variants. */
export const ARTWORK_ENTRIES: readonly ArtworkEntry[] = CONCEPT_ART.map((art) => ({
  conceptId: art.id,
  variants: variantsOf(art),
}));

/**
 * The concept of a variant id, or undefined when the id names no concept.
 *
 * A variant id names the concept and the style of one drawing, for example
 * "art.phaircom.cross.nein.fill". The cell of a board only carries that id,
 * so the concept is read back from it (SYM-01).
 */
export function conceptOfVariant(id: string): string | undefined {
  const prefix = ARTWORK_ID_PREFIX + ".";
  if (!id.startsWith(prefix)) {
    return undefined;
  }
  const rest = id.slice(prefix.length);
  const cut = rest.lastIndexOf(".");
  if (cut <= 0) {
    return undefined;
  }
  const concept = rest.slice(0, cut);
  return artworkOf(concept) === undefined ? undefined : concept;
}

/** The style of a variant id, or undefined when the id names no style. */
export function styleOfVariant(id: string): ArtworkStyle | undefined {
  const cut = id.lastIndexOf(".");
  if (cut <= 0) {
    return undefined;
  }
  const style = id.slice(cut + 1);
  const found = ARTWORK_STYLES.find((entry) => entry === style);
  return found;
}

/** The artwork of one concept, or undefined when the concept has none. */
export function artworkOf(conceptId: string): ArtworkEntry | undefined {
  return ARTWORK_ENTRIES.find((entry) => entry.conceptId === conceptId);
}

/** The variant of one concept in one style. */
export function variantOf(
  conceptId: string,
  style: ArtworkStyle,
): ArtworkVariant | undefined {
  return artworkOf(conceptId)?.variants.find((variant) => variant.style === style);
}

/**
 * The SVG document of one concept in one style.
 *
 * The title carries the name of the concept, so a screen reader and a
 * printing program both know what the picture means (ACC-01).
 */
export function conceptSvg(
  conceptId: string,
  style: ArtworkStyle,
  title: string,
  size = 64,
): string | undefined {
  const art = CONCEPT_ART.find((entry) => entry.id === conceptId);
  if (art === undefined) {
    return undefined;
  }
  return artworkSvg(art.shapes, style, title, size);
}

/** The concepts that have an artwork. */
export function conceptsWithArtwork(): string[] {
  return ARTWORK_ENTRIES.map((entry) => entry.conceptId);
}
