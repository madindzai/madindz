/* Runtime: Mustafa sample stays exactly as tuned — original 1x only,
   no speed change, no pitch processing. Reply reading rate is separate. */
const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const html=read('index.html'),js=read('madindz.js'),hybrid=read('hybrid.js');
let n=0;const ok=(c,m)=>{assert(c,m);n++};
function extract(start,end){const a=js.indexOf(start),b=js.indexOf(end,a);
 assert(a>=0&&b>a,'extract '+start);return js.slice(a,b);}
class El{
 constructor(id=''){this.id=id;this.dataset={};this.attrs={};this.textContent='';
  this.paused=true;this.playbackRate=1;this.defaultPlaybackRate=1;
  this.preservesPitch=false;this.mozPreservesPitch=false;this.listeners={};
  this._classes=new Set();this.classList={
   toggle:(c,force)=>{force?this._classes.add(c):this._classes.delete(c);},
   contains:c=>this._classes.has(c)};}
 setAttribute(k,v){this.attrs[k]=String(v);}
 getAttribute(k){return this.attrs[k];}
 addEventListener(ev,fn){(this.listeners[ev]||=[]).push(fn);}
 emit(ev){(this.listeners[ev]||[]).forEach(fn=>fn());}
 play(){this.paused=false;this.emit('play');return Promise.resolve();}
 pause(){this.paused=true;this.emit('pause');}
}
function makeEnv(storage=new Map()){
 const settings=new El('fixedVoiceSettings');
 const duration=new El();duration.textContent='المدة الأصلية 0:18';
 const context=new El();
 const els={fixedVoiceSettings:settings,swFont:new El(),swImprove:new El(),
  swCarry:new El(),swMemory:new El(),swAutopilot:new El()};
 const document={body:new El('body'),
  querySelectorAll(sel){
   if(sel==='[data-voice-duration-note]')return [duration];
   if(sel==='[data-listen-voice]')return [context];
   return[];}};
 const localStorage={getItem:k=>storage.get(k)||null,
  setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)};
 const audios=[];
 class Audio extends El{constructor(src){super();this.src=src;audios.push(this);}}
 const code=extract('let fixedVoiceAudio=null,voiceRate=1.25','function toggleContextMemory()')+
  extract("const PREF_KEY='madindz-v8-prefs',PREF_KEY_OLD='madindz-v7-prefs';",'try{restorePrefs()}')+
  ';return{get voiceRate(){return voiceRate},get fixedVoiceAudio(){return fixedVoiceAudio},'+
  'setVoiceRate,syncVoiceRate,bindFixedVoice,applyFixedVoice,toggleFixedVoice,restorePrefs,savePrefs,voiceDurationLabel};';
 const api=new Function('document','$','localStorage','Audio','effectiveMemory',
  'toast','syncTheme','syncTone','setMode','carry','memoryConsent','setTimeout',
  'let tone="ودي",tech=false,autoImprove=true,autopilot=false,carryOn=true,memoryOn=false,confirmSave=true;'+code)(
  document,id=>els[id]||null,localStorage,Audio,()=>false,()=>{},()=>{},()=>{},
  ()=>{},()=>{},()=>'yes',f=>{f();return 0;});
 return{api,settings,duration,context,storage,audios};
}
ok(html.includes('id="fixedVoiceSettings" data-fixed-voice')&&
   html.includes('data-voice-duration-note>المدة الأصلية 0:18</p>')&&
   html.includes('18 ثانية كما هي'),
 'settings player shows original sample as tuned');
ok(!html.includes('data-voice-rate')&&!html.includes('سرعة صوت مصطفى'),
 'no speed control touches the sample');
ok(!js.includes('preservesPitch')&&!js.includes('applyVoiceRate'),
 'no pitch processing anywhere on the sample path');
ok(js.includes("bindFixedVoice($('fixedVoiceSettings'));syncVoiceRate();")&&
   /madindz\.js\?v=[0-9a-f]{12}/.test(html)&&/extras\.js\?v=[0-9a-f]{12}/.test(hybrid),
 'cache bumped for sample-speed fix');
{
 const env=makeEnv();env.api.bindFixedVoice(env.settings);env.api.restorePrefs();env.api.toggleFixedVoice();
 const contextAudio=env.audios[0];
 ok(env.settings.playbackRate===1&&env.settings.defaultPlaybackRate===1&&
    contextAudio.playbackRate===1&&contextAudio.defaultPlaybackRate===1,
  'sample is exactly 1x on every player');
 ok(env.settings.preservesPitch===false&&contextAudio.preservesPitch===false,
  'pitch processing never enabled');
 ok(env.duration.textContent==='المدة الأصلية 0:18'&&env.api.voiceDurationLabel()==='0:18',
  'duration note is the original 0:18');
 env.api.setVoiceRate(.75);
 ok(env.api.voiceRate===.75&&env.settings.playbackRate===1&&contextAudio.playbackRate===1,
  'reply rate .75 leaves sample at 1x');
 env.api.setVoiceRate(1.5);
 ok(env.settings.playbackRate===1&&contextAudio.playbackRate===1,
  'reply rate 1.5 leaves sample at 1x');
 env.settings.playbackRate=1.25;env.settings.emit('ratechange');
 ok(env.settings.playbackRate===1&&env.settings.defaultPlaybackRate===1,
  'native 1.25 attempt forced back to 1x');
 contextAudio.playbackRate=1.25;contextAudio.emit('play');
 ok(contextAudio.playbackRate===1,'context 1.25 attempt forced back to 1x on play');
 env.api.toggleFixedVoice();
 ok(env.context.getAttribute('aria-label')==='اسمع الرد'&&
    env.context.getAttribute('aria-pressed')==='false',
  'reply listen icon is icon-only with honest aria label');
}
{
 const storage=new Map([['madindz-v7-prefs',JSON.stringify({voiceRate:1.5})]]);
 const env=makeEnv(storage);env.api.bindFixedVoice(env.settings);env.api.restorePrefs();
 env.api.toggleFixedVoice();
 ok(env.settings.playbackRate===1&&env.audios[0].playbackRate===1,
  'saved reply rate restores without touching sample');
}
console.log('voice sample original-speed OK',n,'checks');
