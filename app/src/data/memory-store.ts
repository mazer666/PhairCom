/**
 * In-memory key/value store and explicit failure doubles.
 *
 * The browser adapter that really touches localStorage belongs to a later
 * work package. Until then this store is the reference implementation of
 * the KeyValueStore port and the test bed for storage failures.
 *
 * The failure doubles are part of the library on purpose: storage failure
 * simulation has to be explicit and repeatable, not an accident of a test
 * that happens to run out of memory.
 */

import type { KeyValueStore } from "../core/ports.js";

/** Error thrown by a store whose quota is exhausted. */
export class QuotaExceededError extends Error {
  constructor(message = "The storage quota is exceeded.") {
    super(message);
    this.name = "QuotaExceededError";
  }
}

/** Error thrown when a write is interrupted before it can be completed. */
export class WriteInterruptedError extends Error {
  constructor(message = "The write was interrupted.") {
    super(message);
    this.name = "WriteInterruptedError";
  }
}

/**
 * A plain in-memory store. It never leaves the process, which makes it a
 * safe stand-in for local data in tests and in the first app shell.
 */
export class MemoryKeyValueStore implements KeyValueStore {
  private readonly entries = new Map<string, string>();

  get(key: string): string | null {
    const value = this.entries.get(key);
    return value === undefined ? null : value;
  }

  set(key: string, value: string): void {
    this.entries.set(key, value);
  }

  remove(key: string): void {
    this.entries.delete(key);
  }

  keys(): string[] {
    return [...this.entries.keys()];
  }

  /** Read-only view of the stored values, used by assertions. */
  snapshot(): Record<string, string> {
    return Object.fromEntries(this.entries);
  }

  /** Preloads values, used to set up a starting point. */
  seed(values: Record<string, string>): void {
    for (const [key, value] of Object.entries(values)) {
      this.entries.set(key, value);
    }
  }
}

/** Wrapper that turns one write into a quota failure. */
export class QuotaExceededKeyValueStore implements KeyValueStore {
  private readonly inner: KeyValueStore;
  private readonly failOnKey: string | null;

  constructor(inner: KeyValueStore = new MemoryKeyValueStore(), failOnKey: string | null = null) {
    this.inner = inner;
    this.failOnKey = failOnKey;
  }

  get(key: string): string | null {
    return this.inner.get(key);
  }

  set(key: string, value: string): void {
    if (this.failOnKey === null || this.failOnKey === key) {
      throw new QuotaExceededError();
    }
    this.inner.set(key, value);
  }

  remove(key: string): void {
    this.inner.remove(key);
  }

  keys(): string[] {
    return this.inner.keys();
  }
}

/**
 * Wrapper that interrupts a write. With `failAfterApply` the value reaches
 * the store before the error is raised, which reproduces a store that dies
 * in the middle of an operation; otherwise the write fails before it is
 * applied.
 */
export class InterruptingKeyValueStore implements KeyValueStore {
  private readonly inner: KeyValueStore;
  private readonly failOnKey: string;
  private readonly failAfterApply: boolean;
  private failed = false;

  constructor(inner: KeyValueStore, failOnKey: string, failAfterApply = false) {
    this.inner = inner;
    this.failOnKey = failOnKey;
    this.failAfterApply = failAfterApply;
  }

  get(key: string): string | null {
    return this.inner.get(key);
  }

  set(key: string, value: string): void {
    if (this.failOnKey === key && !this.failed) {
      this.failed = true;
      if (this.failAfterApply) {
        this.inner.set(key, value);
      }
      throw new WriteInterruptedError();
    }
    this.inner.set(key, value);
  }

  remove(key: string): void {
    this.inner.remove(key);
  }

  keys(): string[] {
    return this.inner.keys();
  }
}
