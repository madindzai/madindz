/* UI/settings audit regressions: static contract checks (no browser needed). */
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const html = read('index.html');
const css = read('madindz.css');
const js = read('madindz.js');
const integrated = read('integrated.js');
const extras = read('extras.js');
let n = 0;
const ok = (c, m) => { assert(c, m); n++; };

// Settings confirmations are visible inside settings, never suppressed.
ok(html.includes('id="settingsStatus"'), 'settings status region');
ok(!js.includes("settingsOpen&&!/"), 'toast not suppressed in settings');
ok(js.includes("$('settingsStatus')"), 'toast mirrors into settings');
ok(!js.includes("removeAttribute('title')"), 'titles kept for icon explanation');

// Locked approval rule, not a fake switch; old saved false cannot unlock it.
ok(html.includes('id="confirmRule"') && html.includes('قاعدة ثابتة'), 'locked rule shown');
ok(!html.includes('id="swConfirm"') && !js.includes('swConfirm'), 'no fake confirm switch');
ok(js.includes('confirmSave=true; /* old saved false'), 'restore forces confirmSave');

// Balanced passbar: settings is a real fourth place, columns adapt.
ok((html.match(/data-pass="sheetSettings"/g) || []).length >= 3, 'settings in every static passbar');
ok(css.includes('grid-template-columns:repeat(auto-fit,minmax(0,1fr))'), 'passbar columns adapt to count');
ok(html.includes('Studio <small>صور وفيديو</small>'), 'Studio explained in Darija');
ok(html.includes('Poster <small>منشور وطلبيات</small>'), 'Poster explained in Darija');
ok(html.includes('<b>Studio</b></button>'), 'place Studio clear button only');
ok(html.includes('<b>Poster</b></button>'), 'place Poster clear button only');

// One-Click reachable again, folded with optional examples/tools.
ok(!/\.oneClick\{display:none\}/.test(css.slice(css.lastIndexOf('UI/settings audit'))), 'oneClick not hidden by audit CSS');
ok(css.includes('.oneClick{display:flex;flex-wrap:wrap}'), 'oneClick visible');
ok(html.includes('id="ocStart"') && html.includes('id="todayLink"'), 'oneClick actions present');


// Simple open chat: one conversation, every field, no category wall first.
ok(html.includes('واش حاب تدير؟') && html.includes('اكتب بكلامك، النتيجة هنا.') && html.includes('بلا حساب · النشر بموافقتك'),'five-second hero: what, where, trust');
ok(html.includes('<details class="moreIdeas" id="moreIdeas">') && !html.includes('<details class="moreIdeas" id="moreIdeas" open'),'examples/tools folded by default');
ok(html.indexOf('id="hero"') < html.indexOf('id="moreIdeas"') && html.indexOf('id="moreIdeas"') < html.indexOf('id="msgs"'),'chat first, optional block before messages');
ok(html.includes('placeholder="اكتب طلبك هنا…"'),'clear open input');
ok(html.includes('النتيجة هنا'),'ready result promised in place');
ok(css.includes('Simple open chat: one conversation for everyone and every field'),'simple chat CSS contract');
ok(js.includes("$('moreIdeas').style.display='none'") && js.includes("$('moreIdeas').style.display=''"),'folded block hides in chat, returns on reset');
ok(integrated.includes('اكتب بكلامك، النتيجة هنا.') && integrated.includes('Write in your words, result here.'),'short hero wording in Darija and English');

// Icon labels visible in header + composer.
for (const label of ['جديدة', 'الإعدادات', 'ارفع', 'صوت', 'ابعت', 'وقّف'])
  ok(html.includes('class="btnLbl">' + label + '<') || html.includes('id="micLbl">' + label + '<'), 'visible label ' + label);
ok(extras.includes('محادثاتي</span>'), 'chats icon labelled');

