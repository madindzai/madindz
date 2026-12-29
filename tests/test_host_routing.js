// Wing hosts (owner 28 Dec): poster.madindz.eu.org and
// tech.madindz.eu.org are Active on Pages madindz; each root must open
// its wing directly, main unchanged, deep links/API/auth/sync intact.
const fs = require('fs');
const read = f => fs.readFileSync(__dirname + '/../' + f, 'utf8');
const worker = read('_worker.js'), js = read('madindz.js'), html = read('index.html');
let n = 0, bad = 0;
const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL', m); } };

// Tech root serves the tech page in place (no redirect, no loop).
ok(worker.includes('url.pathname === "/" && url.hostname === "tech.madindz.eu.org"'),
   'tech host root remapped');
ok(worker.includes('wing.pathname = "/tech.html"') &&
   worker.includes('fetchAsset(new Request(wing, request), env)'),
   'tech root rewrites to tech.html asset');
// Only root is remapped: API/auth/sync routing stays before the asset tail.
const tail = worker.indexOf('Wing hosts open their wing');
ok(worker.indexOf('url.pathname === "/api/sync"') < tail &&
   worker.indexOf('url.pathname.startsWith("/api/auth/")') < tail &&
   worker.indexOf('url.pathname.startsWith("/api/poster/")') < tail,
   'api/auth/sync handled before host remap');
ok(!worker.includes('location: "https://tech.madindz.eu.org') &&
   !worker.includes('location: "https://poster.madindz.eu.org'),
   'no wing redirect loop');

// Poster root opens the Poster sheet by hostname, clean URL, root only.
ok(js.includes("location.hostname==='poster.madindz.eu.org'&&location.pathname==='/'") &&
   js.includes("{open:'sheetPlatform',returnTo:null}"),
   'poster host root opens Poster sheet');
ok(/madindz\.js\?v=[0-9a-f]{12}/.test(html), 'madindz.js cache bumped');

// Unified login: session + oauth-state cookies shared on our subdomains
// only, so Gmail login on main is recognised on poster/tech and a login
// started on a wing survives the fixed main-host callback.
ok(worker.includes('h === "madindz.eu.org" || h.endsWith(".madindz.eu.org")') &&
   worker.includes('return "; Domain=.madindz.eu.org"'),
   'cookie domain pinned to our hosts');
ok((worker.match(/cookieDomain\(request\)/g) || []).length >= 5,
   'session/state set+clear all carry the domain');
ok(worker.includes('"https://madindz.eu.org/api/auth/google/callback"'),
   'oauth callback unchanged (registered redirect)');

console.log(bad ? `HOST_ROUTING_FAIL ${bad}/${n}` : `HOST_ROUTING_OK ${n}/${n}`);
process.exit(bad ? 1 : 0);
