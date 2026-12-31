"use strict";
/* Studio PWA service worker: installable + works offline after the
   first visit. Versioned cache (tied to the studio.js ?v= hash, bumped
   every release) so updates never stick: HTML/JS/CSS are network-first
   (fresh when online, cache only as offline fallback), icons are
   cache-first. Cross-origin engine downloads (FFmpeg/MediaPipe CDN)
   are never intercepted or cached here — the browser HTTP cache owns
   them, and no user media ever passes through this worker. */
const CACHE = "madindz-studio-d15e6bc89270";const SHELL = [
  "./",
  "./index.html",
  "./studio.css",
  "./studio.js",
  "./manifest.webmanifest",
  "./favicon.svg",
  "./icon-192.png",
];

/* Bounded runtime cache: fingerprinted variants and images must not
   grow without limit on the user's phone. Oldest entries evict first
   (cache.keys() is insertion order); the shell itself is kept. */
const RUNTIME_MAX = 60;
async function trimCache(cache) {
  try {
    const keys = await cache.keys();
    if (keys.length <= RUNTIME_MAX) return;
    const shellPaths = new Set(SHELL.map(u =>
      new URL(u, self.location.origin).pathname));
    let excess = keys.length - RUNTIME_MAX;
    for (const req of keys) {
      if (excess <= 0) break;
      if (shellPaths.has(new URL(req.url).pathname) && !req.url.includes("?v="))
        continue;
      await cache.delete(req);
      excess--;
    }
  } catch {}
}
async function putBounded(req, res) {
  const cache = await caches.open(CACHE);
  await cache.put(req, res);
  await trimCache(cache);
}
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
  if (/[?&]v=[0-9a-f]{12}\b/.test(url.search) &&
      /\.(?:js|css|png|jpg|jpeg|webp|svg|ico|mp3|woff2)$/.test(url.pathname)) {
    event.respondWith(caches.match(req).then(hit => hit || fetch(req)
      .then(res => { if (res && res.ok) putBounded(req, res.clone()); return res; })));
    return;
  }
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
            putBounded(req, copy);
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
          putBounded(req, copy);
        }
        return res;
      }))
  );
});
