/**
 * A small raw DEFLATE decoder (RFC 1951) for the ZIP container (INT-02).
 *
 * Decision and limits, recorded here because the choice belongs to the
 * reader:
 *
 * - The browser has no API that reads a ZIP file, so the container itself
 *   is parsed by this application (see "zip.ts").
 * - The browser has "DecompressionStream", but its "deflate-raw" format
 *   only exists in newer engines (Chrome 112+, Firefox 113+, Safari 16.4+)
 *   and the API is asynchronous only. A small own decoder keeps the reader
 *   synchronous, free of a runtime dependency and usable in every engine
 *   the browser profile may run in.
 * - The decoder covers what a ZIP container needs: stored blocks, fixed and
 *   dynamic Huffman blocks. It does not cover a multi-part stream, because
 *   a ZIP entry is a single DEFLATE stream.
 * - The decoder is verified against the compression of Node ("zlib") in
 *   the unit tests of the application.
 */

import { BitReader, buildHuffman, decodeSymbol, InflateError } from "./inflate-bits.js";
import type { Huffman } from "./inflate-bits.js";

export { InflateError };

/** Length of the extra bits of every length code. */
const LENGTH_EXTRA: readonly number[] = [
  0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2,
  3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0,
];

/** Base value of every length code. */
const LENGTH_BASE: readonly number[] = [
  3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31,
  35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258,
];

/** Extra bits of every distance code. */
const DISTANCE_EXTRA: readonly number[] = [
  0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6,
  7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13,
];

/** Base value of every distance code. */
const DISTANCE_BASE: readonly number[] = [
  1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193,
  257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193,
  12289, 16385, 24577,
];

/** Order in which the code lengths of the code length alphabet appear. */
const CODE_LENGTH_ORDER: readonly number[] = [
  16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15,
];

/** A buffer that grows while it is written to. */
class OutputBuffer {
  private bytes = new Uint8Array(1024);
  private length = 0;

  /** The number of bytes written so far. */
  get size(): number {
    return this.length;
  }

  /** Appends one byte. */
  push(byte: number): void {
    this.ensure(this.length + 1);
    this.bytes[this.length] = byte;
    this.length += 1;
  }

  /** Copies a block of bytes that is already in the buffer. */
  copy(distance: number, amount: number): void {
    if (distance > this.length) {
      throw new InflateError("the deflate stream points behind its own output");
    }
    this.ensure(this.length + amount);
    let source = this.length - distance;
    for (let index = 0; index < amount; index += 1) {
      this.bytes[this.length] = this.bytes[source] ?? 0;
      this.length += 1;
      source += 1;
    }
  }

  /** The written bytes. */
  toUint8Array(): Uint8Array {
    return this.bytes.slice(0, this.length);
  }

  /** Makes room for the given number of bytes. */
  private ensure(size: number): void {
    if (size <= this.bytes.length) {
      return;
    }
    let next = this.bytes.length * 2;
    while (next < size) {
      next *= 2;
    }
    const grown = new Uint8Array(next);
    grown.set(this.bytes.subarray(0, this.length));
    this.bytes = grown;
  }
}

/** The Huffman tables of the fixed block of the format. */
function fixedTables(): { literals: Huffman; distances: Huffman } {
  const literalLengths = new Uint8Array(288);
  literalLengths.fill(8, 0, 144);
  literalLengths.fill(9, 144, 256);
  literalLengths.fill(7, 256, 280);
  literalLengths.fill(8, 280, 288);
  const distanceLengths = new Uint8Array(30);
  distanceLengths.fill(5);
  return {
    literals: buildHuffman(literalLengths, 288),
    distances: buildHuffman(distanceLengths, 30),
  };
}

