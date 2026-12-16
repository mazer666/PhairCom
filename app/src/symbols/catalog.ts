/**
 * Symbol catalogue of the pilot (SYM-01, SYM-03, SEC-01).
 *
 * Pure domain module: no platform API, no DOM, no network. Every function
 * works on the shared Concept and SymbolPack contract of core/types.ts,
 * never mutates its input and returns new arrays only.
 *
 * Rules implemented here:
 * - A search result is exactly one concept. Two different meanings never
 *   share a result, and a concept that matches on label and variant is
 *   returned once (SYM-03).
 * - A concept without a complete provenance entry is not part of the
 *   delivery inventory (F04-AC-01, SEC-01).
 * - One artwork reference describes one motif. A motif used for two meanings
 *   is ambiguous and is reported as such (SYM-03).
 */

import type { Concept, Locale, SymbolPack } from "../core/types.js";
import { labelOf, labelsOfConcept, speechOf } from "./locale-texts/index.js";

/** Provenance fields every delivered symbol has to carry (SEC-01, SYM-01). */
export const PROVENANCE_FIELDS = ["license", "provenance", "reviewStatus"] as const;
export type ProvenanceField = (typeof PROVENANCE_FIELDS)[number];

/** Review states of the shared concept contract. */
export type ReviewStatus = NonNullable<Concept["reviewStatus"]>;

/** One concept of a pack with the provenance fields that are still missing. */
export interface ProvenanceGap {
  conceptId: string;
  missingFields: ProvenanceField[];
}

/** One row of the delivery inventory (F04-AC-01). */
export interface InventoryEntry {
  id: string;
  author: string;
  source: string;
  license: string;
  version: string;
  reviewStatus: ReviewStatus | "missing";
}

/** The traceability values that travel inside the provenance field. */
export interface ProvenanceValues {
  author: string;
  source: string;
  version: string;
}

/**
 * The shared Concept contract has no separate author, source and version
 * fields, so the traceability values of F04-AC-01 travel inside the
 * provenance field as one "key=value; key=value" list. Keeping the encoding
 * in one place lets the inventory read them back without guessing.
 */
export function formatProvenance(values: ProvenanceValues): string {
  return `author=${values.author}; source=${values.source}; version=${values.version}`;
}

/** Reads the traceability values back; unknown keys are ignored. */
export function parseProvenance(provenance: string | undefined): ProvenanceValues {
  const values: ProvenanceValues = { author: "", source: "", version: "" };
  if (provenance === undefined) {
    return values;
  }
  for (const part of provenance.split(";")) {
    const separator = part.indexOf("=");
    if (separator < 0) {
      continue;
    }
    const key = part.slice(0, separator).trim().toLowerCase();
    const value = part.slice(separator + 1).trim();
    if (key === "author" || key === "source" || key === "version") {
      values[key] = value;
    }
  }
  return values;
}

/** Trailing sentence punctuation carries no meaning in a search term. */
const TRAILING_PUNCTUATION = /[?!.]+$/;

/** Lower case, trimmed and without sentence punctuation, so "Kann ich?" and "kann ich" are one term. */
export function normalizeTerm(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ")
    .replace(TRAILING_PUNCTUATION, "")
    .trim();
}

/** A query of at least this length may match a term by its beginning. */
const PREFIX_MIN_LENGTH = 3;

/** One term matches when it is the same term or when it starts with the query. */
function termMatches(term: string, needle: string): boolean {
  if (term === needle) {
    return true;
  }
  return needle.length >= PREFIX_MIN_LENGTH && term.startsWith(needle);
}

/**
 * The terms of a concept: its own label, the agreed search variants and the
 * names of the concept in the other languages; the speech text is not a
 * search field.
 *
 * A person searches with a word of their own language, so a concept is found
 * with the name it carries in any language of the product (LAN-01).
 */
function conceptTerms(concept: Concept): string[] {
  const terms = [normalizeTerm(concept.label)];
  for (const variant of concept.searchVariants ?? []) {
    terms.push(normalizeTerm(variant));
  }
  for (const name of labelsOfConcept(concept.id)) {
    terms.push(normalizeTerm(name));
  }
  return terms.filter((term) => term !== "");
}

