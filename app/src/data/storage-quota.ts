/**
 * Recognising a full storage (LOC-03).
 *
 * The browser reports an exhausted quota in several shapes, and the
 * adapter has to name the condition as "storage full" in every one of
 * them, so the user sees the reason with the next step.
 */

/** True when the error reports an exhausted quota, in any of the known shapes. */
export function isQuotaError(error: unknown): boolean {
  if (typeof error !== "object" || error === null) {
    return false;
  }
  const asRecord = error as { name?: unknown; code?: unknown; message?: unknown };
  const name = String(asRecord.name ?? "");
  const code = asRecord.code;
  const message = String(asRecord.message ?? "");
  const known = name === "QuotaExceededError" || name === "NS_ERROR_DOM_QUOTA_REACHED";
  return known || code === 22 || code === 1014 || /quota/i.test(message);
}
