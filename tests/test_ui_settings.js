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
const hybrid = read('hybrid.js');
const resilience = read('resilience.js');
const resilienceCss = read('resilience.css');
const posterMedia = read('poster-media.js');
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
ok(js.includes('confirmSave=true;'), 'restore forces confirmSave');

// One fixed bottom navigation only: never repeated inside sheets/drawer,
// never created again by extras, and always usable above an open sheet.
{
  const passbar = html.slice(html.indexOf('<nav class="passbar"'), html.indexOf('</nav>', html.indexOf('<nav class="passbar"')));
  const destinations = [...passbar.matchAll(/data-pass="([^"]+)"/g)].map(m => m[1]);
  const labels = [...passbar.matchAll(/class="navLbl"[^>]*>([^<]+)</g)].map(m => m[1]);
  ok((html.match(/class="passbar"/g) || []).length === 1, 'exactly one static passbar');
  ok(!extras.includes('passbar'), 'extras creates no second passbar');
  ok(JSON.stringify(destinations) === JSON.stringify(['chat','sheetSettings']),
     'bottom nav destinations chat Studio Poster settings');
  ok(JSON.stringify(labels) === JSON.stringify(['محادثة','استوديو','منشورات','جهازك','قائمة']),
     'bottom nav labels are clear with no subtitles');
  ok(html.indexOf('id="sheetSettings"') < html.indexOf('<nav class="passbar"') &&
     html.indexOf('class="composer"') < html.indexOf('id="turnstileBox"') &&
     html.indexOf('id="turnstileBox"') < html.indexOf('id="turnstileStatus"'),
     'bottom nav lives outside every sheet');
  ok(!html.includes('id="places"') && !html.includes('placeChat') &&
     !html.includes('placeStudio') && !html.includes('placePoster') &&
     !html.includes('id="openSettings"') && !html.includes('data-close'),
     'no repeated place buttons, header settings button, or back buttons');
  ok(css.includes('--bottom-nav-height:64px') &&
     css.includes('--bottom-nav-space:calc(var(--bottom-nav-height) + env(safe-area-inset-bottom))') &&
     css.includes('body{margin:0;padding-bottom:var(--bottom-nav-space)'),
     'body reserves exactly the bottom-nav safe-area space');
  ok(css.includes('.passbar{position:fixed;left:50%;bottom:0;z-index:40') &&
     css.includes('grid-template-columns:repeat(4,minmax(0,1fr))') &&
     css.includes('height:var(--bottom-nav-space)') &&
     css.includes('env(safe-area-inset-left)') && css.includes('env(safe-area-inset-right)'),
     'fixed bottom bar is centred, four columns, safe-area aware');
  ok(css.includes('bottom:var(--bottom-nav-space)') &&
     css.includes('max-height:calc(100dvh - var(--bottom-nav-space) - 12px)'),
     'sheets end above the bottom nav instead of sliding under it');
  ok(css.includes('body.keyboard-open{--bottom-nav-space:0px;padding-bottom:0}') &&
     css.includes('body.keyboard-open .passbar{transform:translate(-50%,110%);visibility:hidden;pointer-events:none}'),
     'keyboard hides the bottom nav so composer stays visible');
  ok(!css.includes('.places') && !css.includes('#place') &&
     !css.includes('#sheetSettings .passbar') && !css.includes('position:sticky;top:30px'),
     'old places and in-sheet passbar CSS removed, not contradicted');
  ok(js.includes("document.querySelectorAll('.passbar [data-pass]')") &&
     js.includes("b.setAttribute('aria-pressed',String(on))") &&
     js.includes("b.classList.toggle('here',on)"),
     'bottom nav active state and aria-pressed stay synchronised');
  ok(js.includes("querySelectorAll('header,main,.composer')") &&
     js.includes("openId?el.setAttribute('inert',''):el.removeAttribute('inert')"),
     'sheet background is inert while bottom nav remains clickable');
  ok(js.includes("el.setAttribute('aria-modal','false')") &&
     js.includes('const f=[...focusablesIn(sheet),...(nav?focusablesIn(nav):[])]'),
     'modeless sheets keep focus trap across sheet plus bottom nav');
  ok(js.includes("if(b.closest('.passbar'))returnFocus=b") &&
     js.includes("document.querySelector('.passbar [data-pass=\"chat\"]')"),
     'closing restores focus to nav instead of losing it');
  ok(resilience.includes("getElementById('navMenuBtn')"),
     'session banner opens settings through the one bottom nav');
  ok(integrated.includes("qa('.passbar .navLbl')") &&
     !integrated.includes('passSub'),
     'language switch translates only the one bottom nav labels');
  ok(html.includes('افتح الاستوديو') &&
     integrated.includes('فيديو من نص على جهازك') &&
     !html.includes('مونتاج صامت') && !integrated.includes('مونتاج صامت') &&
     !html.includes('بلا صوت') && !integrated.includes('بلا صوت'),
     'Studio is text-video only, never broken-tool wording');
}

