/* MADINDZ extras (local slices): account/sync honest mock, conversation
   list/search/pin/archive, saved memories list/edit/delete (mock D1 via
   /api/memory, local fallback labelled), TTS read-aloud + voice settings,
   PWA registration. No deploy, no fake sync: account is local until the
   Preview account backend exists; export/import is the real transfer today. */
(()=>{const $=id=>document.getElementById(id);
const load=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v??d}catch(e){return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>crypto.randomUUID?crypto.randomUUID():'id-'+Date.now()+'-'+Math.random().toString(16).slice(2);

/* ---------- conversations list/search/pin/archive ---------- */
const CONV_KEY='madindz-conversations-v1',ACTIVE_KEY='madindz-active-conv';
let convs=load(CONV_KEY,[]);if(!Array.isArray(convs))convs=[];
let activeId=localStorage.getItem(ACTIVE_KEY)||'';
const currentMsgs=()=>{const s=load('madindz-real-chat-v1',null);
  return s&&Array.isArray(s.msgs)?s.msgs.filter(m=>m&&(m.role==='user'||m.role==='assistant')):[]};
let lastRawChat='';
function syncActive(){if(document.hidden)return;
 let raw='';try{raw=localStorage.getItem('madindz-real-chat-v1')||''}catch(e){}
 if(raw===lastRawChat)return;lastRawChat=raw;
 const msgs=currentMsgs();if(!msgs.length)return;
  let c=convs.find(x=>x.id===activeId);
  if(!c){c={id:uid(),pinned:false,archived:false,msgs:[],updated:Date.now()};convs.unshift(c);activeId=c.id;
    localStorage.setItem(ACTIVE_KEY,activeId);}
  const sig=JSON.stringify(msgs);
  if(JSON.stringify(c.msgs)!==sig){c.msgs=msgs;c.updated=Date.now();
    c.title=(msgs.find(m=>m.role==='user')?.content||'محادثة').slice(0,60);save(CONV_KEY,convs);renderConvs();}}
setInterval(syncActive,2500);
const btn=document.createElement('button');btn.type='button';btn.className='iconbtn';btn.id='openChats';
btn.setAttribute('aria-label','محادثاتي');btn.title='محادثاتي';btn.innerHTML='<span aria-hidden="true">📚</span><span class="btnLbl">محادثاتي</span>';btn.classList.add('labeled');
$('newChat').before(btn);
const sheet=document.createElement('section');sheet.className='sheet';sheet.id='sheetChats';
sheet.setAttribute('inert','');sheet.setAttribute('aria-hidden','true');sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','false');sheet.setAttribute('aria-labelledby','chatsTitle');
sheet.innerHTML=`<div class="gripwrap" data-grip><div class="grip"></div></div>
<nav class="passbar" aria-label="التمرير بين الأماكن">
<button type="button" data-pass="chat" aria-pressed="false">💬 المحادثة<small>يفهم</small></button>
<button type="button" data-pass="sheetChats" aria-pressed="true">📚 محادثاتي<small>محفوظة هنا</small></button>
<button type="button" data-pass="sheetSettings" aria-pressed="false">⚙ الإعدادات<small>تنظّم الكل</small></button></nav>
<h3 id="chatsTitle">📚 محادثاتي</h3>
<p class="lead">محفوظة على هذا الجهاز. الحساب والمزامنة بين الأجهزة قريباً — اليوم انقل بالتصدير والاستيراد من الإعدادات.</p>
<label class="srch">🔍 <input id="convSearch" type="search" placeholder="ابحث في محادثاتك…" aria-label="ابحث في محادثاتك"></label>
<label class="chk"><input type="checkbox" id="showArchived"> بيّن المؤرشفة</label>
<div id="convList"></div>
<button type="button" class="ghost" data-close>ارجع للمحادثة</button>`;
document.body.appendChild(sheet);
function renderConvs(){const list=$('convList');if(!list)return;
  const q=($('convSearch')?.value||'').trim().toLowerCase(),showA=$('showArchived')?.checked;
  const items=convs.filter(c=>(showA||!c.archived)&&(!q||
    (c.title||'').toLowerCase().includes(q)||
    c.msgs.some(m=>String(m.content).toLowerCase().includes(q))))
    .sort((a,b)=>(b.pinned-a.pinned)||(b.updated-a.updated));
  list.innerHTML=items.length?items.map(c=>`<div class="convRow${c.id===activeId?' active':''}" data-id="${esc(c.id)}">
    <button type="button" class="convOpen" data-open="${esc(c.id)}"><b>${c.pinned?'📌 ':''}${esc(c.title||'محادثة')}</b>
    <span>${c.msgs.length} رسالة${c.archived?' · مؤرشفة':''}</span></button>
    <button type="button" data-pin="${esc(c.id)}" aria-label="ثبّت ولا نحّي التثبيت">${c.pinned?'📌':'📍'}</button>
    <button type="button" data-arch="${esc(c.id)}" aria-label="أرشف ولا رجّع">${c.archived?'↩️':'🗄️'}</button>
    <button type="button" data-del="${esc(c.id)}" aria-label="امسح المحادثة">🗑️</button></div>`).join('')
    :'<p class="lead">ما كاش محادثات هنا درك — ابدا وحدة وترجع تلقاها.</p>';
  list.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openConv(b.dataset.open));
  list.querySelectorAll('[data-pin]').forEach(b=>b.onclick=()=>{const c=convs.find(x=>x.id===b.dataset.pin);
    if(c){c.pinned=!c.pinned;save(CONV_KEY,convs);renderConvs();}});
  list.querySelectorAll('[data-arch]').forEach(b=>b.onclick=()=>{const c=convs.find(x=>x.id===b.dataset.arch);
    if(c){c.archived=!c.archived;save(CONV_KEY,convs);renderConvs();
      toast(c.archived?'🗄️ تأرشفت — ترجعها من «بيّن المؤرشفة».':'↩️ رجعت للقائمة.');}});
  list.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{convs=convs.filter(x=>x.id!==b.dataset.del);
    save(CONV_KEY,convs);renderConvs();toast('🗑️ تمسحت المحادثة من هذا الجهاز.');});}
