/**
 * Public entry point of the local exchange module (INT-01, INT-03, SEC-01).
 *
 * Re-exports the format, the validation and the adoption API so that callers
 * use one import path and never reach into the files behind it.
 */

export {
  ARTWORK_FIELDS,
  BOARD_FIELDS,
  CONCEPT_FIELDS,
  ENVELOPE_FIELDS,
  NATIVE_FORMAT_DOCUMENTATION,
  NATIVE_FORMAT_FIELDS,
  NATIVE_PACKAGE_KINDS,
  PACK_FIELDS,
  PAYLOAD_SHAPES,
  POSITION_FIELDS,
  ROUTINE_FIELDS,
  STEP_FIELDS,
  TILE_FIELDS,
  exportBoard,
  exportPack,
  exportRoutine,
  findActiveContent,
  readPackage,
  serializePackage,
} from "./format.js";
export type {
  ContentViolation,
  ExportOptions,
  FieldSpec,
  FieldType,
  NativeEnvelope,
  NativeEnvelopeBase,
  NativeFormatField,
  NativePackageKind,
  ReadFailureCode,
  ReadResult,
  Shape,
} from "./format.js";

export {
  NATIVE_MAX_PAYLOAD_BYTES,
  PROVENANCE_FIELDS,
  missingProvenance,
  validatePackage,
} from "./validate.js";
export { adoptPackage } from "./adopt.js";
export type { AdoptOptions, AdoptionResult } from "./adopt.js";
export type {
  ProvenanceGap,
  SymbolResolver,
  ValidateOptions,
  ValidationCode,
  ValidationIssue,
  ValidationResult,
  WarningCode,
} from "./validate.js";