// One entry per intent: no competing one-click/today block on first screen.
ok(!html.includes('id="ocStart"') && !html.includes('id="todayLink"') &&
   !html.includes('id="moreIdeas"') && !html.includes('أفكار أخرى'),
   'no competing entries beside the four chips');
ok(integrated.includes("if(!$('oneClick')||$('ocHost'))return"),
   'one-click pipeline stays guarded without its dead block');


// Simple open chat: one conversation, every field, no category wall first.
ok(html.includes('واش حاب تدير؟') && html.includes('<p id="heroSub">هنا نتيجة</p>'),'five-second hero: two lines only');
ok(!html.includes('moreIdeas'),'no folded competing block');
ok(html.indexOf('id="hero"') < html.indexOf('id="chips"') && html.indexOf('id="chips"') < html.indexOf('id="msgs"'),'hero, chips, then messages');
ok(html.includes('placeholder="اكتب طلبك هنا…"'),'clear open input');
ok(html.includes('هنا نتيجة'),'ready result promised in place');
ok(css.includes('.hero{margin-top:clamp(12px,4vh,36px)'),'simple chat CSS contract');
ok(!js.includes('moreIdeas'),'no dead folded-block wiring');
ok(integrated.includes('هنا نتيجة') && integrated.includes('Result here'),'short hero wording in Darija and English');

// Header: logo + icons only, no visible text (owner 2026-12-30); composer labels stay.
ok(!/<header>[\s\S]*?<\/header>/.exec(html)[0].replace(/<[^>]+>/g,'').trim() && html.includes('id="wipeTop" aria-label=') && html.includes('id="newChat" aria-label='), 'header icons only with aria labels');
for (const label of ['ارفع', 'سجّل صوتك', 'ابعت', 'وقّف'])
  ok(html.includes('class="btnLbl">' + label + '<') || html.includes('id="micLbl">' + label + '<'), 'visible label ' + label);
ok(html.includes('class="navLbl" id="navMenuLbl">قائمة<') && html.includes('aria-label="الإعدادات"'), 'settings one entry in bottom nav');
ok(extras.includes("btn.setAttribute('aria-label','محادثاتي')") && !extras.includes('btnLbl'), 'chats icon only, aria label, no visible word');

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
ok(js.includes("el.setAttribute('aria-modal','false')"), 'sheets are modeless so bottom nav stays usable');
ok(js.includes("querySelectorAll('header,main,.composer')"), 'background inert while sheet open');
for (const sel of ['a[href]', 'select:not([disabled])', 'textarea:not([disabled])', 'audio[controls]', '[contenteditable="true"]'])
  ok(js.includes(sel), 'focus trap includes ' + sel);
ok(js.includes('!f.includes(document.activeElement)'), 'focus trap recovers outside focus');

// Studio/Poster order: form before transition/back buttons.
ok(integrated.includes("sheet.insertBefore(d,sheet.querySelector('.primary'))"), 'tool form before primary transition');
ok(css.includes('#sheetStudio .toolForm,#sheetPlatform .toolForm{order:9}'), 'form ordered before primary');
ok(css.includes('#sheetStudio .primary,#sheetPlatform .primary{order:10'), 'primary after form');
ok(js.includes("if(typed){lastIdea=typed;setAdaptive(adaptiveEffectiveMode(typed),typed);}")&&!js.includes('inp.value=t.dataset.idea')&&!js.includes('typed===lastIdea'), 'tile preserves current idea only');

// Poster protection: disabled until caption + valid WhatsApp + future schedule + consent.
ok(integrated.includes('id="posterPublish" disabled'), 'poster publish starts disabled');
ok(integrated.includes('function posterReady()'), 'poster readiness gate');
ok(integrated.includes('اكتب نص المنشور'), 'caption required');
ok(integrated.includes('اكتب رقم واتساب صحيح'), 'valid WhatsApp required');
ok(integrated.includes('اختر وقتاً في المستقبل'), 'future schedule required');
ok(integrated.includes('وافق على حفظ المسودة'), 'consent required');
ok(integrated.includes('يتحفظ على جهازك برك'), 'WhatsApp local storage explained');
ok(integrated.includes('id="posterWaClear"'), 'WhatsApp can be erased from device');
ok(!integrated.includes('posterModeBtn')&&integrated.includes('madindz-poster-drafts'), 'no dead publish mode, local draft saves');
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
ok(css.includes('.turnstileBox{position:static') && !css.includes('.turnstileBox{position:fixed'), 'interactive box in-flow inside composer, covers nothing');
ok(css.includes('body.light .msg .acts button{border-color:rgba(27,23,56,.4);background:#fff;color:#0F172A}') &&
   css.includes('body.light .msg .acts button.go{background:var(--grad);border-color:transparent;color:#fff}'),
   'light message actions are readable, primary is never white-on-white');