function openConv(id){const c=convs.find(x=>x.id===id);if(!c)return;syncActive();
  activeId=id;localStorage.setItem(ACTIVE_KEY,id);
  save('madindz-real-chat-v1',{msgs:c.msgs,lastIdea:c.title||'',savedAt:Date.now()});
  location.reload();}
$('convSearch').addEventListener('input',renderConvs);
$('showArchived').addEventListener('change',renderConvs);
btn.onclick=()=>{syncActive();renderConvs();openSheet('sheetChats');};
sheet.querySelectorAll('[data-pass]').forEach(b=>b.onclick=()=>openSheet(b.dataset.pass));
sheet.querySelector('[data-close]').onclick=()=>openSheet('chat');
/* new chat: keep the old one in the list instead of wiping it */
$('newChat').addEventListener('click',()=>{syncActive();
  activeId='';localStorage.removeItem(ACTIVE_KEY);},true);
renderConvs();

/* ---------- TTS read aloud + voice settings ---------- */
const VOICE_KEY='madindz-voice-prefs';
let vp={rate:1,pitch:1.28,voice:'',auto:false,ttsDarija:true,edgeVoice:'ar-DZ-IsmaelNeural',...load(VOICE_KEY,{})};
/* Edge voice only: purge any reference-voice prefs saved by older builds. */
delete vp.refAudioUrl;delete vp.refText;delete vp.refConsent;save(VOICE_KEY,vp);
let ttsConfigured=false,ttsAudio=null,ttsSeq=0;
fetch('/api/tts/status').then(r=>r.ok?r.json():null).then(d=>{ttsConfigured=!!d?.configured;const el=document.getElementById('ttsState');if(el)el.textContent=ttsConfigured?'صوت جزائري واجد (بيتا)':'الصوت ما تهيّأش بعد — القراءة بصوت المتصفح';}).catch(()=>{const el=document.getElementById('ttsState');if(el)el.textContent='ما قدرناش نتحققو من الصوت الجزائري — القراءة بصوت المتصفح حتى يبان العكس';});
/* Clear, higher creator-style voice: pitch follows the tone buttons.
   Formal stays calm, friendly is brighter, marketing is liveliest. */
const TONE_PITCH={'رسمي':1.22,'ودي':1.28,'تسويقي':1.35,formal:1.22,friendly:1.28,marketing:1.35};
const TONE_RATE={'رسمي':.98,'ودي':1.02,'تسويقي':1.08,formal:.98,friendly:1.02,marketing:1.08};
function currentTone(){return document.querySelector('.tones button[aria-pressed="true"]')?.dataset.tone||
  document.querySelector('[data-settone][aria-pressed="true"]')?.dataset.settone||'ودي';}
function pitchForTone(tone=currentTone()){return TONE_PITCH[tone]||1.28;}
function cleanForSpeech(text){return String(text||'')
  .replace(/```[\s\S]*?```/g,' ').replace(/[#>*_`~|]/g,' ')
  .replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/https?:\/\/\S+/g,' ')
  .replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu,' ')
  .replace(/\s+/g,' ').trim();}
function splitSentences(text,max=150){const clean=cleanForSpeech(text).slice(0,6000);if(!clean)return[];
  const parts=clean.match(/[^.!?؟؛\n]+[.!?؟؛]?/g)||[clean],out=[];
  for(const raw of parts){let s=raw.trim();while(s.length>max){
      let cut=Math.max(s.lastIndexOf('،',max),s.lastIndexOf(',',max),s.lastIndexOf(' ',max));
      if(cut<50)cut=max;out.push(s.slice(0,cut+1).trim());s=s.slice(cut+1).trim();}
    if(s)out.push(s);}
  return out;}
