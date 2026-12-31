// MDZ Studio: static assets + isolation headers (COOP/COEP) for ffmpeg.wasm.
// Zero Egress exception, documented: ffmpeg core (~31MB wasm) exceeds the
// Pages 25MB asset limit, so it lazy-loads from jsDelivr CDN on first use
// only (pinned versions + SRI; jsDelivr sends CORP: cross-origin, and the
// page loads it in CORS mode, so COEP require-corp is satisfied; the ffmpeg
// class worker and core run from blob: URLs — workers must be same-origin).
// User video never leaves the browser; only extracted audio (<=8MB) goes
// to madindz.eu.org/api/transcribe for Whisper captions, Turnstile-gated.
const HEADERS = {
  "cross-origin-opener-policy": "same-origin",
  "cross-origin-embedder-policy": "require-corp",
  "cross-origin-resource-policy": "same-origin",
  "content-security-policy":
    "default-src 'self'; script-src 'self' https://madindz.eu.org 'sha256-Mmgs/cJxu+JiOl3gE9z0MnsxwKajU/oJi8EuI4YPwXk=' 'sha256-oULd6XRTFyPurvkqA91/IPMvLUha/jafhf1RuOHGzl0=' 'wasm-unsafe-eval' blob: https://cdn.jsdelivr.net https://unpkg.com https://challenges.cloudflare.com; script-src-attr 'none'; style-src 'self'; style-src-attr 'none'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self'; connect-src 'self' blob: https://cdn.jsdelivr.net https://unpkg.com https://storage.googleapis.com https://madindz.eu.org https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",
  "strict-transport-security": "max-age=31536000; includeSubDomains",
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "x-permitted-cross-domain-policies": "none",
  "referrer-policy": "no-referrer",
  "permissions-policy": "microphone=(self), camera=(), geolocation=(), payment=(), usb=(), bluetooth=(), serial=(), hid=(), midi=(), accelerometer=(), gyroscope=(), magnetometer=()",
};

/* Returning-user freshness: HTML and the service worker always
   revalidate, so a new release is seen without a forced refresh;
   only a correctly fingerprinted asset (?v= matches content) is
   immutable, everything else revalidates. The fingerprint map is
   stamped by scripts/sync_assets.py. */
const FINGERPRINTS = {"/404.css": "d45ce13b9d82", "/apple-touch-icon.png": "42c56c44bb8a", "/dict-studio.js": "701359375828", "/explain.js": "5f092cdfd8c4", "/favicon.ico": "75c8ad0e3863", "/favicon.svg": "9d7c3614a5df", "/icon-192.png": "5880d51bab06", "/icon-512.png": "3480300df9e8", "/maskable-512.png": "ffb34de1fb29", "/og.png": "af79b1dbbe97", "/stock.js": "1ffe30018725", "/studio.css": "b4fb483071ea", "/studio.js": "6340cddbe9d4", "/sw.js": "1ae52b48ad1c"};function cacheControl(url) {
  const path = url.pathname;
  if (path === "/" || path.endsWith("/") || path.endsWith(".html") ||
      path === "/sw.js" || path.endsWith(".webmanifest"))
    return "public, max-age=0, must-revalidate";
  if (/\.(?:js|css|png|jpe?g|webp|svg|ico|mp3|woff2)$/.test(path) &&
      FINGERPRINTS[path] && url.searchParams.get("v") === FINGERPRINTS[path])
    return "public, max-age=31536000, immutable";
  return "public, max-age=0, must-revalidate";
}
export default {
  async fetch(request, env) {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method Not Allowed", {
        status: 405,
        headers: { ...HEADERS, allow: "GET, HEAD", "content-type": "text/plain; charset=utf-8" },
      });
    }
    const u = new URL(request.url);
    if (u.hostname === "madindz-studio.pages.dev")
      return Response.redirect(
        "https://studio.madindz.eu.org" + u.pathname + u.search, 301);
    if (u.pathname === "/index.html")
      return Response.redirect("https://studio.madindz.eu.org/", 301);
    const res = await env.ASSETS.fetch(request);
    const h = new Headers(res.headers);
    for (const [k, v] of Object.entries(HEADERS)) h.set(k, v);
    h.delete("access-control-allow-origin");
    h.set("cache-control", cacheControl(new URL(request.url)));
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
  },
};
