"use strict";
/* MADINDZ main service worker: the basic shell works offline after
   the first visit, and a new release is never trapped behind an old
   cache. HTML/JS/CSS are network-first (fresh when online, cache
   only as the offline fallback); /sw.js itself is served
   must-revalidate and registered with updateViaCache:"none", so the
   worker script is never HTTP-cached. API calls, non-GET requests
   and cross-origin traffic are never intercepted or cached, and no
   user content ever passes through this worker. Identity is DZ:
   Algerian Darija first; other dialects are understood as a service,
   never the default. */
const CACHE = "madindz-shell-v1";
const SHELL = [
  "/",
  "/index.html",
  "/madindz.css",
  "/boot.js",
  "/madindz.js",
  "/integrated.js",
  "/hybrid.js",
  "/auth.js",
  "/resilience.js",
  "/manifest.webmanifest",
  "/favicon.svg",
  "/icon-192.png",
];
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      /* One missing shell file must not fail the whole install and
         strand the returning user on the previous worker. */
      .then(cache => Promise.allSettled(SHELL.map(u => cache.add(u))))
      .then(() => self.skipWaiting())
  );
});
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(key => key.startsWith("madindz-shell-") && key !== CACHE)
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;
  if (url.pathname.startsWith("/studio/")) return;
  const isShell = req.mode === "navigate" ||
    /\.(?:html|js|css|webmanifest)$/.test(url.pathname);
  if (isShell) {
    /* Network-first: a new release is seen immediately when online;
       the cached shell only answers when the network is gone.
       ignoreSearch lets the precached unversioned shell answer a
       fingerprinted (?v=) request offline. */
    event.respondWith(
      fetch(req)
        .then(res => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then(cache => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true })
          .then(hit => hit || (req.mode === "navigate"
            ? caches.match("/index.html")
            : Response.error())))
    );
    return;
  }
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req)
      .then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(cache => cache.put(req, copy));
        }
        return res;
      }))
  );
});
