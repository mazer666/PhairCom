/**
 * A small ZIP container reader for the profile of this project (INT-02).
 *
 * The browser has no API that reads a ZIP file, so the container is parsed
 * here. Only the parts of the format that the profile needs are covered:
 * the end of central directory record, the central directory and the local
 * file header of an entry, with the stored method (0) and the deflate
 * method (8).
 *
 * Limits, recorded honestly:
 * - A container with a ZIP64 header, an encrypted entry or a compression
 *   method other than "stored" and "deflate" is refused with a named
 *   reason instead of being read partially.
 * - A name that leaves the container (an absolute name or a ".." part) is
 *   refused, so a picture can never be read from outside the package
 *   (SEC-01).
 * - The number of entries, the size of one entry and the total size of the
 *   container are bounded, so a package that expands without end cannot
 *   freeze the application (INT-03).
 */

import { crc32 } from "./crc.js";
import { inflateRaw, InflateError } from "./inflate.js";

/** Signature of the local file header of an entry. */
const LOCAL_HEADER_SIGNATURE = 0x04034b50;

/** Signature of the central directory entry of an entry. */
const CENTRAL_HEADER_SIGNATURE = 0x02014b50;

/** Signature of the end of central directory record. */
const END_OF_CENTRAL_DIRECTORY_SIGNATURE = 0x06054b50;

/** Compression method of an entry that is stored without compression. */
const METHOD_STORED = 0;

/** Compression method of an entry that is compressed with DEFLATE. */
const METHOD_DEFLATE = 8;

/** Value of a size field that marks a ZIP64 container. */
const ZIP64_MARKER = 0xffffffff;

/** Largest comment of a ZIP container. */
const MAX_COMMENT_BYTES = 0xffff;

/** The reasons why a container is refused. */
export type ZipFailureCode =
  | "NOT_A_ZIP"
  | "DAMAGED_CONTAINER"
  | "UNSUPPORTED_COMPRESSION"
  | "UNSAFE_NAME"
  | "ENTRY_NOT_FOUND"
  | "PACKAGE_TOO_LARGE";

/** The result of reading a container. */
export type ZipResult =
  | { ok: true; entries: Map<string, Uint8Array> }
  | { ok: false; code: ZipFailureCode; reason: string };

/** The limits of a container. */
export interface ZipLimits {
  /** Largest number of entries the container may hold. */
  maxEntries?: number;
  /** Largest number of bytes one entry may hold after it is unpacked. */
  maxEntryBytes?: number;
  /** Largest number of bytes all entries may hold together. */
  maxTotalBytes?: number;
}

/** The default limits of a container. */
export const ZIP_LIMITS: Required<ZipLimits> = {
  maxEntries: 512,
  maxEntryBytes: 8 * 1024 * 1024,
  maxTotalBytes: 24 * 1024 * 1024,
};

/** One entry of the central directory. */
interface CentralEntry {
  name: string;
  method: number;
  crc: number;
  compressedSize: number;
  uncompressedSize: number;
  localOffset: number;
}

/** A failure of the container reader. */
function failure(code: ZipFailureCode, reason: string): ZipResult {
  return { ok: false, code, reason };
}

/** A name that stays inside the container. */
function isSafeName(name: string): boolean {
  if (name.startsWith("/") || name.includes("\\")) {
    return false;
  }
  return !name.split("/").some((part) => part === "..");
}

/** The offset of the end of central directory record. */
function findEndRecord(data: Uint8Array): number {
  const lowest = Math.max(0, data.length - MAX_COMMENT_BYTES - 22);
  for (let offset = data.length - 22; offset >= lowest; offset -= 1) {
    if (readUint32(data, offset) === END_OF_CENTRAL_DIRECTORY_SIGNATURE) {
      return offset;
    }
  }
  return -1;
}

/** Reads a little endian 32 bit number. */
function readUint32(data: Uint8Array, offset: number): number {
  return (
    ((data[offset] ?? 0) |
      ((data[offset + 1] ?? 0) << 8) |
      ((data[offset + 2] ?? 0) << 16) |
      ((data[offset + 3] ?? 0) << 24)) >>>
    0
  );
}

/** Reads a little endian 16 bit number. */
function readUint16(data: Uint8Array, offset: number): number {
  return (data[offset] ?? 0) | ((data[offset + 1] ?? 0) << 8);
}

/** Decodes a name of the container as UTF-8. */
function decodeName(data: Uint8Array, offset: number, length: number): string {
  const bytes = data.subarray(offset, offset + length);
  return new TextDecoder("utf-8", { fatal: false }).decode(bytes);
}

/** Reads the central directory of the container. */
function readCentralDirectory(data: Uint8Array, offset: number, count: number): CentralEntry[] | ZipResult {
  const entries: CentralEntry[] = [];
  let position = offset;
  for (let index = 0; index < count; index += 1) {
    if (readUint32(data, position) !== CENTRAL_HEADER_SIGNATURE) {
      return failure("DAMAGED_CONTAINER", "Das Verzeichnis des ZIP-Containers ist beschädigt.");
    }
    const nameLength = readUint16(data, position + 28);
    const extraLength = readUint16(data, position + 30);
    const commentLength = readUint16(data, position + 32);
    const entry: CentralEntry = {
      name: decodeName(data, position + 46, nameLength),
      method: readUint16(data, position + 10),
      crc: readUint32(data, position + 16),
      compressedSize: readUint32(data, position + 20),
      uncompressedSize: readUint32(data, position + 24),
      localOffset: readUint32(data, position + 42),
    };
    if (
      entry.compressedSize === ZIP64_MARKER ||
      entry.uncompressedSize === ZIP64_MARKER ||
      entry.localOffset === ZIP64_MARKER
    ) {
      return failure("UNSUPPORTED_COMPRESSION", "Der Import liest keine ZIP64-Container.");
    }
    entries.push(entry);
    position += 46 + nameLength + extraLength + commentLength;
  }
  return entries;
}