function voiceScore(v,lang){const name=(v.name||'').toLowerCase(),vl=(v.lang||'').toLowerCase();let s=0;
  if(lang==='ar'){if(vl==='ar-dz')s+=100;else if(vl.startsWith('ar'))s+=80;}
  else if(vl.startsWith(lang))s+=80;
  if(/natural|neural|premium|enhanced|google|microsoft/.test(name))s+=20;
  if(/female|zira|salma|amina|hoda|leila|laila|mariam|noura|zeina/.test(name))s+=8;
  if(/novelty|whisper|bells|bad news|cellos|organ|trinoids|zarvox/.test(name))s-=60;
  if(v.default)s+=3;return s;}
function chooseVoice(lang=window.__madindzLang||'ar'){if(!('speechSynthesis' in window))return null;
  const voices=speechSynthesis.getVoices();if(!voices.length)return null;
  return voices.find(v=>v.name===vp.voice)||
    [...voices].sort((a,b)=>voiceScore(b,lang)-voiceScore(a,lang))[0];}
let speaking=false;
function browserSpeak(text){
  if(!('speechSynthesis' in window)){toast('🔊 القراءة ما تخدمش في هذا المتصفح.');return false}
  const chunks=splitSentences(text);if(!chunks.length)return false;
  speechSynthesis.cancel();speaking=true;
  const lang=window.__madindzLang||'ar',tone=currentTone(),voice=chooseVoice(lang);
  chunks.forEach((chunk,i)=>{const u=new SpeechSynthesisUtterance(chunk);
    u.lang=lang==='fr'?'fr-FR':lang==='en'?'en-US':'ar-DZ';
    u.rate=Math.min(2,Math.max(.5,vp.rate||1));
    /* A manual slider value wins only inside the clear 1.22–1.35 band. */
    u.pitch=(vp.pitch>=1.22&&vp.pitch<=1.35)?vp.pitch:pitchForTone(tone);
    if(voice)u.voice=voice;
    if(i===chunks.length-1){u.onend=u.onerror=()=>{speaking=false;};}
    speechSynthesis.speak(u);});
  return true;}