// Composer: expanding textarea, send disabled when empty, Shift+Enter newline.
ok(html.includes('<textarea id="inp" rows="1"'), 'composer textarea');
ok(html.includes('id="send" aria-label="ابعت" title="ابعت" disabled'), 'send starts disabled');
ok(js.includes('sendBtn.disabled=!has'), 'send disabled state synced');
ok(js.includes('pendingFiles.length>0'), 'attachments enable send');
ok(js.includes("e.key==='Enter'&&!e.shiftKey"), 'Shift+Enter keeps newline');
ok(js.includes('Math.min(inp.scrollHeight,132)'), 'textarea expands to a cap');
ok(css.includes('body:not(.has-text) #send{visibility:visible}'), 'send never invisible');
ok(css.includes('#send:disabled'), 'disabled send styled clearly');

// Dialog + full focus trap + background inert.
for (const id of ['sheetStudio', 'sheetPlatform', 'sheetSettings'])
  ok(new RegExp('id="' + id + '"[^>]*role="dialog"[^>]*aria-labelledby=').test(html), id + ' dialog labelled');
ok(extras.includes("sheet.setAttribute('role','dialog')"), 'chats sheet dialog');
ok(js.includes("el.setAttribute('aria-modal',String(on))"), 'aria-modal follows open sheet');
ok(js.includes("querySelectorAll('header,main,.composer')"), 'background inert while sheet open');
for (const sel of ['a[href]', 'select:not([disabled])', 'textarea:not([disabled])', 'audio[controls]', '[contenteditable="true"]'])
  ok(js.includes(sel), 'focus trap includes ' + sel);
ok(js.includes('!f.includes(document.activeElement)'), 'focus trap recovers outside focus');

// Studio/Poster order: form before transition/back buttons.
ok(integrated.includes("sheet.insertBefore(d,sheet.querySelector('.primary'))"), 'tool form before primary transition');
ok(css.includes('#sheetStudio .toolForm,#sheetPlatform .toolForm{order:9}'), 'form ordered before primary');
ok(css.includes('#sheetStudio .primary,#sheetPlatform .primary{order:10'), 'primary after form');
ok(js.includes('فكرتك المكتوبة بقات كما هي'), 'tile preserves typed idea');

// Poster protection: disabled until caption + valid WhatsApp + future schedule + consent.
ok(integrated.includes('id="posterPublish" disabled'), 'poster publish starts disabled');
ok(integrated.includes('function posterReady()'), 'poster readiness gate');
ok(integrated.includes('اكتب نص المنشور'), 'caption required');
ok(integrated.includes('اكتب رقم واتساب صحيح'), 'valid WhatsApp required');
ok(integrated.includes('الجدولة لازم تكون في المستقبل'), 'future schedule required');
ok(integrated.includes('وافق على النشر'), 'consent required');
ok(integrated.includes('يتحفظ على جهازك برك'), 'WhatsApp local storage explained');
ok(integrated.includes('id="posterWaClear"'), 'WhatsApp can be erased from device');
ok(integrated.includes("confirm('تفعيل النشر الحقيقي؟"), 'live mode needs explicit confirmation');
ok(integrated.includes('const missing=posterReady();'), 'publish revalidates before sending');

// Turnstile silent by default: nothing shown unless a tap is truly
// needed (then clear status + cancel) or it finally fails (bubble retry).
ok(html.includes('id="turnstileStatus"'), 'turnstile status region');
ok(!js.includes('التحقق الأمني يخدم'), 'no checking banner');
ok(!js.includes('كمل التحقق الأمني'), 'no success banner');
ok(js.includes('ضغطة وحدة في صندوق التحقق'), 'interactive state clear');
ok(js.includes("'إلغاء'"), 'interactive cancel action');
ok(js.includes('cancelTurnstileWait();'), 'stop cancels turnstile wait');
ok(css.includes('.turnstileStatus[hidden]{display:none}'), 'empty status truly hidden');
ok(css.includes('bottom:calc(150px'), 'interactive box above composer, in viewport');
ok(css.includes('body.light .msg .acts button{border-color:rgba(27,23,56,.4);background:#fff;color:#0F172A}') &&
   css.includes('body.light .msg .acts button.go{background:var(--grad);border-color:transparent;color:#fff}'),
   'light message actions are readable, primary is never white-on-white');
ok(html.includes('resilience.js?v=2026d27m'),
   'verification copy assets cache-busted together');

