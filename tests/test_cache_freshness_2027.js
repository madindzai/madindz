"use strict";
/* Returning-user freshness: HTML/SW never stale, fingerprinted assets
   immutable only on exact match, stale main SW escaped once, Studio
   SW install resilient + update check, reduced-motion everywhere. */
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL", m); } };

for (const f of ["_headers", "studio/_headers"]) {
  const t = read(f);
  ok(!/max-age=300/.test(t), f + " no 300s stale shell");
  ok(!/stale-while-revalidate=86400/.test(t.split("\n").slice(0, 4).join("\n")),
     f + " no day-long stale shell");
}
ok(read("studio/_headers").includes("/sw.js"), "studio _headers sw rule");

const w = read("_worker.js");
ok(w.includes('HTML_CACHE = "public, max-age=0, s-maxage=0, must-revalidate'),
   "main HTML revalidates, no CDN stale window");
ok(w.includes("FINGERPRINT_CACHE") && w.includes("immutable"),
   "fingerprinted immutable kept");

const sw = read("studio/_worker.js");
ok(sw.includes("cacheControl") && sw.includes('path === "/sw.js"'),
   "studio worker cache policy incl sw.js");
ok(/const FINGERPRINTS = \{"/.test(sw), "studio fingerprint map stamped");
ok(sw.includes("must-revalidate"), "studio html revalidates");

const sww = read("studio/sw.js");
ok(sww.includes("Promise.allSettled"), "sw install resilient per file");
ok(sww.includes("skipWaiting") && sww.includes("clients.claim"),
   "sw activates immediately");
ok(/madindz-studio-[0-9a-f]{12}/.test(sww), "sw cache name fingerprinted");
ok(sww.includes('req.mode === "navigate"'), "navigation network-first");

const studio = read("studio/studio.js");
ok(studio.includes('updateViaCache: "none"'), "sw script never HTTP-cached");
ok(studio.includes("visibilitychange") && studio.includes("reg.update()"),
   "returning tab checks update");

const boot = read("boot.js");
ok(boot.includes("madindz-sw-escape") && boot.includes("serviceWorker.controller"),
   "stale main controller escaped once");
ok(boot.includes("sessionStorage"), "escape loop guard");

for (const f of ["madindz.css", "today.css", "studio/studio.css",
                 "tech.css", "pages.css"])
  ok(read(f).includes("prefers-reduced-motion"), f + " reduced motion");

for (const f of ["index.html", "tech.html", "today.html",
                 "studio/index.html", "poster/index.html"]) {
  const t = read(f);
  ok(t.includes('name="color-scheme"'), f + " color-scheme");
  ok(t.includes("viewport-fit=cover"), f + " viewport-fit");
}

console.log(`cache_freshness_2027 ${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
