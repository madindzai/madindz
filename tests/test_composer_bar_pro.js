// Owner phone screenshot: 3 text buttons squeezed beside the writing
// field, «سجّل ص...» clipped. Composer: field owns a full row,
// actions are icon+word pills below, no label ever clipped.
const fs=require('fs');const r=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
let n=0,bad=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('FAIL',m)}};
const html=r('index.html'),css=r('madindz.css'),dm=r('dict-main.js'),i18n=r('i18n-dict.js');
const pro=css.slice(css.indexOf('Composer Bar pro'));
ok(css.includes('.composer .row{flex-wrap:nowrap'),'one compact row, no second long row');
ok(html.includes('id="plusBtn"')&&html.includes('id="composerMenu"'),'plus opens organized actions');
ok(pro.includes('.composer .row{flex-wrap:wrap'),'actions wrap, never squeeze');
ok(pro.includes('flex-direction:row')&&pro.includes('border-radius:999px'),'icon+word pills');
ok(pro.includes('overflow:visible;text-overflow:clip'),'labels never clipped');
ok(!pro.includes('text-overflow:ellipsis'),'no ellipsis in composer');
ok(pro.includes('min-height:48px'),'comfortable touch targets');
ok(html.includes('>جواب أعمق</span>')&&html.includes('aria-pressed="false"'),'deep named by its result, state exposed');
ok(pro.includes('#deepBtn[aria-pressed="true"]')&&pro.includes('linear-gradient(135deg,#0B5ED7,#7B4DDB'),'deep pressed identity gradient');
ok(!pro.includes('content:" ✓"'),'deep on-state is gradient/dot, no check writing');
ok(!pro.includes('#voiceMode'),'dead voice-mode rule gone');
ok(css.includes('html[dir=ltr] .composer #send{transform:none}'),'send text never mirrored');
ok(css.includes('html[dir=ltr] .composer #send .icSvg{transform:scaleX(-1)}'),'only send icon flips');
ok(css.includes('.plusDot'),'deep state dot on plus');
for(const d of [dm,i18n]){
 ok(d.includes('"جواب أعمق":"Réponse précise"')&&d.includes('"جواب أعمق":"Deeper answer"'),'deep label fr/en');
 ok(d.includes('"ارفع":"Joindre"')&&d.includes('"سجّل صوتك":"Dicter"'),'short fr labels, no clip');
 ok(d.includes('"ارفع":"Attach"')&&d.includes('"سجّل صوتك":"Dictate"'),'short en labels, no clip');
 ok(!d.includes('"سجّل صوتك":"Enregistre')&&!d.includes('"ارفع":"Envoyer'),'long fr composer labels gone');
}
// Phone squeeze hunt across every screen (appended checks run too).
const tech=r('madindz.css'),studio=r('studio/studio.css'),today=r('today.css'),
      pages=r('pages.css'),nf=r('404.css'),poster=r('poster/index.html');
ok(css.includes('.switch{width:60px!important;height:44px!important'),'switch touch 44, knob inside');
ok(css.includes('mask-image:none!important'),'no fade mask eating cards/tabs');
ok(css.includes('.msg .acts.hasShortcuts{flex-wrap:wrap'),'reply actions wrap, none hidden');
ok(css.includes('.sheet{max-height:calc(100dvh - var(--bottom-nav-space) - 12px)}'),'sheet never above screen');
ok(css.includes('#sheetSettings .gripwrap{display:none}'),'side grip gone on phones');
ok(css.includes('.toast{max-height:none}'),'toast never silently clipped');
ok(tech.includes('.codeActs button{white-space:normal'),'code actions wrap fr/en');
ok(studio.includes('.actions{grid-template-columns:1fr auto}'),'studio actions wrap');
ok(studio.includes('html{scroll-padding-top:150px}'),'studio sticky never covers');
ok(today.includes('.tool-photoPrev[hidden]{display:none}'),'today hidden preview really hidden');
ok(nf.includes('box-sizing:border-box'),'404 border-box');
ok(pages.includes('min-height:44px'),'legal links touch 44');
ok(poster.includes('min-height:48px'),'poster page links touch 48');
console.log(`squeeze_hunt ${n-bad}/${n}`);process.exit(bad?1:0);

// Owner screenshot 2026-12-30: one language, compact bar, poster host.
const worker=r('_worker.js'),main=r('madindz.js'),boot=r('boot.js');
ok(worker.includes('uiLang !== "ar" ? uiLang'),'UI language governs answer');
ok(main.includes('Brouillon gardé'),'draft bar fr');
ok(worker.includes('wing.pathname = "/poster/index.html"'),'poster host serves poster screen');
ok(boot.includes('composerMenu')&&boot.includes('aria-expanded'),'plus menu toggles');
ok(css.includes('header{padding-top:calc(8px + env(safe-area-inset-top))'),'header not clipped at top');
