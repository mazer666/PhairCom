/**
 * The pictures of the symbols inside the container (INT-02, SEC-01).
 *
 * A picture is read only from inside the container and never from an
 * address, so an import never reaches into the network (SEC-01). The
 * content type is checked, because the application shows a picture in the
 * board and in the print; a type it cannot show is refused with a named
 * reason instead of being stored and never shown (INT-03).
 *
 * The bytes are the truth about a picture: a document that names another
 * type than the bytes hold is read with the type of the bytes, because
 * the writer of the profile names "image/svg+xml" for every symbol that
 * has no type of its own.
 */

import { IMAGE_EXTENSIONS, SUPPORTED_IMAGE_TYPES } from "./profile.js";

/** The content type of a picture, read from its first bytes. */
export function sniffContentType(data: Uint8Array): string | null {
  if (data.length >= 8 && data[0] === 0x89 && data[1] === 0x50 && data[2] === 0x4e && data[3] === 0x47) {
    return "image/png";
  }
  if (data.length >= 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) {
    return "image/jpeg";
  }
  if (data.length >= 6 && data[3] === 0x47 && data[4] === 0x49 && data[5] === 0x46) {
    return "image/gif";
  }
  if (data.length >= 12 && data[8] === 0x57 && data[9] === 0x45 && data[10] === 0x42 && data[11] === 0x50) {
    return "image/webp";
  }
  const head = new TextDecoder("utf-8", { fatal: false }).decode(data.subarray(0, 512)).toLowerCase();
  if (head.includes("<svg") || head.includes("<?xml")) {
    return "image/svg+xml";
  }
  return null;
}

/** The content type that belongs to the extension of a file name. */
export function contentTypeOfFileName(name: string): string | null {
  const extension = name.slice(name.lastIndexOf(".") + 1).toLowerCase();
  for (const [type, suffix] of Object.entries(IMAGE_EXTENSIONS)) {
    if (suffix === extension) {
      return type;
    }
  }
  return null;
}

/** The result of the check of one picture. */
export type PictureCheck =
  | { ok: true; contentType: string }
  | { ok: false; reason: string };

/**
 * Checks the content type that a document names, without its bytes.
 *
 * A symbol whose picture is not part of the package is named by its type
 * only; a type the application cannot show is refused as well (INT-03).
 */
export function checkDeclaredType(declared: string, fileName: string): string | null {
  const named = declared === "" ? (contentTypeOfFileName(fileName) ?? "") : declared;
  if (named !== "" && !SUPPORTED_IMAGE_TYPES.includes(named)) {
    return `Der Inhaltstyp "${named}" der Datei "${fileName}" wird nicht unterstützt.`;
  }
  return null;
}

/**
 * Checks the content type of a picture.
 *
 * The type that the document names must be one the application can show;
 * the bytes must hold an image at all.
 */
export function checkPicture(declared: string, fileName: string, data: Uint8Array): PictureCheck {
  const problem = checkDeclaredType(declared, fileName);
  if (problem !== null) {
    return { ok: false, reason: problem };
  }
  const sniffed = sniffContentType(data);
  if (sniffed === null) {
    return { ok: false, reason: `Die Datei "${fileName}" hält kein Bild in einem unterstützten Format.` };
  }
  return { ok: true, contentType: sniffed };
}

/**
 * The patterns of active content in a picture of the format "SVG".
 *
 * The check is its own, because the general check of the exchange module
 * would read the namespace of the format ("http://www.w3.org/2000/svg")
 * as an external address. A namespace is no address; a script is.
 */
const SVG_ACTIVE_PATTERNS: readonly RegExp[] = [
  /<\s*script\b/i,
  /<\s*(?:foreignobject|iframe|object|embed)\b/i,
  /\son[a-z]{3,30}\s*=/i,
  /(?:href|src)\s*=\s*["']\s*(?:https?:|data:|javascript:)/i,
];

/**
 * Checks that a picture carries no active content (SEC-01).
 *
 * A picture of the format "SVG" can hold a script or an external address.
 * The application never runs such content, so a picture that holds it is
 * refused with a named reason.
 */
export function checkPictureSafety(fileName: string, data: Uint8Array): string | null {
  if (sniffContentType(data) !== "image/svg+xml") {
    return null;
  }
  const text = new TextDecoder("utf-8", { fatal: false }).decode(data);
  const active = SVG_ACTIVE_PATTERNS.some((pattern) => pattern.test(text));
  if (!active) {
    return null;
  }
  return `Die Datei "${fileName}" hält aktiven Inhalt und wird nicht eingelesen.`;
}
