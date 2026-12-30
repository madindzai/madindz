const fs=require('fs');
let n=0;const ok=(c,m)=>{n++;if(!c){console.error('FAIL',m);process.exitCode=1}};
const js=fs.readFileSync('madindz.js','utf8');
const a=js.indexOf('const SR=window.SpeechRecognition');
const b=js.indexOf('function syncAfterReturn()');
ok(a>0&&b>a,'mic block found');
const block=js.slice(a,b);
ok(block.includes('rec.continuous=true'),'continuous listening, not one phrase');
ok(!block.includes('rec.continuous=false'),'old snatching mode gone');

// --- simulate the mic block with a fake SpeechRecognition + fake timers ---
let now=1000000;const realNow=Date.now;Date.now=()=>now;
let timers=[];let tid=0;
const fakeSetTimeout=(fn,ms)=>{const id=++tid;timers.push({id,fn,at:now+ms});return id};
const fakeClearTimeout=id=>{timers=timers.filter(t=>t.id!==id)};
const advance=ms=>{now+=ms;let due;do{due=timers.filter(t=>t.at<=now).sort((x,y)=>x.at-y.at)[0];
  if(due){timers=timers.filter(t=>t.id!==due.id);due.fn()}}while(due)};

class FakeSR{constructor(){this.starts=0;this.stops=0;FakeSR.last=this}
  start(){this.starts++}stop(){this.stops++;if(this.onend)this.onend()}}
const micBtn={classList:{_s:new Set(),add(c){this._s.add(c)},remove(c){this._s.delete(c)},
  toggle(c,on){on?this._s.add(c):this._s.delete(c)},contains(c){return this._s.has(c)}},
  attrs:{},setAttribute(k,v){this.attrs[k]=v},onclick:null,addEventListener(){}};
const micLbl={textContent:'سجّل صوتك'};
const inp={value:''};const toasts=[];let sent=null;
const bodyClasses=new Set();
const env={
  window:{SpeechRecognition:FakeSR},
  $:id=>id==='mic'?micBtn:id==='micLbl'?micLbl:null,
  inp,toast:m=>toasts.push(m),syncComposer(){},
  send(){sent=inp.value},
  document:{body:{classList:{add:c=>bodyClasses.add(c),toggle:(c,on)=>on?bodyClasses.add(c):bodyClasses.delete(c)}}},
  setTimeout:fakeSetTimeout,clearTimeout:fakeClearTimeout,Date,
};
const run=new Function(...Object.keys(env),block);
run(...Object.values(env));
const rec=FakeSR.last;
const result=(final,interim)=>{const rs=[];
  if(final)rs.push(Object.assign([{transcript:final}],{isFinal:true}));
  if(interim)rs.push(Object.assign([{transcript:interim}],{isFinal:false}));
  rec.onresult({results:rs})};

// one tap starts, label shows listening
micBtn.onclick();
ok(rec.starts===1&&micBtn.classList.contains('live'),'one tap starts listening');
ok(micLbl.textContent.includes('نجهّز'),'label honest preparing until audiostart');
rec.onaudiostart();
ok(micLbl.textContent.includes('نسمعك'),'label says listening after audiostart');
// speech flows into the box smoothly
result('','سلام');ok(inp.value==='سلام','interim appears');
result('سلام عليكم','');ok(inp.value==='سلام عليكم','final replaces interim, no duplication');
// browser ends the session mid-talk (the snatch): words kept, auto-restart
advance(1000);rec.onend();advance(100);
ok(rec.starts===2,'auto-restart after session end');
ok(inp.value==='سلام عليكم','words survive the restart, nothing snatched');
// no-speech error neither toasts nor stops the listening
rec.onerror({error:'no-speech'});rec.onend();advance(100);
ok(rec.starts===3&&toasts.length===0,'no-speech keeps listening silently');
ok(inp.value==='سلام عليكم','text still there after silence session');
// keep talking in the new session, text accumulates smoothly
result('كيفاش راك اليوم','');advance(500);
ok(inp.value==='سلام عليكم كيفاش راك اليوم','long speech accumulates across sessions');
ok(!sent,'not sent while still talking');
// finish speaking: silence alone sends, no button press
advance(2600);
ok(sent==='سلام عليكم كيفاش راك اليوم','auto-sends after finishing, no tap needed');
ok(!micBtn.classList.contains('live')&&micLbl.textContent==='سجّل صوتك','mic UI restored after send');
// second talk: tap to stop also flushes last words then sends
sent=null;inp.value='';micBtn.onclick();result('','وجدلي طلب خطي');
micBtn.onclick();
ok(sent&&sent.includes('وجدلي طلب خطي'),'tap stop keeps last interim words and sends');
// permission error is honest and stops
sent=null;inp.value='';micBtn.onclick();
rec.onerror({error:'not-allowed'});
ok(toasts.some(t=>t.includes('إذن')),'permission error explained');
ok(!micBtn.classList.contains('live'),'mic off after permission error');
Date.now=realNow;
console.log(`mic long easy ${n}/${n}`);
