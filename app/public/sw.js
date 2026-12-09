/**
 * PhairCom offline shell (PLT-02, LOC-01, REL-07).
 *
 * The worker keeps the application shell of this origin available without a
 * network. The board data is not part of the shell: it lives in the local
 * storage of the page, and this worker neither reads nor writes it.
 *
 * The shell is version aware:
 *
 * - Every build writes its revision into the page (the meta tag
 *   "phaircom-revision"), so the page itself names the release in use.
 * - The cache of the shell carries the revision of the build it holds.
 * - The worker compares the revision of the cached shell with the revision
 *   the server offers. A client that comes back therefore receives the new
 *   release, even when the source of this worker did not change at all and
 *   only the build inside it is new.
 *
 * A new release replaces the cached shell only when it is complete. A
 * missing or broken release leaves the last usable shell in the cache, so
 * the profile keeps working offline and no saved record is lost.
 *
 * The rules of the revision are written twice: here, because the worker is a
 * plain file that the browser reads as it is, and in
 * "src/ui/shell-revision.ts", where they are covered by unit tests.
 *
 * Only the shell is cached. Requests of another origin and requests that do
 * not belong to the shell stay with the browser, so nothing from outside the
 * profile ever reaches the cache.
 */

const CACHE_NAME = "phaircom-shell-v2";
const CACHE_PREFIX = "phaircom-shell-";
const SHELL_DOCUMENT = "./";
const SHELL_ASSETS = ["./index.html", "./manifest.webmanifest"];
const REVISION_ENTRY = "./phaircom-revision";
const REVISION_META = /<meta[^>]*name="phaircom-revision"[^>]*content="([^"]*)"/i;
const REVISION_COMMENT = /phaircom-commit:\s*([0-9a-fA-F]{7,40})/;
const APP_MARKERS = ['id="board-grid"', 'id="status-line"'];
const NETWORK_TIMEOUT_MS = 4000;

const OFFLINE_FALLBACK_HTML = [
  "<!DOCTYPE html>",
  '<html lang="de-AT">',
  "<head><meta charset=\"utf-8\"><title>PhairCom</title></head>",
  "<body>",
  "<h1>PhairCom ist offline nicht vorbereitet</h1>",
  "<p>Diese Seite wurde noch nicht fuer den Offline-Betrieb vorbereitet.</p>",
  "<p>Bitte einmal mit Netzwerkverbindung oeffnen. Es sind keine Daten verloren.</p>",
  "</body>",
  "</html>",
].join("");

self.addEventListener("install", (event) => {
  event.waitUntil(prepareShell());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(activateShell());
});

/**
 * Takes over the waiting shell when the page asks for it (REL-07).
 *
 * The message is the only way into the worker: the page sends it, the worker
 * activates at once and the page reloads with the new shell.
 */
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "skip-waiting") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") {
    return;
  }
  const url = new URL(request.url);
  // Another origin is never touched and never cached.
  if (url.origin !== self.location.origin) {
    return;
  }
  if (request.mode === "navigate") {
    event.respondWith(serveNavigation(request));
    return;
  }
  if (isShellAsset(url)) {
    event.respondWith(serveAsset(request));
  }
});

/**
 * Stores the shell in the cache when the worker is installed.
 *
 * The document is required, because without it the profile cannot start
 * offline. A shell that is not complete or has no revision is refused, so
 * the worker never takes over with a broken shell.
 */
async function prepareShell() {
  const response = await fetchShell(SHELL_DOCUMENT);
  if (response === null) {
    throw new Error("the shell could not be fetched");
  }
  const body = await response.clone().text();
  if (!isUsableShell(body)) {
    throw new Error("the shell is not complete");
  }
  await storeShell(response, body);
}

/**
 * Removes older versions of the shell cache and takes over the open pages.
 * Only caches of this worker are removed; other caches of the origin stay.
 */
async function activateShell() {
  const names = await caches.keys();
  const outdated = names.filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME);
  await Promise.all(outdated.map((name) => caches.delete(name)));
  await self.clients.claim();
}