// Fixed voice identity: no Iyad/Ritaj names in the live UI files.
for (const [name, src] of [['index', html], ['madindz', js], ['integrated', integrated], ['extras', extras]])
  ok(!/إياد|رتاج/.test(src), name + ' has no Iyad/Ritaj');


// Studio/Poster/Bridge are features inside one MADINDZ chat.
const tools=[...html.matchAll(/data-tool="([^"]+)"/g)].map(m=>m[1]);
ok(JSON.stringify(tools)===JSON.stringify(['studio.clean-photo','studio.auto-montage','studio.video3','studio.edit-video','poster.publish','poster.schedule','poster.orders','poster.shop-page']),'category order Studio then Poster');
ok(html.includes('Studio ميزة داخل MADINDZ')&&html.includes('Poster ميزة داخل MADINDZ'),'features inside MADINDZ');
ok(integrated.includes('function openToolPanel(tool)'),'category opens its tool panel');
ok(integrated.includes('data-tool-panel=\"studio.clean-photo\"'),'photo panel mapped');
ok(css.includes('.tile .featureState{align-self:flex-start;width:fit-content'),'beta badge compact');
ok(integrated.indexOf('id=\"posterCaption\"')<integrated.indexOf('id=\"posterWa\"')&&integrated.indexOf('id=\"posterWa\"')<integrated.indexOf('id=\"posterWhen\"')&&integrated.indexOf('id=\"posterWhen\"')<integrated.indexOf('id=\"posterModeBtn\"'),'poster form order');
console.log('ui/settings OK', n, 'checks');

