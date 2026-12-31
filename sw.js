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
const CACHE = "madindz-shell-v2";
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
        .filter(key => key.startsWith("madindz-shell-") && key !== CACHE)
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", event => {
  const req = event.request;
  const reqUrl = new URL(req.url);
  if (req.method === "POST" && reqUrl.pathname === "/share-target") {
    event.respondWith((async () => {
      try {
        const form = await req.formData();
        const cache = await caches.open("madindz-share-v1");
        const files = form.getAll("files").filter(f => f && f.size && f.size <= 10485760 && /\.(png|jpe?g|gif|webp|bmp|avif|txt|md|csv|pdf|docx|xlsx|pptx)$/i.test(f.name || ""));
        for (let i = 0; i < Math.min(files.length, 5); i++) {
          const f = files[i];
          await cache.put("/shared-file-" + i, new Response(f, { headers: {
            "content-type": f.type || "application/octet-stream",
            "x-file-name": encodeURIComponent(f.name || ("shared-" + i))
          }}));
        }
        await cache.put("/shared-meta", new Response(JSON.stringify({
          count: Math.min(files.length, 5),
          text: String(form.get("text") || form.get("title") || form.get("url") || "")
        }), { headers: { "content-type": "application/json" } }));
      } catch {}
      return Response.redirect("/?shared=1", 303);
    })());
    return;
  }
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;
  if (url.pathname.startsWith("/studio/")) return;
  /* Fingerprinted assets (?v=<content hash>) are immutable by
     construction: cache-first exact match, zero network on repeat
     visits — the heavy-phone win. A new release has new hashes. */
  if (/[?&]v=[0-9a-f]{12}\b/.test(url.search) &&
      /\.(?:js|css|png|jpg|jpeg|webp|svg|ico|mp3|woff2)$/.test(url.pathname)) {
    event.respondWith(
      caches.match(req).then(hit => hit || fetch(req).then(res => {
        if (res && res.ok) putBounded(req, res.clone());
        return res;
      }))
    );
    return;
  }
  const isShell = req.mode === "navigate" ||
    /\.(?:html|js|css|webmanifest)$/.test(url.pathname);
  if (isShell) {
    /* Network-first: a new release is seen immediately when online;
       the cached shell only answers when the network is gone.
       ignoreSearch lets the precached unversioned shell answer a
       fingerprinted (?v=) request offline. */
    const network = fetch(req).then(res => {
      if (res && res.ok) putBounded(req, res.clone());
      return res;
    });
    /* Slow network must not strand a heavy phone on a blank page:
       navigation falls back to the cached shell after 2.5s while
       the network copy still updates the cache in background. */
    const timed = req.mode === "navigate"
      ? Promise.race([network, new Promise(res =>
          setTimeout(() => caches.match("/index.html")
            .then(hit => { if (hit) res(hit); }), 2500))])
      : network;
    event.respondWith(
      timed.catch(() => caches.match(req, { ignoreSearch: true })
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
          putBounded(req, copy);
        }
        return res;
      }))
  );
});