ok(/resilience\.js\?v=[0-9a-f]{12}/.test(fs.readFileSync('boot.js','utf8')) && /resilience\.css\?v=[0-9a-f]{12}/.test(html) &&
   /extras\.js\?v=[0-9a-f]{12}/.test(hybrid),
   'verification copy assets cache-busted together');

// Fixed voice identity: no Iyad/Ritaj names in the live UI files.
for (const [name, src] of [['index', html], ['madindz', js], ['integrated', integrated], ['extras', extras]])
  ok(!/إياد|رتاج/.test(src), name + ' has no Iyad/Ritaj');


// Studio/Poster/Bridge are features inside one MADINDZ chat.
const tools=[...html.matchAll(/data-tool="([^"]+)"/g)].map(m=>m[1]);
ok(JSON.stringify(tools)===JSON.stringify(['poster.publish','poster.schedule','poster.orders','poster.shop-page']),'category order Studio then Poster');
ok(html.includes('صورة وفيديو على جهازك، دون رفع')&&html.includes('افتح الاستوديو'),'features inside MADINDZ');
ok(integrated.includes('function openToolPanel(tool)'),'category opens its tool panel');
ok(integrated.includes('data-tool-panel=\"studio.text-video\"'),'text-video panel mapped');
for(const dead of ['studio.clean-photo','studio.auto-montage','studio.video3','studio.edit-video','async function montage','async function editVideo','async function cleanPhoto','async function quoteCard','window.MADINDZStudio=','STUDIO_FORMATS','async function studioJob'])
  ok(!html.includes(dead)&&!integrated.includes(dead),'old studio tool gone: '+dead);
ok(css.includes('.tile .featureState{align-self:flex-start;width:fit-content'),'beta badge compact');
ok(integrated.indexOf('id=\"posterCaption\"')<integrated.indexOf('id=\"posterWa\"')&&integrated.indexOf('id=\"posterWa\"')<integrated.indexOf('id=\"posterWhen\"')&&integrated.indexOf('id=\"posterWhen\"')<integrated.indexOf('id=\"posterPublish\"')&&!integrated.includes('posterModeBtn'),'poster form order, no dead publish promise');
console.log('ui/settings OK', n, 'checks');

