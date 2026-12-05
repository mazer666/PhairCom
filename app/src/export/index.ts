/**
 * Public entry point of the routine export module (EDU-03, EDU-05).
 *
 * Re-exports the export API so that callers use one import path and never
 * reach into the files behind it.
 */

export {
  DOCX_FORMAT_DESCRIPTION,
  DocxExportError,
  NO_STEPS_NOTICE,
  buildDocx,
  docxFileName,
  routineText,
} from "./docx.js";
export {
  DRAWING_NAMESPACES,
  PICTURE_SIZE_EMU,
  mediaEntry,
  mediaName,
  pictureRun,
  relationshipId,
  relationshipXml,
} from "./docx-media.js";
export type { DocxPicture } from "./docx-media.js";
