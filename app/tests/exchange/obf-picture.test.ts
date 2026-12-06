import assert from "node:assert/strict";
import { test } from "node:test";
import { zipStore } from "../../src/export/zip.js";
import { checkPicture, checkPictureSafety, sniffContentType } from "../../src/exchange/obf/index.js";
import { planObzImport } from "../../src/exchange/obf/index.js";

/**
 * Tests of the pictures inside a container.
 *
 * The containers are built here from plain bytes with the ZIP writer of
 * the application, so that every case is visible in the test file.
 */

/** A picture of the format "SVG" without active content. */
const PLAIN_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10"/></svg>';

/** A picture of the format "SVG" with a script. */
const ACTIVE_SVG = '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>';

/** The smallest picture of the format "PNG". */
const PNG = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
]);

/** The bytes of a text. */
function bytesOf(text: string): Uint8Array {
  return new TextEncoder().encode(text);
}

/** A metadata document with one symbol and one button. */
function metadata(symbolFile: string, contentType: string): string {
  return JSON.stringify({
    format: 1,
    locale: "de-AT",
    name: "Testtafel",
    pages: [
      {
        id: "board.test",
        name: "Testtafel",
        grid: { columns: 1, rows: 1 },
        buttons: [
          {
            id: "K-01",
            label: "Nein",
            vocalization: "Nein",
            grid: { column: 0, row: 0 },
            visible: true,
            symbol: symbolFile,
          },
        ],
      },
    ],
    symbols: [{ id: "symbol-1", version: "1", file: symbolFile, content_type: contentType }],
  });
}

/** A container with a metadata document and one picture. */
function container(symbolFile: string, contentType: string, picture: Uint8Array): Uint8Array {
  return zipStore([
    { name: "metadata.json", data: bytesOf(metadata(symbolFile, contentType)) },
    { name: symbolFile, data: picture },
  ]);
}

test("the content type of a picture is read from its bytes", () => {
  assert.equal(sniffContentType(bytesOf(PLAIN_SVG)), "image/svg+xml");
  assert.equal(sniffContentType(PNG), "image/png");
  assert.equal(sniffContentType(bytesOf("nur Text")), null);
});

test("a picture with a supported type is accepted", () => {
  const check = checkPicture("image/svg+xml", "symbols/symbol-1.svg", bytesOf(PLAIN_SVG));

  assert.equal(check.ok, true);
});

test("a picture with an unsupported type is refused", () => {
  const check = checkPicture("image/tiff", "symbols/symbol-1.tiff", PNG);

  assert.equal(check.ok, false);
  if (!check.ok) {
    assert.ok(check.reason.includes("image/tiff"));
  }
});

test("a file that holds no picture is refused", () => {
  const check = checkPicture("", "symbols/symbol-1.svg", bytesOf("nur Text"));

  assert.equal(check.ok, false);
});

test("a picture with a script is refused", () => {
  const reason = checkPictureSafety("symbols/symbol-1.svg", bytesOf(ACTIVE_SVG));

  assert.ok(reason !== null);
});

test("a picture without active content is accepted", () => {
  const reason = checkPictureSafety("symbols/symbol-1.svg", bytesOf(PLAIN_SVG));

  assert.equal(reason, null);
});

test("a package with a picture is read and the picture is named as a loss", () => {
  const result = planObzImport(container("symbols/symbol-1.svg", "image/svg+xml", bytesOf(PLAIN_SVG)));

  assert.equal(result.ok, true);
  if (!result.ok) {
    return;
  }
  assert.equal(result.boards.length, 1);
  assert.equal(result.boards[0]?.tiles[0]?.artwork?.id, "symbol-1");
  const codes = result.report.entries.map((entry) => entry.code);
  assert.ok(codes.includes("SYMBOL_PICTURE"));
});

test("a package with a picture that holds a script is refused", () => {
  const result = planObzImport(container("symbols/symbol-1.svg", "image/svg+xml", bytesOf(ACTIVE_SVG)));

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.code, "ACTIVE_CONTENT");
  }
});

test("a package with a picture that is no picture is refused", () => {
  const result = planObzImport(container("symbols/symbol-1.svg", "image/svg+xml", bytesOf("nur Text")));

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.code, "UNSUPPORTED_CONTENT_TYPE");
  }
});

test("a package with a symbol whose type is not supported is refused", () => {
  const result = planObzImport(container("symbols/symbol-1.tiff", "image/tiff", PNG));

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.code, "UNSUPPORTED_CONTENT_TYPE");
  }
});
