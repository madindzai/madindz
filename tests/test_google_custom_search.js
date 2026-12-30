"use strict";
/* Google Custom Search fallback beside Tavily: order, mapping, honest
   no-key fallthrough, SerpApi branch gone. Mocked fetch: no quota spent. */
const fs = require("fs"), assert = require("assert"), path = require("path");
const root = path.join(__dirname, "..");
const worker = fs.readFileSync(path.join(root, "_worker.js"), "utf8");
let n = 0; const ok = (c, m) => { assert(c, m); n++; };

ok(!worker.includes("SERPAPI") && !worker.includes("serpapi.com"),
   "serpapi branch removed");
ok(worker.indexOf("api.tavily.com/search") <
   worker.indexOf("www.googleapis.com/customsearch/v1"),
   "tavily primary, google fallback");
ok(worker.includes("env.GOOGLE_CUSTOM_SEARCH_API_KEY && env.GOOGLE_CUSTOM_SEARCH_CX"),
   "both google vars required");

const start = worker.indexOf("async function liveSearchUpstream");
const end = worker.indexOf("\n}\n", start) + 3;
const trust = worker.slice(worker.indexOf("const SHORTENER_HOSTS"),
  worker.indexOf("/* Two-Tier Eviction Cache"));
const grabFn = name => { const i = worker.indexOf("async function " + name);
  return worker.slice(i, worker.indexOf("\n}\n", i) + 3); };
const body = trust + grabFn("liveSearchTavily") + grabFn("liveSearchGoogle") +
  worker.slice(start, end).replace("liveSearchUpstream", "liveSearch");
let calls = [];
const fetchTimeout = async (url, opts) => {
  calls.push(String(url));
  if (String(url).includes("tavily"))
    return { ok: true, json: async () => ({ results: [] }) };
  return { ok: true, json: async () => ({ items: [
    { title: "خبر", link: "https://example.dz/a", snippet: "نص" },
    { title: "سيئ", link: "javascript:alert(1)", snippet: "x" },
  ] }) };
};
const liveSearch = new Function("fetchTimeout", body + "; return liveSearch;")(fetchTimeout);

(async () => {
  const env = { TAVILY_API_KEY: "t", GOOGLE_CUSTOM_SEARCH_API_KEY: "k",
                GOOGLE_CUSTOM_SEARCH_CX: "cx" };
  const found = await liveSearch(env, "آخر أخبار الجزائر");
  ok(found && found.provider === "google_custom_search",
     "empty tavily falls through to google");
  ok(found.results.length === 1 && found.results[0].url === "https://example.dz/a",
     "items mapped, non-http link dropped");
  ok(calls.length === 2 && calls[1].includes("cx=cx") && calls[1].includes("num=8"),
     "google called once with cx and num=8 (trust filter headroom)");
  calls = [];
  ok(await liveSearch({}, "أخبار") === null && calls.length === 0,
     "no keys: honest null, zero egress");
  ok(await liveSearch({ GOOGLE_CUSTOM_SEARCH_API_KEY: "k" }, "أخبار") === null,
     "key without cx stays off");
  console.log(`google-custom-search ${n}/${n}`);
})().catch(e => { console.error(e); process.exit(1); });
