"use strict";
/* Studio PWA service worker: installable + works offline after the
   first visit. Versioned cache (tied to the studio.js ?v= hash, bumped
   every release) so updates never stick: HTML/JS/CSS are network-first
   (fresh when online, cache only as offline fallback), icons are
   cache-first. Cross-origin engine downloads (FFmpeg/MediaPipe CDN)
   are never intercepted or cached here — the browser HTTP cache owns
   them, and no user media ever passes through this worker. */
const CACHE = "madindz-studio-43865ef5ec13";
const SHELL = [
  "./",
  "./index.html",
  "./studio.css",
  "./studio.js",
  "./manifest.webmanifest",
  "./favicon.svg",
  "./apple-touch-icon.png",
  "./icon-192.png",
  "./icon-512.png",
  "./maskable-512.png",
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
        .filter(key => key.startsWith("madindz-studio-") && key !== CACHE)
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const isShell = req.mode === "navigate" ||
    /\.(?:html|js|css|webmanifest)$/.test(url.pathname);
  if (isShell) {
    /* Network-first: a new release is seen immediately when online;
       the cached shell only answers when the network is gone. */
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
          .then(hit => hit || caches.match("./index.html")))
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
