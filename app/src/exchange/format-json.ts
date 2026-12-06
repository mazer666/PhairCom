/**
 * The small helpers of the local exchange format (INT-01).
 *
 * They live in their own module so that the format modules can share them
 * without importing each other in a circle.
 */

/** True when the value is a plain object and not an array. */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Deep copy that keeps optional properties with an undefined value, so that a
 * round trip reproduces the exported object exactly.
 */
export function cloneValue<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((entry) => cloneValue(entry)) as unknown as T;
  }
  if (isRecord(value)) {
    const copy: Record<string, unknown> = {};
    for (const key of Object.keys(value)) {
      copy[key] = cloneValue((value as Record<string, unknown>)[key]);
    }
    return copy as unknown as T;
  }
  return value;
}
