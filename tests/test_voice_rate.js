/* Runtime: Mustafa sample defaults to 1.25x, choice persists, every player syncs. */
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
 const duration=new El();duration.textContent='المدة الأصلية 0:18، عند 1.25× حوالي 0:15';
 const context=new El();
 const rates=[.75,1,1.25,1.5].map(rate=>{const b=new El();
  b.dataset.voiceRate=String(rate);b.setAttribute('aria-pressed',String(rate===1.25));return b;});
 const els={fixedVoiceSettings:settings,swFont:new El(),swImprove:new El(),
  swCarry:new El(),swMemory:new El(),swAutopilot:new El()};
 const document={body:new El('body'),
  querySelectorAll(sel){
   if(sel==='[data-voice-rate]')return rates;
   if(sel==='[data-voice-duration-note]')return [duration];
   if(sel==='[data-listen-voice]')return [context];
   return[];}};
 const localStorage={getItem:k=>storage.get(k)||null,
  setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)};
 const audios=[];
 class Audio extends El{constructor(src){super();this.src=src;audios.push(this);}}
 const code=extract('let fixedVoiceAudio=null,voiceRate=1.25','function toggleContextMemory()')+
  extract("const PREF_KEY='madindz-v7-prefs';",'try{restorePrefs()}')+
  ';return{get voiceRate(){return voiceRate},get fixedVoiceAudio(){return fixedVoiceAudio},'+
  'setVoiceRate,syncVoiceRate,bindVoiceRate,toggleFixedVoice,restorePrefs,savePrefs,voiceDurationLabel};';
 const api=new Function('document','$','localStorage','Audio','effectiveMemory',
  'toast','syncTheme','syncTone','setMode','carry','memoryConsent','setTimeout',
  'let tone="ودي",tech=false,autoImprove=true,autopilot=false,carryOn=true,memoryOn=false,confirmSave=true;'+code)(
  document,id=>els[id]||null,localStorage,Audio,()=>false,()=>{},()=>{},()=>{},
  ()=>{},()=>{},()=>'yes',f=>{f();return 0;});
 return{api,settings,duration,context,rates,storage,audios};
}
const pressed=env=>env.rates.filter(b=>b.getAttribute('aria-pressed')==='true')
 .map(b=>+b.dataset.voiceRate);

// HTML default is truthful before JS: 1.25x selected, 18.257/1.25 shown as 0:15.
ok(html.includes('id="fixedVoiceSettings" data-fixed-voice')&&
   html.includes('data-voice-rate="1.25" aria-pressed="true">1.25×')&&
   html.includes('data-voice-duration-note>المدة الأصلية 0:18، عند 1.25× حوالي 0:15</p>')&&
   html.includes('15 ثانية بسرعة 1.25'),
 'settings player defaults visibly to 1.25x and 0:15');
for(const rate of['0.75','1','1.25','1.5'])
 ok(html.includes(`data-voice-rate="${rate}"`),'speed control offers '+rate+'x');
ok(js.includes("bindVoiceRate($('fixedVoiceSettings'));syncVoiceRate();")&&
   /madindz\.js\?v=[0-9a-f]{12}/.test(html)&&/extras\.js\?v=[0-9a-f]{12}/.test(hybrid),
 'cache bumped for voice-rate change');

// No saved preference: restore applies 1.25x to settings + context players.
{
 const env=makeEnv();env.api.bindVoiceRate(env.settings);env.api.restorePrefs();env.api.toggleFixedVoice();
 const contextAudio=env.audios[0];
 ok(env.api.voiceRate===1.25&&pressed(env).join()=== '1.25',
  'default voice rate is 1.25x');
 ok(env.settings.playbackRate===1.25&&env.settings.defaultPlaybackRate===1.25&&
    contextAudio.playbackRate===1.25&&contextAudio.defaultPlaybackRate===1.25,
  'default 1.25x applies to settings and context players');
 ok(env.settings.preservesPitch&&env.settings.mozPreservesPitch&&
    contextAudio.preservesPitch&&contextAudio.mozPreservesPitch,
  'pitch preservation enabled where supported');
 ok(env.duration.textContent==='المدة الأصلية 0:18، عند 1.25× حوالي 0:15'&&env.api.voiceDurationLabel()==='0:15',
  'displayed duration note explains original and 1.25x');
 env.api.toggleFixedVoice();
 ok(env.context.getAttribute('aria-label')==='اسمع بصوت مصطفى'&&
    env.context.getAttribute('aria-pressed')==='false',
  'reply listen icon is icon-only with honest aria label');
 // Changing speed updates both existing players and persists in prefs.
 env.api.setVoiceRate(.75);
 ok(env.settings.playbackRate===.75&&contextAudio.playbackRate===.75&&
    env.duration.textContent==='المدة الأصلية 0:18، عند 0.75× حوالي 0:24'&&pressed(env).join()==='0.75',
  '0.75x updates every player, duration and pressed control');
 ok(JSON.parse(env.storage.get('madindz-v7-prefs')).voiceRate===.75,
  'chosen voice rate persists locally');
 env.api.setVoiceRate(2);
 ok(env.api.voiceRate===1.25&&env.settings.playbackRate===1.25&&
    contextAudio.playbackRate===1.25,
  'unsupported rate falls back safely to 1.25x');
 // Native player speed change to an offered rate syncs back and saves.
 env.settings.playbackRate=1.5;env.settings.emit('ratechange');
 ok(env.api.voiceRate===1.5&&contextAudio.playbackRate===1.5&&
    env.duration.textContent==='المدة الأصلية 0:18، عند 1.5× حوالي 0:12'&&
    JSON.parse(env.storage.get('madindz-v7-prefs')).voiceRate===1.5,
  'native 1.5x change syncs context player, duration and prefs');
 // Reload with the same local prefs restores the user's choice everywhere.
 const reloaded=makeEnv(env.storage);reloaded.api.restorePrefs();
 reloaded.api.toggleFixedVoice();
 ok(reloaded.api.voiceRate===1.5&&reloaded.settings.playbackRate===1.5&&
    reloaded.audios[0].playbackRate===1.5&&pressed(reloaded).join()==='1.5',
  'saved 1.5x restores after reload on every player');
}
// Corrupt/unsupported saved rate cannot break playback: back to 1.25x.
{
 const storage=new Map([['madindz-v7-prefs',JSON.stringify({voiceRate:9})]]);
 const env=makeEnv(storage);env.api.restorePrefs();
 ok(env.api.voiceRate===1.25&&env.settings.playbackRate===1.25,
  'unsupported saved rate restores as 1.25x');
}
console.log('voice rate OK',n,'checks');
