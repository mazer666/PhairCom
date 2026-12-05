/**
 * Minimal ZIP container writer for the DOCX export (EDU-03).
 *
 * A DOCX file is a ZIP archive. Only the store method (no compression) is
 * implemented: the export is small, and a stored archive keeps the writer
 * short enough to be reviewed line by line. A readable archive needs three
 * pieces, and this module writes exactly those:
 * - one local file header per entry, followed by the stored bytes,
 * - one central directory entry per entry, with the offset of its local header,
 * - the end of central directory record, which closes the archive.
 *
 * Every entry carries a CRC-32 over its stored bytes, so a reader can detect
 * a damaged package before it parses the content.
 *
 * The writer has no platform dependency: it returns bytes, and the caller
 * decides whether the bytes become a file, a download or a message.
 */

/** One part of the archive. */
export interface ZipEntry {
  name: string;
  data: Uint8Array;
}

/** 1980-01-01, 00:00 in DOS format: a fixed stamp keeps the export reproducible. */
const DOS_DATE = 0x0021;
const DOS_TIME = 0x0000;

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let index = 0; index < 256; index += 1) {
    let value = index;
    for (let bit = 0; bit < 8; bit += 1) {
      value = (value & 1) !== 0 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
    }
    table[index] = value >>> 0;
  }
  return table;
})();

/** CRC-32 as defined by the ZIP format. */
export function crc32(data: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of data) {
    const value = CRC_TABLE[(crc ^ byte) & 0xff];
    if (value === undefined) {
      throw new Error("the CRC table has no entry for this byte");
    }
    crc = value ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/** Encodes text as UTF-8 without a platform API, so the module stays portable. */
export function encodeUtf8(text: string): Uint8Array {
  const bytes: number[] = [];
  for (const character of text) {
    const code = character.codePointAt(0) ?? 0;
    if (code < 0x80) {
      bytes.push(code);
    } else if (code < 0x800) {
      bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    } else if (code < 0x10000) {
      bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
    } else {
      bytes.push(
        0xf0 | (code >> 18),
        0x80 | ((code >> 12) & 0x3f),
        0x80 | ((code >> 6) & 0x3f),
        0x80 | (code & 0x3f),
      );
    }
  }
  return new Uint8Array(bytes);
}

/** Local file header of one stored entry. */
function localHeader(entry: ZipEntry, name: Uint8Array, crc: number): Uint8Array {
  const header = new Uint8Array(30 + name.length);
  const view = new DataView(header.buffer);
  view.setUint32(0, 0x04034b50, true);
  view.setUint16(4, 20, true); // version needed to extract
  view.setUint16(6, 0x0800, true); // flag: the name is UTF-8
  view.setUint16(8, 0, true); // method: stored, no compression
  view.setUint16(10, DOS_TIME, true);
  view.setUint16(12, DOS_DATE, true);
  view.setUint32(14, crc, true);
  view.setUint32(18, entry.data.length, true);
  view.setUint32(22, entry.data.length, true);
  view.setUint16(26, name.length, true);
  view.setUint16(28, 0, true); // no extra field
  header.set(name, 30);
  return header;
}

/** Central directory entry of one stored entry. */
function centralHeader(entry: ZipEntry, name: Uint8Array, crc: number, offset: number): Uint8Array {
  const header = new Uint8Array(46 + name.length);
  const view = new DataView(header.buffer);
  view.setUint32(0, 0x02014b50, true);
  view.setUint16(4, 20, true); // version made by
  view.setUint16(6, 20, true); // version needed to extract
  view.setUint16(8, 0x0800, true);
  view.setUint16(10, 0, true); // method: stored
  view.setUint16(12, DOS_TIME, true);
  view.setUint16(14, DOS_DATE, true);
  view.setUint32(16, crc, true);
  view.setUint32(20, entry.data.length, true);
  view.setUint32(24, entry.data.length, true);
  view.setUint16(28, name.length, true);
  view.setUint16(30, 0, true); // extra field length
  view.setUint16(32, 0, true); // comment length
  view.setUint16(34, 0, true); // disk number start
  view.setUint16(36, 0, true); // internal attributes
  view.setUint32(38, 0, true); // external attributes
  view.setUint32(42, offset, true);
  header.set(name, 46);
  return header;
}

/** End of central directory record, the last part of the archive. */
function endOfCentralDirectory(count: number, size: number, offset: number): Uint8Array {
  const record = new Uint8Array(22);
  const view = new DataView(record.buffer);
  view.setUint32(0, 0x06054b50, true);
  view.setUint16(4, 0, true); // disk number
  view.setUint16(6, 0, true); // disk with the central directory
  view.setUint16(8, count, true);
  view.setUint16(10, count, true);
  view.setUint32(12, size, true);
  view.setUint32(16, offset, true);
  view.setUint16(20, 0, true); // comment length
  return record;
}

/** Joins byte chunks into one buffer. */
function concat(chunks: Uint8Array[]): Uint8Array {
  const total = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const out = new Uint8Array(total);
  let position = 0;
  for (const chunk of chunks) {
    out.set(chunk, position);
    position += chunk.length;
  }
  return out;
}

/** Packs the entries into a ZIP container with the store method. */
export function zipStore(entries: ZipEntry[]): Uint8Array {
  const parts: Uint8Array[] = [];
  const directory: Uint8Array[] = [];
  let offset = 0;
  for (const entry of entries) {
    const name = encodeUtf8(entry.name);
    const crc = crc32(entry.data);
    const header = localHeader(entry, name, crc);
    parts.push(header, entry.data);
    directory.push(centralHeader(entry, name, crc, offset));
    offset += header.length + entry.data.length;
  }
  const central = concat(directory);
  const end = endOfCentralDirectory(entries.length, central.length, offset);
  return concat([...parts, central, end]);
}
