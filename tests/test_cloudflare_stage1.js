// Cloudflare stage 1: _routes static bypass, ?v immutable, no ghost poster worker.
const fs = require("fs");
let n = 0;
const ok = (c, m) => { n++; if (!c) { console.error("FAIL", m); process.exit(1); } };
const read = p => fs.readFileSync(p, "utf8");

// _routes.json: worker only for app/API/HTML; every static asset
// bypasses the Function entirely (Pages static is unlimited/free,
// Function invocations are the scarce free quota). _headers still
// applies security + must-revalidate to the bypassed static files.
const routes = JSON.parse(read("_routes.json"));
ok(routes.version === 1, "routes version 1");
ok(routes.include.includes("/*"), "worker included everywhere else");
for (const ext of ["js", "css", "png", "jpg", "jpeg", "webp", "svg",
    "ico", "mp3", "woff2", "json", "zip", "txt", "xml", "webmanifest"]) {
  ok(routes.exclude.includes("/*." + ext), "static bypass ." + ext);
  ok(routes.exclude.includes("/*/*." + ext), "nested static bypass ." + ext);
}
for (const bad of ["/*.html", "/api/*", "/*", "/tech", "/"])
  ok(!routes.exclude.includes(bad), "never excluded " + bad);
ok(routes.include.length + routes.exclude.length <= 100,
  "routes within Pages limit");

// _headers: narrower Cache-Control detaches the broad /* value first
// (Cloudflare joins repeated headers with a comma otherwise).
const headers = read("_headers");
const blocks = headers.split(/\n(?=\/)/).map(b => b.trim()).filter(Boolean);
const cacheOf = pat => {
  const b = blocks.find(x => x.startsWith(pat + "\n"));
  return b || "";
};
for (const pat of ["/*.js", "/*.css", "/*.png", "/*.svg", "/*.ico", "/*.mp3"]) {
  const b = cacheOf(pat);
  ok(b.includes("! Cache-Control"), pat + " detaches broad cache");
  ok(b.indexOf("! Cache-Control") < b.indexOf("must-revalidate"), pat + " revalidate after detach");
  ok(b.includes("max-age=0, must-revalidate")&&!b.includes("immutable"), pat + " revalidate, fingerprint-only immutable in worker");
}
// Service worker revalidates, and its rule comes after /*.js.
const sw = cacheOf("/studio/sw.js");
ok(sw.includes("max-age=0, must-revalidate") && !sw.includes("immutable"), "sw revalidates");
ok(headers.indexOf("/studio/sw.js") > headers.indexOf("/*.js"), "sw rule after js rule");
// No block sets Cache-Control twice without a detach between.
for (const b of blocks) {
  const sets = (b.match(/^\s+Cache-Control:/gm) || []).length;
  ok(sets <= 1, "single Cache-Control per block: " + b.split("\n")[0]);
}

// Worker: ?v= is the fingerprint, stale ghost fingerprints gone.
const w = read("_worker.js");
ok(w.includes("VERSIONED_ASSET") && w.includes('url.searchParams.get("v")'),
  "worker ?v immutable");
ok(w.includes("ASSET_FINGERPRINTS[path]") && !w.includes("qr.js"), "fingerprint map validated, ghost qr deleted");
ok(w.includes("31536000, immutable"), "worker immutable value");

// Ghost poster worker/headers deleted; poster page stays.
ok(!fs.existsSync("poster/_worker.js"), "poster/_worker.js deleted");
ok(!fs.existsSync("poster/_headers"), "poster/_headers deleted");
ok(read("poster/index.html").includes("madindz.eu.org/#poster"), "poster page intact");

// Every first-party js/css reference carries ?v= (immutable is safe).
let refs = 0;
for (const dir of [".", "studio", "poster"]) {
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith(".html")) continue;
    const t = read(dir + "/" + f);
    for (const m of t.matchAll(/(?:src|href)="([^"]+\.(?:js|css))(\?v=[^"]*)?"/g)) {
      if (/^https?:/.test(m[1])) continue;
      refs++;
      ok(!!m[2], "versioned ref " + m[1] + " in " + dir + "/" + f);
    }
  }
}
ok(refs >= 10, "versioned refs found " + refs);

// Workers free-tier secrets: D1 schema awaited only on D1 paths,
// usage writes batched + coalesced, no console logging of anything,
// AI Gateway cache opt-in only (embeddings), never chat.
ok(w.includes("D1_PATHS") && w.includes('D1_PATHS.has(pathname)'),
  "D1 schema only awaited on D1 paths");
ok(!/try \{\n      await ensureD1Schema\(env\);/.test(w),
  "no unconditional D1 await in fetch");
ok(w.includes("env.DB.batch(batch.map"), "usage flush is one D1 batch");
ok(w.includes("usageFlushScheduled"), "usage flush coalesced");
ok(!/console\.(log|warn|error|info)/.test(w), "no console logging");
ok(w.includes("skipCache: !opts.cache"), "gateway cache opt-in only");
ok((w.match(/cache: true/g) || []).length >= 1 &&
  !/cache: true[^}]*messages/.test(w), "gateway cache never for chat messages");

// Manifest tracks _routes.json, drops ghost poster files.
const man = JSON.parse(read("SYNC-MANIFEST.json"));
const paths = man.files.map(f => f.path);
ok(paths.includes("_routes.json"), "manifest has _routes.json");
ok(!paths.includes("poster/_worker.js") && !paths.includes("poster/_headers"),
  "manifest drops ghost poster files");
ok(paths.includes("tests/test_cloudflare_stage1.js"), "manifest has guard");

console.log("cloudflare_stage1", n, "checks OK");