// Light Mode palette + spacing + single visible navigation (dark untouched).
{
  const lightCss = css.slice(css.lastIndexOf('/* ===== Light Mode plan'));
  for (const hex of ['#F8FAFC','#FFFFFF','#E2E8F0','#0F172A','#475569','#2563EB','#059669'])
    ok(lightCss.includes(hex), 'light palette has ' + hex);
  ok(lightCss.includes('60-30-10'), 'light 60-30-10 rule documented');
  const badLines = lightCss.replace(/\/\*[\s\S]*?\*\//g,'').split('\n').filter(l => /^[.#a-zA-Z]/.test(l) && !l.startsWith('body.light'));
  ok(badLines.length === 0, 'light rules scoped to body.light only');
  ok(lightCss.includes('box-shadow:0 8px 24px rgba(15,23,42,.07)'), 'soft shadows not thick borders');
  ok(lightCss.includes('body.light .places,body.light .passbar,body.light .chips,body.light .tiles{gap:12px}'),
    'card/button spacing gap');
  ok(lightCss.includes('body.light .places button b,body.light .places button span'), 'nav title/description separate lines');
  ok(html.includes('<b>المظهر</b></span>') && html.includes('id="swTheme"') && html.includes('aria-label="تبديل المظهر"'), 'one theme switch, no extra copy');
  ok(!html.includes('class="badge"') && !integrated.includes("badge:'بيتا'"), 'leftover hero badge removed');
  ok(html.includes('كيف يخدم وشروط الاستخدام') && html.includes('زر واضح وخلاص.') && html.includes('class="guideButtons"'), 'guide is how it works + terms per button');
  ok(!html.includes('البيتا بصراحة') && !html.includes('data-feature-note="poster.fb-ig"'), 'guide has no leftover notes or dots');
  ok(!js.includes('النهاري.') && !js.includes('الداكن.') &&
     !integrated.includes('النهاري.') && !integrated.includes('الداكن.'),
     'theme switch shows no light/dark notification text');
  ok(js.includes("const el=$('toast');clearTimeout(toastT);el.classList.remove('show');el.textContent='';") &&
     js.includes("const st=$('settingsStatus');if(st){st.hidden=true;st.textContent='';}"),
     'theme switch clears toast and settings status so nothing covers buttons');
  ok(!html.includes('داكن هو الأصل'), 'old appearance text removed');
  ok(html.includes('>واش ننشر اليوم؟</a>'), 'today link clear button only');
  ok(html.includes('<b>المحادثة</b></button>') && html.includes('المحادثة <small>'), 'nav text not concatenated');
  ok((html.match(/class="sheet(?: settingsDrawer)?"[^>]*inert aria-hidden="true"/g) || []).length === 3,
    'closed sheets inert+aria-hidden: one visible nav at a time');
  ok(js.includes("querySelectorAll('header,main,.composer')"), 'background inert while sheet nav open');
  console.log('ui/settings light OK', n, 'checks');
}

// Layout & spacing system: one geometry across dark/light, phone/desktop.
{
  const studioCss = read('studio/studio.css');
  const studioHtml = read('studio/index.html');
  const todayCss = read('today.css');
  const pagesCss = read('pages.css');
  const notFoundCss = read('404.css');
  const layoutCss = css.slice(css.indexOf('/* ===== Layout & spacing system'), css.indexOf('/* ===== Light Mode plan'));
  ok(layoutCss.includes('--space-3:12px') && layoutCss.includes('--layout-max:860px') && layoutCss.includes('--content-max:680px'), 'layout spacing scale and aligned columns');
  ok(layoutCss.includes('padding-inline:max(var(--space-4),calc((100vw - var(--layout-max))/2 + var(--space-4)))'), 'header aligns with chat column on desktop');
  ok(layoutCss.includes('.chips{grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--space-3)'), 'example cards equal two-column grid');
  ok(layoutCss.includes('.places.optional{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))'), 'optional place cards equal width');
  ok(layoutCss.includes('.composer .row{gap:var(--space-2);align-items:flex-end}'), 'composer controls aligned');
  ok(layoutCss.includes('.passbar{gap:var(--space-2);padding:var(--space-2);margin-bottom:var(--space-4);top:36px}'), 'sheet nav spacing and sticky offset');
  ok(layoutCss.includes('.tile{gap:var(--space-2);min-height:124px;padding:var(--space-4)'), 'tool cards consistent padding');
  ok(layoutCss.includes('@media(max-width:420px)') && layoutCss.includes('@media(max-width:340px)'), 'phone layout breakpoints');
  ok(!css.includes('body.light .hero{padding:14px 8px 6px}') && !css.includes('body.light main{padding:16px 14px 10px}'), 'light mode does not shift hero or page geometry');
  ok(css.includes('body.light .places{padding:0;margin:12px auto 0}'), 'light optional places match shared geometry');
  ok(!/posterReadyHint\{[^}]+\}\s+color:var\(--light-muted\)/.test(css), 'no stray malformed light CSS declarations');
  ok(studioCss.includes('Layout & spacing system: same geometry in dark and light'), 'Studio layout system present');
  ok(studioCss.includes('.actions{display:grid;grid-template-columns:minmax(0,1fr) auto auto'), 'Studio phone actions aligned');
  ok(studioCss.includes('@media(max-width:420px)') && studioCss.includes('.actions .back{grid-column:1/-1;order:3}'), 'Studio narrow phone actions do not squeeze');
  const sri = 'sha384-' + require('crypto').createHash('sha384').update(studioCss).digest('base64');
  ok(studioHtml.includes('integrity="' + sri + '"'), 'Studio CSS SRI matches layout file');
  ok(todayCss.includes('Layout & spacing system') && todayCss.includes('.tool-actions button,.tool-actions a{flex:1 1 140px'), 'Today actions equal and spaced');
  ok(pagesCss.includes('Layout & spacing system') && pagesCss.includes('nav a{display:inline-flex;align-items:center;min-height:48px'), 'legal page aligned touch actions');
  ok(notFoundCss.includes('Layout & spacing system') && notFoundCss.includes('main{width:min(100%,640px)'), '404 centred aligned card');
  console.log('ui/settings layout OK', n, 'checks');
}

