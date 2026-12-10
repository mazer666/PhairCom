/**
 * Validation and adoption of local exchange packages.
 *
 * A package is validated completely before anything is written. Errors and
 * warnings are returned as data, so the caller can state a reason and offer a
 * cancellation instead of guessing (INT-03). Active or remote content is
 * rejected and every symbol of a pack needs provenance data before it enters
 * the delivery inventory (SEC-01).
 */

import { CORE_INTENT_LABELS, missingCoreIntents } from "../core/core-intents.js";
import { NATIVE_FORMAT_ID, NATIVE_FORMAT_VERSION } from "../core/types.js";
import type { AppState, ArtworkRef, Board, Concept } from "../core/types.js";
import { ENVELOPE_FIELDS, NATIVE_PACKAGE_KINDS, PAYLOAD_SHAPES, findActiveContent } from "./format.js";
import type { FieldSpec, NativeEnvelope, NativePackageKind, Shape } from "./format.js";

export type ValidationCode =
  | "UNKNOWN_FORMAT" | "UNSUPPORTED_VERSION" | "MALFORMED_STRUCTURE" | "MISSING_FIELD"
  | "PAYLOAD_TOO_LARGE" | "REMOTE_ASSET" | "UNRESOLVABLE_SYMBOL" | "MISSING_PROVENANCE";
export type WarningCode = "LOSSY_FIELD";
/** One finding of a validation run. The path names the field, the message the cause. */
export interface ValidationIssue {
  code: ValidationCode | WarningCode;
  field: string;
  message: string;
}

export interface ValidationResult {
  ok: boolean;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
}

/** Resolves a symbol reference locally. Injected, so the check stays testable. */
export type SymbolResolver = (reference: ArtworkRef) => boolean;

export interface ValidateOptions {
  /** Resolver for symbol references. Without it only the shape is checked. */
  resolver?: SymbolResolver;
  /** Maximum payload size in bytes. Defaults to NATIVE_MAX_PAYLOAD_BYTES. */
  maxPayloadBytes?: number;
}

export interface AdoptOptions extends ValidateOptions {
  /** Explicit confirmation that fields which cannot be represented may be dropped. */
  acceptLossy?: boolean;
}

export type AdoptionResult =
  | { ok: true; state: AppState; warnings: ValidationIssue[] }
  | { ok: false; reason: string; errors: ValidationIssue[]; warnings: ValidationIssue[] };

/** Maximum accepted payload size of a package (INT-03). */
export const NATIVE_MAX_PAYLOAD_BYTES = 2 * 1024 * 1024;

/** Provenance fields required for every symbol of a pack (SEC-01, SYM-01). */
export const PROVENANCE_FIELDS = ["license", "provenance", "reviewStatus"] as const;

