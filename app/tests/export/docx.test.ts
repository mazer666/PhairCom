/**
 * Tests of the DOCX export (EDU-03, EDU-05).
 *
 * The tests read the produced file back from a temporary directory and check
 * its bytes, because the contract of the export is a file that other
 * programs open: the ZIP container, its parts and the text inside the
 * document part.
 */

import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import type { Routine } from "../../src/core/types.js";
import {
  DOCX_FORMAT_DESCRIPTION,
  NO_STEPS_NOTICE,
  buildDocx,
  docxFileName,
  routineText,
} from "../../src/export/index.js";
import type { DocxPicture } from "../../src/export/index.js";

const routine: Routine = {
  id: "routine-1",
  title: "Jetzt-Danach",
  locale: "de-AT",
  revision: 2,
  steps: [
    { id: "routine-1-S01", text: "Jetzt: Lesen", artwork: { id: "concept-read", version: "1.0.0" } },
    { id: "routine-1-S02", text: "Danach: Pause" },
  ],
};

const decoder = new TextDecoder();

interface ZipEntry {
  name: string;
  data: Uint8Array;
  crc: number;
  method: number;
  flags: number;
  offset: number;
}

interface CentralEntry {
  name: string;
  crc: number;
  offset: number;
}

interface CentralDirectory {
  entries: CentralEntry[];
  count: number;
  size: number;
  offset: number;
}

