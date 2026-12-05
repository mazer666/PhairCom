/**
 * Barrel of the local data layer (LOC-01, LOC-02, LOC-03, PRV-01, PRV-02).
 *
 * The layer is platform free: it works on the injected KeyValueStore and on
 * pure functions, so the browser adapter and the tests use the same code.
 */
export * from "./backup.js";
export * from "./inventory.js";
export * from "./memory-store.js";
export * from "./storage.js";
