/**
 * Public surface of the symbol catalogue (SYM-01, SYM-03, SEC-01).
 *
 * The module is pure and platform free: callers use one import path and
 * never reach into the files behind it.
 */

export {
  PROVENANCE_FIELDS,
  findAmbiguousMotifs,
  findDuplicateLabels,
  findSharedSearchTerms,
  formatProvenance,
  inventoryConcepts,
  missingProvenance,
  normalizeTerm,
  parseProvenance,
  searchConcepts,
} from "./catalog.js";
export type {
  InventoryEntry,
  ProvenanceField,
  ProvenanceGap,
  ProvenanceValues,
  ReviewStatus,
} from "./catalog.js";

export {
  AGREED_SEARCH_TARGETS,
  CROSS_CONTEXT_COUNT,
  CROSS_CONTEXT_SEEDS,
  SITUATION_COUNT,
  SITUATION_SEEDS,
  STARTER_AUTHOR,
  STARTER_CONTENT_LICENSE,
  STARTER_PACK_ID,
  STARTER_PACK_LOCALE,
  STARTER_PACK_VERSION,
  STARTER_SOURCE,
  starterPack,
} from "./starter-pack.js";
export type { ConceptSeed } from "./starter-pack.js";

export {
  ARTWORK_AUTHOR,
  ARTWORK_ENTRIES,
  ARTWORK_ID_PREFIX,
  ARTWORK_LICENSE,
  ARTWORK_REVIEW_STATUS,
  ARTWORK_SOURCE,
  ARTWORK_VERSION,
  artworkOf,
  conceptOfVariant,
  conceptSvg,
  conceptsWithArtwork,
  styleOfVariant,
  variantId,
  variantOf,
} from "./artwork.js";
export type { ArtworkEntry, ArtworkVariant } from "./artwork.js";

export {
  ACCENT_COLOR,
  ARTWORK_STYLES,
  BODY_COLOR,
  GROUND_COLOR,
  INK_COLOR,
  artworkMarkup,
  artworkSvg,
} from "./geometry/svg.js";
export type { ArtworkStyle } from "./geometry/svg.js";

export { PNG_SIZE, SYMBOL_FORMATS, motifDocument, pngFileName } from "./geometry/png.js";
export type { SymbolFormat } from "./geometry/png.js";

export { CONCEPT_ART } from "./geometry/concepts.js";
export { VIEW_BOX_SIZE, place } from "./geometry/shapes.js";
export type { ConceptArt, Shape, ShapeRole } from "./geometry/shapes.js";