// Light Mode palette + spacing + single visible navigation (dark untouched).
{
  const lightCss = css.slice(css.lastIndexOf('body.light{--light-bg:'));
  for (const hex of ['#F8FAFC','#FFFFFF','#E2E8F0','#0F172A','#475569','#2563EB','#059669'])
    ok(lightCss.includes(hex), 'light palette has ' + hex);
  ok(lightCss.includes('--light-bg:#F8FAFC')&&lightCss.includes('--light-primary:#2563EB'), 'light palette variables');
  const badLines = lightCss.replace(/\/\*[\s\S]*?\*\//g,'').split('\n').filter(l => /^[.#a-zA-Z]/.test(l) && !l.startsWith('body.light'));
  ok(badLines.length === 0, 'light rules scoped to body.light only');
  ok(lightCss.includes('box-shadow:0 -8px 24px rgba(15,23,42,.07)'), 'soft upward shadow on fixed bottom nav');
  ok(lightCss.includes('body.light .passbar,body.light .chips,body.light .tiles{gap:8px}'),
    'card/button spacing gap');
  ok(lightCss.includes('body.light .passbar{background:rgba(255,255,255,.97)') &&
     lightCss.includes('border-top:1px solid var(--light-border)') &&
     lightCss.includes('body.light .passbar button[aria-pressed=true]') &&
     lightCss.includes('background:var(--light-primary)'),
     'light bottom nav uses fixed palette with blue active state');
  ok(html.includes('<b>المظهر</b>') &&
     html.includes('class="seg themeSeg" role="group" aria-label="المظهر"') &&
     html.includes('data-theme-choice="dark" aria-pressed="true">داكن</button>') &&
     html.includes('data-theme-choice="light" aria-pressed="false">نهاري</button>') &&
     !html.includes('id="swTheme"') && !js.includes('swTheme'),
     'appearance is a clear dark/light segmented choice, no vague switch');
  ok(js.includes('function syncTheme()') && js.includes('function setTheme(light)') &&
     js.includes("b.setAttribute('aria-pressed',String((b.dataset.themeChoice==='light')===light))") &&
     js.includes("meta.setAttribute('content',light?'#F8FAFC':'#14112a')") &&
     js.includes("setTheme(b.dataset.themeChoice==='light');savePrefs();"),
     'theme choice syncs pressed state, icon/meta, and saved preference');
  ok(js.includes('if(!p){syncTheme();syncVoiceRate();return}') && js.includes('syncTheme();'),
     'theme preference restored or default dark state synchronised');
  ok(css.includes('#sheetSettings .themeSeg{flex:none;width:min(224px,52vw)') &&
     css.includes('#sheetSettings .themeSeg button{min-height:48px'),
     'theme segmented control is thumb-size and fits phone');
  ok(integrated.includes("theme:['داكن','نهاري']") &&
     integrated.includes("theme:['Sombre','Clair']") &&
     integrated.includes("theme:['Dark','Light']"),
     'theme choices translated in Arabic French English');
  ok(!html.includes('class="badge"') && !integrated.includes("badge:'بيتا'"), 'leftover hero badge removed');
  ok(html.includes('كيف يخدم وشروط الاستخدام') && html.includes('زر واضح وخلاص.') && !html.includes('class="guideButtons"') && html.includes('<details class="settingsFold"><summary>ميثاق الأمان</summary>'), 'guide short, charter folded, no per-button wall');
  ok(!html.includes('البيتا بصراحة') && !html.includes('data-feature-note="poster.fb-ig"'), 'guide has no leftover notes or dots');
  ok(!js.includes('النهاري.') && !js.includes('الداكن.') &&
     !integrated.includes('النهاري.') && !integrated.includes('الداكن.'),
     'theme switch shows no light/dark notification text');
  ok(js.includes("const el=$('toast');clearTimeout(toastT);el.classList.remove('show');el.textContent='';") &&
     js.includes("const st=$('settingsStatus');if(st){st.hidden=true;st.textContent='';}"),
     'theme switch clears toast and settings status so nothing covers buttons');
  ok(!html.includes('داكن هو الأصل'), 'old appearance text removed');
  ok(!html.includes('todayLink') && !html.includes('واش ننشر اليوم؟'), 'today entry not competing on first screen');
  ok(html.includes('class="navLbl">محادثة</span>') && !html.includes('محادثة <small>'), 'nav label is one clear line');
  ok((html.match(/class="sheet(?: settingsDrawer)?"[^>]*inert aria-hidden="true"/g) || []).length === 3,
    'closed sheets inert+aria-hidden while fixed nav stays outside');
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
  const layoutCss = css.slice(css.indexOf(':root{--space-1'), css.indexOf('body.light{--light-bg:'));
  ok(layoutCss.includes('--space-3:12px') && layoutCss.includes('--layout-max:860px') && layoutCss.includes('--content-max:680px'), 'layout spacing scale and aligned columns');
  ok(css.includes('@media(min-width:900px){header{padding-inline:calc(50vw - 418px)}}'), 'header aligns with chat column on desktop');
  ok(layoutCss.includes('.chips{grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--space-3)'), 'example cards equal two-column grid');
  ok(layoutCss.includes('.composer .row{gap:var(--space-2);align-items:flex-end}'), 'composer controls aligned');
  ok(layoutCss.includes('.passbar{gap:6px}'), 'fixed bottom nav keeps compact layout spacing');
  ok(layoutCss.includes('.tile{gap:var(--space-2);min-height:124px;padding:var(--space-4)'), 'tool cards consistent padding');
  ok(layoutCss.includes('@media(max-width:420px)') && layoutCss.includes('@media(max-width:340px)'), 'phone layout breakpoints');
  ok(!css.includes('body.light .hero{padding:14px 8px 6px}') && !css.includes('body.light main{padding:16px 14px 10px}'), 'light mode does not shift hero or page geometry');
  ok(!css.includes('.places') && css.includes('body.light .passbar{padding-top:6px;padding-bottom:calc(6px + env(safe-area-inset-bottom))}'), 'light fixed nav matches shared geometry, places gone');
  ok(!/posterReadyHint\{[^}]+\}\s+color:var\(--light-muted\)/.test(css), 'no stray malformed light CSS declarations');
  ok(studioCss.includes('Layout & spacing system: same geometry in dark and light'), 'Studio layout system present');
  ok(studioCss.includes('.actions{display:grid;grid-template-columns:minmax(0,1fr) auto auto'), 'Studio phone actions aligned');
  ok(studioCss.includes('@media(max-width:420px)') && studioCss.includes('.actions .back{grid-column:1/-1;order:3}'), 'Studio narrow phone actions do not squeeze');
  const sri = 'sha384-' + require('crypto').createHash('sha384').update(studioCss).digest('base64');
  ok(studioHtml.includes('integrity="' + sri + '"'), 'Studio CSS SRI matches layout file');
  const jsSri = 'sha384-' + require('crypto').createHash('sha384').update(read('studio/studio.js')).digest('base64');
  ok(studioHtml.includes('integrity="' + jsSri + '"'), 'Studio JS SRI matches file');
  ok(studioHtml.includes('href="studio.css?v=') && studioHtml.includes('src="studio.js?v=') && !studioHtml.includes('href="/studio.css') && !studioHtml.includes('src="/studio.js'), 'Studio assets relative: work at /studio/ and studio subdomain');
  ok(read('studio/_headers').includes('microphone=(self)') && read('studio/_worker.js').includes('microphone=(self)'), 'Studio optional voice: microphone self only, on-device');
  ok(todayCss.includes('Layout & spacing system') && todayCss.includes('.tool-actions button,.tool-actions a{flex:1 1 140px'), 'Today actions equal and spaced');
  ok(pagesCss.includes('Layout & spacing system') && pagesCss.includes('nav a{display:inline-flex;align-items:center;min-height:48px'), 'legal page aligned touch actions');
  ok(notFoundCss.includes('Layout & spacing system') && notFoundCss.includes('main{width:min(100%,640px)'), '404 centred aligned card');
  console.log('ui/settings layout OK', n, 'checks');
}

