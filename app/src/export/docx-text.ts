/**
 * The text helpers of the DOCX export (EDU-03).
 *
 * XML 1.0 does not allow every character, and five characters carry a
 * meaning inside a text or inside an attribute. Both modules that write
 * markup use these helpers, so a broken character can never reach a
 * document.
 */

/** Removes code points that XML 1.0 does not allow, so Word never sees broken text. */
export function sanitizeXmlText(text: string): string {
  let out = "";
  for (const character of text) {
    const code = character.codePointAt(0) ?? 0;
    if (code === 0x9 || code === 0xa || code === 0xd) {
      out += character;
      continue;
    }
    if (code < 0x20 || code === 0xfffe || code === 0xffff) {
      continue;
    }
    if (code >= 0xd800 && code <= 0xdfff) {
      continue; // lone surrogate
    }
    out += character;
  }
  return out;
}

/** Escapes the five characters that carry a meaning in XML. */
export function escapeXml(text: string): string {
  return sanitizeXmlText(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

import type { RoutineStep } from "../core/types.js";

/**
 * Text of one step, including the symbol reference when the step carries one.
 *
 * The reference names the variant of the drawing and its version, so the
 * document says which picture it shows (F-04).
 */
export function stepText(step: RoutineStep): string {
  if (step.artwork === undefined) {
    return step.text;
  }
  return step.text + " (Symbol: " + step.artwork.id + ", version " + step.artwork.version + ")";
}

/** Shown instead of an empty body when a routine has no steps. */
export const NO_STEPS_NOTICE = "This routine has no steps.";