/**
 * The name of a concept in a language.
 *
 * A language without a name for the concept falls back to the name of the
 * concept itself, so a result is never nameless (F-03).
 */
export function conceptLabel(concept: Concept, locale: Locale): string {
  return labelOf(concept.id, locale, concept.label);
}

/**
 * The spoken text of a concept in a language.
 *
 * A language without a sentence for the concept falls back to the sentence
 * of the concept itself, so a symbol always has something to say (F-03).
 */
export function conceptSpeechText(concept: Concept, locale: Locale): string {
  return speechOf(concept.id, locale, concept.speechText ?? concept.label);
}

/**
 * Searches the label and the agreed search variants of a pack, ignoring the
 * case. The result holds every matching concept exactly once, so one concept
 * stays one search result (SYM-03).
 */
export function searchConcepts(pack: SymbolPack, query: string): Concept[] {
  const needle = normalizeTerm(query);
  if (needle === "") {
    return [];
  }
  const results: Concept[] = [];
  const seen = new Set<string>();
  for (const concept of pack.concepts) {
    if (seen.has(concept.id)) {
      continue;
    }
    if (!conceptTerms(concept).some((term) => termMatches(term, needle))) {
      continue;
    }
    seen.add(concept.id);
    results.push(concept);
  }
  return results;
}

/** Groups the concepts of a pack that carry the same label. */
export function findDuplicateLabels(pack: SymbolPack): Concept[][] {
  const groups = new Map<string, Concept[]>();
  for (const concept of pack.concepts) {
    const key = normalizeTerm(concept.label);
    if (key === "") {
      continue;
    }
    const group = groups.get(key);
    if (group === undefined) {
      groups.set(key, [concept]);
    } else {
      group.push(concept);
    }
  }
  return [...groups.values()].filter((group) => group.length > 1);
}

/**
 * Groups the concepts that use the same artwork. A concept without artwork
 * is not part of a group: the artwork question is still open, so a missing
 * artwork must not be reported as an ambiguous motif.
 */
export function findAmbiguousMotifs(concepts: readonly Concept[]): Concept[][] {
  const groups = new Map<string, Concept[]>();
  for (const concept of concepts) {
    const artwork = concept.artwork;
    if (artwork === undefined || artwork.id === "") {
      continue;
    }
    const group = groups.get(artwork.id);
    if (group === undefined) {
      groups.set(artwork.id, [concept]);
    } else {
      group.push(concept);
    }
  }
  return [...groups.values()].filter((group) => group.length > 1);
}

/**
 * Groups the concepts that would answer the same search term with two
 * meanings. Both labels and agreed search variants are checked, because a
 * shared variant is the same collision as a shared label (SYM-03).
 */
export function findSharedSearchTerms(pack: SymbolPack): Concept[][] {
  const groups = new Map<string, Concept[]>();
  for (const concept of pack.concepts) {
    const terms = new Set(conceptTerms(concept));
    for (const term of terms) {
      const group = groups.get(term);
      if (group === undefined) {
        groups.set(term, [concept]);
      } else if (!group.some((entry) => entry.id === concept.id)) {
        group.push(concept);
      }
    }
  }
  return [...groups.values()].filter((group) => group.length > 1);
}

/** Every concept of a pack whose license, provenance or review status is missing. */
export function missingProvenance(pack: SymbolPack): ProvenanceGap[] {
  const gaps: ProvenanceGap[] = [];
  for (const concept of pack.concepts) {
    const missing = PROVENANCE_FIELDS.filter((field) => !concept[field]);
    if (missing.length > 0) {
      gaps.push({ conceptId: concept.id, missingFields: [...missing] });
    }
  }
  return gaps;
}

/**
 * The delivery inventory of a pack with the fields the acceptance text
 * demands (F04-AC-01). A concept without its own version inherits the
 * version of the pack, so no row is left without a version.
 */
export function inventoryConcepts(pack: SymbolPack): InventoryEntry[] {
  return pack.concepts.map((concept) => {
    const values = parseProvenance(concept.provenance);
    return {
      id: concept.id,
      author: values.author,
      source: values.source,
      license: concept.license ?? "",
      version: values.version !== "" ? values.version : pack.version,
      reviewStatus: concept.reviewStatus ?? "missing",
    };
  });
}
