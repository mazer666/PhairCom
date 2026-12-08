/**
 * What the app owns in the local store (PRV-01).
 *
 * The inventory lists the keys of the app with their data class, their
 * purpose and their retention, and the usage estimate counts the bytes of
 * the values that belong to the app.
 */

import type { KeyValueStore, StorageEntry } from "../core/ports.js";
import { describeKey, ownsKey, type StorageKeyNames } from "./inventory.js";

/** The stored keys of the app with data class, purpose and retention. */
export function inventoryEntries(store: KeyValueStore, keys: StorageKeyNames): StorageEntry[] {
  const entries: StorageEntry[] = [];
  for (const key of store.keys()) {
    if (!ownsKey(key, keys.namespace)) {
      continue;
    }
    const described = describeKey(key, keys.namespace);
    if (described !== null) {
      entries.push(described);
    }
  }
  return entries.sort((left, right) => left.key.localeCompare(right.key));
}

/** Removes one key of the store. */
export function removeKey(store: KeyValueStore, key: string): void {
  store.remove(key);
}

/** Removes every key of the store that starts with the prefix. */
export function removeByPrefix(store: KeyValueStore, prefix: string): void {
  for (const key of store.keys()) {
    if (key.startsWith(prefix)) {
      store.remove(key);
    }
  }
}

/** Bytes currently used by the values the app owns. */
export function estimateUsageBytes(store: KeyValueStore, keys: StorageKeyNames): number {
  const encoder = new TextEncoder();
  let total = 0;
  for (const key of store.keys()) {
    if (!ownsKey(key, keys.namespace)) {
      continue;
    }
    const value = store.get(key);
    if (value !== null) {
      total += encoder.encode(value).length;
    }
  }
  return total;
}