async function modelSpeak(text,seq){
  const clean=cleanForSpeech(text).slice(0,1000);if(!clean)return false;
  const body={text:clean,tone:currentTone(),pitch:vp.pitch,rate:vp.rate,voice:vp.edgeVoice||'ar-DZ-IsmaelNeural'};
  const r=await fetch('/api/tts',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
  if(seq!==ttsSeq)return true;
  if(!r.ok)throw new Error('tts-'+r.status);
  let url='';
  if((r.headers.get('content-type')||'').startsWith('audio/'))url=URL.createObjectURL(await r.blob());
  else{const d=await r.json();url=d.audio_url||'';}
  if(!url)throw new Error('tts-empty');
  ttsAudio=new Audio(url);ttsAudio.playbackRate=Math.min(2,Math.max(.5,vp.rate||1));
  speaking=true;ttsAudio.onended=ttsAudio.onerror=()=>{speaking=false;if(url.startsWith('blob:'))URL.revokeObjectURL(url);};
  await ttsAudio.play();return true;}
function speak(text){
  const lang=window.__madindzLang||'ar';
  /* Algerian voice first, always: never gate on the async status fetch,
     and never fall back silently (owner heard the old voice with no signal). */
  if(lang==='ar'&&vp.ttsDarija!==false){
    stopSpeak();const seq=++ttsSeq;speaking=true;
    modelSpeak(text,seq)
      .catch(()=>new Promise(r=>setTimeout(r,600)).then(()=>{if(seq!==ttsSeq)throw 0;return modelSpeak(text,seq);}))
      .catch(()=>{if(seq===ttsSeq){speaking=false;
        toast('الصوت الجزائري ما جاوبش درك — نقرالك بصوت المتصفح');
        browserSpeak(text);}});
    return true;}
  return browserSpeak(text);}
function stopSpeak(){ttsSeq++;if(ttsAudio){try{ttsAudio.pause()}catch(e){}ttsAudio=null;}
  if('speechSynthesis' in window)speechSynthesis.cancel();speaking=false;}
window.MADINDZSpeak=speak;
window.MADINDZVoice={pitchForTone,splitSentences,chooseVoice,voiceScore,currentTone,stopSpeak,browserSpeak,get speaking(){return speaking},get ttsConfigured(){return ttsConfigured}};
/* add 🔊 to every bot message, including streamed/future ones */
function addSpeak(d){if(!d||d.querySelector('.speakBtn'))return;
  let acts=d.querySelector('.acts');
  if(!acts){acts=document.createElement('div');acts.className='acts';d.appendChild(acts);}
  const b=document.createElement('button');b.type='button';b.className='speakBtn';
  b.classList.add('iconAct');
  const SPK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
  const STP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2"/></svg>';
  b.innerHTML=SPK;b.setAttribute('aria-label','اسمع الرد');b.title='اسمع';
  b.onclick=()=>{if(speaking){stopSpeak();b.innerHTML=SPK;return}
    if(speak(d.querySelector('.txt')?.textContent||''))b.innerHTML=STP;};acts.appendChild(b);}
new MutationObserver(recs=>{for(const r of recs)for(const n of r.addedNodes){
   if(n.nodeType!==1)continue;
   if(n.matches?.('.msg.bot'))addSpeak(n);
   n.querySelectorAll?.('.msg.bot').forEach(addSpeak);}})
  .observe($('msgs'),{childList:true,subtree:true});
document.querySelectorAll('#msgs .msg.bot').forEach(addSpeak);

/* ---------- settings injections: voice, memories, account ---------- */
const settings=$('sheetSettings'),closeBtn=settings.querySelector('[data-close]');
const sec=document.createElement('div');sec.id='extrasSettings';
sec.innerHTML=`
<p class="setsec"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg> الصوت والقراءة</p>
<div class="setcard">
 <div class="srow"><span class="ic"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg></span><span class="tx"><b>اقرأ الردود وحدك</b><span>كل رد يتقرا بصوت بعد ما يكمل</span></span>
  <button type="button" class="switch" id="swAutoRead" role="switch" aria-checked="${!!vp.auto}" aria-label="اقرأ الردود وحدك"></button></div>
 <label class="srow col"><span class="tx"><b>سرعة القراءة</b><span id="rateVal">${vp.rate}×</span></span>
  <input type="range" id="voiceRate" min="0.5" max="2" step="0.1" value="${vp.rate}" aria-label="سرعة القراءة"></label>
 <label class="srow col"><span class="tx"><b>طبقة الصوت</b><span id="pitchVal"></span></span>
  <input type="range" id="voicePitch" min="1.22" max="1.35" step="0.01" aria-label="طبقة الصوت"></label>
 <label class="srow col"><span class="tx"><b>الصوت</b><span>أوضح صوت عربي في جهازك يختار وحدو — بلا رفع وبلا حفظ</span></span>
  <select id="voicePick" aria-label="اختيار الصوت"><option value="">الأوضح للدارجة (تلقائي)</option></select></label>
 <button type="button" class="srow" id="voiceTest"><span class="ic"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></span><span class="tx"><b>جرّب الصوت</b><span>سلام، أنا MADINDZ ونفهمك بالدارجة</span></span><span class="chev" aria-hidden="true">‹</span></button>
 <div class="srow"><span class="ic"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg></span><span class="tx"><b>صوت جزائري (بيتا)</b><span id="ttsState">نتحقق من التهيئة…</span></span>
  <button type="button" class="switch" id="swTtsDarija" data-feature="voice.tts" role="switch" aria-checked="${vp.ttsDarija!==false}" aria-label="صوت جزائري بيتا"></button></div>
 <label class="srow col"><span class="tx"><b>الصوت الجزائري</b><span>صوت جزائري للقراءة — إذا ما جاوبش نقولك قبل ما نقرا بصوت المتصفح</span></span>
  <select id="edgeVoicePick" aria-label="اختيار الصوت الجزائري">
   <option value="ar-DZ-IsmaelNeural">صوت رجل جزائري</option>
   <option value="ar-DZ-AminaNeural">صوت مرا جزائرية</option></select></label>
</div>
<p class="setsec"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4v16M8 7c2 1 2 3 0 4M16 7c-2 1-2 3 0 4M8 14c2 1 2 2 0 3M16 14c-2 1-2 2 0 3"/></svg> ذكرياتي المحفوظة</p>
<div class="setcard">
 <p class="panel" style="border:0">نص برك، بموافقتك قبل الحفظ — لا صور لا فيديوهات. تقدر تعدّل ولا تمسح أي ذكرى.</p>
 <div id="memList"><p class="lead" style="padding:0 14px">اضغط «جيب ذكرياتي» باش تشوف واش تحفظ.</p></div>
 <button type="button" class="srow" id="memLoad" data-feature="memory"><span class="ic"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4v16M8 7c2 1 2 3 0 4M16 7c-2 1-2 3 0 4M8 14c2 1 2 2 0 3M16 14c-2 1-2 2 0 3"/></svg></span><span class="tx"><b>جيب ذكرياتي</b><span id="memSource">من ذاكرتك المحفوظة إذا واجدة</span></span><span class="chev" aria-hidden="true">‹</span></button>
 <label class="srow col"><span class="tx"><b>زيد ذكرى بيدك</b><span>نص قصير برك</span></span>
  <input id="memNew" maxlength="300" placeholder="مثال: محلي يبيع عسل طبيعي" aria-label="ذكرى جديدة"></label>
 <label class="chk" style="padding:0 14px"><input type="checkbox" id="memConsent"> نوافق على حفظ هذا النص في الذاكرة</label>
 <button type="button" class="srow" id="memAdd" data-feature="memory"><span class="ic"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></span><span class="tx"><b>احفظ الذكرى</b><span>بلا موافقة ما يتحفظ والو</span></span><span class="chev" aria-hidden="true">‹</span></button>
</div>
<p class="setsec"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg> لوحة أعمالي</p>
<div class="setcard">
 <p class="panel" style="border:0" id="dashState">كل واحد يشوف أعمالو برك: مهام، وسائط، ذاكرة، محادثات.</p>
 <div id="dashList"></div>
 <button type="button" class="srow" id="dashLoad" data-feature="dashboard"><span class="ic"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg></span><span class="tx"><b>جيب أعمالي</b><span>أعمالك من الخادم إذا واجدة — المزامنة بين الأجهزة قريباً</span></span><span class="chev" aria-hidden="true">‹</span></button>
</div>
<p class="setsec"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg> حسابي والنقل بين الأجهزة</p>
<div class="setcard">
 <p class="panel" style="border:0" id="accountState"></p>
 <label class="srow col"><span class="tx"><b>اسم الحساب المحلي</b><span>بلا كلمة سر وبلا إيميل — المزامنة بين الأجهزة قريباً</span></span>
  <input id="accountName" maxlength="40" placeholder="اسمك ولا اسم محلك" aria-label="اسم الحساب المحلي"></label>
 <button type="button" class="srow" id="accountCreate" data-feature="account.local"><span class="ic"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg></span><span class="tx"><b>أنشئ حسابي المحلي</b><span>يبدّل «ضيف» باسمك على هذا الجهاز</span></span><span class="chev" aria-hidden="true">‹</span></button>
 <button type="button" class="srow" id="syncExport" data-feature="transfer"><span class="ic"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M4 20h16"/></svg></span><span class="tx"><b>صدّر كلش للنقل</b><span>محادثات + ذكريات + إعدادات، بلا صور لا فيديوهات</span></span><span class="chev" aria-hidden="true">‹</span></button>
 <label class="srow"><span class="ic"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V9M7 14l5-5 5 5M4 4h16"/></svg></span><span class="tx"><b>استورد من جهاز آخر</b><span>ملف صدّرتو من MADINDZ</span></span>
  <input type="file" id="syncImport" accept="application/json" aria-label="استورد ملف MADINDZ"></label>
 <button type="button" class="srow" id="linkGen" data-feature="sync.devices" disabled><span class="ic"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1.5 1.5M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7L12.5 18.5"/></svg></span><span class="tx"><b>رمز ربط جهاز</b><span>رمز قصير يخلص في 10 دقائق — تجربة محلية حتى تخدم المزامنة</span></span><span class="chev" aria-hidden="true">‹</span></button>
 <div class="panel" id="linkOut" hidden></div>
 <label class="srow col"><span class="tx"><b>عندي رمز ربط</b><span>اكتبو هنا قبل ما يخلص</span></span>
  <input id="linkCode" maxlength="6" placeholder="ABC123" aria-label="رمز الربط" autocomplete="off"></label>
 <button type="button" class="srow" id="linkUse" data-feature="sync.devices" disabled><span class="ic"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><span class="tx"><b>اربط هذا الجهاز</b><span>الرمز الغالط ولا المنتهي يترفض</span></span><span class="chev" aria-hidden="true">‹</span></button>
</div>`;
settings.insertBefore(sec,closeBtn);
/* voice wiring */
const saveVp=()=>save(VOICE_KEY,vp);
$('swAutoRead').onclick=()=>{vp.auto=!vp.auto;
  if(vp.auto)lastSpoken=[...document.querySelectorAll('#msgs .msg.bot .txt')].at(-1)?.textContent?.trim()||'';
  else{clearTimeout(autoTimer);stopSpeak();}
  $('swAutoRead').setAttribute('aria-checked',String(vp.auto));saveVp();
  toast(vp.auto?'🔊 الردود الجديدة تتقرا وحدها بعد ما تكمل.':'🔇 القراءة التلقائية توقفت.');};
$('voiceRate').oninput=e=>{vp.rate=+e.target.value;$('rateVal').textContent=vp.rate+'×';saveVp();};
function syncPitch(){vp.pitch=pitchForTone();const slider=$('voicePitch');
  if(slider)slider.value=vp.pitch;
  if($('pitchVal'))$('pitchVal').textContent=vp.pitch.toFixed(2);saveVp();}
$('voicePitch').oninput=e=>{vp.pitch=+e.target.value;
  $('pitchVal').textContent=vp.pitch.toFixed(2);saveVp();};
document.querySelectorAll('.tones button,[data-settone]').forEach(b=>
  b.addEventListener('click',()=>setTimeout(syncPitch,0)));
syncPitch();
function fillVoices(){const sel=$('voicePick');if(!sel||!('speechSynthesis' in window))return;
  const lang=window.__madindzLang||'ar',cur=sel.value||vp.voice;
  const voices=[...speechSynthesis.getVoices()].sort((a,b)=>voiceScore(b,lang)-voiceScore(a,lang));
  sel.innerHTML='<option value="">الأوضح للدارجة (تلقائي)</option>'+
    voices.map((v,i)=>`<option value="${esc(v.name)}">${i===0?'⭐ ':''}${esc(v.name)} (${esc(v.lang)})</option>`).join('');
  sel.value=cur;}
if('speechSynthesis' in window){fillVoices();speechSynthesis.onvoiceschanged=fillVoices;}
$('voicePick').onchange=e=>{vp.voice=e.target.value;saveVp();};
$('voiceTest').onclick=()=>speak('سلام، أنا MADINDZ ونفهمك بالدارجة.');
$('swTtsDarija').onclick=()=>{vp.ttsDarija=vp.ttsDarija===false;$('swTtsDarija').setAttribute('aria-checked',String(vp.ttsDarija));saveVp();
  toast(vp.ttsDarija?(ttsConfigured?'🇩🇿 الصوت الجزائري خدام (بيتا).':'🇩🇿 الصوت ما تهيّأش بعد — يبقى صوت المتصفح.'):'🔊 القراءة بصوت المتصفح.');};
$('edgeVoicePick').value=vp.edgeVoice||'ar-DZ-IsmaelNeural';
$('edgeVoicePick').onchange=e=>{vp.edgeVoice=e.target.value;saveVp();};
/* Auto-read only a newly finished reply: wait until its text is stable,
   never replay old replies on load or when the toggle is switched on. */
let lastSpoken=[...document.querySelectorAll('#msgs .msg.bot .txt')].at(-1)?.textContent||'';
let autoTimer=null;
let autoQueued=false;
new MutationObserver(recs=>{if(!vp.auto||autoQueued)return;
  if(!recs.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&(n.classList?.contains('acts')||n.querySelector?.('.acts')))))return;
  autoQueued=true;setTimeout(()=>{autoQueued=false;
  const bots=[...document.querySelectorAll('#msgs .msg.bot')];const last=bots[bots.length-1];
  if(!last||!last.querySelector('.acts'))return;
  const t=(last.querySelector('.txt')?.textContent||'').trim();
  if(!t||t===lastSpoken||t.includes('راني نفكر'))return;
  clearTimeout(autoTimer);
  autoTimer=setTimeout(()=>{const now=(last.querySelector('.txt')?.textContent||'').trim();
    if(vp.auto&&now===t&&now!==lastSpoken){lastSpoken=now;speak(now);}},650);},120);})
  .observe($('msgs'),{childList:true,subtree:true});

