/**
 * Local exchange format for boards, routines and symbol packs.
 *
 * The envelope is plain JSON, so a package can be stored, inspected and
 * exchanged without any platform dependency (INT-01). Domain objects are
 * copied unchanged, so a round trip preserves layout, slot ids, symbol
 * references and provenance. The field tables at the end of this file are the
 * single description of the format; the documentation is generated from them.
 */

import { LOCALES, NATIVE_FORMAT_ID, NATIVE_FORMAT_VERSION } from "../core/types.js";
import { LIFECYCLES } from "../core/types.js";
import type { Board, Routine, SymbolPack } from "../core/types.js";

/** Payload kinds of the local exchange format. */
export const NATIVE_PACKAGE_KINDS = ["board", "routine", "pack"] as const;
export type NativePackageKind = (typeof NATIVE_PACKAGE_KINDS)[number];

export interface NativeEnvelopeBase {
  /** Format identifier, always "phaircom.native" for packages of this version. */
  format: string;
  /** Format version, currently 1. */
  version: number;
  /** Optional ISO 8601 creation time of the package. */
  timestamp?: string;
}

/** A package is an envelope plus exactly one typed payload. */
export type NativeEnvelope =
  | (NativeEnvelopeBase & { kind: "board"; payload: Board })
  | (NativeEnvelopeBase & { kind: "routine"; payload: Routine })
  | (NativeEnvelopeBase & { kind: "pack"; payload: SymbolPack });

export type ReadFailureCode =
  | "NOT_JSON"
  | "NOT_AN_OBJECT"
  | "MISSING_FIELD"
  | "MALFORMED_STRUCTURE"
  | "UNKNOWN_KIND"
  | "UNKNOWN_FORMAT"
  | "UNSUPPORTED_VERSION";

export type ReadResult =
  | { ok: true; envelope: NativeEnvelope }
  | { ok: false; code: ReadFailureCode; reason: string };

export interface ExportOptions {
  /** ISO 8601 creation time written into the envelope. */
  timestamp?: string;
}

/** Field description of the envelope, used to generate the format documentation. */
export interface NativeFormatField {
  name: string;
  type: string;
  required: boolean;
  description: string;
}

export const NATIVE_FORMAT_FIELDS: readonly NativeFormatField[] = [
  { name: "format", type: "string", required: true, description: "Format identifier, always \"phaircom.native\"." },
  { name: "version", type: "number", required: true, description: "Format version, currently 1. A higher version is not supported." },
  { name: "kind", type: "\"board\" | \"routine\" | \"pack\"", required: true, description: "Type of the payload in this package." },
  { name: "timestamp", type: "string (ISO 8601)", required: false, description: "Optional creation time of the package." },
  { name: "payload", type: "Board | Routine | SymbolPack", required: true, description: "Domain object of the package, copied without changes." },
];

/**
 * Format documentation generated from NATIVE_FORMAT_FIELDS so that the
 * documented fields cannot drift away from the code (INT-01).
 */
export const NATIVE_FORMAT_DOCUMENTATION: string = buildFormatDocumentation();

function buildFormatDocumentation(): string {
  const rows = NATIVE_FORMAT_FIELDS.map(
    (field) => `| \`${field.name}\` | ${field.type} | ${field.required ? "yes" : "no"} | ${field.description} |`,
  );
  const head = [
    "PhairCom native exchange format",
    "",
    "A package is a JSON object with the envelope fields below.",
    "The payload holds one domain object and is never rewritten by the format.",
    "",
    "| Field | Type | Required | Meaning |",
    "| --- | --- | --- | --- |",
  ];
  return [...head, ...rows, ""].join("\n");
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Deep copy that keeps optional properties with an undefined value, so that a
 * round trip reproduces the exported object exactly.
 */
function cloneValue<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((entry) => cloneValue(entry)) as unknown as T;
  }
  if (isRecord(value)) {
    const copy: Record<string, unknown> = {};
    for (const key of Object.keys(value)) {
      copy[key] = cloneValue((value as Record<string, unknown>)[key]);
    }
    return copy as unknown as T;
  }
  return value;
}

function envelopeBase(options: ExportOptions): NativeEnvelopeBase {
  const base: NativeEnvelopeBase = { format: NATIVE_FORMAT_ID, version: NATIVE_FORMAT_VERSION };
  if (options.timestamp !== undefined) {
    base.timestamp = options.timestamp;
  }
  return base;
}

/** Export a board as a package envelope. */
export function exportBoard(board: Board, options: ExportOptions = {}): NativeEnvelope {
  return { ...envelopeBase(options), kind: "board", payload: cloneValue(board) };
}

/** Export a routine as a package envelope. */
export function exportRoutine(routine: Routine, options: ExportOptions = {}): NativeEnvelope {
  return { ...envelopeBase(options), kind: "routine", payload: cloneValue(routine) };
}

/** Export a symbol pack as a package envelope. */
export function exportPack(pack: SymbolPack, options: ExportOptions = {}): NativeEnvelope {
  return { ...envelopeBase(options), kind: "pack", payload: cloneValue(pack) };
}

/** Serialize an envelope to the text written to disk. */
export function serializePackage(envelope: NativeEnvelope): string {
  return JSON.stringify(envelope, null, 2);
}

function failure(code: ReadFailureCode, reason: string): ReadResult {
  return { ok: false, code, reason };
}

/**
 * Read a package string. Malformed input never throws; the caller receives a
 * stated reason instead (INT-01, INT-03).
 */
