/**
 * Browser adapter for the local store.
 *
 * The library never touches window.localStorage directly: it receives this
 * adapter through the KeyValueStore port, so the same domain code runs in a
 * test double and in the browser (LOC-01, PLT-02).
 *
 * The key names carry the namespace of the data layer; the adapter adds no
 * prefix of its own, so the keys in the profile are the documented ones.
 */

import type { KeyValueStore } from "../core/ports.js";

export class BrowserStore implements KeyValueStore {
  constructor(private readonly area: Storage) {}

  get(key: string): string | null {
    return this.area.getItem(key);
  }

  set(key: string, value: string): void {
    this.area.setItem(key, value);
  }

  remove(key: string): void {
    this.area.removeItem(key);
  }

  keys(): string[] {
    const found: string[] = [];
    for (let index = 0; index < this.area.length; index += 1) {
      const key = this.area.key(index);
      if (key !== null) {
        found.push(key);
      }
    }
    return found;
  }
}