// Settings Drawer: side panel, ordered groups, blue/purple only in both modes.
{
  const drawerCss = css.slice(css.indexOf('#sheetSettings{--set-blue:'), css.indexOf('body.light{--light-bg:'));
  ok(html.includes('class="sheet settingsDrawer" id="sheetSettings"'), 'settings is a drawer');
  const tabs = [...html.matchAll(/role="tab" id="([^"]+)" data-settings-target="([^"]+)" aria-controls="([^"]+)" aria-selected="([^"]+)" aria-current="([^"]+)"/g)];
  const panels = [...html.matchAll(/<section class="settingsPanel" id="([^"]+)" role="tabpanel" aria-labelledby="([^"]+)" data-settings-panel([^>]*)>/g)];
  ok(html.includes('class="settingsNav" role="tablist"') && tabs.length === 5 && panels.length === 5,
     'settings has five real tabs and five panels');
  ok(JSON.stringify(tabs.map(t => t[2])) ===
     JSON.stringify(['settingsInterface','settingsVoice','settingsMemory','settingsBridge','settingsAccount']) &&
     tabs.every(t => t[2] === t[3]),
     'settings tab order and aria-controls are exact');
  ok(tabs[0][4] === 'true' && tabs[0][5] === 'true' &&
     tabs.slice(1).every(t => t[4] === 'false' && t[5] === 'false'),
     'interface tab selected/current by default only');
  ok(panels[0][1] === 'settingsInterface' && !panels[0][3].includes('hidden') &&
     panels.slice(1).every(p => p[3].includes('hidden inert aria-hidden="true"')),
     'only interface panel visible by default, rest hidden and inert');
  ok(panels.every((p,i) => p[2] === tabs[i][1]),
     'every settings panel is labelled by its tab');
  const panelSlice = id => {
    const start = html.indexOf('id="' + id + '"');
    const next = html.indexOf('<section class="settingsPanel"', start + 1);
    return html.slice(start, next < 0 ? html.indexOf('<nav class="passbar"') : next);
  };
  const interfacePanel = panelSlice('settingsInterface');
  const memoryPanel = panelSlice('settingsMemory');
  const bridgePanel = panelSlice('settingsBridge');
  const accountPanel = panelSlice('settingsAccount');
  ok(interfacePanel.includes('data-theme-choice="dark"') &&
     interfacePanel.includes('id="settingsAssistant"') &&
     interfacePanel.includes('id="swCarry"'),
     'interface panel holds appearance assistant and carry');
  ok(memoryPanel.includes('id="extrasMemorySlot"') &&
     accountPanel.includes('id="extrasAccountSlot"') &&
     accountPanel.includes('كيف يخدم وشروط الاستخدام'),
     'memory/account extras and guide live in their own tabs');
  ok(html.includes('id="settingsTabBridge"') && html.includes('data-bridge-only>المساعد الآلي في جهازك</button>') &&
     bridgePanel.includes('id="bridgeCard" data-bridge-only>'),
     'bridge tab and card visible in sections, locked honest لا يعمل بعد');
  ok(js.includes('function selectSettingsTab(targetId,focusTab=false)') &&
     js.includes('panel.hidden=!on') && js.includes("panel.setAttribute('inert','')") &&
     js.includes("panel.removeAttribute('inert')") &&
     js.includes("b.setAttribute('aria-selected',String(on))") &&
     js.includes("b.setAttribute('aria-current',String(on))"),
     'selecting a settings tab actually hides and inerts the other panels');
  ok(!js.includes('target.scrollIntoView') &&
     js.includes("if(id==='sheetSettings')selectSettingsTab(settingsTabId)"),
     'settings tabs switch panels, never scroll a long list');
  ok(js.includes("e.key==='Home'") && js.includes("e.key==='End'") &&
     js.includes("e.key==='ArrowLeft'") && js.includes("e.key==='ArrowRight'"),
     'settings tabs support keyboard navigation');
  ok(drawerCss.includes('#sheetSettings .settingsPanel[hidden]{display:none!important}') &&
     drawerCss.includes('#sheetSettings .settingsNav{position:sticky;top:12px') &&
     drawerCss.includes('overflow-x:auto'),
     'settings tab bar stays reachable and hidden panels stay hidden');
  ok(integrated.includes("tabs:['الواجهة','الصوت','الذاكرة','المساعد الآلي في جهازك','الحساب']") &&
     integrated.includes("tabs:['Interface','Voix','Mémoire','Assistant sur ton appareil','Compte']") &&
     integrated.includes("tabs:['Interface','Voice','Memory','Assistant on your device','Account']"),
     'settings tabs translated in Arabic French English');
  ok(html.includes('id="extrasMemorySlot"') && html.includes('id="extrasAccountSlot"'), 'extras have drawer slots');
  ok(extras.includes("data-settings-extra=\"memory\"") && extras.includes("data-settings-extra=\"account\"") &&
     extras.includes("memorySlot.appendChild") && extras.includes("accountSlot.appendChild"),
     'extras memories and account distributed into their groups');
  ok(html.includes('صوت مصطفى') && html.includes('عينة صوت مصطفى المعتمدة'), 'fixed voice named مصطفى in drawer');
  ok(drawerCss.includes('width:min(440px,100vw)') && drawerCss.includes('height:calc(100dvh - var(--bottom-nav-space))') &&
     drawerCss.includes('bottom:var(--bottom-nav-space)') &&
     drawerCss.includes('inset-inline-start:0') && drawerCss.includes('transform:translateX(105%)'),
     'drawer is a side panel ending above the bottom nav');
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
  ok(js.includes("document.querySelectorAll('[data-settings-target]')") &&
     js.includes('b.onclick=()=>selectSettingsTab(b.dataset.settingsTarget)'),
     'drawer tab click switches the visible section');
  ok(js.includes("const drawer=sheet.id==='sheetSettings'") && js.includes("sheet.style.transform='translateX('"),
     'drawer grip drags sideways to close');
  ok(/madindz\.css\?v=[0-9a-f]{12}/.test(html) && /madindz\.js\?v=[0-9a-f]{12}/.test(html),
     'drawer assets cache-busted');
  ok(css.includes('body:not(.light) .composer #inp{color:#FFFFFF;caret-color:#C4B5FD}') &&
     css.includes('body:not(.light) .composer #inp::placeholder{color:rgba(255,255,255,.68)'),
     'dark chat typed text and placeholder are visible, not black');
  console.log('ui/settings drawer OK', n, 'checks');
}