/* memories: mock D1 via /api/memory, honest local fallback */
const MEM_LOCAL='madindz-memories-local';let memItems=[],memFrom='local';
/* Same memory rule as proactive/worker: strip phone/email/secret/price/media */
const cleanMemText=t=>String(t??'')
 .replace(/data:(?:image|video|audio)\/[^\s]+/gi,' ')
 .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g,' ')
 .replace(/\b(?:sk-[A-Za-z0-9_-]{10,}|ghp_[A-Za-z0-9]{10,}|github_pat_[A-Za-z0-9_]{10,}|Bearer\s+\S+|(?:api[_-]?key|password|passwd|secret|token)\s*[:=]\s*\S+)/gi,' ')
 .replace(/(?:\+213|00213|0)[\s.-]?(?:5|6|7)(?:[\s.-]?\d){8}/g,' ')
 .replace(/(?:سعر\s+الجملة|بالجملة|wholesale)[^\n،,.]*/gi,' ')
 .replace(/\d[\d\s.,]*\s*(?:دج|دينار(?:اً|ا)?|DA|DZD|ألف|الف)(?![\u0600-\u06FF])/gi,' ')
 .replace(/\s+/g,' ').trim().slice(0,300);
const validMems=v=>Array.isArray(v)?v.filter(m=>m&&typeof m==='object'&&typeof m.text==='string'&&m.id!=null)
 .map(m=>({id:String(m.id),kind:typeof m.kind==='string'?m.kind:'note',text:cleanMemText(m.text)}))
 .filter(m=>m.text.length>=2):[];
