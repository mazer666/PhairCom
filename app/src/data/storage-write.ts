/**
 * The write protocol of the local state (LOC-03).
 *
 * The protocol has five phases, so an interruption leaves the previous
 * valid board startable and never stores a partial state as valid:
 *
 * 1. The new state goes into the buffer.
 * 2. The settings are written, because they are small and independent.
 * 3. The previous valid state becomes the recovery snapshot.
 * 4. The swap: only now does the new state become the valid one.
 * 5. The buffer has served its purpose and is removed.
 */

import type { KeyValueStore } from "../core/ports.js";
import type { Preferences } from "../core/types.js";
import type { StorageKeyNames } from "./inventory.js";
import { parseStatePayload } from "./state-payload.js";

/** Runs the five phases of the write protocol on the store. */
export function writeStatePhases(
  store: KeyValueStore,
  keys: StorageKeyNames,
  payload: string,
  preferences: Preferences,
): void {
  // Phase 1: the new state goes into the buffer, so an interruption cannot
  // leave a half written main key.
  store.set(keys.pending, payload);
  // Phase 2: the settings are small and independent of the board data.
  store.set(keys.settings, JSON.stringify(preferences));
  // Phase 3: the previous valid state becomes the recovery snapshot.
  const current = store.get(keys.state);
  if (current !== null && parseStatePayload(current).kind === "ok") {
    store.set(keys.snapshot, current);
  }
  // Phase 4: the swap. Only now does the new state become the valid one.
  store.set(keys.state, payload);
  // Phase 5: the buffer has served its purpose.
  store.remove(keys.pending);
}
