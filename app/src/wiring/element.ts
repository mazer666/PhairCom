/**
 * The element of the page, or an error when it is missing.
 *
 * A part of the wiring that is missing is a mistake in the page, not a
 * condition of the data, so the name of the element is part of the error.
 */

export function element<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (found === null) {
    throw new Error("missing element " + id);
  }
  return found as T;
}
