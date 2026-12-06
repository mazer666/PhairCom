/**
 * The reader of the Open Board Format and its package form (INT-02).
 *
 * The reader is pure: it takes the bytes of a file and gives back either
 * the boards of the package with a report of the fields that the profile
 * cannot carry, or a refusal with a named reason. It never writes, never
 * reaches into the network and holds no telemetry (SEC-01).
 *
 * The parts:
 * - "profile.ts" holds the constants of the profile of this project.
 * - "zip.ts" reads the ZIP container, "inflate.ts" unpacks it.
 * - "document.ts" reads the "metadata.json" into the document model.
 * - "picture.ts" checks the content type of the pictures.
 * - "mapping.ts" maps the document into the model of the application.
 * - "report.ts" names the fields that the profile cannot carry.
 * - "import.ts" prepares and carries out the import.
 * - "preview.ts" builds the text of the confirmation bar.
 */

export {
  DOCUMENTS_DIR,
  EXTENSION_KEY,
  IMAGE_EXTENSIONS,
  METADATA_NAME,
  OBF_FORMAT_VERSION,
  SUPPORTED_FORMAT_VERSIONS,
  SUPPORTED_IMAGE_TYPES,
  SYMBOLS_DIR,
} from "./profile.js";
export {
  checkDeclaredType,
  checkPicture,
  checkPictureSafety,
  contentTypeOfFileName,
  sniffContentType,
} from "./picture.js";
export type { PictureCheck } from "./picture.js";
export { readMetadata } from "./document.js";
export type {
  MetadataFailureCode,
  MetadataResult,
  ObfButton,
  ObfDocument,
  ObfNavigation,
  ObfPage,
  ObfSymbol,
} from "./document.js";
export { mapDocuments } from "./mapping.js";
export type { MappingResult, NamedDocument } from "./mapping.js";
export {
  addUnsupported,
  emptyReport,
  reportLines,
  unsupportedMessage,
  unsupportedMessageEn,
} from "./report.js";
export type { UnsupportedCode, UnsupportedField, UnsupportedFieldReport } from "./report.js";
export { OBF_MAX_DOCUMENTS, OBF_MAX_PACKAGE_BYTES, planObzImport } from "./import.js";
export type { ObfImportOptions } from "./import.js";
export { adoptObzPackage, applyObzPlan } from "./adopt.js";
export type { ObfAdoptionResult, ObfPlanResult, ObfRefusalCode } from "./refusal.js";
export { obzPlanPreview } from "./preview.js";
export type { ObzPlanPreview } from "./preview.js";
export { crc32 } from "./crc.js";
export { ZIP_LIMITS, readZip } from "./zip.js";
export type { ZipFailureCode, ZipLimits, ZipResult } from "./zip.js";
export { InflateError, inflateRaw } from "./inflate.js";
