import assert from "node:assert/strict";
import { test } from "node:test";
import { deflateRawSync, gzipSync } from "node:zlib";
import { crc32, inflateRaw, readZip } from "../../src/exchange/obf/index.js";
import { zipStore } from "../../src/export/zip.js";

/**
 * Tests of the container reader.
 *
 * The decoder is compared with the compression of Node ("zlib"), so that
 * the own implementation is measured against a known implementation and
 * not only against itself.
 */

/** The bytes of a text. */
function bytesOf(text: string): Uint8Array {
  return new TextEncoder().encode(text);
}

/** A container with one stored entry. */
function storedContainer(text: string): Uint8Array {
  return zipStore([{ name: "metadata.json", data: bytesOf(text) }]);
}

test("a stored entry is read again", () => {
  const result = readZip(storedContainer("Hallo Welt"));

  assert.equal(result.ok, true);
  if (!result.ok) {
    return;
  }
  assert.equal(new TextDecoder().decode(result.entries.get("metadata.json")), "Hallo Welt");
});

test("the CRC-32 of a known text is the known value", () => {
  // The check value of the ZIP format for the bytes "123456789".
  assert.equal(crc32(bytesOf("123456789")), 0xcbf43926);
});

test("a deflated entry is unpacked again", () => {
  const text = "Das ist ein Text mit Wiederholung. ".repeat(40);
  const compressed = new Uint8Array(deflateRawSync(bytesOf(text)));
  const restored = inflateRaw(compressed);

  assert.equal(new TextDecoder().decode(restored), text);
});

test("a deflated entry of every size is unpacked again", () => {
  for (const size of [0, 1, 2, 17, 260, 5000, 70000]) {
    const text = "x".repeat(size);
    const compressed = new Uint8Array(deflateRawSync(bytesOf(text)));
    assert.equal(new TextDecoder().decode(inflateRaw(compressed)), text, `size ${size}`);
  }
});

test("text that compresses to many blocks is unpacked again", () => {
  const parts: string[] = [];
  for (let index = 0; index < 2000; index += 1) {
    parts.push(`Zeile ${index} mit deutschem Text und Umlauten: äöüß.`);
  }
  const text = parts.join("\n");
  const compressed = new Uint8Array(deflateRawSync(bytesOf(text)));

  assert.equal(new TextDecoder().decode(inflateRaw(compressed)), text);
});

test("a stream that is not DEFLATE is refused with a reason", () => {
  const gzipped = new Uint8Array(gzipSync(bytesOf("Hallo")));

  assert.throws(() => inflateRaw(gzipped));
});

test("a damaged container is refused with a named reason", () => {
  const container = storedContainer("Hallo Welt");
  // The bytes of the entry follow the local header and the name.
  const dataStart = 30 + "metadata.json".length;
  container[dataStart] = (container[dataStart] ?? 0) ^ 0xff;

  const result = readZip(container);

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.code, "DAMAGED_CONTAINER");
  }
});

test("a name that leaves the container is refused", () => {
  const container = zipStore([{ name: "../outside.txt", data: bytesOf("x") }]);

  const result = readZip(container);

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.code, "UNSAFE_NAME");
  }
});

test("a container with a name that leaves the container is refused", () => {
  const container = zipStore([{ name: "symbols/../../outside.txt", data: bytesOf("x") }]);

  const result = readZip(container);

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.code, "UNSAFE_NAME");
  }
});

test("an entry that is too large is refused", () => {
  const container = storedContainer("Hallo Welt");

  const result = readZip(container, { maxEntryBytes: 2 });

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.code, "PACKAGE_TOO_LARGE");
  }
});

test("a container with too many entries is refused", () => {
  const container = storedContainer("Hallo Welt");

  const result = readZip(container, { maxEntries: 0 });

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.code, "PACKAGE_TOO_LARGE");
  }
});
