/**
 * Public surface of the PhairCom core domain (M1).
 *
 * The barrel keeps one import path for the domain and re-exports the three
 * modules. The shared contract in `types.ts` and `ports.ts` is imported by
 * the modules themselves and stays unchanged.
 */

export * from "./board.js";
export * from "./routine.js";
export * from "./seed.js";
