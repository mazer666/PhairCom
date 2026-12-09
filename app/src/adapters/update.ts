/**
 * The browser facts of the update path (REL-07).
 *
 * The adapter only reads what the browser knows: a shell that waits in the
 * service worker, and the way to take it over. The rules live in
 * `ui/update-rules.ts`, so the decision is testable without a browser.
 *
 * No network, no storage, no runtime dependency. The facts come from the
 * browser, the rules live in "ui/update-rules.ts".
 */

import { STATE_SCHEMA_VERSION } from "../data/schema.js";
import { REVISION_META_NAME } from "../ui/shell-revision.js";
import type { UpdateFacts } from "../ui/update-types.js";

/** The part of the browser API the adapter needs. */
interface ServiceWorkerContainerLike {
  getRegistration(): Promise<{ waiting: unknown } | undefined>;
}

function container(): ServiceWorkerContainerLike | null {
  const scope = globalThis as unknown as {
    navigator?: { serviceWorker?: ServiceWorkerContainerLike };
  };
  return scope.navigator?.serviceWorker ?? null;
}

/** True when a newer shell waits and can be taken over. */
export async function waitingWorkerAvailable(): Promise<boolean> {
  const serviceWorker = container();
  if (serviceWorker === null) {
    return false;
  }
  const registration = await serviceWorker.getRegistration();
  return registration !== undefined && registration.waiting !== null;
}

/**
 * Hands the waiting shell over to the open page.
 *
 * The page asks the waiting worker to take over and waits for the new
 * worker to control the page. The caller reloads the page afterwards.
 */
export async function applyWaitingWorker(): Promise<boolean> {
  const serviceWorker = container();
  if (serviceWorker === null) {
    return false;
  }
  const registration = await serviceWorker.getRegistration();
  const waiting = registration?.waiting as
    | { postMessage(message: unknown): void }
    | null
    | undefined;
  if (waiting === null || waiting === undefined) {
    return false;
  }
  waiting.postMessage({ type: "skip-waiting" });
  return true;
}

/**
 * The revision of the shell that is running (REL-07).
 *
 * The revision is read from the document that is running, so the page names
 * the release that is really in use and never the one that was requested.
 * A document without the marker names no release.
 */
export function runningRevision(): string | null {
  const marker = document.querySelector('meta[name="' + REVISION_META_NAME + '"]');
  const value = (marker?.getAttribute("content") ?? "").trim();
  return value.length > 0 ? value : null;
}

/** The facts of the update path, as the browser reports them. */
export async function updateFacts(storedVersion: number | null): Promise<UpdateFacts> {
  return {
    shellVersion: STATE_SCHEMA_VERSION,
    storedVersion,
    waitingWorker: await waitingWorkerAvailable(),
    runningRevision: runningRevision(),
  };
}
