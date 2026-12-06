/**
 * The envelope of the local exchange format (INT-01).
 *
 * A package is an envelope plus exactly one typed payload. The envelope
 * names the format, the version and the kind of the payload; the payload
 * holds a domain object that is copied unchanged.
 */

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
