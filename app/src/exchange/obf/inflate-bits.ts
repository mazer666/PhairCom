/**
 * The bits and the Huffman tables of the DEFLATE format (RFC 1951).
 *
 * The parts of the decoder that do not read a block live here, so that
 * every file stays small enough to be reviewed line by line.
 */

/** Raised when a byte stream is not a valid DEFLATE stream. */
export class InflateError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InflateError";
  }
}

/** Longest Huffman code of the format. */
export const MAX_BITS = 15;

/** A Huffman table: the number of codes per length and the symbols. */
export interface Huffman {
  counts: Int32Array;
  symbols: Int32Array;
}

/** Reads bits from a byte stream, least significant bit first. */
export class BitReader {
  private position = 0;
  private buffer = 0;
  private count = 0;

  constructor(private readonly data: Uint8Array) {}

  /** Reads the given number of bits. */
  readBits(amount: number): number {
    while (this.count < amount) {
      if (this.position >= this.data.length) {
        throw new InflateError("the deflate stream ends too early");
      }
      this.buffer |= (this.data[this.position] ?? 0) << this.count;
      this.position += 1;
      this.count += 8;
    }
    const value = this.buffer & ((1 << amount) - 1);
    this.buffer >>>= amount;
    this.count -= amount;
    return value;
  }

  /** Drops the bits up to the next byte boundary. */
  alignToByte(): void {
    const extra = this.count % 8;
    this.buffer >>>= extra;
    this.count -= extra;
  }

  /** Reads whole bytes, first the ones that are still in the buffer. */
  readBytes(amount: number): Uint8Array {
    const out = new Uint8Array(amount);
    let written = 0;
    while (this.count >= 8 && written < amount) {
      out[written] = this.buffer & 0xff;
      written += 1;
      this.buffer >>>= 8;
      this.count -= 8;
    }
    while (written < amount) {
      if (this.position >= this.data.length) {
        throw new InflateError("the deflate stream ends too early");
      }
      out[written] = this.data[this.position] ?? 0;
      written += 1;
      this.position += 1;
    }
    return out;
  }
}

/** Builds the canonical Huffman table of the given code lengths. */
export function buildHuffman(lengths: Uint8Array, amount: number): Huffman {
  const counts = new Int32Array(MAX_BITS + 1);
  for (let index = 0; index < amount; index += 1) {
    const length = lengths[index] ?? 0;
    counts[length] = (counts[length] ?? 0) + 1;
  }
  counts[0] = 0;
  const offsets = new Int32Array(MAX_BITS + 2);
  for (let length = 1; length <= MAX_BITS; length += 1) {
    offsets[length + 1] = (offsets[length] ?? 0) + (counts[length] ?? 0);
  }
  const symbols = new Int32Array(amount);
  for (let index = 0; index < amount; index += 1) {
    const length = lengths[index] ?? 0;
    if (length > 0) {
      symbols[offsets[length] ?? 0] = index;
      offsets[length] = (offsets[length] ?? 0) + 1;
    }
  }
  return { counts, symbols };
}

/** Decodes one symbol of a Huffman table. */
export function decodeSymbol(reader: BitReader, table: Huffman): number {
  let code = 0;
  let first = 0;
  let index = 0;
  for (let length = 1; length <= MAX_BITS; length += 1) {
    code |= reader.readBits(1);
    const count = table.counts[length] ?? 0;
    if (code - first < count) {
      return table.symbols[index + (code - first)] ?? -1;
    }
    index += count;
    first = (first + count) << 1;
    code <<= 1;
  }
  throw new InflateError("the deflate stream holds an invalid code");
}