async function memFetch(u,o){const r=await fetch(u,o);if(!r.ok)throw new Error(r.status);return r.json();}
async function loadMems(){try{const d=await memFetch('/api/memory');
    memItems=validMems(Array.isArray(d)?d:d.items);memFrom='server';}
  catch(e){memItems=validMems(load(MEM_LOCAL,[]));memFrom='local';}
  $('memSource').textContent=memFrom==='server'?'من ذاكرتك المحفوظة':'الخادم ما جاوبش — هذي نسخة هذا الجهاز برك';
  renderMems();}
function renderMems(){const box=$('memList');
  box.innerHTML=memItems.length?memItems.map(m=>`<div class="convRow" data-mem="${esc(m.id)}">
    <span class="convOpen"><b>${esc(m.text)}</b><span>${esc(m.kind||'note')}</span></span>
    <button type="button" data-medit="${esc(m.id)}" aria-label="عدّل الذكرى"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19z"/></svg></button>
    <button type="button" data-mdel="${esc(m.id)}" aria-label="امسح الذكرى"><svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg></button></div>`).join('')
    :'<p class="lead" style="padding:0 14px">ما كاش ذكريات محفوظة درك.</p>';
  box.querySelectorAll('[data-mdel]').forEach(b=>b.onclick=async()=>{
    try{await memFetch('/api/memory/'+encodeURIComponent(b.dataset.mdel),{method:'DELETE'});}
    catch(e){save(MEM_LOCAL,validMems(load(MEM_LOCAL,[])).filter(x=>x.id!==b.dataset.mdel));}
    toast('🗑️ تمسحت الذكرى.');loadMems();});
  box.querySelectorAll('[data-medit]').forEach(b=>b.onclick=()=>{
    const row=b.closest('[data-mem]'),m=memItems.find(x=>x.id===b.dataset.medit);if(!m)return;
    row.innerHTML=`<input class="memEdit" maxlength="300" value="${esc(m.text)}" aria-label="نص الذكرى">
      <button type="button" class="memSave">احفظ</button><button type="button" class="memCancel">لا</button>`;
    row.querySelector('.memCancel').onclick=renderMems;
    row.querySelector('.memSave').onclick=async()=>{const text=cleanMemText(row.querySelector('.memEdit').value);
      if(text.length<2){toast('⚠️ النص فيه غير معلومات ما تتحفظش — ما تبدّل والو.');return}
      try{await memFetch('/api/memory/'+encodeURIComponent(m.id),{method:'PATCH',
        headers:{'content-type':'application/json'},body:JSON.stringify({text,consent:true})});}
      catch(e){const all=validMems(load(MEM_LOCAL,[]));const it=all.find(x=>x.id===m.id);
        if(it)it.text=text;save(MEM_LOCAL,all);}
      toast('✅ تبدّلت الذكرى.');loadMems();};});}