// Adaptive morphing + invisible pipeline: one surface, no manual pass
// buttons in the primary flow, contextual controls, visual trust.
{
  ok(html.includes('id="adaptiveSurface"') &&
     html.indexOf('id="chips"') < html.indexOf('id="adaptiveSurface"') &&
     html.indexOf('id="adaptiveSurface"') < html.indexOf('id="msgs"'),
     'one adaptive surface inside the conversation');
  ok(!html.includes('id="resultCards"') && !html.includes('افتح هنا') &&
     !html.includes('حضّر هنا') && !html.includes('مرّر لـ Studio') &&
     !html.includes('مرّر لـ Poster') && !integrated.includes('ocPass') &&
     !integrated.includes('passPoster') && !js.includes('كمّل في Studio') &&
     !js.includes('ابعث لـ Poster'),
     'primary flow has no open/pass Studio or Poster buttons');
  ok(js.includes('function adaptiveDetect') && js.includes('ADAPTIVE_INTENTS') && js.includes("return'general'") &&
     js.includes('window.MADINDZAdaptive') && js.includes("document.body.dataset.adaptive=adaptiveMode"),
     'explicit intent morphs general merchant developer');
  ok(js.includes('تجارة حية') && !js.includes('Command Center') && !js.includes('جاوبني هنا') && html.includes('كل فعل بموافقتك'),
     'merchant commerce, no developer card, bridge approval only');
  ok(js.includes('adaptiveIsPipeline(q,files)') &&
     js.includes('window.MADINDZPipeline.start({idea:lastIdea,files})') &&
     integrated.includes('async function adaptivePipeline') &&
     integrated.includes('window.MADINDZPipeline={start:adaptivePipeline'),
     'raw merchant input enters the invisible pipeline');
  ok(integrated.includes('enhancePhoto(file,idea)') &&
     integrated.includes('ocGeneratePoster(idea,cap)') &&
     integrated.includes('ocLocalCaption(idea,toneName') &&
     integrated.includes('localOnly:true') && integrated.includes('adaptive:true'),
     'pipeline processes image or poster and caption locally');
  ok(integrated.includes('النتيجة واجدة') && integrated.includes('معالجة محلية على جهازك') &&
     integrated.includes("d.localOnly") && integrated.includes('الصورة على جهازك'),
     'local badge is truthful and scoped to local processing');
  ok(!js.includes('data-context-tone') && !js.includes('data-context-memory') &&
     js.includes('data-listen-voice') && js.includes("new Audio('voice-madindz.mp3')") &&
     !integrated.includes('contextBarHtml'),
     'result/reply cards clean: tone voice memory controls live in settings');
  ok(integrated.includes('id="ocSimulation"') && integrated.includes('قبل ما يخرج والو') &&
     integrated.includes('<dt>يخرج</dt>') && integrated.includes('<dt>لوين</dt>') &&
     integrated.includes('<dt>وقتاش</dt>') && integrated.includes('<dt>ما يخرجش</dt>') &&
     integrated.includes('id="ocReview">راجع قبل النشر') &&
     integrated.includes('id="ocApprove"') && integrated.includes('أكّد الجدولة') && integrated.includes('posterLive') &&
     integrated.includes('id="ocSimulation" hidden') && integrated.includes("$('ocReview').onclick") && integrated.includes('sim.hidden=false'),
     'external action is simulated before explicit confirmation');
  ok(posterMedia.includes("https://wa.me/") &&
     posterMedia.includes('محاكاة واتساب') &&
     posterMedia.includes('أكّد فتح واتساب') &&
     integrated.indexOf('id="ocWhatsApp"') > integrated.indexOf('id="ocSimulation"'),
     'WhatsApp opens only after its own simulation confirmation');
  ok(css.includes('.adaptiveCard') && css.includes('.adaptiveSurface') &&
     css.includes('animation:adaptiveIn') && css.includes('@media(prefers-reduced-motion:reduce)') &&
     css.includes('body.light .adaptiveCard') && css.includes('.simulationCard'),
     'calm luxury adaptive surface in dark and light with reduced motion');
  ok(/madindz\.css\?v=[0-9a-f]{12}/.test(html) && /madindz\.js\?v=[0-9a-f]{12}/.test(html) &&
     /integrated\.js\?v=[0-9a-f]{12}/.test(html) && /hybrid\.js\?v=[0-9a-f]{12}/.test(html),
     'adaptive assets cache-busted together');
  console.log('ui/settings adaptive OK', n, 'checks');
}