/** Reads the tables of a dynamic block. */
function dynamicTables(reader: BitReader): { literals: Huffman; distances: Huffman } {
  const literalAmount = reader.readBits(5) + 257;
  const distanceAmount = reader.readBits(5) + 1;
  const codeAmount = reader.readBits(4) + 4;
  const codeLengths = new Uint8Array(19);
  for (let index = 0; index < codeAmount; index += 1) {
    codeLengths[CODE_LENGTH_ORDER[index] ?? 0] = reader.readBits(3);
  }
  const codeTable = buildHuffman(codeLengths, 19);
  const lengths = new Uint8Array(literalAmount + distanceAmount);
  let filled = 0;
  while (filled < lengths.length) {
    const symbol = decodeSymbol(reader, codeTable);
    if (symbol < 16) {
      lengths[filled] = symbol;
      filled += 1;
      continue;
    }
    const repeat = repeatOf(symbol, reader);
    const value = symbol === 16 ? (lengths[filled - 1] ?? 0) : 0;
    if (filled + repeat > lengths.length) {
      throw new InflateError("the deflate stream holds too many code lengths");
    }
    lengths.fill(value, filled, filled + repeat);
    filled += repeat;
  }
  return {
    literals: buildHuffman(lengths.subarray(0, literalAmount), literalAmount),
    distances: buildHuffman(lengths.subarray(literalAmount), distanceAmount),
  };
}

/** The number of times a code of the code length alphabet repeats. */
function repeatOf(symbol: number, reader: BitReader): number {
  if (symbol === 16) {
    return 3 + reader.readBits(2);
  }
  if (symbol === 17) {
    return 3 + reader.readBits(3);
  }
  return 11 + reader.readBits(7);
}

/** Decodes one block of compressed data into the output. */
function inflateBlock(
  reader: BitReader,
  output: OutputBuffer,
  literals: Huffman,
  distances: Huffman,
): void {
  for (;;) {
    const symbol = decodeSymbol(reader, literals);
    if (symbol < 256) {
      output.push(symbol);
      continue;
    }
    if (symbol === 256) {
      return;
    }
    const length = readLength(reader, symbol);
    const distance = readDistance(reader, distances);
    output.copy(distance, length);
  }
}

/** The length of a match of the block. */
function readLength(reader: BitReader, symbol: number): number {
  const index = symbol - 257;
  if (index >= LENGTH_BASE.length) {
    throw new InflateError("the deflate stream holds an invalid length code");
  }
  return (LENGTH_BASE[index] ?? 0) + reader.readBits(LENGTH_EXTRA[index] ?? 0);
}

/** The distance of a match of the block. */
function readDistance(reader: BitReader, distances: Huffman): number {
  const symbol = decodeSymbol(reader, distances);
  if (symbol >= DISTANCE_BASE.length) {
    throw new InflateError("the deflate stream holds an invalid distance code");
  }
  return (DISTANCE_BASE[symbol] ?? 0) + reader.readBits(DISTANCE_EXTRA[symbol] ?? 0);
}

/** Decodes a stored block, which is not compressed at all. */
function inflateStored(reader: BitReader, output: OutputBuffer): void {
  reader.alignToByte();
  const header = reader.readBytes(4);
  const length = (header[0] ?? 0) | ((header[1] ?? 0) << 8);
  const inverse = (header[2] ?? 0) | ((header[3] ?? 0) << 8);
  if ((length ^ 0xffff) !== inverse) {
    throw new InflateError("the deflate stream holds a damaged stored block");
  }
  for (const byte of reader.readBytes(length)) {
    output.push(byte);
  }
}

/**
 * Decodes a raw DEFLATE stream (RFC 1951) into its bytes.
 *
 * The limit stops a stream that expands without end; the caller names the
 * refusal when the limit is reached (INT-03).
 */
export function inflateRaw(data: Uint8Array, maxOutputBytes = 64 * 1024 * 1024): Uint8Array {
  const reader = new BitReader(data);
  const output = new OutputBuffer();
  for (;;) {
    const last = reader.readBits(1);
    const type = reader.readBits(2);
    if (type === 0) {
      inflateStored(reader, output);
    } else if (type === 1) {
      const tables = fixedTables();
      inflateBlock(reader, output, tables.literals, tables.distances);
    } else if (type === 2) {
      const tables = dynamicTables(reader);
      inflateBlock(reader, output, tables.literals, tables.distances);
    } else {
      throw new InflateError("the deflate stream holds an unknown block type");
    }
    if (output.size > maxOutputBytes) {
      throw new InflateError("the deflate stream expands beyond the allowed size");
    }
    if (last === 1) {
      return output.toUint8Array();
    }
  }
}
