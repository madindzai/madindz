/* Reply-card cleanliness (owner 28 Dec 2026 «نضافة»): tone + voice chip +
   memory chip off the reply card into Settings; only copy/retry/listen icons. */
const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const html=read('index.html'),js=read('madindz.js'),css=read('madindz.css'),
      integrated=read('integrated.js');
let n=0;const ok=(c,m)=>{assert(c,m);n++};

// No context bar anywhere on reply/result cards.
for(const bad of ['contextBarHtml','data-context-tone','data-context-voice',
                  'data-context-memory','renderContextBar','bindContextControls'])
  ok(!js.includes(bad)&&!integrated.includes(bad),'no '+bad+' on cards');
ok(!css.includes('.contextBar')&&!css.includes('.contextGroup'),
   'dead context-bar CSS removed');

// Reply actions: copy, retry, elegant listen icon only.
ok(js.includes("['انسخ',false,()=>copyText(getText()),ICO.copy]")&&
   js.includes("['عاود الرد',false")&&
   js.includes("['اسمع الرد',false,(ev)=>toggleReplyVoice(ev&&ev.currentTarget,getText()),ICO.listen,"+
               "{'data-listen-voice':'','aria-pressed':'false'}]"),
   'botActs = copy + retry + listen icon');
ok(js.includes("listen:'<svg viewBox=\"0 0 24 24\""),
   'headphones listen SVG icon');
ok(js.includes("x.setAttribute('aria-label',on?'وقّف الصوت':'اسمع الرد')"),
   'listen icon aria toggles play/stop');
ok(css.includes('.msg .acts button.iconAct{width:44px;height:44px')&&
   css.includes('stroke:currentColor')&&
   css.includes('button.iconAct[data-listen-voice][aria-pressed=true]'),
   'listen icon 44px currentColor theme-aware pressed state');

// Tone lives in Settings voice panel, visible (not owner-only), all 3 choices.
const voicePanel=html.indexOf('id="settingsVoice"');
const toneSeg=html.indexOf('data-settone="ودي"');
const voiceCard=html.indexOf('id="fixedVoiceSettings"');
ok(voicePanel>0&&toneSeg>0&&toneSeg<voicePanel&&voiceCard>voicePanel,
   'tone seg in assistant settings before voice panel');
for(const t of ['ودي','تسويقي','رسمي'])
  ok(html.includes('data-settone="'+t+'"'),'settings tone choice '+t);
ok(!/data-settone[^>]*data-owner-only/.test(html)&&
   !html.slice(voicePanel,toneSeg).includes('data-owner-only hidden'),
   'tone controls visible to everyone in settings');
// Tone choice persists + applies exactly as context tone did.
ok(js.includes("b.onclick=()=>{window.__toneManual=1;setContextTone(b.dataset.settone);carry();"),
   'settings tone uses setContextTone (persist + dispatch)');
ok(js.includes('window.__tone=next')&&js.includes('savePrefs()')&&
   js.includes("new CustomEvent('madindz:tone'"),
   'tone applies to replies and persists');

// Voice name/speed in Settings only; chip text gone from JS card rendering.
ok(html.includes('<summary>صوت مصطفى</summary>')&&!html.includes('data-voice-rate'),
   'Mustafa sample in settings at original speed, no speed control');
ok(!js.includes("'صوت مصطفى · '+voiceDurationLabel()"),
   'no voice chip text rendered on reply card');

// Memory state/toggle in Settings only.
ok(html.indexOf('id="swMemory"')>html.indexOf('id="settingsMemory"'),
   'memory switch inside settings memory panel');
ok(!js.includes("effectiveMemory()?'الذاكرة خدامة':'الذاكرة موقوفة'"),
   'no memory chip rendered on reply card');

// i18n settings rows follow new DOM order (tone before voice) in ar/fr/en.
for(const pair of [['النبرة','صوت مصطفى'],['Ton','Voix de Mustapha'],
                   ['Tone','Mustapha voice']]){
  const rows=integrated.slice(integrated.indexOf("rows:[['"));
  ok(rows.indexOf("['"+pair[0]+"','']")<rows.indexOf("['"+pair[1]+"','']"),
     'i18n row order tone before voice: '+pair[0]);
}
console.log('REPLY_CLEAN_OK checks='+n);
