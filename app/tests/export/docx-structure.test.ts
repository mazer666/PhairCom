/**
 * The structure of the DOCX export (EDU-03).
 *
 * The tests read the produced file back from a temporary directory and check
 * the bytes of the ZIP container: the parts a word processor needs, the
 * central directory and the page format.
 */

import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DOCX_FORMAT_DESCRIPTION,
  buildDocx,
} from "../../src/export/index.js";
import {
  crc32Reference,
  decoder,
  readCentralDirectory,
  readEntries,
  routine,
  writeAndRead,
} from "./docx-fixtures.js";

test("the export is a ZIP package with the parts a word processor needs", async () => {
  const bytes = await writeAndRead("routine.docx", buildDocx(routine));
  assert.deepEqual([...bytes.subarray(0, 4)], [0x50, 0x4b, 0x03, 0x04]);
  const entries = readEntries(bytes);
  assert.deepEqual(
    entries.map((entry) => entry.name),
    ["[Content_Types].xml", "_rels/.rels", "word/document.xml", "word/_rels/document.xml.rels", "word/numbering.xml"],
  );
  for (const entry of entries) {
    assert.equal(entry.method, 0, "the parts are stored without compression");
    assert.equal(entry.flags & 0x0800, 0x0800, "the name is marked as UTF-8");
    assert.equal(entry.crc, crc32Reference(entry.data), "the CRC-32 matches the stored bytes");
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  assert.equal(view.getUint32(bytes.length - 22, true), 0x06054b50, "the archive ends with the directory record");
});

test("the central directory describes every part of the archive", async () => {
  const bytes = await writeAndRead("routine.docx", buildDocx(routine));
  const entries = readEntries(bytes);
  const directory = readCentralDirectory(bytes);
  assert.equal(directory.count, entries.length, "every part has a directory entry");
  assert.equal(directory.offset + directory.size, bytes.length - 22, "the directory ends before the record");
  assert.deepEqual(
    directory.entries.map((entry) => entry.name),
    entries.map((entry) => entry.name),
    "the directory names the same parts as the local headers",
  );
  for (const [index, entry] of directory.entries.entries()) {
    const local = entries[index];
    assert.ok(local !== undefined, "the part exists");
    assert.equal(entry.crc, local.crc, "the directory carries the same CRC-32");
    assert.equal(entry.offset, local.offset, "the directory points at the local header");
  }
});

test("the steps are a numbered list on an A4 page", async () => {
  const bytes = await writeAndRead("routine.docx", buildDocx(routine));
  const entries = readEntries(bytes);
  const xml = decoder.decode(entries.find((entry) => entry.name === "word/document.xml")?.data ?? new Uint8Array());
  const numbering = decoder.decode(entries.find((entry) => entry.name === "word/numbering.xml")?.data ?? new Uint8Array());
  assert.ok(xml.includes('<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr>'), "the steps use a native list");
  assert.ok(numbering.includes('<w:num w:numId="1">'), "the list numbering is defined");
  assert.ok(xml.includes('<w:pgSz w:w="11906" w:h="16838"'), "the page is A4");
  assert.ok(xml.includes("<w:keepLines/>"), "a step is not split across pages");
});

test("the format description names the parts of the export", () => {
  assert.ok(DOCX_FORMAT_DESCRIPTION.includes("word/document.xml"));
  assert.ok(DOCX_FORMAT_DESCRIPTION.includes("EDU-03"));
});
