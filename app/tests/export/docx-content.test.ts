/**
 * The content and the pictures of the DOCX export (EDU-03, EDU-05).
 *
 * The tests read the document part of the produced file back and check the
 * text inside it, the preview that goes with it, the name of the file and
 * the picture of a symbol.
 */

import assert from "node:assert/strict";
import { test } from "node:test";
import type { Routine } from "../../src/core/types.js";
import {
  NO_STEPS_NOTICE,
  buildDocx,
  docxFileName,
  routineText,
} from "../../src/export/index.js";
import type { DocxPicture } from "../../src/export/index.js";
import {
  decoder,
  documentText,
  readEntries,
  routine,
  writeAndRead,
} from "./docx-fixtures.js";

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
