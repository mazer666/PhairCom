/**
 * The field tables of the local exchange format (INT-01).
 *
 * The tables are the single description of the format; the documentation is
 * generated from them, so the documented fields cannot drift away from the
 * code.
 */

import { LOCALES, LIFECYCLES } from "../core/types.js";
import { NATIVE_PACKAGE_KINDS } from "./format-envelope.js";
import type { NativePackageKind } from "./format-envelope.js";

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
