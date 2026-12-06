/**
 * Constants of the PhairCom profile of the Open Board Format (INT-02).
 *
 * The profile keeps the published vocabulary of the Open Board Format for
 * the board, the buttons, the grid and the pictures. The container is the
 * part this project defines: a ZIP file with a "metadata.json" whose
 * "format" is the number 1, the pages of a board with their grid, the
 * pictures of the symbols under "symbols/" and, for an OBZ package, the
 * further board documents under "documents/<id>/metadata.json".
 *
 * The constants mirror "scripts/independent/profile.py", so the reader of
 * the application and the independent program speak the same profile.
 */

/** Version of the metadata document of this profile. */
export const OBF_FORMAT_VERSION = 1;

/** Format versions the reader accepts. */
export const SUPPORTED_FORMAT_VERSIONS: readonly number[] = [OBF_FORMAT_VERSION];

/** Name of the metadata document inside the container. */
export const METADATA_NAME = "metadata.json";

/** Folder of the symbol pictures inside the container. */
export const SYMBOLS_DIR = "symbols";

/** Folder of the further board documents inside an OBZ package. */
export const DOCUMENTS_DIR = "documents";

/** Key of the project extension inside a button. */
export const EXTENSION_KEY = "ext_phaircom";

/** Content types of the pictures the reader accepts. */
export const SUPPORTED_IMAGE_TYPES: readonly string[] = [
  "image/svg+xml",
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
];

/** File extension of every content type of the profile. */
export const IMAGE_EXTENSIONS: Readonly<Record<string, string>> = {
  "image/svg+xml": "svg",
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/gif": "gif",
  "image/webp": "webp",
};