export function readPackage(text: string): ReadResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text) as unknown;
  } catch {
    return failure("NOT_JSON", "Die Datei ist keine gültige JSON-Datei.");
  }
  if (!isRecord(parsed)) {
    return failure("NOT_AN_OBJECT", "Die Datei enthält kein JSON-Objekt.");
  }
  if (typeof parsed.format !== "string") return failure("MISSING_FIELD", "Das Feld \"format\" fehlt oder ist keine Zeichenkette.");
  if (parsed.format !== NATIVE_FORMAT_ID) {
    return failure("UNKNOWN_FORMAT", `Die Formatkennung "${parsed.format}" ist unbekannt.`);
  }
  if (typeof parsed.version !== "number" || !Number.isFinite(parsed.version)) return failure("MISSING_FIELD", "Das Feld \"version\" fehlt oder ist keine Zahl.");
  if (parsed.version !== NATIVE_FORMAT_VERSION) {
    return failure("UNSUPPORTED_VERSION", `Die Version ${parsed.version} wird nicht unterstützt.`);
  }
  const kind = parsed.kind;
  if (typeof kind !== "string" || !(NATIVE_PACKAGE_KINDS as readonly string[]).includes(kind)) {
    return failure("UNKNOWN_KIND", "Das Feld \"kind\" nennt keine bekannte Art von Inhalt.");
  }
  if (parsed.timestamp !== undefined && typeof parsed.timestamp !== "string") {
    return failure("MALFORMED_STRUCTURE", "Das Feld \"timestamp\" ist keine Zeichenkette.");
  }
  if (!isRecord(parsed.payload)) {
    return failure("MALFORMED_STRUCTURE", "Das Feld \"payload\" fehlt oder ist kein Objekt.");
  }
  return { ok: true, envelope: parsed as unknown as NativeEnvelope };
}
/** Type of a payload field. */
export type FieldType = "string" | "number" | "boolean" | "array" | "object";

/** Field description: type, mandatory flag and, where relevant, allowed values. */
export type FieldSpec = readonly [type: FieldType, required: boolean, allowed?: readonly string[]];
export const ARTWORK_FIELDS: Record<string, FieldSpec> = {
  id: ["string", true], version: ["string", true],
};
export const POSITION_FIELDS: Record<string, FieldSpec> = {
  row: ["number", true], column: ["number", true],
};
export const TILE_FIELDS: Record<string, FieldSpec> = {
  id: ["string", true], label: ["string", true], speechText: ["string", false],
  artwork: ["object", false], destinationBoardId: ["string", false], hidden: ["boolean", false],
  position: ["object", true],
};
export const BOARD_FIELDS: Record<string, FieldSpec> = {
  id: ["string", true], title: ["string", true], locale: ["string", true, LOCALES],
  columns: ["number", true], rows: ["number", true], tiles: ["array", true], revision: ["number", true],
  status: ["string", false, LIFECYCLES],
};
export const STEP_FIELDS: Record<string, FieldSpec> = {
  id: ["string", true], text: ["string", true], artwork: ["object", false],
};
export const ROUTINE_FIELDS: Record<string, FieldSpec> = {
  id: ["string", true], title: ["string", true], locale: ["string", true, LOCALES],
  steps: ["array", true], revision: ["number", true],
  status: ["string", false, LIFECYCLES],
};
export const CONCEPT_FIELDS: Record<string, FieldSpec> = {
  id: ["string", true], label: ["string", true], speechText: ["string", false],
  searchVariants: ["array", false], artwork: ["object", false], license: ["string", false],
  provenance: ["string", false], reviewStatus: ["string", false, ["draft", "reviewed", "approved", "blocked"]],
};
export const PACK_FIELDS: Record<string, FieldSpec> = {
  id: ["string", true], version: ["string", true], locale: ["string", true, LOCALES], concepts: ["array", true],
};
export const ENVELOPE_FIELDS: Record<string, FieldSpec> = {
  format: ["string", true], version: ["number", true], kind: ["string", true, NATIVE_PACKAGE_KINDS],
  timestamp: ["string", false], payload: ["object", true],
};

/**
 * Shape of a payload: its fields plus the nested objects and lists it holds.
 * The shape is the definition of what the format can represent.
 */
export interface Shape {
  fields: Record<string, FieldSpec>;
  objects?: Record<string, Shape>;
  lists?: Record<string, Shape>;
}

const BOARD_SHAPE: Shape = {
  fields: BOARD_FIELDS,
  lists: {
    tiles: {
      fields: TILE_FIELDS,
      objects: { artwork: { fields: ARTWORK_FIELDS }, position: { fields: POSITION_FIELDS } },
    },
  },
};
const ROUTINE_SHAPE: Shape = {
  fields: ROUTINE_FIELDS,
  lists: { steps: { fields: STEP_FIELDS, objects: { artwork: { fields: ARTWORK_FIELDS } } } },
};
const PACK_SHAPE: Shape = {
  fields: PACK_FIELDS,
  lists: { concepts: { fields: CONCEPT_FIELDS, objects: { artwork: { fields: ARTWORK_FIELDS } } } },
};

/** Payload shape per package kind. */
export const PAYLOAD_SHAPES: Record<NativePackageKind, Shape> = {
  board: BOARD_SHAPE, routine: ROUTINE_SHAPE, pack: PACK_SHAPE,
};

/** Patterns that mark externally loaded or active content (SEC-01). */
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