$('memLoad').onclick=loadMems;
$('memAdd').onclick=async()=>{const text=cleanMemText($('memNew').value);
  if(text.length<2){toast('⚠️ اكتب ذكرى بلا هاتف لا سعر لا سر — ما تحفظ والو.');return}
  if(!$('memConsent').checked){toast('⚠️ وافق على الحفظ أولاً — بلا موافقة ما يتحفظ والو.');return}
  try{const p=await memFetch('/api/memory/propose',{method:'POST',
      headers:{'content-type':'application/json'},body:JSON.stringify({kind:'note',text})});
    if(!p.ok)throw new Error(p.reason||'propose');
    await memFetch('/api/memory/save',{method:'POST',headers:{'content-type':'application/json'},
      body:JSON.stringify({pending:p.pending,consent:true})});}
  catch(e){const all=validMems(load(MEM_LOCAL,[]));all.push({id:uid(),kind:'note',text});save(MEM_LOCAL,all);}
  $('memNew').value='';$('memConsent').checked=false;toast('تحفظت الذكرى — نص برك.');loadMems();};

/* per-user dashboard: own jobs/media/memory/chats only (server-enforced) */
async function loadDashboard(){const st=$('dashState'),box=$('dashList');
 st.textContent='نجيبو أعمالك…';
 try{syncActive();
  await fetch('/api/chats/sync',{method:'POST',headers:{'content-type':'application/json'},
   body:JSON.stringify({conversations:convs})}).catch(()=>{});
  const r=await fetch('/api/dashboard');const d=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error(d.error||r.status);
  st.textContent=(d.scope.owner?'راك المالك — تشوف الكل مقنّع. ':'أعمالك برك ('+d.scope.label+'). ')+
   'مهام '+d.counts.jobs+' · وسائط '+d.counts.media+' · ذاكرة '+d.counts.memory+' · محادثات '+d.counts.chats;
  const row=(icon,title,sub)=>`<div class="convRow"><span class="convOpen"><b>${icon} ${esc(title)}</b><span>${esc(sub)}</span></span></div>`;
  box.innerHTML=
   d.jobs.slice(0,10).map(j=>row('<svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2"/></svg>',j.caption||j.kind,j.status+' · '+j.ownerLabel)).join('')+
   d.media.slice(0,10).map(m=>row('<svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M3 17l5-4 4 3 3-2 6 4"/></svg>',m.kind+' · '+m.provider,m.status+' · '+m.ownerLabel)).join('')+
   d.memory.slice(0,10).map(m=>row('<svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4v16M8 7c2 1 2 3 0 4M16 7c-2 1-2 3 0 4M8 14c2 1 2 2 0 3M16 14c-2 1-2 2 0 3"/></svg>',m.text||m.kind,m.kind)).join('')+
   d.chats.slice(0,10).map(c=>row('<svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z"/></svg>',c.title||('محادثة · '+c.messages+' رسالة'),'محادثة')).join('')||
   '<p class="lead" style="padding:0 14px">ما كاش أعمال هنا درك.</p>';
 }catch(e){st.textContent='ما قدرناش نجيبو أعمالك درك — عاود بعد شوية.';}}
