/**
 * The interface language of the browser profile (LAN-01).
 *
 * The module writes the texts of the catalogue into the page. The page marks
 * its translatable parts with a data attribute, so the markup stays the one
 * place that says which text belongs where:
 *
 * - `data-i18n` names the text of an element.
 * - `data-i18n-aria` names the accessible name of an element.
 * - `data-i18n-placeholder` names the placeholder of a field.
 *
 * The interface language, the content language and the voice are separate
 * settings: changing the interface language never rewrites a label of a tile
 * or a step of a routine (LAN-01).
 *
 * Plain DOM work: no network, no storage, no runtime dependency.
 */

import { text } from "./texts.js";
import type { TextKey } from "./texts.js";

/** The attribute that names the text of an element. */
export const TEXT_ATTRIBUTE = "data-i18n";
/** The attribute that names the accessible name of an element. */
export const ARIA_ATTRIBUTE = "data-i18n-aria";
/** The attribute that names the placeholder of a field. */
export const PLACEHOLDER_ATTRIBUTE = "data-i18n-placeholder";

/** The part of an element that carries a text. */
type TextTarget = "text" | "aria" | "placeholder";

/** The attribute that belongs to a part of an element. */
function attributeOf(target: TextTarget): string {
  if (target === "aria") {
    return ARIA_ATTRIBUTE;
  }
  if (target === "placeholder") {
    return PLACEHOLDER_ATTRIBUTE;
  }
  return TEXT_ATTRIBUTE;
}

/**
 * Writes one text into one part of an element.
 *
 * An unknown key leaves the element alone, so a typo in the markup never
 * empties a label of the interface.
 */
function applyTo(element: Element, target: TextTarget, locale: string): void {
  const key = element.getAttribute(attributeOf(target));
  if (key === null) {
    return;
  }
  const value = text(key as TextKey, locale);
  if (value === undefined || value.trim() === "") {
    return;
  }
  if (target === "aria") {
    element.setAttribute("aria-label", value);
    return;
  }
  if (target === "placeholder") {
    element.setAttribute("placeholder", value);
    return;
  }
  element.textContent = value;
}

/** Writes the texts of the catalogue into the given part of the page. */
function applyAll(root: ParentNode, target: TextTarget, locale: string): void {
  const selector = "[" + attributeOf(target) + "]";
  for (const element of root.querySelectorAll(selector)) {
    applyTo(element, target, locale);
  }
}

/**
 * Writes the texts of the catalogue into the page.
 *
 * The page is only changed in the parts that carry an attribute, so the
 * content of a tile or a step is never touched (LAN-01).
 */
export function applyInterfaceLanguage(root: ParentNode, locale: string): void {
  applyAll(root, "text", locale);
  applyAll(root, "aria", locale);
  applyAll(root, "placeholder", locale);
}
