/**
 * The routine and the ZIP reader of the tests of the DOCX export.
 *
 * The tests read the produced file back and check its bytes, because the
 * contract of the export is a file that other programs open: the ZIP
 * container, its parts and the text inside the document part. The ZIP is
 * parsed here on its own, so that a wrong field offset of the reader makes
 * every test fail, even when the stored bytes are correct.
 */

import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Routine } from "../../src/core/types.js";

export const routine: Routine = {
  id: "routine-1",
  title: "Jetzt-Danach",
  locale: "de-AT",
  revision: 2,
  steps: [
    { id: "routine-1-S01", text: "Jetzt: Lesen", artwork: { id: "concept-read", version: "1.0.0" } },
    { id: "routine-1-S02", text: "Danach: Pause" },
  ],
};

export const decoder = new TextDecoder();

export interface ZipEntry {
  name: string;
  data: Uint8Array;
  crc: number;
  method: number;
  flags: number;
  offset: number;
}

export interface CentralEntry {
  name: string;
  crc: number;
  offset: number;
}

export interface CentralDirectory {
  entries: CentralEntry[];
  count: number;
  size: number;
  offset: number;
}

/** CRC-32 written without a table, so the test does not reuse the code under test. */
export function crc32Reference(data: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of data) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc & 1) !== 0 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/** Reads the local file headers of the archive. */
export function readEntries(bytes: Uint8Array): ZipEntry[] {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const entries: ZipEntry[] = [];
  let offset = 0;
  while (offset + 30 <= bytes.length && view.getUint32(offset, true) === 0x04034b50) {
    const flags = view.getUint16(offset + 6, true);
    const method = view.getUint16(offset + 8, true);
    const crc = view.getUint32(offset + 14, true);
    const size = view.getUint32(offset + 18, true);
    const nameLength = view.getUint16(offset + 26, true);
    const extraLength = view.getUint16(offset + 28, true);
    const name = decoder.decode(bytes.subarray(offset + 30, offset + 30 + nameLength));
    const start = offset + 30 + nameLength + extraLength;
    entries.push({ name, data: bytes.subarray(start, start + size), crc, method, flags, offset });
    offset = start + size;
  }
  return entries;
}

/**
 * Reads the central directory of the archive. The test parses it on its own,
 * because a wrong field offset there makes every reader fail, even when the
 * stored bytes are correct.
 */
export function readCentralDirectory(bytes: Uint8Array): CentralDirectory {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const end = bytes.length - 22;
  assert.equal(view.getUint32(end, true), 0x06054b50, "the archive ends with the directory record");
  const count = view.getUint16(end + 10, true);
  const size = view.getUint32(end + 12, true);
  const offset = view.getUint32(end + 16, true);
  const entries: CentralEntry[] = [];
  let position = offset;
  for (let index = 0; index < count; index += 1) {
    assert.equal(view.getUint32(position, true), 0x02014b50, "the directory entry has its signature");
    const crc = view.getUint32(position + 16, true);
    const nameLength = view.getUint16(position + 28, true);
    const extraLength = view.getUint16(position + 30, true);
    const commentLength = view.getUint16(position + 32, true);
    const localOffset = view.getUint32(position + 42, true);
    const name = decoder.decode(bytes.subarray(position + 46, position + 46 + nameLength));
    entries.push({ name, crc, offset: localOffset });
    position += 46 + nameLength + extraLength + commentLength;
  }
  return { entries, count, size, offset };
}

/** Turns the XML entities of a text run back into characters. */
export function decodeEntities(text: string): string {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

/** The text of the document part, one entry per run. */
export function documentText(xml: string): string[] {
  const runs = [...xml.matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)];
  return runs.map((run) => decodeEntities(run[1] ?? ""));
}

/** Writes the file to a temporary directory and reads the bytes back. */
export async function writeAndRead(name: string, bytes: Uint8Array): Promise<Uint8Array> {
  const directory = await mkdtemp(join(tmpdir(), "phaircom-docx-"));
  try {
    await writeFile(join(directory, name), bytes);
    const read = await readFile(join(directory, name));
    return new Uint8Array(read);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}