// Gmail entry: visible folded entry, no password here, and
// honest while OAuth is not connected (server config says google:false).
{
  const auth = read('auth.js');
  const worker = read('_worker.js');
  const gmailCss = css.slice(css.indexOf('.gmailEntry{'),
    css.indexOf('#sheetSettings{--set-blue:'));
  const hero = html.slice(html.indexOf('id="hero"'), html.indexOf('id="ctx"'));
  const folded = html.slice(html.indexOf('id="sheetSettings"'), html.indexOf('id="settingsAccount"'));
  ok(!html.includes('id="gmailBtn"') && html.includes('id="googleBtn"') &&
     html.includes('>الدخول بـ Gmail</a>') &&
     !html.includes('koudri'),
     'Gmail entry folded in optional tools with exact label only');
  ok(html.includes('data-feature="auth.google"') &&
     html.includes('data-href="/api/auth/google/start"'),
     'Gmail entry uses the official auth start route');
  ok(html.includes('الحساب للحفظ والمزامنة بين أجهزتك فقط'),
     'honest Gmail-live state next to the button');
  ok(!/type="password"/i.test(html), 'no password field anywhere on the site');
  ok(integrated.includes("'auth.google':{state:'live'") &&
     integrated.includes('دخول Gmail خدام — بلا كلمة سر هنا'),
     'feature registry Gmail live, server fail-closed');
  ok(worker.includes('googleConfigured(env)') &&
     worker.includes('auth_not_connected') &&
     worker.includes('accounts.google.com/o/oauth2/v2/auth'),
     'server OAuth implemented fail-closed until owner secrets');
  ok(auth.includes("setF('auth.google',c.google?'live':'soon')") &&
     auth.includes('gmailState(') && auth.includes('كمّل الدخول عند Google'),
     'auth.js activates Gmail only when server config proves it');
  ok(html.includes('id="googleBtn"') &&
     html.includes('data-href="/api/auth/google/start" aria-disabled="true" tabindex="-1">الدخول بـ Gmail</a>') &&
     (html.match(/data-feature="auth\.google"/g) || []).length === 1,
     'settings account keeps the same exact Gmail label, one feature state');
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
  ok(/madindz\.css\?v=[0-9a-f]{12}/.test(html) &&
     /integrated\.js\?v=[0-9a-f]{12}/.test(html) &&
     /hybrid\.js\?v=[0-9a-f]{12}/.test(html) &&
     /auth\.js\?v=[0-9a-f]{12}/.test(fs.readFileSync('boot.js','utf8')),
     'Gmail assets cache-busted');
  console.log('ui/settings gmail OK', n, 'checks');
}

