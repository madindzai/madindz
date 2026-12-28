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
    "default-src 'self'; script-src 'self' 'sha256-Mmgs/cJxu+JiOl3gE9z0MnsxwKajU/oJi8EuI4YPwXk=' 'sha256-oULd6XRTFyPurvkqA91/IPMvLUha/jafhf1RuOHGzl0=' 'wasm-unsafe-eval' blob: https://cdn.jsdelivr.net https://unpkg.com https://challenges.cloudflare.com; script-src-attr 'none'; style-src 'self'; style-src-attr 'none'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self'; connect-src 'self' blob: https://cdn.jsdelivr.net https://unpkg.com https://storage.googleapis.com https://madindz.eu.org https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",
  "strict-transport-security": "max-age=31536000; includeSubDomains",
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "x-permitted-cross-domain-policies": "none",
  "referrer-policy": "no-referrer",
  "permissions-policy": "microphone=(self), camera=(), geolocation=(), payment=(), usb=(), bluetooth=(), serial=(), hid=(), midi=(), accelerometer=(), gyroscope=(), magnetometer=()",
};
export default {
  async fetch(request, env) {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method Not Allowed", {
        status: 405,
        headers: { ...HEADERS, allow: "GET, HEAD", "content-type": "text/plain; charset=utf-8" },
      });
    }
    const res = await env.ASSETS.fetch(request);
    const h = new Headers(res.headers);
    for (const [k, v] of Object.entries(HEADERS)) h.set(k, v);
    h.delete("access-control-allow-origin");
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
  },
};
