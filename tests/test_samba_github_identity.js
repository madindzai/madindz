"use strict";
/* SambaNova own allow flag (NVIDIA separate), GitHub OAuth narrow scope,
   profile (name/avatar/public email) stored + shown like Google. */
const fs = require("fs"), assert = require("assert"), path = require("path");
const root = path.join(__dirname, "..");
const worker = fs.readFileSync(path.join(root, "_worker.js"), "utf8");
const auth = fs.readFileSync(path.join(root, "auth.js"), "utf8");
const headers = fs.readFileSync(path.join(root, "_headers"), "utf8");
let n = 0; const ok = (c, m) => { assert(c, m); n++; };

ok(worker.includes('{ id:"sambanova", key:"SAMBANOVA_API_KEY", allow:"MADINDZ_ALLOW_SAMBANOVA"'),
   "sambanova accepts its own flag");
ok(worker.includes('{ id:"nvidia", key:"NVIDIA_API_KEY", allow:"MADINDZ_ALLOW_PREVIEW_PROVIDERS"'),
   "nvidia stays separate on preview flag");
ok(!worker.includes("scope=repo"), "repo scope gone");
ok(worker.includes('encodeURIComponent("read:user user:email")'),
   "github scope read:user user:email only");
ok(worker.includes("avatar_url: s ? s.avatar_url : null") &&
   worker.includes("name: s ? s.name : null") &&
   worker.includes("email: s ? s.email : null"),
   "status returns name/avatar/email");
ok(worker.includes('me.j.avatar_url.startsWith("https://avatars.githubusercontent.com/")'),
   "avatar host validated");
ok(worker.includes("name: typeof me.j.name") &&
   worker.includes("email: typeof me.j.email"),
   "profile stored in session at callback");
ok(!worker.includes("await ghEnsureVault(tok.access_token"),
   "no repository creation at sign-in (repos are a future stage)");
ok(auth.includes("s.avatar_url") && auth.includes("s.name") &&
   auth.includes("accountIdentity"),
   "github identity rendered like google");
ok(headers.includes("img-src 'self' data: blob: https://avatars.githubusercontent.com"),
   "CSP allows github avatar host only");
console.log(`samba-github-identity ${n}/${n}`);