// Settings Drawer: side panel, ordered groups, blue/purple only in both modes.
{
  const drawerCss = css.slice(css.indexOf('/* ===== Settings Drawer:'), css.indexOf('/* ===== Light Mode plan'));
  ok(html.includes('class="sheet settingsDrawer" id="sheetSettings"'), 'settings is a drawer');
  ok(html.includes('class="settingsNav"') && html.includes('data-settings-target="settingsVoice"') &&
     html.includes('data-settings-target="settingsMemory"') && html.includes('data-settings-target="settingsBridge"'),
     'drawer nav reaches voice memory bridge');
  const order = ['settingsInterface','settingsVoice','settingsMemory','settingsBridge','settingsAssistant','settingsCarry','settingsAccount']
    .map(id => html.indexOf('id="' + id + '"'));
  ok(order.every((v,i) => v >= 0 && (i === 0 || v > order[i-1])), 'drawer groups ordered interface voice memory bridge assistant carry account');
  ok(html.includes('id="extrasMemorySlot"') && html.includes('id="extrasAccountSlot"'), 'extras have drawer slots');
  ok(extras.includes("data-settings-extra=\"memory\"") && extras.includes("data-settings-extra=\"account\"") &&
     extras.includes("memorySlot.appendChild") && extras.includes("accountSlot.appendChild"),
     'extras memories and account distributed into their groups');
  ok(html.includes('صوت مصطفى') && html.includes('عينة صوت مصطفى المعتمدة'), 'fixed voice named مصطفى in drawer');
  ok(drawerCss.includes('width:min(440px,100vw)') && drawerCss.includes('height:100dvh') &&
     drawerCss.includes('inset-inline-start:0') && drawerCss.includes('transform:translateX(105%)'),
     'drawer is a full-height side panel');
  ok(drawerCss.includes('--set-blue:#2563EB') && drawerCss.includes('--set-purple:#7C3AED'),
     'drawer accents are blue and purple');
  ok(drawerCss.includes('body.light #sheetSettings') && drawerCss.includes('--set-bg:#F8FAFC') &&
     drawerCss.includes('--set-card:#FFFFFF') && drawerCss.includes('--set-line:#E2E8F0'),
     'drawer light mode uses the fixed neutral palette');
  ok(!/#(?:059669|6ee7b7|047857|e2497f|ff7ab0|ff9ec4|9d0f4f|8f0c47)/i.test(drawerCss) &&
     !drawerCss.includes('rgba(5,150,105') && !drawerCss.includes('--set-green'),
     'drawer CSS has purple instead of green and no pink accent');
  ok(drawerCss.includes('.switch[aria-checked=true]{background:var(--set-purple)') &&
     drawerCss.includes('.seg button[aria-pressed=true]{background:var(--set-blue)'),
     'purple approves, blue navigates');
  ok(js.includes("document.querySelectorAll('[data-settings-target]')") && js.includes('target.scrollIntoView'),
     'drawer nav scrolls to its section');
  ok(js.includes("const drawer=sheet.id==='sheetSettings'") && js.includes("sheet.style.transform='translateX('"),
     'drawer grip drags sideways to close');
  ok(html.includes('madindz.css?v=2026d27n') && html.includes('madindz.js?v=2026d27n'),
     'drawer assets cache-busted');
  ok(css.includes('body:not(.light) .composer #inp{color:#FFFFFF;caret-color:#C4B5FD}') &&
     css.includes('body:not(.light) .composer #inp::placeholder{color:rgba(255,255,255,.68)'),
     'dark chat typed text and placeholder are visible, not black');
  console.log('ui/settings drawer OK', n, 'checks');
}

