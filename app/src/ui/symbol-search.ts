/**
 * Search in the symbol catalog (SYM-01, SYM-03).
 *
 * One concept stays one result. The list shows what the catalog knows about
 * a concept, including the review status, because an unapproved concept must
 * not look like a delivered symbol.
 *
 * Every result shows the drawing of the concept and can be written into the
 * cell that is being edited. Writing a symbol changes the picture and the
 * text of the cell, never its place (EDU-01, COM-02).
 */

import { conceptLabel, conceptSpeechText, searchConcepts } from "../symbols/catalog.js";
import type { Concept, Locale, SymbolPack } from "../core/types.js";
import { symbolElement } from "./symbol-image.js";
import type { ArtworkStyle } from "../symbols/geometry/svg.js";

function describe(concept: Concept, locale: Locale): string {
  const parts = [conceptSpeechText(concept, locale)];
  if (concept.reviewStatus !== undefined) {
    parts.push(concept.reviewStatus);
  }
  if (concept.license !== undefined) {
    parts.push(concept.license);
  }
  return parts.join(" · ");
}

/** What the list tells the caller when a symbol is chosen. */
export interface SymbolChoice {
  /** The concept that was chosen. */
  concept: Concept;
}

/**
 * Draws the result of a search into the list.
 *
 * A result is a button, so it can be reached with the keyboard and chosen
 * without a pointer (ACC-01).
 */
export function renderSymbolResults(
  list: HTMLUListElement,
  pack: SymbolPack,
  query: string,
  locale: Locale,
  onChoose?: (choice: SymbolChoice) => void,
  style: ArtworkStyle = "fill",
  describeChange?: (concept: Concept) => string | null,
): void {
  list.replaceChildren();
  const trimmed = query.trim();
  if (trimmed === "") {
    return;
  }
  for (const concept of searchIn(pack, trimmed)) {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "symbol-result";
    button.dataset.conceptId = concept.id;
    const drawing = symbolElement(concept.id, style, 36);
    if (drawing !== undefined) {
      button.append(drawing);
    }
    const label = document.createElement("span");
    label.textContent = conceptLabel(concept, locale);
    const meta = document.createElement("span");
    meta.className = "symbol-meta";
    meta.textContent = " · " + describe(concept, locale);
    button.append(label, meta);
    const preview = describeChange?.(concept);
    if (preview !== undefined && preview !== null) {
      const note = document.createElement("span");
      note.className = "symbol-preview";
      note.textContent = preview;
      button.append(note);
    }
    if (onChoose !== undefined) {
      button.addEventListener("click", () => onChoose({ concept }));
    }
    item.append(button);
    list.append(item);
  }
}

/** The concepts that match the query; the search itself is pure. */
export function searchIn(pack: SymbolPack, query: string): Concept[] {
  return searchConcepts(pack, query);
}
