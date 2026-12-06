/**
 * The content boundary of the local exchange format (SEC-01).
 *
 * A package that carries active content or an external reference is not a
 * valid package, so the boundary belongs to the format and not only to the
 * reader.
 */

import { isRecord } from "./format-json.js";

/**
 * The patterns of active and external content.
 *
 * The repetitions are bounded on purpose: an unbounded repetition of a
 * character class before a fixed text needs the engine to try every start
 * place again and again, and a package with a long text field would freeze
 * the application (INT-03). A scheme of more than 24 characters is not a
 * scheme, so nothing is lost by the bound.
 */
const ACTIVE_CONTENT_PATTERNS: readonly { pattern: RegExp; label: string }[] = [
  { pattern: /(?:^|[^a-z0-9+.-])[a-z][a-z0-9+.-]{0,24}:\/\//i, label: "eine externe Adresse" },
  { pattern: /^(?:https?|ftp|ftps|file|blob|ws|wss|data):/i, label: "eine externe Adresse" },
  { pattern: /^javascript:/i, label: "aktiven Inhalt" },
  { pattern: /<\s*(?:script|iframe|object|embed|link|img)\b/i, label: "aktiven Inhalt" },
  { pattern: /\son[a-z]{3,30}\s*=/i, label: "aktiven Inhalt" },
];

/** A field of the package that carries active or external content. */
export interface ContentViolation {
  path: string;
  label: string;
}

/** Collect every string of the package together with its field path. */
function collectStrings(value: unknown, path: string, found: { path: string; text: string }[]): void {
  if (typeof value === "string") {
    found.push({ path, text: value });
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((entry, index) => collectStrings(entry, `${path}[${index}]`, found));
    return;
  }
  if (isRecord(value)) {
    for (const key of Object.keys(value)) {
      collectStrings(value[key], `${path}.${key}`, found);
    }
  }
}

/**
 * Find the fields of a package that carry active content or an external
 * reference. The content boundary is part of the format, so a package that
 * breaks it is not a valid package (SEC-01).
 */
export function findActiveContent(envelope: unknown): ContentViolation[] {
  const found: { path: string; text: string }[] = [];
  collectStrings(envelope, "envelope", found);
  const violations: ContentViolation[] = [];
  for (const entry of found) {
    for (const rule of ACTIVE_CONTENT_PATTERNS) {
      if (rule.pattern.test(entry.text)) {
        violations.push({ path: entry.path, label: rule.label });
        break;
      }
    }
  }
  return violations;
}
