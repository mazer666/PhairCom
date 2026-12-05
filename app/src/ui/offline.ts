/**
 * Offline preparation of the hosted profile (PLT-02, LOC-01).
 *
 * The service worker keeps the application shell available without a
 * network. The board itself is not part of the shell: it stays in the local
 * storage of the page, and the worker never reads or writes it.
 *
 * This module turns the state of the service worker into the visible
 * notice, so a person can see whether the offline preparation worked. It
 * holds no DOM access: the browser results arrive as data, which keeps the
 * behaviour testable without a browser.
 */

/** The four states of the offline preparation. */
export type OfflineState = "preparing" | "ready" | "failed" | "unsupported";

/** A state of the offline preparation as it is shown to the user. */
export interface OfflineStatus {
  /** The state itself, for the logic of the interface. */
  readonly state: OfflineState;
  /**
   * German sentence for the visible notice. It is null in the ready state,
   * because a successful preparation has nothing to warn about.
   */
  readonly notice: string | null;
}

/**
 * The German sentences of the visible notice, one per state. The interface
 * and the documentation read the same texts from here.
 */
export const OFFLINE_NOTICES: Readonly<Record<OfflineState, string | null>> = {
  preparing:
    "Die Offline-Vorbereitung läuft. Bis sie abgeschlossen ist, wird das Board nur mit Netzwerkverbindung geladen.",
  ready: null,
  failed:
    "Die Offline-Vorbereitung ist fehlgeschlagen. Das Board ist ohne Netzwerk möglicherweise nicht verfügbar.",
  unsupported:
    "Dieser Browser unterstützt die Offline-Vorbereitung nicht. Das Board wird mit Netzwerkverbindung geladen.",
};

/**
 * Positive confirmation after a successful preparation. It is no warning
 * notice, therefore it is not part of OFFLINE_NOTICES.
 */
export const OFFLINE_READY_CONFIRMATION =
  "Offline vorbereitet: Das Board ist ohne Netzwerk nutzbar.";

/** Input of offlineState; an unknown outcome is never reported as success. */
export type OfflineStateInput = OfflineState | "unknown" | null | undefined;

/**
 * Describes a state of the offline preparation with its visible notice.
 * An input that is not one of the four states counts as failed, because an
 * unrecognised outcome is no evidence of a prepared profile.
 */
export function offlineState(status: OfflineStateInput): OfflineStatus {
  const state: OfflineState = isOfflineState(status) ? status : "failed";
  return { state, notice: OFFLINE_NOTICES[state] };
}

function isOfflineState(status: OfflineStateInput): status is OfflineState {
  return typeof status === "string" && status in OFFLINE_NOTICES;
}

/** One entry of the shell cache, as the cache API reports it. */
export interface ShellEntry {
  /** URL of the cached resource. */
  readonly url: string;
  /** True when the resource is actually stored in the cache. */
  readonly cached: boolean;
}

/**
 * Paths of the application shell inside the profile root. The document is
 * the entry point; without it the profile cannot start offline.
 */
export const SHELL_PATHS: readonly string[] = ["/", "/index.html"];

/** Script of the service worker, relative to the profile root. */
export const SERVICE_WORKER_SCRIPT = "./sw.js";

/** Base for the resolution of relative URLs; never sent to the network. */
const PROFILE_BASE = "https://profile.invalid/";

/**
 * True when the application shell is in the cache. Only entries of the own
 * origin count: the cache of another origin is never part of the profile.
 */
export function isShellCached(entries: readonly ShellEntry[]): boolean {
  return entries.some((entry) => entry.cached && isOwnOrigin(entry.url) && isShellPath(entry.url));
}

function isOwnOrigin(url: string): boolean {
  // A protocol relative URL points to another origin.
  if (url.startsWith("//")) {
    return false;
  }
  if (!isAbsolute(url)) {
    return true;
  }
  const origin = currentOrigin();
  return origin !== null && new URL(url).origin === origin;
}

function isAbsolute(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

function isShellPath(url: string): boolean {
  const path = pathOf(url);
  return path !== null && SHELL_PATHS.includes(path);
}

function pathOf(url: string): string | null {
  try {
    return new URL(url, PROFILE_BASE).pathname;
  } catch {
    return null;
  }
}

/** Origin of the running page, or null outside a browser. */
function currentOrigin(): string | null {
  const location = (globalThis as unknown as { location?: { origin?: unknown } }).location;
  return typeof location?.origin === "string" ? location.origin : null;
}

/** The part of the service worker state the offline preparation depends on. */
export interface ServiceWorkerLike {
  /** Lifecycle state of the worker. */
  readonly state: "installing" | "activated" | "redundant" | "unknown";
}

/** The part of the service worker registration the preparation depends on. */
export interface RegistrationLike {
  readonly active: ServiceWorkerLike | null;
  readonly installing: ServiceWorkerLike | null;
  readonly waiting: ServiceWorkerLike | null;
}

/** The part of the browser API the registration needs. */
export interface ServiceWorkerNavigatorLike {
  register(script: string, options?: { scope?: string }): Promise<RegistrationLike>;
}

/** Receives every visible state change of the offline preparation. */
export type OfflineStatusCallback = (status: OfflineStatus) => void;

export interface OfflineSupportOptions {
  /** Called with the state that the interface has to show. */
  readonly onStatus: OfflineStatusCallback;
  /**
   * Entries of the shell cache. The preparation counts as ready only when
   * the shell is really in the cache, so the caller reads them from the
   * cache of the own origin.
   */
  readonly entries?: readonly ShellEntry[];
}

/**
 * Reports the state of an existing service worker registration.
 *
 * A browser without service workers has no registration; that is the
 * unsupported state, not a failed preparation.
 */
export function registerOfflineSupport(
  registration: RegistrationLike | null,
  options: OfflineSupportOptions,
): void {
  if (registration === null) {
    options.onStatus(offlineState("unsupported"));
    return;
  }
  if (registration.installing !== null || registration.waiting !== null) {
    options.onStatus(offlineState("preparing"));
    return;
  }
  const active = registration.active;
  if (active !== null && active.state === "activated" && isShellCached(options.entries ?? [])) {
    options.onStatus(offlineState("ready"));
    return;
  }
  options.onStatus(offlineState("failed"));
}

/**
 * Registers the service worker and reports every state change.
 *
 * A browser without the service worker API passes null and ends in the
 * unsupported state; a refused registration ends in the failed state.
 */
export function registerServiceWorker(
  navigator: ServiceWorkerNavigatorLike | null,
  options: OfflineSupportOptions,
): void {
  if (navigator === null) {
    options.onStatus(offlineState("unsupported"));
    return;
  }
  options.onStatus(offlineState("preparing"));
  navigator.register(SERVICE_WORKER_SCRIPT).then(
    (registration) => registerOfflineSupport(registration, options),
    () => options.onStatus(offlineState("failed")),
  );
}
