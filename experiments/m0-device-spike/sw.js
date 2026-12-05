"use strict";

const version = "phaircom-m0-20261205-v4";
const scope = self.registration.scope;
const known = new Set(["./", "./index.html", "./style.css", "./app.js"].map(path => new URL(path, scope).href));

self.addEventListener("install", event => {
  // A new shell is usable only when every required file is cached.
  event.waitUntil(caches.open(version).then(cache => cache.addAll(
    Array.from(known, url => new Request(url, {cache:"reload"}))
  )));
});

self.addEventListener("activate", event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", event => {
  const {request} = event;
  if (request.method !== "GET" || !known.has(request.url)) return;
  event.respondWith(caches.open(version).then(async cache =>
    (await cache.match(request)) ?? fetch(request)
  ));
});