$('dashLoad').onclick=loadDashboard;

/* account / sync honest mock + export/import + link code expiry */
const ACC_KEY='madindz-account-v1';
let account=load(ACC_KEY,{mode:'guest',name:''});delete account.linked;
function renderAccount(){$('accountState').innerHTML=account.mode==='local'
  ?`<b>${esc(account.name)}</b> — حساب محلي على هذا الجهاز. المزامنة الحقيقية بين الأجهزة قريباً؛ اليوم انقل بالتصدير/الاستيراد.`
  :`<b>راك ضيف.</b> كلش خدام بلا حساب. الحساب المحلي يحفظ اسمك هنا برك — المزامنة بين الأجهزة قريباً.`;
  const v=document.querySelector('#accountBtn .val');if(v)v.textContent=account.mode==='local'?account.name:'ضيف';}
renderAccount();
$('accountCreate').onclick=()=>{const name=$('accountName').value.trim();
  if(!name){toast('✍️ اكتب اسم الحساب أولاً.');return}
  account={...account,mode:'local',name};save(ACC_KEY,account);renderAccount();
  toast('👤 ولى عندك حساب محلي: '+name);};
$('syncExport').onclick=()=>{syncActive();
  const data={app:'MADINDZ',version:1,exported:new Date().toISOString(),account,
    conversations:convs,memories:load(MEM_LOCAL,[]),voice:vp,
    language:localStorage.getItem('madindz-lang')||'ar'};
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  a.download='madindz-sync.json';document.body.appendChild(a);a.click();a.remove();
  toast('⬇️ تصدّر كلش — بلا صور لا فيديوهات.');};
$('syncImport').onchange=async e=>{const f=e.target.files[0];if(!f)return;
  try{const d=JSON.parse(await f.text());
    if(d.app!=='MADINDZ'||!Array.isArray(d.conversations))throw new Error('bad');
    const known=new Set(convs.map(c=>c.id));
    d.conversations.forEach(c=>{if(c&&c.id&&!known.has(c.id)&&Array.isArray(c.msgs))convs.push(c);});
    save(CONV_KEY,convs);
    if(Array.isArray(d.memories)){const all=load(MEM_LOCAL,[]);const ids=new Set(all.map(x=>x.id));
      d.memories.forEach(m=>{if(m&&m.id&&!ids.has(m.id))all.push(m);});save(MEM_LOCAL,all);}
    if(d.account&&d.account.mode==='local'){account=d.account;save(ACC_KEY,account);renderAccount();}
    renderConvs();toast('⬆️ استوردنا بياناتك — المحادثات في 📚.');}
  catch(err){toast('⚠️ الملف ماشي تاع MADINDZ — ما استوردنا والو.');}
  e.target.value='';};
let linkTimer=null;
$('linkGen').onclick=()=>{const code=Array.from({length:6},
    ()=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*31)]).join('');
  const expires=Date.now()+10*60*1000;
  save('madindz-link-code',{code,expires});const out=$('linkOut');out.hidden=false;
  clearInterval(linkTimer);
  const tick=()=>{const left=Math.max(0,Math.round((expires-Date.now())/1000));
    out.innerHTML=`🔗 رمز الربط: <b class="linkCode">${esc(code)}</b> — يخلص في ${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}. تجربة محلية: الربط بين الأجهزة قريباً.`;
    if(!left){clearInterval(linkTimer);out.innerHTML='⏰ خلص الرمز — أنشئ واحد جديد.';}};
  tick();linkTimer=setInterval(tick,1000);};
$('linkUse').onclick=()=>{const saved=load('madindz-link-code',null);
  const code=$('linkCode').value.trim().toUpperCase();
  if(!saved||Date.now()>saved.expires){toast('⏰ الرمز خلص ولا ما كاش — أنشئ واحد جديد.');return}
  if(code!==saved.code){toast('⚠️ الرمز غالط — ما تربط والو.');return}
  localStorage.removeItem('madindz-link-code');clearInterval(linkTimer);
  toast('المزامنة بين الأجهزة قريباً — اليوم انقل بالتصدير/الاستيراد.');};

/* No service worker (22 Dec owner phone: dead-image trap). boot.js
   unregisters any old SW + clears its caches; nothing re-registers. */
window.MADINDZExtras={renderConvs,loadMems,speak,get convs(){return convs}};
})();
