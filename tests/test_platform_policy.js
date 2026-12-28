"use strict";
/* Platform-policy guard (owner 28 Dec 2026): policy clarified in code so
   MADINDZ is not banned from Facebook or others. Fails if the public
   privacy/terms/data-deletion contract, the fail-closed official-only
   publish guard, approval-before-save, AI-media label, or the
   no-scraping/no-impersonation code ban regresses. */
const fs = require("fs"), assert = require("assert");
const R = __dirname + "/..";
const read = f => fs.readFileSync(R + "/" + f, "utf8");
let n = 0; const ok = (c, m) => { assert(c, m); n++; };

const privacy = read("privacy.html"), terms = read("terms.html"),
  deletion = read("data-deletion.html"), index = read("index.html"),
  worker = read("_worker.js"), sitemap = read("sitemap.xml");

// Public contract pages exist, canonical, cross-linked, in sitemap.
for (const [name, page] of [["privacy", privacy], ["terms", terms]]) {
  ok(page.includes(`rel="canonical" href="https://madindz.eu.org/${name}.html"`), name + " canonical");
  ok(page.includes('href="/privacy.html"') && page.includes('href="/terms.html"')
    && page.includes('href="/data-deletion.html"'), name + " cross-links");
  ok(sitemap.includes(`https://madindz.eu.org/${name}.html`), name + " sitemap");
}
ok(index.includes('href="/privacy.html"') && index.includes('href="/terms.html"')
  && index.includes('href="/data-deletion.html"'), "settings guide links policy pages");
ok(deletion.includes('href="/privacy.html"') && deletion.includes('href="/terms.html"'),
  "data-deletion links privacy/terms");

// Policy content: official only, no scraping/spam/fake/impersonation,
// approval first, AI label, copyright route, honest beta, no data sale.
for (const phrase of ["الطرق الرسمية", "scraping", "موافقتك الصريحة",
  "ما نبيعوش بياناتك", "content@madindz.eu.org"])
  ok(privacy.includes(phrase), "privacy: " + phrase);
for (const phrase of ["رسمي برك", "موافقة قبل كل خروج", "السبام",
  "التفاعل الوهمي", "انتحال الحسابات", "محتوى ذكاء اصطناعي",
  "حقوق النشر", "بيتا", "ما كاش أرقام وهمية"])
  ok(terms.includes(phrase), "terms: " + phrase);

// Policy in code: frozen constants, fail-closed publish, approval gate,
// AI label recorded on drafts, rate limits present.
ok(worker.includes("const PLATFORM_POLICY = Object.freeze({"), "policy constants");
for (const f of ["scraping: false", "spam: false", "fakeEngagement: false",
  "automationImpersonation: false", "banEvasionAccounts: false",
  "approvalBeforePublishReplySend: true",
  'externalPublish: "official_api_only_fail_closed"'])
  ok(worker.includes(f), "policy flag " + f);
ok(/PLATFORM_POLICY\.externalPublish ===\s*"official_api_only_fail_closed"\)\s*\n\s*return json\(\{ error: "feature_not_connected", published: false,/
  .test(worker), "external publish fail-closed 501");
ok(worker.includes('error: "approval_required"'), "approval required before save");
ok(worker.includes("aiLabel: body.aiGenerated === true"), "AI label on draft");
ok((worker.match(/rateLimit\(request, env,/g) || []).length >= 10, "rate limits wired");

// No scraping/impersonation machinery anywhere in shipped code.
const codeFiles = ["_worker.js", "integrated.js", "app.js", "madindz.js",
  "poster-media.js", "poster/_worker.js", "studio/studio.js"];
for (const f of codeFiles) {
  const src = read(f);
  ok(!/puppeteer|playwright|selenium|headless.?chrome|webdriver/i.test(src),
    f + ": no browser-automation impersonation");
  ok(!/graph\.facebook\.com|api\.instagram\.com/i.test(src),
    f + ": no unofficial Meta API call while review pending");
}
console.log(`PLATFORM_POLICY_OK checks=${n}`);
