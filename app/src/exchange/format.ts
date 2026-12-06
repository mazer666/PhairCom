/**
 * Local exchange format for boards, routines and symbol packs.
 *
 * The envelope is plain JSON, so a package can be stored, inspected and
 * exchanged without any platform dependency (INT-01). Domain objects are
 * copied unchanged, so a round trip preserves layout, slot ids, symbol
 * references and provenance. The field tables of the format modules are the
 * single description of the format; the documentation is generated from them.
 */

import { NATIVE_FORMAT_ID, NATIVE_FORMAT_VERSION } from "../core/types.js";
import type { Board, Routine, SymbolPack } from "../core/types.js";
import { cloneValue, isRecord } from "./format-json.js";
import { NATIVE_PACKAGE_KINDS } from "./format-envelope.js";
import type { ExportOptions, NativeEnvelope, NativeEnvelopeBase, ReadFailureCode, ReadResult } from "./format-envelope.js";

export { NATIVE_PACKAGE_KINDS } from "./format-envelope.js";
export type {
  ExportOptions,
  NativeEnvelope,
  NativeEnvelopeBase,
  NativePackageKind,
  ReadFailureCode,
  ReadResult,
} from "./format-envelope.js";
export {
  ARTWORK_FIELDS,
  BOARD_FIELDS,
  CONCEPT_FIELDS,
  ENVELOPE_FIELDS,
  PACK_FIELDS,
  PAYLOAD_SHAPES,
  POSITION_FIELDS,
  ROUTINE_FIELDS,
  STEP_FIELDS,
  TILE_FIELDS,
} from "./format-fields.js";
export type { FieldSpec, FieldType, Shape } from "./format-fields.js";
export { findActiveContent } from "./format-content.js";
export type { ContentViolation } from "./format-content.js";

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
    (field) => `| ${field.name} | ${field.type} | ${field.required ? "yes" : "no"} | ${field.description} |`,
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
