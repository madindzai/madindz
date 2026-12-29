const fs = require("fs");
const crypto = require("crypto");
let fail = 0;
const ok = (c, n) => { if (!c) { console.log("FAIL", n); fail++; } };
const md5 = (p) => crypto.createHash("md5").update(fs.readFileSync(p)).digest("hex").slice(0, 12);
const worker = fs.readFileSync("_worker.js", "utf8");
const map = JSON.parse(worker.match(/ASSET_FINGERPRINTS = (\{.*?\});/s)[1]);
for (const [path, token] of Object.entries(map)) {
  const file = path.slice(1);
  ok(fs.existsSync(file), path + " exists");
  if (fs.existsSync(file)) ok(md5(file) === token, path + " fingerprint matches content");
}
ok(map["/i18n.js"] === md5("i18n.js"), "i18n fingerprinted");
const refs = [];
for (const f of ["index.html", "tech.html", "today.html", "404.html", "privacy.html", "terms.html", "data-deletion.html", "hybrid.js", "studio/index.html"]) {
  const t = fs.readFileSync(f, "utf8");
  for (const m of t.matchAll(/([A-Za-z0-9_./-]+\.(?:js|css|png|svg|ico))\?v=([0-9a-f]+)/g)) {
    let p = m[1].replace(/^\/\/studio\.madindz\.eu\.org/, "/studio").replace(/^\/\/madindz\.eu\.org/, "");
    p = p.startsWith("/") ? p : "/" + p;
    if (f.startsWith("studio/") && !m[1].startsWith("/")) p = "/studio/" + m[1];
    refs.push([f, p, m[2]]);
  }
}
for (const [f, p, v] of refs) ok(map[p] === v, f + " ref " + p + "?v=" + v + " matches fingerprint map");
const identity = fs.readFileSync("memory/identity.md", "utf8");
ok(!identity.includes("البكالوريا كميزة"), "baccalaureate not marketed as feature");
ok(!fs.readFileSync("index.html", "utf8").includes("البكالوريا بالفصحى"), "forbidden phrase absent from UI");
if (fail) { console.log("audit fingerprints FAIL", fail); process.exit(1); }
console.log("audit fingerprints OK refs=" + refs.length);
