'use strict';
/* Dynamic suggestions + continuous voice mode (sequential, honest:
   listen -> send -> reply read aloud -> listen again; not duplex).
   Suggestions adapt to last upload, saved service memory, last topic. */
(function(){const $=id=>document.getElementById(id);
const chips=$('chips'),inp=$('inp');if(!chips||!inp)return;
function ctx(){
 let mem='',chat='',file='';
 try{const m=JSON.parse(localStorage.getItem('madindz-service-memory')||'null');
  mem=(m&&(m.idea||m.text))||''}catch(e){}
 try{const c=JSON.parse(localStorage.getItem('madindz-real-chat-v1')||'null');
  const last=(c&&c.msgs||[]).filter(x=>x.role==='user').at(-1);
  chat=(last&&last.content)||''}catch(e){}
 const pend=document.querySelector('#pending .chip');
 if(pend)file=pend.textContent||'';
 return{mem,chat,file,hour:new Date().getHours()};}
function suggestions(c=ctx()){
 const out=[];
 if(/\.(png|jpe?g|webp)|صورة/i.test(c.file))out.push(
  ['اكتب إعلان على هذي الصورة','من الصورة لي رفعتها'],['حسّن الصورة','Studio على جهازك']);
 else if(/\.mp4|فيديو/i.test(c.file))out.push(
  ['دير ريلز من هذا الفيديو','قصّ 9:16 وترجمة'],['اكتب وصف الفيديو','بالدارجة']);
 else if(c.file)out.push(['لخّص هذا الملف','أهم النقاط'],['ترجم هذا الملف','بالدارجة']);
 if(c.mem)out.push(['كمّل خدمتي','من وين حبست'],['منشور جديد لخدمتي','بنفس الأسلوب']);
 if(/عسل|محل|بيع|منتج|سلعة/.test(c.chat+c.mem))out.push(
  ['إعلان بيع جديد','سعر وتوصيل وواتساب'],['رد على زبون','مهذب وقصير']);
 if(/فيديو|ريلز/.test(c.chat))out.push(['سيناريو ريلز','30 ثانية بالدارجة']);
 if(c.hour>=18||c.hour<5)out.push(['حضّر منشور غدوة','جدولو بموافقتك']);
 out.push(['عندي سلعة للبيع','منشور جاهز من صورة'],['نصنع صورة ولا فيديو','هنا في الشات'],
  ['نكتب حاجة','إعلان · رسالة · نص'],['اشرح لي','ببساطة وبمثال']);
 const seen=new Set();return out.filter(x=>!seen.has(x[0])&&seen.add(x[0])).slice(0,4);}
function render(){
 const list=suggestions();const btns=[...chips.querySelectorAll('button')];
 btns.forEach((b,i)=>{if(!list[i])return;
  b.dataset.q=list[i][0]==='حسّن الصورة'?'حسّن لي هذي الصورة واكتب إعلان عليها':list[i][0];
  const bb=b.querySelector('b'),sp=b.querySelector('span');
  if(bb&&bb.textContent!==list[i][0])bb.textContent=list[i][0];
  if(sp&&sp.textContent!==list[i][1])sp.textContent=list[i][1];});
 chips.dataset.dynamic='1';}
render();
new MutationObserver(render).observe($('pending')||chips,{childList:true,subtree:true});
document.addEventListener('madindz:context',render);

/* ---- continuous voice mode ---- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const btn=document.createElement('button');
btn.type='button';btn.className='tool';btn.id='voiceMode';btn.dataset.feature='voice.mode';
btn.setAttribute('aria-label','محادثة صوتية متتابعة بالدارجة');btn.title='محادثة صوتية بالدارجة';
btn.setAttribute('aria-pressed','false');
btn.innerHTML='<svg class="icSvg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/></svg>';
const mic=$('mic');if(mic)mic.after(btn);
let on=false,rec=null,phase='off';
const state=t=>{btn.setAttribute('aria-label',t);document.body.classList.toggle('listening',phase==='listening');};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function waitReply(before){
 for(let i=0;i<120&&on;i++){await sleep(500);
  const bots=[...document.querySelectorAll('#msgs .msg.bot .txt')];
  const t=bots.at(-1)?.textContent?.trim()||'';
  const busy=document.body.classList.contains('busy')||
   !$('stop')?.hidden;
  if(t&&t!==before&&!busy){await sleep(700);
   const t2=[...document.querySelectorAll('#msgs .msg.bot .txt')].at(-1)?.textContent?.trim();
   if(t2===t)return t;}}
 return '';}
async function speakAndWait(text){
 phase='speaking';state('🔊 نجاوبك… اضغط وقّف باش تقاطع');
 if(window.MDZHybrid)await window.MDZHybrid.loadExtras().catch(()=>{});
 if(window.MADINDZSpeak)window.MADINDZSpeak(text);
 for(let i=0;i<120&&on;i++){await sleep(500);
  if(!window.MADINDZVoice?.speaking)break;}}
function listen(){
 if(!on)return;phase='listening';state('🎙️ راني نسمعك… تكلّم بالدارجة');
 rec=new SR();rec.lang='ar-DZ';rec.interimResults=true;rec.continuous=false;
 let final='';
 rec.onresult=e=>{let interim='';
  for(const r of e.results)(r.isFinal?final+=r[0].transcript:interim+=r[0].transcript);
  inp.value=(final||interim).trim();window.MADINDZSyncComposer?.();};
 rec.onerror=e=>{if(on&&e.error!=='aborted'&&e.error!=='no-speech')stop(
  '🎙️ الميكروفون محبوس ولا ما سمعتكش — وقّفنا وضع الصوت.');
  else if(on&&e.error==='no-speech')setTimeout(listen,400);};
 rec.onend=async()=>{if(!on||phase!=='listening')return;
  const q=(final||inp.value).trim();
  if(!q){setTimeout(listen,400);return}
  phase='thinking';state('💭 نفكّر…');
  const before=[...document.querySelectorAll('#msgs .msg.bot .txt')].at(-1)?.textContent?.trim()||'';
  inp.value=q;if(window.MADINDZSend)window.MADINDZSend(q,{inputMode:'voice'});else $('send')?.click();
  const reply=await waitReply(before);
  if(!on)return;
  if(reply)await speakAndWait(reply);
  if(on)listen();};
 try{rec.start()}catch(e){stop('🎙️ ما قدرناش نشغّلو الميكروفون.');}}
function stop(msg){
 on=false;phase='off';btn.setAttribute('aria-pressed','false');
 btn.classList.remove('live');document.body.classList.remove('listening');
 try{rec&&rec.stop()}catch(e){}
 if(window.MADINDZVoice)window.MADINDZVoice.stopSpeak();
 if(msg&&window.toast)window.toast(msg);}
btn.onclick=()=>{
 if(on){stop('وقّفنا المحادثة الصوتية.');return}
 if(!SR){if(window.toast)window.toast(
  '🎙️ وضع الصوت يحتاج Chrome — ولا اكتب بيدك.');return}
 on=true;btn.setAttribute('aria-pressed','true');btn.classList.add('live');
 listen();};
window.MADINDZDynamic={suggestions,render,get voiceOn(){return on},stopVoice:()=>stop()};
})();
