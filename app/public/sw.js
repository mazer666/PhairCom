/**
 * PhairCom offline shell (PLT-02, LOC-01).
 *
 * The worker keeps the application shell of this origin available without a
 * network. The board data is not part of the shell: it lives in the local
 * storage of the page, and this worker neither reads nor writes it.
 *
 * Only the shell is cached. Requests of another origin and requests that do
 * not belong to the shell stay with the browser, so nothing from outside
 * the profile ever reaches the cache.
 */

const CACHE_NAME = "phaircom-shell-v1";
const CACHE_PREFIX = "phaircom-shell-";
const SHELL_DOCUMENT = "./";
const SHELL_ASSETS = ["./index.html", "./manifest.webmanifest"];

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
  event.waitUntil(cacheShell());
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
    event.respondWith(serveShell(request));
    return;
  }
  if (isShellAsset(url)) {
    event.respondWith(serveAsset(request));
  }
});

/**
 * Stores the shell in the cache. The document is required, because without
 * it the profile cannot start offline. The remaining files are optional, so
 * one missing file does not abort the whole preparation.
 */
async function cacheShell() {
  const cache = await caches.open(CACHE_NAME);
  await cache.add(SHELL_DOCUMENT);
  await Promise.allSettled(SHELL_ASSETS.map((asset) => cache.add(asset)));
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

/** Answers a navigation with the cached shell, or with the live page. */
async function serveShell(request) {
  const cached = await caches.match(SHELL_DOCUMENT);
  if (cached) {
    return cached;
  }
  // The shell was not prepared, so the page is loaded the normal way. Without
  // a network the fallback names the missing preparation.
  try {
    return await fetch(request);
  } catch {
    return new Response(OFFLINE_FALLBACK_HTML, {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }
}

/** Answers a shell file from the cache and never stores a new response. */
async function serveAsset(request) {
  const cached = await caches.match(request);
  if (cached) {
    return cached;
  }
  return fetch(request);
}

function isShellAsset(url) {
  return url.pathname === "/index.html" || url.pathname === "/manifest.webmanifest";
}