// Five seconds: hero + four pills + folded tools, little writing.
{
  const first = html.slice(html.indexOf('id="hero"'), html.indexOf('id="msgs"'));
  const chips = html.slice(html.indexOf('id="chips"'), html.indexOf('id="adaptiveSurface"'));
  ok((chips.match(/<button type="button" data-q=/g) || []).length === 4,
     'quick pills capped at four');
  ok(!chips.includes('<span>') && !first.includes('gmailBtn') &&
     !first.includes('resultCard'),
     'first screen: hero and pills only, no secondary writing');
  ok(!html.includes('أفكار أخرى') &&
     html.indexOf('id="chips"') < html.indexOf('id="adaptiveSurface"') &&
     html.indexOf('id="adaptiveSurface"') < html.indexOf('id="msgs"'),
     'chips then adaptive surface, nothing competing');
  ok(!html.includes('composerHint') && !html.includes('يكبّر كلام المحادثة برك') &&
     !html.includes('الرد دائماً بلغتك ولهجتك') &&
     !integrated.includes('يكبّر كلام المحادثة برك'),
     'clear buttons carry no explanatory writing');
  ok(html.includes('زر واضح وخلاص.') && integrated.includes("setLead:'زر واضح وخلاص.'"),
     'settings lead is one clear line');
  ok(css.includes('.hero{margin-top:clamp(12px,4vh,36px)') &&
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
  ok(!authJs.includes('turnstileStatus') && js.includes('__madindzSendTried'),
    'chat not-activated truth kept, banner only after send attempt');
  ok(authJs.includes('authParam') && authJs.includes('logoutBtn') &&
     authJs.includes('/api/auth/logout'),
    'oauth return + logout handled in UI');
  ok(ig2.includes("payload.scheduleAt?'/api/poster/schedule':'/api/poster/prepare'") &&
     ig2.includes('Poster ما تفعّلش درك'),
    'poster schedule endpoint + honest not-activated message');
  console.log('ui real-send/poster/oauth honesty OK');
}

// UI polish 28 Dec: recorded defects stay fixed.
{
  ok(css.includes('backdrop-filter:blur(16px) saturate(1.3)'), 'glass composer');
  ok(css.includes('.btnLbl,.composer .btnLbl{display:block!important'), 'icon+word on phone too');
  ok(!html.includes('id="heroTrust"'), 'duplicated phrase removed, example stays top');
  ok(!integrated.includes('focusEl'), 'poster no auto-focus');
  ok(integrated.includes('posterApproveRow') && css.includes('.posterApproveRow{'), 'checkbox separated');
  ok(css.includes('#ocWhatsApp:disabled{opacity:.78'), 'disabled WhatsApp readable');
  ok(css.includes('#swMemory{width:60px'), 'memory switch clear');
  ok(css.includes('#extrasMemorySlot button'), 'backup buttons not clipped');
  ok(css.includes('mask-image:linear-gradient(to left,transparent'), 'quick row scroll cue');
  ok(integrated.includes("sessionStorage.setItem('madindz-scroll'"), 'scroll position saved');
  ok(css.includes('#extrasMemorySlot,#extrasAccountSlot{min-height:52px}') && css.includes('.livePrev{aspect-ratio:4/5}'), 'reserved space, zero layout shift');
  ok(hybrid.includes('requestIdleCallback') && !html.includes('extras.js'), 'heavy parts deferred');
  ok(/\?v=[0-9a-f]{12}/.test(html), 'cache version bumped');
  console.log('ui polish defects OK', n, 'checks');
}

// Main interface audit: no optional-tools wording, short leads, brand spacing.
{const h2=require('fs').readFileSync('index.html','utf8');ok(!h2.includes('أدوات اختيارية'),'no optional tools wording');ok(!h2.includes('إليك نتيجة جاهزة')&&h2.includes('هنا نتيجة'),'clean header, hero two lines');const nav=h2.slice(h2.indexOf('class="passbar"'),h2.indexOf('</nav>',h2.indexOf('class="passbar"')));ok((nav.match(/<button/g)||[]).length===3&&(nav.match(/passLink/g)||[]).length===2,'bottom sections direct');}
