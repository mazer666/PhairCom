/**
 * Browser adapter of the offline preparation (PLT-02).
 *
 * The adapter connects the service worker of the profile with the rules of
 * `ui/offline.ts`. The rules decide what the person sees; the adapter only
 * supplies the facts of the browser.
 */

import { offlineState, registerOfflineSupport } from "../ui/offline.js";
import type { OfflineStatus, RegistrationLike, ServiceWorkerLike, ShellEntry } from "../ui/offline.js";

/**
 * Name of the shell cache of the service worker (public/sw.js).
 *
 * The name carries the version of the cache layout, not the revision of a
 * build: the revision of the shell in the cache is an entry of the cache.
 */
export const SHELL_CACHE_NAME = "phaircom-shell-v2";

/** The part of the browser the preparation needs. */
interface ServiceWorkerContainerLike {
  register(script: string): Promise<ServiceWorkerRegistration>;
  /** Resolves when a worker is active. */
  readonly ready: Promise<ServiceWorker>;
}

/** A worker that is not active within this time counts as a failed preparation. */
const READY_TIMEOUT_MS = 5000;

/**
 * The entries of the shell cache of this origin.
 *
 * An empty list means that the shell is not in the cache, so the preparation
 * counts as failed. A browser without the cache API has no offline
 * preparation at all.
 */
export async function shellCacheEntries(): Promise<ShellEntry[]> {
  if (typeof caches === "undefined") {
    return [];
  }
  const cache = await caches.open(SHELL_CACHE_NAME);
  const requests = await cache.keys();
  return requests.map((request) => ({ url: request.url, cached: true }));
}

/**
 * Starts the offline preparation and reports every state change.
 *
 * The cache is read after the worker is active, because the worker stores
 * the shell during its installation. Reading it earlier would report a
 * failed preparation for a profile that is in fact prepared (PLT-02).
 */
export function startOfflinePreparation(onStatus: (status: OfflineStatus) => void): void {
  const container = serviceWorkerContainer();
  if (container === null) {
    onStatus(offlineState("unsupported"));
    return;
  }
  onStatus(offlineState("preparing"));
  void container.register("./sw.js").then(
    async (registration) => {
      const active = await waitForWorker(container);
      if (active === null) {
        onStatus(offlineState("failed"));
        return;
      }
      const entries = await shellCacheEntries();
      registerOfflineSupport(viewOf(registration), { onStatus, entries });
    },
    () => onStatus(offlineState("failed")),
  );
}

/**
 * Waits for an active worker.
 *
 * The wait is limited, because a worker that never becomes active must not
 * leave the person waiting for a notice that never comes.
 */
async function waitForWorker(container: ServiceWorkerContainerLike): Promise<ServiceWorker | null> {
  const timeout = new Promise<null>((resolve) => {
    setTimeout(() => resolve(null), READY_TIMEOUT_MS);
  });
  return Promise.race([container.ready, timeout]);
}

/** The service worker container of the browser, or null without the API. */
function serviceWorkerContainer(): ServiceWorkerContainerLike | null {
  const scope = globalThis as unknown as { navigator?: { serviceWorker?: ServiceWorkerContainerLike } };
  return scope.navigator?.serviceWorker ?? null;
}

/**
 * Maps the registration of the browser to the part the rules need.
 *
 * A worker in the state "installed" or "activating" is not ready yet and is
 * therefore reported as absent; the preparation is then "preparing", not
 * "failed".
 */
function viewOf(registration: ServiceWorkerRegistration): RegistrationLike {
  return {
    active: viewWorker(registration.active),
    installing: viewWorker(registration.installing),
    waiting: viewWorker(registration.waiting),
  };
}

/** Maps one worker to the states the rules know. */
function viewWorker(worker: ServiceWorker | null): ServiceWorkerLike | null {
  if (worker === null) {
    return null;
  }
  if (worker.state === "installing" || worker.state === "activated" || worker.state === "redundant") {
    return { state: worker.state };
  }
  return null;
}