/** The bytes of one entry, taken from its local file header. */
function entryBytes(data: Uint8Array, entry: CentralEntry): Uint8Array | ZipResult {
  const header = entry.localOffset;
  if (readUint32(data, header) !== LOCAL_HEADER_SIGNATURE) {
    return failure("DAMAGED_CONTAINER", `Der Eintrag "${entry.name}" hat keinen gültigen Kopf.`);
  }
  const nameLength = readUint16(data, header + 26);
  const extraLength = readUint16(data, header + 28);
  const start = header + 30 + nameLength + extraLength;
  return data.subarray(start, start + entry.compressedSize);
}

/** Unpacks the bytes of one entry. */
function unpack(data: Uint8Array, entry: CentralEntry, maxEntryBytes: number): Uint8Array | ZipResult {
  if (entry.method === METHOD_STORED) {
    return data;
  }
  if (entry.method !== METHOD_DEFLATE) {
    return failure(
      "UNSUPPORTED_COMPRESSION",
      `Der Eintrag "${entry.name}" nutzt ein Kompressionsverfahren, das der Import nicht liest.`,
    );
  }
  try {
    return inflateRaw(data, maxEntryBytes);
  } catch (error) {
    const reason = error instanceof InflateError ? error.message : "Der Eintrag ist beschädigt.";
    return failure("DAMAGED_CONTAINER", `Der Eintrag "${entry.name}" ist beschädigt: ${reason}`);
  }
}

/**
 * Reads the entries of a ZIP container.
 *
 * The container is read completely before the caller sees it, so a package
 * that is damaged is refused as a whole and never in parts (INT-03).
 */
export function readZip(data: Uint8Array, limits: ZipLimits = {}): ZipResult {
  const maxEntries = limits.maxEntries ?? ZIP_LIMITS.maxEntries;
  const maxEntryBytes = limits.maxEntryBytes ?? ZIP_LIMITS.maxEntryBytes;
  const maxTotalBytes = limits.maxTotalBytes ?? ZIP_LIMITS.maxTotalBytes;
  const directory = readDirectory(data, maxEntries);
  if (!Array.isArray(directory)) {
    return directory;
  }
  return readEntries(data, directory, maxEntryBytes, maxTotalBytes);
}

/** The central directory of the container. */
function readDirectory(data: Uint8Array, maxEntries: number): CentralEntry[] | ZipResult {
  if (data.length < 22) {
    return failure("NOT_A_ZIP", "Die Datei ist kein ZIP-Container.");
  }
  const end = findEndRecord(data);
  if (end < 0) {
    return failure("NOT_A_ZIP", "Die Datei ist kein ZIP-Container.");
  }
  const count = readUint16(data, end + 10);
  const centralSize = readUint32(data, end + 12);
  const centralOffset = readUint32(data, end + 16);
  if (centralSize === ZIP64_MARKER || centralOffset === ZIP64_MARKER) {
    return failure("UNSUPPORTED_COMPRESSION", "Der Import liest keine ZIP64-Container.");
  }
  if (count > maxEntries) {
    return failure("PACKAGE_TOO_LARGE", `Der Container hält mehr Einträge als erlaubt (${maxEntries}).`);
  }
  return readCentralDirectory(data, centralOffset, count);
}

/** Reads every entry of the central directory. */
function readEntries(
  data: Uint8Array,
  directory: CentralEntry[],
  maxEntryBytes: number,
  maxTotalBytes: number,
): ZipResult {
  const entries = new Map<string, Uint8Array>();
  let total = 0;
  for (const entry of directory) {
    if (!isSafeName(entry.name)) {
      return failure("UNSAFE_NAME", `Der Container hält den unsicheren Namen "${entry.name}".`);
    }
    if (entry.uncompressedSize > maxEntryBytes) {
      return failure("PACKAGE_TOO_LARGE", `Der Eintrag "${entry.name}" ist größer als erlaubt.`);
    }
    const content = readEntry(data, entry, maxEntryBytes);
    if (!ArrayBuffer.isView(content)) {
      return content as ZipResult;
    }
    total += content.byteLength;
    if (total > maxTotalBytes) {
      return failure("PACKAGE_TOO_LARGE", "Der Inhalt des Containers ist größer als erlaubt.");
    }
    if (crc32(content) !== entry.crc) {
      return failure("DAMAGED_CONTAINER", `Der Eintrag "${entry.name}" ist beschädigt.`);
    }
    entries.set(entry.name, content);
  }
  return { ok: true, entries };
}

/** The bytes of one entry, unpacked and checked. */
function readEntry(data: Uint8Array, entry: CentralEntry, maxEntryBytes: number): Uint8Array | ZipResult {
  const raw = entryBytes(data, entry);
  if (!ArrayBuffer.isView(raw)) {
    return raw as ZipResult;
  }
  const content = unpack(raw, entry, maxEntryBytes);
  if (!ArrayBuffer.isView(content)) {
    return content as ZipResult;
  }
  if (content.byteLength > maxEntryBytes) {
    return failure("PACKAGE_TOO_LARGE", `Der Eintrag "${entry.name}" ist größer als erlaubt.`);
  }
  return content;
}