// Result Cards: two small modern cards in the chat, honest Poster state,
// technical help inside the conversation (no independent tech site).
{
  const cards = html.slice(html.indexOf('id="resultCards"'), html.indexOf('id="msgs"'));
  const cardCss = css.slice(css.indexOf('/* ===== Result Cards:'), css.indexOf('/* ===== Settings Drawer:'));
  ok(html.indexOf('id="moreIdeas"') < html.indexOf('id="resultCards"') &&
     html.indexOf('id="resultCards"') < html.indexOf('id="msgs"'),
     'result cards live inside the conversation, before messages');
  ok((cards.match(/<article class="resultCard"/g) || []).length === 2,
     'exactly two result cards');
  ok(cards.includes('href="https://studio.madindz.eu.org/"') &&
     cards.includes('target="_blank" rel="noopener"') &&
     cards.includes('>studio.madindz.eu.org</span>') && cards.includes('مرّر لـ Studio'),
     'Studio quick-pass to studio.madindz.eu.org');
  ok(cards.includes('>poster.madindz.eu.org</span>') &&
     cards.includes('class="resultGo" disabled') && cards.includes('قريبًا') &&
     cards.includes('ما زال ما تربطش'),
     'Poster shown honestly as not connected yet');
  ok(!cards.includes('href="https://poster.madindz.eu.org'),
     'no live Poster link before it is connected');
  ok(cards.includes('data-pass="sheetStudio"') && cards.includes('data-pass="sheetPlatform"') &&
     cards.includes('حضّر هنا'),
     'both cards can also open inside the conversation');
  ok(cards.includes('التقني هنا:') && cards.includes('نمشيو خطوة بخطوة'),
     'technical help stays inside the conversation');
  ok(!/tech\.madindz|madindz\.eu\.org\.tch|stodio|madindz\.er\.org/i.test(html + js + css),
     'no invented technical or misspelled subdomain');
  ok(cardCss.includes('grid-template-columns:repeat(2,minmax(0,1fr))') &&
     cardCss.includes('width:min(100%,680px)'),
     'two equal small cards aligned with the chat column');
  ok(cardCss.includes('--rc-blue:#2563EB') && cardCss.includes('--rc-green:#059669') &&
     !/#(?:7b4ddb|e2497f|ff7ab0|ff9ec4|b18cff|9d0f4f|8f0c47)/i.test(cardCss),
     'result card accents are blue and green only');
  ok(cardCss.includes('body.light .resultCards') && cardCss.includes('--rc-card:#FFFFFF') &&
     cardCss.includes('--rc-line:#E2E8F0') && cardCss.includes('--rc-text:#0F172A') &&
     cardCss.includes('--rc-muted:#475569'),
     'result cards use the fixed light palette, same geometry');
  ok(cardCss.includes('min-height:44px') && cardCss.includes('@media(max-width:420px)') &&
     cardCss.includes('button.resultGo:disabled'),
     '44px actions, phone stacking, disabled Poster pass styled');
  ok((js.match(/resultCards'\)\.style\.display='none'/g) || []).length === 2 &&
     (js.match(/resultCards'\)\.style\.display=''/g) || []).length === 2,
     'cards hide while chatting and return on a new chat');
  ok(html.includes('madindz.css?v=2026d27n') && html.includes('madindz.js?v=2026d27n'),
     'result card assets cache-busted');
  console.log('ui/settings result-cards OK', n, 'checks');
}

// Gmail entry: visible in the hero for koudri, no password here, and
// honest while OAuth is not connected (server config says google:false).
{
  const auth = read('auth.js');
  const worker = read('_worker.js');
  const gmailCss = css.slice(css.indexOf('/* ===== Gmail entry:'),
    css.indexOf('/* ===== Settings Drawer:'));
  const hero = html.slice(html.indexOf('id="hero"'), html.indexOf('id="ctx"'));
  const folded = html.slice(html.indexOf('id="moreIdeas"'), html.indexOf('id="msgs"'));
  ok(!hero.includes('id="gmailBtn"') && folded.includes('id="gmailBtn"') &&
     folded.includes('الدخول بـ Gmail') && folded.includes('>koudri</small>'),
     'Gmail koudri entry folded in optional tools, hero stays one action');
  ok(folded.includes('data-feature="auth.google"') &&
     folded.includes('href="/api/auth/google/start"') &&
     folded.includes('aria-describedby="gmailState"'),
     'Gmail entry uses the official auth start route');
  ok(folded.includes('قريبًا — بلا كلمة سر هنا.'),
     'honest OAuth-not-connected state next to the button');
  ok(!/type="password"/i.test(html), 'no password field anywhere on the site');
  ok(integrated.includes("'auth.google':{state:'soon'") &&
     integrated.includes('دخول Gmail قريباً — OAuth ما هوش مربوط درك'),
     'feature registry starts fail-closed for Gmail');
  ok(worker.includes('googleConfigured(env)') &&
     worker.includes('auth_not_connected') &&
     worker.includes('accounts.google.com/o/oauth2/v2/auth'),
     'server OAuth implemented fail-closed until owner secrets');
  ok(auth.includes("setF('auth.google',c.google?'live':'soon')") &&
     auth.includes('gmailState(') && auth.includes('كمّل الدخول عند Google'),
     'auth.js activates Gmail only when server config proves it');
  ok(html.includes('id="googleBtn"') && html.includes('الدخول بـ Gmail —') &&
     (html.match(/data-feature="auth\.google"/g) || []).length === 2,
     'settings account keeps the same Gmail entry, one feature state');
  ok(gmailCss.includes('--gmail-blue:#2563EB') &&
     gmailCss.includes('--gmail-green:#059669') &&
     !/#(?:7b4ddb|e2497f|ff7ab0|ff9ec4|b18cff|9d0f4f|8f0c47)/i.test(gmailCss),
     'Gmail entry accents are blue and green only');
  ok(gmailCss.includes('body.light .gmailEntry') &&
     gmailCss.includes('--gmail-card:#FFFFFF') &&
     gmailCss.includes('--gmail-line:#E2E8F0') &&
     gmailCss.includes('--gmail-text:#0F172A') &&
     gmailCss.includes('--gmail-muted:#475569'),
     'Gmail entry uses the fixed light palette, same geometry');
  ok(gmailCss.includes('min-height:52px') &&
     gmailCss.includes('.gmailBtn[aria-disabled=true]') &&
     gmailCss.includes('@media(max-width:420px)'),
     'large touch target, disabled honest state, phone full width');
  ok(html.includes('madindz.css?v=2026d27n') &&
     html.includes('integrated.js?v=2026d27o') &&
     html.includes('auth.js?v=2026d27o'),
     'Gmail assets cache-busted');
  console.log('ui/settings gmail OK', n, 'checks');
}

// Five seconds: hero + four pills + folded tools, little writing.
{
  const first = html.slice(html.indexOf('id="hero"'), html.indexOf('id="moreIdeas"'));
  const chips = html.slice(html.indexOf('id="chips"'), html.indexOf('id="moreIdeas"'));
  ok((chips.match(/<button type="button" data-q=/g) || []).length === 4,
     'quick pills capped at four');
  ok(!chips.includes('<span>') && !first.includes('gmailBtn') &&
     !first.includes('resultCard'),
     'first screen: hero and pills only, no secondary writing');
  ok(html.includes('<summary>أدوات اختيارية</summary>') &&
     html.indexOf('id="chips"') < html.indexOf('id="moreIdeas"') &&
     html.indexOf('id="resultCards"') > html.indexOf('id="moreIdeas"'),
     'tools and result cards folded after the pills');
  ok(!html.includes('composerHint') && !html.includes('يكبّر كلام المحادثة برك') &&
     !html.includes('الرد دائماً بلغتك ولهجتك') &&
     !integrated.includes('يكبّر كلام المحادثة برك'),
     'clear buttons carry no explanatory writing');
  ok(html.includes('زر واضح وخلاص.') && integrated.includes("setLead:'زر واضح وخلاص.'"),
     'settings lead is one clear line');
  ok(css.includes('Five seconds: one clear action, phone first, little writing') &&
     css.includes('.composer #send{background:#2563EB') &&
     css.includes('#chips button{min-height:54px'),
     'single primary send, thumb-size pills on phone');
  ok(css.includes('body:not(.light) .composer #inp{color:#FFFFFF') &&
     css.includes('--set-purple:#7C3AED') && !css.slice(css.indexOf('#sheetSettings{')).includes('--set-green'),
     'dark writing visible and settings purple kept');
  console.log('ui/settings five-seconds OK', n, 'checks');
}

// Real-send/Poster/OAuth honesty: readiness shown before trying, schedule
// uses its own endpoint, logout + denied return handled in UI.
{
  const authJs = read('auth.js');
  const ig2 = read('integrated.js');
  ok(authJs.includes('turnstileStatus') && authJs.includes('c.chat===false'),
    'chat not-activated shown before visitor tries');
  ok(authJs.includes('authParam') && authJs.includes('logoutBtn') &&
     authJs.includes('/api/auth/logout'),
    'oauth return + logout handled in UI');
  ok(ig2.includes("payload.scheduleAt?'/api/poster/schedule':'/api/poster/prepare'") &&
     ig2.includes('Poster ما تفعّلش درك'),
    'poster schedule endpoint + honest not-activated message');
  console.log('ui real-send/poster/oauth honesty OK');
}
