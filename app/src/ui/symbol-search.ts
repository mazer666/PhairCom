/**
 * Search in the symbol catalog (SYM-01, SYM-03).
 *
 * One concept stays one result. The list shows what the catalog knows about
 * a concept, including the review status, because an unapproved concept must
 * not look like a delivered symbol.
 */

import { searchConcepts } from "../symbols/catalog.js";
import type { Concept, SymbolPack } from "../core/types.js";

function describe(concept: Concept): string {
  const parts = [concept.speechText ?? concept.label];
  if (concept.reviewStatus !== undefined) {
    parts.push(concept.reviewStatus);
  }
  if (concept.license !== undefined) {
    parts.push(concept.license);
  }
  return parts.join(" · ");
}

/** Draws the result of a search into the list. */
export function renderSymbolResults(list: HTMLUListElement, pack: SymbolPack, query: string): void {
  list.replaceChildren();
  const trimmed = query.trim();
  if (trimmed === "") {
    return;
  }
  for (const concept of searchIn(pack, trimmed)) {
    const item = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = concept.label;
    const meta = document.createElement("span");
    meta.className = "symbol-meta";
    meta.textContent = " · " + describe(concept);
    item.append(label, meta);
    list.append(item);
  }
}

/** The concepts that match the query; the search itself is pure. */
export function searchIn(pack: SymbolPack, query: string): Concept[] {
  return searchConcepts(pack, query);
}
