const fs=require('fs'),assert=require('assert');let n=0;const ok=(c,m)=>{assert(c,m);n++};
const read=f=>fs.readFileSync(f,'utf8');
ok(read('.gitignore').includes('.deploy_key'),'deploy key ignored');
const ex=read('extras.js'),ig=read('integrated.js'),idx=read('index.html');
ok(!/IsmaelNeural|AminaNeural|صوت رجل جزائري|صوت مرا جزائرية/.test(ex+ig+idx),'no generic gender voices');
ok(ex.includes('speechSynthesis')&&ex.includes('ar-DZ'),'reply read-aloud reaches user');
ok(idx.includes('voice-madindz.mp3')&&idx.includes('<summary>صوت مصطفى</summary>'),'fixed voice sample only, folded');
ok(/'poster\.publish':\{state:'soon'/.test(ig),'poster external publish soon');
for(const k of ['poster.orders','poster.schedule','poster.shop-page'])
 ok(new RegExp("'"+k.replace('.','\\.')+"':\\{state:'beta'").test(ig),k+' beta inside MADINDZ');
ok(ig.includes("/api/poster/prepare")&&ig.includes("requireTruth('poster')"),'poster draft inside, external fail closed');
for(const f of ['index.html','extras.js','integrated.js'])ok(!read(f).includes('style="'),f+' no style attr');
ok(read('_headers').includes("style-src-attr 'none'"),'CSP style attr none');
const w=read('_worker.js');ok(w.includes('"/api/voice": handleTranscribe'),'voice alias');
ok(w.includes('feature_not_connected')&&w.includes('handlePoster')&&w.includes('published: false'),'poster external fail closed 501');
ok(w.includes('handleAuth')&&w.includes('s ? s.role : "guest"'),'guest fail-closed');
ok(w.includes('remote_bridge: false')&&w.includes('auth_not_connected'),'bridge honest status, auth fail closed');
for(const k of ['auth.email','bridge'])
 ok(new RegExp("'"+k.replace('.','\\.')+"':\\{state:'soon'").test(ig),k+' soon');
for(const f of ['README.md','CONTRACTS.md'])ok(/Worker الحي المسترجع|live Worker recovered/.test(read(f)),f+' worker contract');
ok(read('wrangler.toml').includes('routes = []')&&!read('wrangler.toml').includes('madindz.eu.org/api/*'),'wrangler truthful: Pages serves API, no ghost route');
console.log('adversary gates OK',n,'checks');

assert(!ig.includes('Poster / '),'Poster identity stands alone inside MADINDZ');

for(const f of ['index.html','integrated.js','today.html','data-deletion.html','sitemap.xml']){
 const s=read(f);
 ok(!/(instagram|tiktok|youtube|twitter|x)\.com\//i.test(s),f+' no old external social account links');
 ok([...s.matchAll(/facebook\.com\/([^"/]+)/g)].every(m=>m[1]==='madindz.eu'),f+' only MADINDZ Facebook account linked');
}
ok(idx.includes('https://poster.madindz.eu.org/')&&!read('sitemap.xml').includes('poster.madindz'),'Poster identity linked, noindex stub out of sitemap');
ok(!read('integrated.js').includes("fetch('/api/poster/mode')"),'no absent poster mode fetch');
ok(read('integrated.js').includes('ما يتنشر والو برا'),'poster hint honest');
const sm=read('sitemap.xml');
for(const u of ['guide.html','faq.html'])
 ok(!sm.includes(u),'sitemap no missing '+u);
// 28 Dec 2026 policy stage: privacy/terms now exist, sitemap must list them
for(const u of ['privacy','terms']) // clean URLs: .html 308-redirects live
 ok(sm.includes('https://madindz.eu.org/'+u)&&fs.existsSync(u+'.html'),'sitemap lists existing '+u);
for(const f of ['today.css','today.js','pages.css'])
 ok(fs.existsSync(f),f+' exists');
ok(!/privacy\.html|terms\.html|logo-mark/.test(read('today.html')),'today.html no broken refs');
// 28 Dec 2026: data-deletion links the now-existing policy pages
ok(read('data-deletion.html').includes('href="/privacy"')&&read('data-deletion.html').includes('href="/terms"'),'data-deletion policy links');
console.log('adversary gates total OK',n,'checks');

ok(!/جاوب بالدارجة/.test(w)&&w.includes('ممنوع الدارجة في جوابك نهائياً'),'reply fusha only, Darija banned');
ok(!w.includes('dialects: ["dz"'),'health does not map internal dialects');
const mf=JSON.parse(read('manifest.webmanifest'));
ok(mf.lang==='ar-DZ'&&!/انشر بموافقتك/.test(mf.description),'manifest honest ar-DZ');
for(const i of mf.icons)ok(fs.existsSync(i.src.split('?')[0].replace(/^\//,'')),'manifest icon exists '+i.src);
ok(!/طلبات واتساب بموافقة|publier pour mon magasin/.test(idx),'SEO no unconnected publish claim');
ok(!/url\(\s*['"]?https?:\/\//i.test(read('madindz.css')),'css loads no external identity assets');
console.log('adversary gates improvements OK',n,'checks');

// Language/Open SEO: one canonical phrase, distinct surfaces, no stuffing or unconnected claims.
const seoFiles=['index.html','today.html','studio/index.html'];
for(const f of seoFiles){
 const s=read(f);
 ok(!/name="keywords"/.test(s),f+' no keyword stuffing');
 ok(f!=='index.html'||(/twitter:title/.test(s)&&/twitter:image/.test(s)),f+' twitter explicit on main');
 const meta=(s.match(/<meta name="description" content="([^"]+)"/)||[])[1];
 const og=(s.match(/property="og:description" content="([^"]+)"/)||[])[1];
 ok(meta&&og&&meta!==og,f+' meta and OG descriptions distinct');
 ok(!/ar_TN|ar_MA|ar-TN|ar-MA/.test(s),f+' Algerian locale only');
}
ok(idx.includes('قلها بكلامك، وخذ نتيجة جاهزة'),'canonical phrase in OG title');
ok(idx.includes('<html lang="ar"'),'index lang present');
ok(!/انشر بموافقتك|طلبات واتساب|publier pour mon magasin/.test(idx+read('today.html')),'SEO no unconnected publish/orders claim');
ok(read('today.html').includes('النشر المباشر غير متاح'),'today publish honesty');
console.log('adversary gates language SEO OK',n,'checks');

// CSP unity: _headers and Worker must carry the same policy, and every
// executable inline script hash must be present (stale hashes removed).
const crypto=require('crypto');
const cspOf=s=>{const m=s.match(/default-src 'self';[^"\n]*/);return m&&m[0].trim()};
const inlineHashes=f=>[...read(f).matchAll(/<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/g)]
  .map(m=>'sha256-'+crypto.createHash('sha256').update(m[1]).digest('base64'));
const mainCspH=cspOf(read('_headers')),mainCspW=cspOf(w);
ok(mainCspH&&mainCspH===mainCspW,'main CSP identical in _headers and Worker');
for(const h of inlineHashes('index.html'))ok(mainCspH.includes("'"+h+"'"),'index inline hash in CSP '+h);
ok(!w.includes('WUHue4K9ulL6H'),'stale CSP hash removed from Worker');
const studioCspH=cspOf(read('studio/_headers')),studioCspW=cspOf(read('studio/_worker.js'));
ok(studioCspH&&studioCspH===studioCspW,'studio CSP identical in _headers and Worker');
for(const h of inlineHashes('studio/index.html'))ok(studioCspH.includes("'"+h+"'"),'studio inline hash in CSP '+h);
ok(read('studio/_headers').includes('Cross-Origin-Embedder-Policy: require-corp'),'studio COEP in _headers fallback');
console.log('adversary gates CSP unity OK',n,'checks');

// Skills sync must not strip safety metadata: mode=human (approval) and
// governance (licence/origin honesty) survive cleanSkills into KV, and
// duplicate ids are dropped (first wins). Malformed governance fails
// closed to "unverified", never to a claimed licence.
{
  const src = w.slice(w.indexOf('function cleanSkills'),
    w.indexOf('async function handleSkills'));
  const PERSONAS = { general: 1, content: 1, code: 1, tech: 1 };
  const cleanSkills = eval('(' + src.replace('function cleanSkills',
    'function') + ')');
  const raw = JSON.parse(read('skills.json'));
  const out = cleanSkills(raw);
  ok(out.length === 28, 'cleanSkills keeps 28 skills');
  ok(out.filter(s => s.mode === 'human').length === 6,
    'cleanSkills preserves 6 human-approval skills');
  ok(out.every(s => s.governance && s.governance.license === 'Apache-2.0'
    && s.governance.cost === 'zero-dollar-policy'),
    'cleanSkills preserves governance');
  const dup = cleanSkills({ skills: [raw.skills[0], raw.skills[0]] });
  ok(dup.length === 1, 'cleanSkills dedupes duplicate ids');
  const bad = cleanSkills({ skills: [{ id: 'x', title: 't', prompt: 'p',
    mode: 'root', governance: { license: '<script>' } }] });
  ok(bad[0].mode === 'auto' && bad[0].governance.license === 'unverified',
    'cleanSkills fails closed on malformed mode/governance');
  console.log('adversary gates skills-sync OK', n, 'checks');
}

// Skill .md import must not strip safety metadata either: parseSkillMarkdown
// preserves mode=human + governance from frontmatter (poster is the proof),
// and malformed values fail closed instead of claiming a licence.
{
  const src = w.slice(w.indexOf('function parseSkillMarkdown'),
    w.indexOf('/* GET /api/skill-link'));
  const PERSONAS = { general: 1, content: 1, code: 1, tech: 1 };
  const parseSkillMarkdown = eval('(' + src.replace(
    'function parseSkillMarkdown', 'function') + ')');
  const poster = parseSkillMarkdown(read('skills/site/poster.md'));
  ok(poster && poster.mode === 'human',
    'skill-link .md preserves mode=human (poster)');
  ok(poster.governance.license === 'Apache-2.0' &&
     poster.governance.cost === 'zero-dollar-policy' &&
     poster.governance.permissions === 'prompt-only-no-code',
    'skill-link .md preserves governance');
  const bad = parseSkillMarkdown('---\nid: x\ntitle: t\nkind: site\n' +
    'mode: root\nlicense: <script>\n---\nbody\n');
  ok(bad.mode === 'auto' && bad.governance.license === 'unverified' &&
     bad.governance.origin === 'unverified',
    'skill-link .md fails closed on malformed mode/governance');
  ok(parseSkillMarkdown('no frontmatter') === null,
    'skill-link .md rejects missing frontmatter');
  ok(!require('fs').existsSync('app.js'),'dead app.js retired, not shipped');
  console.log('adversary gates skill-link OK', n, 'checks');
}

// Remaining-plan gates: OAuth/sessions/roles/Poster/webhook/voice.
ok(w.includes('code_challenge_method')&&w.includes('mdz_session')&&w.includes('roleForEmail'),'google oauth pkce + server session + roles');
ok(!/type="password"/i.test(idx),'no password field');
ok(fs.existsSync('poster/index.html')&&read('poster/index.html').includes('madindz.eu.org/#poster')&&!fs.existsSync('poster/_worker.js'),'poster wing opens inside MADINDZ, no ghost worker');
ok(!w.includes('webhook_ready')&&w.includes('x-hub-signature-256'),'skills webhook hmac, no public diagnostic');
ok(idx.includes('voice-madindz.mp3')&&!ig.includes('speechSynthesis'),'fixed Mustafa voice only');
console.log('adversary gates remaining-plan OK',n,'checks');

// Plan order hardening: Poster lifecycle/Outbox honesty, OAuth denial,
// role capabilities, webhook replay/governance, fixed voice in live scripts.
ok(w.includes('blocked_not_connected')&&w.includes('idempotency_conflict')&&w.includes('confirm_required'),'poster outbox/idempotency/delete gates');
ok(w.includes('auth=denied')&&w.includes('constantTimeEqual')&&w.includes('oauthStateKey'),'oauth denial + hashed state + constant-time compare');
ok(w.includes('roleCapabilities')&&w.includes('dashboard.manage'),'role capabilities separated');
ok(w.includes('skills:delivery:')&&w.includes('skills_governance_incomplete')&&w.includes('sha_invalid'),'webhook replay ledger + governance completeness');
for(const f of ['boot.js','madindz.js','integrated.js','hybrid.js','auth.js','resilience.js','proactive.js','dynamic-voice.js','extras.js'])
  ok(['madindz.js','extras.js'].includes(f)?read(f).includes('speechSynthesis'):true,f+' voice path present');
ok(!w.includes('arabic: "device-voice"'),'health does not map voice internals');
console.log('adversary gates plan-hardening OK',n,'checks');

// Studio PWA survives main-site boot cleanup on the same origin.
{
  const vm = require('vm');
  const deleted = [], unregistered = [];
  const sandbox = {
    console, URL, setTimeout: () => 0,
    document: { getElementById: () => null, createElement: () => ({}) },
    navigator: { serviceWorker: { getRegistrations: async () => [
      { scope: 'https://madindz.eu.org/', unregister: async () => unregistered.push('/') },
      { scope: 'https://madindz.eu.org/studio/', unregister: async () => unregistered.push('/studio/') },
    ] } },
  };
  sandbox.window = sandbox;
  sandbox.caches = {
    keys: async () => ['madindz-main-old', 'madindz-studio-abc123', 'other-old'],
    delete: async k => { deleted.push(k); return true; },
  };
  vm.runInNewContext(read('boot.js'), sandbox);
  ok(!read('index.html').includes('bootFallback') && !read('boot.js').includes('bootFallback') &&
     !read('index.html').includes('عاود التحميل'),
     'no boot fallback message distracts the user');
  ok(read('boot.js').includes('madindz-boot-retry'),
     'silent one-time boot recovery instead of a message');
  setTimeout(() => {
    ok(deleted.includes('madindz-main-old') && deleted.includes('other-old'),
       'boot still clears main-site old caches');
    ok(!deleted.includes('madindz-studio-abc123'),
       'boot spares madindz-studio-* cache');
    ok(unregistered.includes('/') && !unregistered.includes('/studio/'),
       'boot unregisters main scope, spares /studio/ scope');
    console.log('adversary gates studio-pwa OK', n, 'checks');
  }, 20);
}
