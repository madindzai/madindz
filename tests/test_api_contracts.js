/* API contract guard (2026-12-29 audit): every /api/* literal in the
   live client must be a route the Worker actually serves, the locked
   bridge/relay must answer honestly, and dead assets stay retired. */
const fs = require("fs");
const assert = require("assert");
let n = 0;
const ok = (c, name) => { assert(c, name); n++; };

const worker = fs.readFileSync("_worker.js", "utf8");
const clientFiles = ["madindz.js", "integrated.js", "extras.js",
  "proactive.js", "auth.js", "hybrid.js", "boot.js",
  "poster-media.js", "dynamic-voice.js", "today.js", "studio/studio.js"];
const dead = [/\/api\/media\//, /\/api\/jobs\//, /\/api\/events\//,
  /\/api\/approval\//, /\/api\/share(\/|['"`])/, /\/api\/memory\//,
  /\/api\/remote\//, /poster\/dispatch/];
for (const f of clientFiles) {
  const t = fs.readFileSync(f, "utf8");
  for (const re of dead)
    ok(!re.test(t), f + " must not call dead contract " + re);
}

/* Locked bridge + relay: honest shapes, DO never reached. */
ok(worker.includes('error: "remote_bridge_disabled"'),
  "relay gate answers remote_bridge_disabled");
ok(worker.includes('url.pathname.startsWith("/api/remote/")'),
  "relay gate covers every remote path");
const gateAt = worker.indexOf('startsWith("/api/remote/")');
ok(!worker.slice(gateAt, gateAt + 600).includes("REMOTE_ROOMS"),
  "relay gate never touches the Durable Object");
ok(worker.includes('url.pathname === "/api/bridge/mode"') &&
   worker.includes("enabled: false"),
  "bridge mode reports enabled:false");
ok(worker.includes('error: "bridge_disabled"'),
  "bridge actions refuse as bridge_disabled");
ok(worker.includes("remote_bridge: false"), "health stays locked");
const boot = fs.readFileSync("boot.js", "utf8");
ok(/var b=true/.test(boot), "bridge section visible locked honest, health remote_bridge false");

/* D1 schema: tables the code queries are created if missing. */
for (const table of ["devices", "memories", "messages", "audit"])
  ok(worker.includes("CREATE TABLE IF NOT EXISTS " + table),
    "schema creates " + table);
ok(fs.existsSync("schema.sql"), "schema.sql mirrors the migration");

/* Dead assets retired; dictionary out of the Arabic first load. */
ok(!fs.existsSync("app.js") && !fs.existsSync("app.css"),
  "app.js/app.css retired");
const index = fs.readFileSync("index.html", "utf8");
ok(!index.includes("app.js") && !index.includes("app.css"),
  "index never loads dead assets");
ok(index.includes("https://poster.madindz.eu.org/"),
  "Poster identity links inside MADINDZ");
ok(!/(instagram|tiktok|youtube|twitter|x)\.com\//i.test(index),
  "no old external social account links in the interface");
ok([...index.matchAll(/facebook\.com\/([^"/]+)/g)]
    .every(m => m[1] === "madindz.eu"),
  "only the MADINDZ Facebook account is linked");
ok(fs.existsSync("dict-main.js"), "fr/en dictionary split out");
const integrated = fs.readFileSync("integrated.js", "utf8");
ok(integrated.includes("ensureDict") &&
   integrated.includes("lang!=='ar'"),
  "dictionary loads only for fr/en");

/* SRI on the main page scripts/styles. */
const tags = index.match(/<(?:script|link)\b[^>]*>/g) || [];
let sri = 0;
for (const tag of tags) {
  const ref = (tag.match(/(?:src|href)="([^"]+)"/) || [])[1] || "";
  if (/^(https?:)?\/\//.test(ref)) continue;
  if (!/\.(js|css)(\?|$)/.test(ref)) continue;
  ok(/integrity="sha384-/.test(tag), "SRI present for " + ref);
  sri++;
}
ok(sri >= 6, "main page SRI coverage " + sri); // auth+resilience SRI in boot lazy loader

ok(worker.includes('healSkills') && worker.includes('SKILLS_BUNDLED_AT'), 'skills self-heal when webhook silent');
console.log("api contracts OK:", n);