/** CRC-32 written without a table, so the test does not reuse the code under test. */
function crc32Reference(data: Uint8Array): number {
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
function readEntries(bytes: Uint8Array): ZipEntry[] {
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
function readCentralDirectory(bytes: Uint8Array): CentralDirectory {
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
function decodeEntities(text: string): string {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

/** The text of the document part, one entry per run. */
function documentText(xml: string): string[] {
  const runs = [...xml.matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)];
  return runs.map((run) => decodeEntities(run[1] ?? ""));
}

/** Writes the file to a temporary directory and reads the bytes back. */
async function writeAndRead(name: string, bytes: Uint8Array): Promise<Uint8Array> {
  const directory = await mkdtemp(join(tmpdir(), "phaircom-docx-"));
  try {
    await writeFile(join(directory, name), bytes);
    const read = await readFile(join(directory, name));
    return new Uint8Array(read);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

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

test("the document holds the title, the content language and the steps in order", async () => {
  const bytes = await writeAndRead("routine.docx", buildDocx(routine));
  const document = readEntries(bytes).find((entry) => entry.name === "word/document.xml");
  assert.ok(document !== undefined, "the document part exists");
  const xml = decoder.decode(document.data);
  const text = documentText(xml);
  const content = text.join("\n");
  assert.equal(text[0], "Jetzt-Danach");
  assert.ok(text.includes("Content language: de-AT"), "the content language is named");
  const positions = routine.steps.map((step) => content.indexOf(step.text));
  for (const position of positions) {
    assert.ok(position >= 0, "every step text is in the document");
  }
  assert.deepEqual(positions, [...positions].sort((a, b) => a - b), "the steps keep their order");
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

test("a symbol reference is named and no image or external part is shipped", async () => {
  const bytes = await writeAndRead("routine.docx", buildDocx(routine));
  const entries = readEntries(bytes);
  const xml = decoder.decode(entries.find((entry) => entry.name === "word/document.xml")?.data ?? new Uint8Array());
  assert.ok(
    documentText(xml).some((line) => line.includes("Symbol: concept-read, version 1.0.0")),
    "the symbol of a step is named in the text",
  );
  assert.equal(
    entries.filter((entry) => entry.name.startsWith("word/media/")).length,
    0,
    "no image is embedded",
  );
  for (const entry of entries.filter((item) => item.name.endsWith(".rels"))) {
    assert.ok(!decoder.decode(entry.data).includes("External"), "no relationship points outside the package");
  }
});

test("a routine without steps says so instead of writing an empty body", async () => {
  const empty: Routine = { ...routine, id: "routine-empty", steps: [] };
  const bytes = await writeAndRead("empty.docx", buildDocx(empty));
  const document = readEntries(bytes).find((entry) => entry.name === "word/document.xml");
  assert.ok(document !== undefined, "the document part exists");
  const xml = decoder.decode(document.data);
  assert.ok(documentText(xml).includes(NO_STEPS_NOTICE), "the document states that there are no steps");
  assert.ok(!xml.includes("<w:numPr>"), "no empty list item is written");
});

test("an invalid routine is rejected with a reason", async () => {
  const withoutTitle = { ...routine, title: "" };
  const withUnknownLocale = { ...routine, locale: "xx-XX" };
  const withStepWithoutText = { ...routine, steps: [{ id: "routine-1-S01", text: "" }] };
  assert.throws(() => buildDocx(withoutTitle as Routine), /routine title/);
  assert.throws(() => buildDocx(withUnknownLocale as Routine), /locale/);
  assert.throws(() => buildDocx(withStepWithoutText as Routine), /step text/);
  assert.throws(() => routineText(withoutTitle as Routine), /routine title/);
  assert.throws(() => docxFileName(withoutTitle as Routine), /routine title/);
});

test("the preview lines match what the document contains", () => {
  assert.deepEqual(routineText(routine), [
    "Jetzt-Danach",
    "Content language: de-AT",
    "1. Jetzt: Lesen (Symbol: concept-read, version 1.0.0)",
    "2. Danach: Pause",
  ]);
  assert.deepEqual(routineText({ ...routine, steps: [] }), [
    "Jetzt-Danach",
    "Content language: de-AT",
    NO_STEPS_NOTICE,
  ]);
});

test("the file name names the routine and the date", () => {
  assert.equal(
    docxFileName(routine, new Date(Date.UTC(2026, 11, 5))),
    "phaircom-routine-routine-1-2026-12-05.docx",
  );
  assert.equal(
    docxFileName({ ...routine, id: "routine 1" }, new Date(Date.UTC(2026, 0, 9))),
    "phaircom-routine-routine-1-2026-01-09.docx",
  );
  assert.throws(() => docxFileName(routine, new Date("not a date")), /date/);
});

test("the format description names the parts of the export", () => {
  assert.ok(DOCX_FORMAT_DESCRIPTION.includes("word/document.xml"));
  assert.ok(DOCX_FORMAT_DESCRIPTION.includes("EDU-03"));
});

test("a picture of a symbol is embedded with an alternative text", async () => {
  const picture: DocxPicture = {
    stepId: "routine-1-S01",
    conceptId: "cross.ja",
    bytes: new Uint8Array([0x89, 0x50, 0x4e, 0x47]),
    alt: "Ja",
  };
  const bytes = await writeAndRead("routine.docx", buildDocx(routine, [picture]));
  const entries = readEntries(bytes);
  const media = entries.find((entry) => entry.name === "word/media/image1.png");
  assert.ok(media !== undefined, "the picture is a part of the package");
  assert.deepEqual([...media.data], [...picture.bytes], "the bytes are the picture");
  const xml = decoder.decode(entries.find((entry) => entry.name === "word/document.xml")?.data ?? new Uint8Array());
  assert.ok(xml.includes("<w:drawing>"), "the document places the picture");
  assert.ok(xml.includes("descr=\"Ja\""), "the picture carries its alternative text");
  assert.ok(xml.includes("r:embed=\"rId2\""), "the picture points at its media part");
  const rels = decoder.decode(
    entries.find((entry) => entry.name === "word/_rels/document.xml.rels")?.data ?? new Uint8Array(),
  );
  assert.ok(rels.includes("Target=\"media/image1.png\""), "the relationship names the media part");
  const types = decoder.decode(
    entries.find((entry) => entry.name === "[Content_Types].xml")?.data ?? new Uint8Array(),
  );
  assert.ok(types.includes("Extension=\"png\""), "the package declares the picture type");
});