/**
 * Answers a navigation with the shell of the newest complete release.
 *
 * The server is asked first, because it is the only place that knows a new
 * release. The shell in the cache is the answer when the server is not
 * reachable or offers a release that is not complete, so the profile stays
 * usable offline and with a broken deployment.
 */
async function serveNavigation(request) {
  const fresh = await fetchShell(request.url);
  if (fresh !== null) {
    const body = await fresh.clone().text();
    if (isUsableShell(body)) {
      if (await revisionChanged(body)) {
        await storeShell(fresh, body);
      }
      return fresh;
    }
    // The release on the server is not complete. The last usable shell stays
    // in the cache and is used.
    const cached = await cachedShell();
    return cached ?? fresh;
  }
  const cached = await cachedShell();
  if (cached !== null) {
    return cached;
  }
  return new Response(OFFLINE_FALLBACK_HTML, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

/** Answers a shell file from the cache and never stores a new response. */
async function serveAsset(request) {
  const cached = await caches.match(request);
  if (cached) {
    return cached;
  }
  return fetch(request);
}

/**
 * Fetches a file of the origin without the cache of the browser.
 *
 * The timeout keeps the page from waiting forever when the server does not
 * answer. A failure is not an error: the shell in the cache is used then.
 */
async function fetchShell(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), NETWORK_TIMEOUT_MS);
  try {
    const request = new Request(url, { cache: "no-store", credentials: "same-origin" });
    const response = await fetch(request, { signal: controller.signal });
    return response.ok ? response : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Writes the shell and its revision into the cache.
 *
 * The document is stored under the root and under the file name, so both
 * ways into the shell find it. The revision is stored as its own entry, so
 * the cache names the release it holds.
 */
async function storeShell(response, body) {
  const cache = await caches.open(CACHE_NAME);
  await cache.put(SHELL_DOCUMENT, response.clone());
  await cache.put("./index.html", response.clone());
  await cache.put(REVISION_ENTRY, new Response(revisionOf(body) ?? "unknown"));
  await cacheOptionalAssets(cache);
}

/** Adds the files that are not needed for the start of the profile. */
async function cacheOptionalAssets(cache) {
  const optional = SHELL_ASSETS.filter((asset) => asset !== "./index.html");
  await Promise.allSettled(
    optional.map(async (asset) => {
      const response = await fetchShell(asset);
      if (response !== null) {
        await cache.put(asset, response);
      }
    }),
  );
}

/** The shell of the cache, or null when nothing is prepared. */
async function cachedShell() {
  const cache = await caches.open(CACHE_NAME);
  return cache.match(SHELL_DOCUMENT);
}

/** The revision the cache holds, or null when the cache names none. */
async function cachedRevision() {
  const cache = await caches.open(CACHE_NAME);
  const entry = await cache.match(REVISION_ENTRY);
  if (entry === undefined) {
    return null;
  }
  const value = (await entry.text()).trim();
  return value.length > 0 ? value : null;
}

/** True when the offered shell has another revision than the cached one. */
async function revisionChanged(body) {
  const offered = revisionOf(body);
  if (offered === null) {
    return false;
  }
  const cached = await cachedRevision();
  return cached !== offered;
}

/**
 * True when the shell can start the profile.
 *
 * A shell counts as usable when it carries the markers of the application
 * and the revision of its build. A page without them is a broken or foreign
 * document and must not replace the last usable shell.
 */
function isUsableShell(body) {
  return isCompleteShell(body) && revisionOf(body) !== null;
}

/** True when the document holds the markers of the application. */
function isCompleteShell(body) {
  return APP_MARKERS.every((marker) => body.includes(marker));
}

/**
 * The revision of a build.
 *
 * The meta tag of the build is the first choice; the marker of the published
 * demo is the second one, because the demo writes it into the page.
 */
function revisionOf(body) {
  const meta = REVISION_META.exec(body);
  if (meta !== null && meta[1] !== undefined && meta[1].trim().length > 0) {
    return meta[1].trim();
  }
  const comment = REVISION_COMMENT.exec(body);
  if (comment !== null && comment[1] !== undefined) {
    return comment[1];
  }
  return null;
}

function isShellAsset(url) {
  return url.pathname === "/index.html" || url.pathname === "/manifest.webmanifest";
}