/** One concept of a pack with the provenance fields that are still missing. */
export interface ProvenanceGap {
  conceptId: string;
  missingFields: string[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function byteLength(text: string): number {
  return new TextEncoder().encode(text).length;
}
function issue(code: ValidationCode | WarningCode, field: string, message: string): ValidationIssue {
  return { code, field, message };
}
function matchesType(value: unknown, type: FieldSpec[0]): boolean {
  switch (type) {
    case "string":
      return typeof value === "string";
    case "number":
      return typeof value === "number" && Number.isFinite(value);
    case "boolean":
      return typeof value === "boolean";
    case "array":
      return Array.isArray(value);
    case "object":
      return isRecord(value);
  }
}
/** Mandatory fields must be present, typed and within the allowed values. */
function checkFieldValues(value: Record<string, unknown>, path: string, shape: Shape, errors: ValidationIssue[]): void {
  for (const [name, spec] of Object.entries(shape.fields)) {
    const fieldPath = `${path}.${name}`;
    if (!Object.prototype.hasOwnProperty.call(value, name)) {
      if (spec[1]) {
        errors.push(issue("MISSING_FIELD", fieldPath, `Das Pflichtfeld "${fieldPath}" fehlt.`));
      }
      continue;
    }
    const fieldValue = value[name];
    if (!matchesType(fieldValue, spec[0])) {
      errors.push(issue("MALFORMED_STRUCTURE", fieldPath, `Das Feld "${fieldPath}" hat den falschen Typ.`));
    } else if (spec[2] && !spec[2].includes(fieldValue as string)) {
      errors.push(issue("MALFORMED_STRUCTURE", fieldPath, `Das Feld "${fieldPath}" hat einen nicht unterstützten Wert.`));
    }
  }
}

/** Nested objects and lists follow the same rules as the payload itself. */
function checkChildren(value: Record<string, unknown>, path: string, shape: Shape, errors: ValidationIssue[], warnings: ValidationIssue[]): void {
  for (const [name, child] of Object.entries(shape.objects ?? {})) {
    if (value[name] !== undefined) {
      checkShape(value[name], `${path}.${name}`, child, errors, warnings);
    }
  }
  for (const [name, child] of Object.entries(shape.lists ?? {})) {
    const list = value[name];
    if (Array.isArray(list)) {
      list.forEach((entry, index) => checkShape(entry, `${path}.${name}[${index}]`, child, errors, warnings));
    }
  }
}

/** Check one object against the shape of the format. */
function checkShape(value: unknown, path: string, shape: Shape, errors: ValidationIssue[], warnings: ValidationIssue[]): void {
  if (!isRecord(value)) {
    errors.push(issue("MALFORMED_STRUCTURE", path, `Das Feld "${path}" fehlt oder ist kein Objekt.`));
    return;
  }
  for (const key of Object.keys(value)) {
    if (!(key in shape.fields)) {
      warnings.push(issue("LOSSY_FIELD", `${path}.${key}`, `Das Feld "${path}.${key}" kann nicht dargestellt werden und würde verloren gehen.`));
    }
  }
  checkFieldValues(value, path, shape, errors);
  checkChildren(value, path, shape, errors, warnings);
}

/** Every symbol reference of a package must be resolvable locally (INT-03). */
function checkSymbolReferences(value: unknown, path: string, resolver: SymbolResolver | undefined, errors: ValidationIssue[]): void {
  if (Array.isArray(value)) {
    value.forEach((entry, index) => checkSymbolReferences(entry, `${path}[${index}]`, resolver, errors));
    return;
  }
  if (!isRecord(value)) {
    return;
  }
  for (const key of Object.keys(value)) {
    const child = value[key];
    const childPath = `${path}.${key}`;
    if (key === "artwork" && isRecord(child)) {
      checkReference(child, childPath, resolver, errors);
    }
    checkSymbolReferences(child, childPath, resolver, errors);
  }
}

/** One symbol reference of the package. */
function checkReference(reference: Record<string, unknown>, path: string, resolver: SymbolResolver | undefined, errors: ValidationIssue[]): void {
  const id = reference.id;
  const version = reference.version;
  if (typeof id !== "string" || id === "") {
    errors.push(issue("MISSING_FIELD", `${path}.id`, `Der Symbolverweis an "${path}" hat keine Kennung.`));
    return;
  }
  if (typeof version !== "string" || version === "") {
    errors.push(issue("MISSING_FIELD", `${path}.version`, `Der Symbolverweis an "${path}" hat keine Version.`));
    return;
  }
  if (resolver && !resolver({ id, version })) {
    errors.push(issue("UNRESOLVABLE_SYMBOL", path, `Der Symbolverweis "${id}" (Version ${version}) kann nicht aufgelöst werden.`));
  }
}

/** Provenance fields still missing for a set of concepts (SEC-01, SYM-01). */
export function missingProvenance(concepts: readonly Concept[]): ProvenanceGap[] {
  const gaps: ProvenanceGap[] = [];
  for (const concept of concepts) {
    const missing = PROVENANCE_FIELDS.filter((field) => !concept[field]);
    if (missing.length > 0) {
      gaps.push({ conceptId: concept.id, missingFields: [...missing] });
    }
  }
  return gaps;
}

/** Every symbol of a pack needs provenance before it enters the inventory. */
function checkProvenance(payload: Record<string, unknown>, errors: ValidationIssue[]): void {
  if (!Array.isArray(payload.concepts)) {
    return;
  }
  payload.concepts.forEach((concept, index) => {
    if (!isRecord(concept)) {
      return;
    }
    const gap = missingProvenance([concept as unknown as Concept])[0];
    if (gap) {
      errors.push(issue("MISSING_PROVENANCE", `payload.concepts[${index}]`, `Dem Symbol "${gap.conceptId}" fehlen die Herkunftsangaben: ${gap.missingFields.join(", ")}.`));
    }
  });
}

/** The envelope must name the known format, a supported version and a kind. */
function readEnvelope(input: Record<string, unknown>, errors: ValidationIssue[]): { kind: NativePackageKind; payload: Record<string, unknown> } | null {
  if (input.format !== NATIVE_FORMAT_ID) {
    errors.push(issue("UNKNOWN_FORMAT", "envelope.format", `Die Formatkennung "${String(input.format)}" ist unbekannt.`));
  }
  if (input.version !== NATIVE_FORMAT_VERSION) {
    errors.push(issue("UNSUPPORTED_VERSION", "envelope.version", `Die Version ${String(input.version)} wird nicht unterstützt.`));
  }
  const kind = input.kind;
  if (typeof kind !== "string" || !(NATIVE_PACKAGE_KINDS as readonly string[]).includes(kind)) {
    errors.push(issue("MALFORMED_STRUCTURE", "envelope.kind", "Das Feld \"kind\" nennt keine bekannte Art von Inhalt."));
    return null;
  }
  const payload = input.payload;
  if (!isRecord(payload)) {
    errors.push(issue("MALFORMED_STRUCTURE", "envelope.payload", "Das Feld \"payload\" fehlt oder ist kein Objekt."));
    return null;
  }
  return { kind: kind as NativePackageKind, payload };
}

/** A payload above the size limit is rejected before anything else (INT-03). */
function checkPayloadSize(payload: Record<string, unknown>, maxBytes: number, errors: ValidationIssue[]): void {
  let payloadText = "";
  try {
    payloadText = JSON.stringify(payload);
  } catch {
    errors.push(issue("MALFORMED_STRUCTURE", "envelope.payload", "Der Inhalt kann nicht als JSON dargestellt werden."));
    return;
  }
  if (byteLength(payloadText) > maxBytes) {
    errors.push(issue("PAYLOAD_TOO_LARGE", "envelope.payload", `Der Inhalt ist größer als die erlaubten ${maxBytes} Bytes.`));
  }
}

/** Validate a package completely: errors and warnings as data, nothing written (INT-03). */
export function validatePackage(input: unknown, options: ValidateOptions = {}): ValidationResult {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];
  if (!isRecord(input)) {
    errors.push(issue("MALFORMED_STRUCTURE", "envelope", "Die Datei enthält kein JSON-Objekt."));
    return { ok: false, errors, warnings };
  }
  checkShape(input, "envelope", { fields: ENVELOPE_FIELDS }, errors, warnings);
  const envelope = readEnvelope(input, errors);
  if (!envelope) {
    return { ok: false, errors, warnings };
  }
  checkPayloadSize(envelope.payload, options.maxPayloadBytes ?? NATIVE_MAX_PAYLOAD_BYTES, errors);
  checkShape(envelope.payload, "payload", PAYLOAD_SHAPES[envelope.kind], errors, warnings);
  for (const violation of findActiveContent(input)) {
    errors.push(issue("REMOTE_ASSET", violation.path, `Das Feld "${violation.path}" enthält ${violation.label} und kann nicht eingelesen werden.`));
  }
  checkSymbolReferences(envelope.payload, "payload", options.resolver, errors);
  if (envelope.kind === "pack") {
    checkProvenance(envelope.payload, errors);
  }
  return { ok: errors.length === 0, errors, warnings };
}

/** Put the payload into the matching list of the state. */
function applyPackage(state: AppState, envelope: NativeEnvelope): AppState {
  const list = envelope.kind === "board" ? state.boards : envelope.kind === "routine" ? state.routines : state.packs;
  const index = list.findIndex((entry) => entry.id === envelope.payload.id);
  const replaced = index < 0 ? [...list, envelope.payload] : list.map((entry, at) => (at === index ? envelope.payload : entry));
  if (envelope.kind === "board") {
    return { ...state, boards: replaced as AppState["boards"] };
  }
  if (envelope.kind === "routine") {
    return { ...state, routines: replaced as AppState["routines"] };
  }
  return { ...state, packs: replaced as AppState["packs"] };
}

/**
 * Apply a package to an existing state. The state changes only after a fully
 * successful validation; lossy fields need an explicit confirmation and no
 * attempt is repeated automatically (INT-03).
 */
export function adoptPackage(state: AppState, input: unknown, options: AdoptOptions = {}): AdoptionResult {
  const result = validatePackage(input, options);
  if (!result.ok) {
    const first = result.errors[0];
    return {
      ok: false,
      reason: first ? first.message : "Die Datei wurde abgelehnt.",
      errors: result.errors,
      warnings: result.warnings,
    };
  }
  if (result.warnings.length > 0 && options.acceptLossy !== true) {
    const names = result.warnings.map((entry) => entry.field).join(", ");
    return {
      ok: false,
      reason: `Die Datei enthält Felder, die nicht dargestellt werden können: ${names}. Übernehmen oder abbrechen?`,
      errors: [],
      warnings: result.warnings,
    };
  }
  const envelope = input as NativeEnvelope;
  // A board that does not offer the four core intents is not taken over:
  // the person keeps a board on which every core utterance stays
  // reachable (COM-01, #33).
  if (envelope.kind === "board") {
    const board = envelope.payload as Board;
    const missing = missingCoreIntents(board).map((intent) => CORE_INTENT_LABELS[intent]);
    if (missing.length > 0) {
      const reason = "Die Tafel bietet die Kern-Aussagen nicht (" + missing.join(", ") + "). "
        + "Jede Tafel braucht „Nein“, „Stopp“, „Hilfe“ und „Pause“.";
      return { ok: false, reason, errors: [], warnings: result.warnings };
    }
  }
  return { ok: true, state: applyPackage(state, envelope), warnings: result.warnings };
}
