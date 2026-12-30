/* Studio text-only: one sentence, 4 styles, Pro engine + FFmpeg fallback.
   Old duplicated services (3 photos, video edit, auto montage, tools)
   are deleted — guards below keep them out. Real FFmpeg + muxer proof. */
const fs=require('fs'),os=require('os'),path=require('path'),cp=require('child_process'),assert=require('assert');
const root=path.join(__dirname,'..','studio');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const js=fs.readFileSync(path.join(root,'studio.js'),'utf8');
let n=0; const ok=(c,m)=>{assert(c,m);n++;};
// one path in UI: text only, old duplicated services deleted
ok((html.match(/data-video-mode=/g)||[]).length===0,'no old modes');
ok((html.match(/class="primary runBig"/g)||[]).length===1,'one execute button');
ok((html.match(/id="status"/g)||[]).length===1&&(html.match(/id="fixBtn"/g)||[]).length===1&&(html.match(/id="prog"/g)||[]).length===1,'one status/fix/progress');
ok(html.includes('id="shareBtn"')&&html.includes('شارك النتيجة'),'unified share');
ok(js.includes('function publishResult(blob, name, mime, url, hostId)')&&js.includes('resultState.blob = blob; resultState.name = name; resultState.mime = mime'),'video result shareable');
for(const dead of ['id="storyCard"','id="step1"','id="step2"','data-tool=','data-smart=','id="captionText"','id="file"','turnstile'])
  ok(!html.includes(dead),'old UI deleted: '+dead);
for(const dead of ['function runStory','function buildCommand','analyzeVideoSmart','pickFiles','storyAutoText'])
  ok(!js.includes(dead),'old JS deleted: '+dead);
const ids=[...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
ok(new Set(ids).size===ids.length,'unique ids '+ids.length);
const refs=[...js.matchAll(/\$\("([^"]+)"\)/g)].map(m=>m[1]);
for(const r of new Set(refs)) ok(ids.includes(r),'js ref exists in html: '+r);
// text-only video: 4 styles, one sentence, Canvas + generated music + FFmpeg
ok((html.match(/data-text-style=/g)||[]).length===6,'text style picker auto+5');
ok(html.includes('شرح يوصل للهدف'),'explainer style in UI');
ok(html.includes('id="textPrompt"')&&html.includes('id="textPreview"'),'text prompt + preview');
ok(js.includes('function runTextVideo')&&js.includes('drawTextScene')&&js.includes('textMusicWAV'),'text generator wired');
ok(js.includes('OfflineAudioContext')&&js.includes('textvoice.wav'),'music generated mathematically, no audio files');
ok(js.includes('function proEncodeTextVideo')&&js.includes('VideoEncoder')&&js.includes('AudioEncoder'),'pro webcodecs engine wired');
ok(js.includes('function muxMP4')&&!js.includes('mp4-muxer'),'own mp4 muxer, no external lib');
ok(js.includes('pro engine fallback to ffmpeg'),'pro failure falls back to ffmpeg');
ok(js.includes('Kinetic typography')&&js.includes('Light particles')&&js.includes('smart top progress'),'kinetic words + particles + progress');
ok(!/textMusicWAV[\s\S]{0,400}fetch\(/.test(js),'generated music fetches nothing');
function slice(a,b){const i=js.indexOf(a),j=js.indexOf(b,i);assert(i>=0&&j>i,a);return js.slice(i,j);}
const pure=slice('/*textgen-start*/','/*textgen-end*/')
  +slice('function compileFramesPlan','async function runTextVideo')
  +slice('function compileTextPlan','\$("runCmd")');
const muxPure=slice('/*promux-start*/','/*promux-end*/');
const api=new Function(pure+muxPure+';return {compileTextPlan,compileFramesPlan,easeOutCubic,easeOutBack,keywordVisuals,visualAt,textStyleFromPrompt,textScenes,textExplainScenes,textKeyword,muxMP4,mp4Esds,buildStudioHandoff,cleanStudioHandoff,HANDOFF_KEY,cleanBrandName,loadBrandIdentity,saveBrandIdentity,clearBrandIdentity,progressPct,BRAND_KEY,trimSilencePCM,enhanceVoicePCM,mixVoiceMusicPCM,capVoicePCM,VOICE_MAX_SEC,splitLayout,audioPulseEnvelope,pulseAt,pulseScale};')();
assert.throws(()=>api.compileTextPlan({version:1,quality:'lite',scenes:[{input:'../evil.jpg',overlay:'scenecap0.png',duration:3,motion:'zoom-in'}],transitions:[],audio:{kind:'silence'}}));
n++;
ok(api.textStyleFromPrompt('حكمة جزائرية عن الصبر والنجاح')==='manuscript','style manuscript');
ok(api.textStyleFromPrompt('إعلان تخفيضات 50% لمتجر أحذية')==='cards','style cards');
ok(api.textStyleFromPrompt('نصيحة بودكاست عن الهدوء')==='wave','style wave');
ok(api.textStyleFromPrompt('معلومات في نقاط عن التعلم')==='info','style info');
ok(api.textScenes('حكمة عن الصبر، والنجاح يجي مع الوقت، وما تستسلمش أبدا').length===3,'scenes split 3');
ok(api.textScenes('جملة وحدة قصيرة').length===3,'short prompt still 3 scenes');
ok(api.textKeyword('تخفيضات 50% اليوم')==='50%','keyword number highlighted');
ok(api.textStyleFromPrompt('اشرح كيفاش تخدم الطاقة الشمسية')==='explain','style explain auto');
ok(api.textStyleFromPrompt('علاش السماء زرقاء؟')==='explain','style explain why');
const ex=api.textExplainScenes('اشرح الطاقة الشمسية: الشمس تعطي ضوء، اللوح يحولو كهرباء، البطارية تخزن، والدار تخدم بلا انقطاع');
ok(ex.length===4&&ex[0].startsWith('واش هي؟')&&ex[3].startsWith('الهدف'),'explain 4 steps to goal '+JSON.stringify(ex));
ok(ex[0].includes('الطاقة الشمسية')&&ex[3].includes('بلا انقطاع'),'explain keeps user words, invents nothing');
const exTopic=api.textExplainScenes('الذكاء الاصطناعي');
ok(exTopic.length===4&&exTopic.every(x=>x.includes('\n')),'bare topic still framed 4 steps');
// brand mark: small lens/cloud logo at the top, NO MADINDZ word drawn
ok(!js.includes('fillText("MADINDZ"'),'no MADINDZ word drawn in frames');
ok(js.includes('function drawBrandMark(x)')&&js.includes('drawBrandMark(x);'),'brand mark wired into drawTextScene');
{
  const drawCode=slice('function textKeyword','/*textgen-end*/')+slice('function textSeedRand','async function textSceneJPEG');
  const D=new Function(drawCode+';return{drawTextScene};')();
  for(const style of ['manuscript','cards','wave','info','explain']){
    for(const anim of [null,{t:.5,g:.5,n:style==='explain'?4:3}]){
      const texts=[],arcs=[];
      const grad={addColorStop(){}};
      const ctx={save(){},restore(){},scale(){},translate(){},rotate(){},
        beginPath(){},moveTo(){},lineTo(){},bezierCurveTo(){},quadraticCurveTo(){},closePath(){},fill(){},stroke(){},
        fillRect(){},strokeRect(){},rect(){},roundRect(){},setLineDash(){},
        arc(x,y,r){arcs.push([x,y,r]);},
        fillText(t,x,y){texts.push([String(t),x,y]);},
        measureText(t){return{width:String(t).length*30};},
        createLinearGradient(){return grad;},createRadialGradient(){return grad;}};
      D.drawTextScene({width:1215,height:2160,getContext:()=>ctx},
        style==='explain'?'واش هي؟\nالطاقة الشمسية':'حكمة عن الصبر والنجاح',style,0,anim);
      ok(!texts.some(([t])=>t.includes('MADINDZ')),style+' frame has no MADINDZ word');
      ok(arcs.some(([x,y,r])=>Math.abs(x-540)<2&&y>80&&y<140&&r<=20),
        style+' small logo drawn at top centre');
    }
  }
}
ok(js.includes('ONE background for the whole video')&&js.includes('style !== "explain"'),'one continuous background, no crossfade restart');
// real FFmpeg: text pipeline (drawn scenes + generated wav, lite)
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mdz-studio-'));
const run=(args,allowFail)=>{const r=cp.spawnSync('ffmpeg',['-y','-hide_banner','-loglevel','error',...args],{cwd:dir,encoding:'utf8'});
  if(!allowFail)assert.strictEqual(r.status,0,'ffmpeg '+args.join(' ')+' '+r.stderr);return r;};
for(let i=0;i<3;i++)run(['-f','lavfi','-i',`color=c=${['red','green','blue'][i]}:s=1215x2160:d=0.1`,'-frames:v','1',`scene${i}.jpg`]);
for(let i=0;i<3;i++)run(['-f','lavfi','-i','color=c=black@0.6:s=1080x190:d=0.1,format=rgba','-frames:v','1',`scenecap${i}.png`]);
// text-only pipeline: drawn scenes + generated wav through same compiler
run(['-f','lavfi','-i','sine=frequency=440:d=9.5','-c:a','pcm_s16le','textvoice.wav']);
const textPlan={version:1,quality:'lite',scenes:[0,1,2].map(i=>({input:`scene${i}.jpg`,overlay:`scenecap${i}.png`,duration:3.5,motion:['zoom-in','none','pan'][i]})),transitions:[{type:'fade',duration:.5},{type:'slideleft',duration:.5}],audio:{kind:'generated',input:'textvoice.wav'}};
run(api.compileTextPlan(textPlan).args);
let probe=cp.spawnSync('ffprobe',['-v','error','-show_entries','stream=width,height,codec_type','-show_entries','format=duration','-of','json','out.mp4'],{cwd:dir,encoding:'utf8'});
let info=JSON.parse(probe.stdout);
ok(info.streams.some(s=>s.width===720&&s.height===1280),'text video 720x1280');
ok(info.streams.some(s=>s.codec_type==='audio'),'text video has generated audio');
ok(Number(info.format.duration)>8,'text video duration '+info.format.duration);
// Pro muxer proof: extract real AVC+AAC samples from the FFmpeg file and
// remux with our own muxMP4; ffprobe must read the result back.
{
  const buf=fs.readFileSync(path.join(dir,'out.mp4'));
  const boxes=(b,start,end)=>{const out=[];let o=start;while(o+8<=end){const size=b.readUInt32BE(o);if(size<8)break;out.push({type:b.toString('latin1',o+4,o+8),start:o,size});o+=size;}return out;};
  const find=(b,start,end,type)=>boxes(b,start,end).find(x=>x.type===type);
  const moov=find(buf,0,buf.length,'moov');
  const traks=boxes(buf,moov.start+8,moov.start+moov.size).filter(x=>x.type==='trak');
  const tracks=traks.map((trak,ti)=>{
    const mdia=find(buf,trak.start+8,trak.start+trak.size,'mdia');
    const minf=find(buf,mdia.start+8,mdia.start+mdia.size,'minf');
    const stbl=find(buf,minf.start+8,minf.start+minf.size,'stbl');
    const stsd=find(buf,stbl.start+8,stbl.start+stbl.size,'stsd');
    const entry=boxes(buf,stsd.start+16,stsd.start+stsd.size)[0];
    const stsz=find(buf,stbl.start+8,stbl.start+stbl.size,'stsz');
    const count=buf.readUInt32BE(stsz.start+16);
    const sizes=[...Array(count)].map((_,i)=>buf.readUInt32BE(stsz.start+20+i*4));
    const stco=find(buf,stbl.start+8,stbl.start+stbl.size,'stco');
    const chunks=buf.readUInt32BE(stco.start+12);
    const offsets=[...Array(chunks)].map((_,i)=>buf.readUInt32BE(stco.start+16+i*4));
    const stsc=find(buf,stbl.start+8,stbl.start+stbl.size,'stsc');
    const stts=find(buf,stbl.start+8,stbl.start+stbl.size,'stts');
    const deltas=[];const runs=buf.readUInt32BE(stts.start+12);
    for(let r=0;r<runs;r++){const c=buf.readUInt32BE(stts.start+16+r*8),d=buf.readUInt32BE(stts.start+20+r*8);for(let i=0;i<c;i++)deltas.push(d);}
    // samples per chunk from stsc
    const per=[];const scRuns=buf.readUInt32BE(stsc.start+12);
    for(let cix=0;cix<chunks;cix++){let spc=1;for(let r=0;r<scRuns;r++){const first=buf.readUInt32BE(stsc.start+16+r*12);if(cix+1>=first)spc=buf.readUInt32BE(stsc.start+20+r*12);}per.push(spc);}
    const samples=[];let si=0;
    offsets.forEach((off,cix)=>{let o=off;for(let k=0;k<per[cix]&&si<count;k++,si++){samples.push({data:new Uint8Array(buf.subarray(o,o+sizes[si])),key:si%30===0,duration:deltas[si]||1024});o+=sizes[si];}});
    if(entry.type==='avc1'){
      const avcC=find(buf,entry.start+86,entry.start+entry.size,'avcC');
      return {kind:'video',id:1,timescale:90000,width:720,height:1280,samples:samples.map(x=>({...x,duration:3000})),description:new Uint8Array(buf.subarray(avcC.start+8,avcC.start+avcC.size))};
    }
    const esds=find(buf,entry.start+36,entry.start+entry.size,'esds');
    return {kind:'audio',id:2,timescale:48000,sampleRate:48000,channels:2,samples,description:new Uint8Array(buf.subarray(esds.start+8,esds.start+esds.size))};
  });
  const video=tracks.find(t=>t.kind==='video'),audio=tracks.find(t=>t.kind==='audio');
  ok(video&&video.samples.length>30,'extracted real avc samples '+ (video&&video.samples.length));
  const remuxed=api.muxMP4(video,audio);
  fs.writeFileSync(path.join(dir,'pro.mp4'),remuxed);
  const pp=cp.spawnSync('ffprobe',['-v','error','-show_entries','stream=width,height,codec_type,codec_name','-show_entries','format=duration','-of','json','pro.mp4'],{cwd:dir,encoding:'utf8'});
  const pi=JSON.parse(pp.stdout);
  ok(pi.streams.some(x=>x.codec_name==='h264'&&x.width===720&&x.height===1280),'pro muxer h264 readable '+JSON.stringify(pi.streams));
  ok(pi.streams.some(x=>x.codec_name==='aac'),'pro muxer aac readable');
  ok(Number(pi.format.duration)>8,'pro muxer duration '+pi.format.duration);
  const dec=run(['-i','pro.mp4','-f','null','-'],true);
  ok(dec.status===0,'pro muxer decodes clean '+dec.stderr.slice(0,200));
}
// real FFmpeg: 4-scene explainer plan (one journey to the goal)
run(['-f','lavfi','-i','color=c=purple:s=1215x2160:d=0.1','-frames:v','1','scene3.jpg']);
run(['-f','lavfi','-i','color=c=black@0.6:s=1080x190:d=0.1,format=rgba','-frames:v','1','scenecap3.png']);
const exPlan={version:1,quality:'lite',scenes:[0,1,2,3].map(i=>({input:`scene${i}.jpg`,overlay:`scenecap${i}.png`,duration:3.5,motion:'pan'})),transitions:[0,1,2].map(()=>({type:'fade',duration:.5})),audio:{kind:'generated',input:'textvoice.wav'}};
run(api.compileTextPlan(exPlan).args);
probe=cp.spawnSync('ffprobe',['-v','error','-show_entries','stream=width,height,codec_type','-show_entries','format=duration','-of','json','out.mp4'],{cwd:dir,encoding:'utf8'});
info=JSON.parse(probe.stdout);
ok(info.streams.some(x=>x.width===720&&x.height===1280),'explainer 720x1280');
ok(Number(info.format.duration)>11,'explainer duration '+info.format.duration);
// deliberate ffmpeg failure surfaces nonzero (UI turns it into Darija+fix)
const bad=run(['-i','missing.mp4','-c','copy','bad.mp4'],true);
ok(bad.status!==0,'deliberate ffmpeg failure nonzero');

// structured handoff: hook + 3 scenes from user's words, read once + erased
{
  const h=api.buildStudioHandoff('إعلان تخفيضات 50%، أحذية رياضية جديدة، التوصيل لكل الولايات');
  ok(h&&h.hook.includes('تخفيضات')&&h.scenes.length===3&&h.scenes.every(x=>x.trim()),'handoff hook+3 scenes '+JSON.stringify(h));
  ok(h.style==='cards','handoff style detected');
  const hx=api.buildStudioHandoff('اشرح الطاقة الشمسية: الشمس تعطي ضوء، اللوح يحولو كهرباء، والدار تخدم بلا انقطاع');
  ok(hx.scenes.length===3&&hx.scenes[2].includes('الهدف'),'explain handoff still reaches goal');
  ok(api.buildStudioHandoff('  ')===null,'empty idea no handoff');
  const c=api.cleanStudioHandoff({hook:'عنوان',scenes:['أ','ب','ج'],style:'evil'});
  ok(c&&c.style===''&&c.scenes.length===3,'handoff style whitelist');
  ok(api.cleanStudioHandoff({hook:'x',scenes:['أ','ب']})===null,'handoff needs exactly 3 scenes');
  ok(api.cleanStudioHandoff(null)===null&&api.cleanStudioHandoff({scenes:['أ','','ج']})===null,'handoff rejects junk');
  const integrated=fs.readFileSync(path.join(__dirname,'..','integrated.js'),'utf8');
  ok(integrated.includes('حضّر السيناريو')&&integrated.includes('studioHandoffPayload'),'main button prepares scenario');
  ok(integrated.includes("localStorage.setItem('madindz-studio-handoff',JSON.stringify(payload))"),'handoff stored once same origin');
  ok(integrated.includes("'?autostart=1&text='+encodeURIComponent(idea)"),'?text= fallback kept in main');
  ok(js.includes('localStorage.getItem(HANDOFF_KEY)')&&js.includes('localStorage.removeItem(HANDOFF_KEY)'),'studio reads once and erases');
  ok(js.indexOf('localStorage.removeItem(HANDOFF_KEY)')<js.indexOf('applyHandoff(JSON.parse(raw))'),'erased before apply');
  ok(js.includes('applyText(preParams.get("text") || preParams.get("goal") || "")'),'studio ?text= still works');
  ok(html.includes('id="hookCard"')&&html.includes('id="scene1"')&&html.includes('id="scene3"'),'hook + editable scenes in UI');
  ok(js.includes('const scenes = currentScenes(prompt, style);'),'export uses handoff scenes as-is');
  ok((html.match(/data-thumb=/g)||[]).length===5&&js.includes('function drawStyleThumbs()'),'5 style thumbnails drawn by canvas');
  for(const plat of ['TikTok','Reels','WhatsApp'])
    ok(html.includes('data-share-platform="'+plat+'"'),'share button '+plat);
  ok(js.includes('navigator.share({files:[f]')&&js.includes('قائمة مشاركة جهازك'),'share opens device sheet honestly');
}
// positive sound copy: generated music praised, no negative voice wording
for(const neg of ['بلا صوت','صامت','بلا موسيقى','ما كانش صوت','no voice','sans voix','no music','sans musique'])
  ok(!html.includes(neg)&&!js.includes(neg),'no negative sound copy: '+neg);
ok(html.includes('موسيقى مولّدة على جهازك ترافق كل مشهد'),'positive generated-music copy');

// phone defects fix (owner screenshots 28 Dec): keyboard lift, sticky
// topbar clear of style buttons, smaller 9:16 preview
{const css=fs.readFileSync(path.join(root,'studio.css'),'utf8');
 const mainCss=fs.readFileSync(path.join(__dirname,'..','madindz.css'),'utf8');
 ok(css.includes('scroll-margin-top:118px'),'style buttons scroll clear of sticky topbar');
 ok(css.includes('#textPreview{width:min(200px,50vw,calc(44vh*9/16))')&&css.includes('max-height:44dvh'),'preview capped 44dvh keeping 9:16');
 ok(js.includes('kbFields')&&js.includes('visualViewport')&&js.includes('scrollIntoView'),'studio fields lift above keyboard');
 const integrated=fs.readFileSync(path.join(__dirname,'..','integrated.js'),'utf8');
 ok(integrated.includes("e.target.id==='studioQuote'")&&integrated.includes('vv.height-vv.offsetTop'),'main sheet lifts above keyboard');
 ok(mainCss.includes('#studioQuote{scroll-margin-top:16px;scroll-margin-bottom:140px}'),'main field scroll margin above keyboard');
}
// interactive captions: active word coloured + bigger, follows scene time
{
  const drawCode=slice('function textKeyword','/*textgen-end*/')+slice('function textSeedRand','async function textSceneJPEG');
  const D=new Function(drawCode+';return{drawTextScene,setBrand:(n,sh)=>{brandIdentity.name=n;brandIdentity.show=sh;}};')();
  const draw=(style,t)=>{
    const texts=[];let lastScale=1;const grad={addColorStop(){}};
    const ctx={save(){},restore(){},translate(){},rotate(){},
      scale(a){lastScale=a;},
      beginPath(){},moveTo(){},lineTo(){},bezierCurveTo(){},quadraticCurveTo(){},closePath(){},fill(){},stroke(){},
      fillRect(){},strokeRect(){},rect(){},roundRect(){},setLineDash(){},arc(){},
      fillText(txt,x,y){texts.push({t:String(txt),x,y,fill:this.fillStyle,scale:lastScale});},
      measureText(txt){return{width:String(txt).length*30};},
      createLinearGradient(){return grad;},createRadialGradient(){return grad;}};
    D.drawTextScene({width:1215,height:2160,getContext:()=>ctx},
      'سلام واش كاين جديد اليوم',style,0,t==null?null:{t,g:t,n:3});
    return texts;
  };
  for(const style of ['manuscript','cards','wave','info','explain']){
    const early=draw(style,.1),mid=draw(style,.55);
    const actEarly=[...early].reverse().find(x=>x.t==='سلام'),actMid=mid.find(x=>x.t==='كاين'); /* poster: hook word first, caption last */
    const actCol=style==='manuscript'?'#b91c1c':'#ffd166';
    ok(actEarly&&actEarly.fill===actCol,style+' first word active coloured early');
    ok(actMid&&actMid.fill===actCol&&actMid.scale>1.1,style+' active word moves + bigger mid-scene');
    ok(!mid.find(x=>x.t==='سلام')||mid.find(x=>x.t==='سلام').fill!==actCol,style+' previous word no longer active');
  }
  // saved identity drawn small at bottom, hide toggle respected
  D.setBrand('@حسابي',true);
  const withBrand=draw('cards',.2);
  ok(withBrand.some(x=>x.t==='@حسابي'&&x.y>1750&&x.y<1880),'brand name small at video bottom');
  D.setBrand('@حسابي',false);
  ok(!draw('cards',.2).some(x=>x.t==='@حسابي'),'brand hidden when toggle off');
  D.setBrand('',true);
}
// identity sanitise + device-only save/clear
{
  ok(api.cleanBrandName('<script>@a b</script>').indexOf('<')<0,'brand name strips html');
  ok(api.cleanBrandName('‮@evil‬').indexOf('‮')<0,'brand name strips bidi controls');
  ok(api.cleanBrandName('x'.repeat(60)).length<=24,'brand name length capped');
  ok(api.cleanBrandName('@@@')===''&&api.cleanBrandName('  @محل النور  ')==='@محل النور','brand name clean keep arabic');
  const store={m:{},getItem(k){return this.m[k]||null;},setItem(k,v){this.m[k]=v;},removeItem(k){delete this.m[k];}};
  const saved=api.saveBrandIdentity(store,'@حسابي<script>',true);
  ok(saved.name.indexOf('<')<0&&api.loadBrandIdentity(store).name===saved.name,'identity saved sanitised on device');
  ok(api.loadBrandIdentity(store).show===true,'identity show saved');
  api.saveBrandIdentity(store,'@حسابي',false);
  ok(api.loadBrandIdentity(store).show===false,'identity hide saved');
  api.clearBrandIdentity(store);
  ok(api.loadBrandIdentity(store).name===''&&!store.m[api.BRAND_KEY],'identity cleared from device');
  ok(html.includes('id="brandName"')&&html.includes('id="brandShow"')&&html.includes('id="brandClear"'),'identity field+toggle+clear in UI');
  ok(js.includes('loadBrandIdentity(localStorage)')&&js.includes('clearBrandIdentity(localStorage)'),'identity localStorage only');
  ok(js.includes('نفس الحركة والترجمة كلمة بكلمة'),'same captions both engines');
}
// processing log: real percentage + clear bar, ends on جاهز
{
  ok(api.progressPct(1,4)===25&&api.progressPct(0,0)===0&&api.progressPct(9,4)===100,'progress pct real ratio clamped');
  ok(html.includes('id="logBar"')&&html.includes('id="logPct"')&&html.includes('>0%</strong>')&&(html.match(/جاهز\./g)||[]).length===1,'log bar + pct, ready said once');
  ok(js.includes('function logProgress(phase, pct)')&&js.includes('log(phase + " " + v + "%")'),'log shows percentage lines');
  ok(js.includes('progressPct(f, frames)'),'pro progress from real frames');
  ok(js.includes('logProgress("راني نعالج بوضع التوافق…"'),'compat progress from real progress event, plain words');
  ok(!js.includes('log("جاهز.");')&&js.includes('100% · جاهز.'),'ready once at 100, no duplicate log line');
  ok(js.includes('lb.open = false'),'log opens while generating');
}

// unified renderer + natural motion + warm audio + pipeline (28 Dec)
{
  ok(js.includes('function drawFrame(canvas, blend, scenes, style, t'),
    'one unified drawFrame renderer');
  ok((js.match(/drawFrame\(canvas, blend/g)||[]).length>=2,
    'pro and ffmpeg frames share drawFrame');
  ok(js.includes('drawFrame(cv, previewBlend'),'preview same renderer');
  ok(js.includes('compileFramesPlan')&&js.includes('"-framerate"')&&
     js.includes('f%04d.jpg'),'ffmpeg compresses animated frame sequence');
  ok(!js.includes('textSceneJPEG(scenes[i]'),'ffmpeg no longer still scenes');
  ok(api.easeOutCubic(0)===0&&api.easeOutCubic(1)===1&&api.easeOutCubic(.5)>.5,
    'easeOutCubic natural');
  ok(api.easeOutBack(1)===1&&api.easeOutBack(.7)>1,'easeOutBack overshoot');
  const kv=api.keywordVisuals('اشرح كيفاش تربح الوقت في خدمتك');
  ok(JSON.stringify(kv)===JSON.stringify(['clock','list','chart']),
    'owner example clock->list->chart '+JSON.stringify(kv));
  ok(api.visualAt('اشرح كيفاش تربح الوقت في خدمتك',.1)==='clock'&&
     api.visualAt('اشرح كيفاش تربح الوقت في خدمتك',.5)==='list'&&
     api.visualAt('اشرح كيفاش تربح الوقت في خدمتك',.9)==='chart',
    'visual units change through scene');
  ok(api.keywordVisuals('سرعة ومال وسؤال').length===3,'keyword visuals speed money question');
  ok(js.includes('Ken Burns 1.0 -> 1.12')&&js.includes('parallax layers'),
    'ken burns + parallax');
  ok(js.includes('const dur = 3.5, td = 0.3'),'0.3s crossfade');
  ok(js.includes('شاركها مع لي يحتاجها')&&js.includes('Ending: clear CTA'),
    'cta ending');
  ok(js.includes('lp.frequency.value = 800')&&js.includes('ADSR envelope')&&
     js.includes('soft check click')&&js.includes('whoosh'),
    'warm audio lowpass adsr whoosh click');
  ok(js.includes('renderFramesWorker')&&js.includes('OffscreenCanvas')&&
     js.includes('main thread frames'),'worker frames with honest fallback');
  const integrated=fs.readFileSync(path.join(__dirname,'..','integrated.js'),'utf8');
  ok(integrated.includes('بطاقة الاعتماد')&&integrated.includes('تعديل النص')&&
     integrated.includes('موافق، اصنع الفيديو'),'approval card edit + approve');
  ok(integrated.includes('autostart:true')&&integrated.includes('?autostart=1'),
    'approval autostarts studio');
  ok(integrated.includes('studioCorrectText'),'local honest correction');
  ok(js.includes('handoffState.autostart')&&js.includes('runTextVideo(false), 400'),
    'studio autostart on approval');
  const h=api.buildStudioHandoff('الدين');
  ok(h.style==='manuscript','religious topic manuscript style');
  const c=api.cleanStudioHandoff({hook:'x',scenes:['أ','ب','ج'],style:'cards',autostart:true,cta:'شاركها'});
  ok(c.autostart===true&&c.cta==='شاركها','handoff autostart+cta cleaned');
  assert.throws(()=>api.compileFramesPlan({version:2,quality:'lite',fps:99,totalDur:9,audio:{kind:'silence'}})); n++;
  assert.throws(()=>api.compileFramesPlan({version:2,quality:'lite',fps:15,totalDur:9,audio:{kind:'generated',input:'../evil.wav'}})); n++;
}
// real FFmpeg animated frames: moving sequence compresses, frames differ
{
  const fdir=fs.mkdtempSync(path.join(os.tmpdir(),'mdz-frames-'));
  const frun=args=>{const r=cp.spawnSync('ffmpeg',['-y','-hide_banner','-loglevel','error',...args],{cwd:fdir,encoding:'utf8'});assert.strictEqual(r.status,0,r.stderr);};
  frun(['-f','lavfi','-i','testsrc2=s=720x1280:r=15:d=3','-q:v','6','-start_number','0','f%04d.jpg']);
  frun(['-f','lavfi','-i','sine=frequency=330:d=3','-c:a','pcm_s16le','textvoice.wav']);
  const plan=api.compileFramesPlan({version:2,quality:'lite',fps:15,totalDur:3,audio:{kind:'generated',input:'textvoice.wav'}});
  frun(plan.args);
  const pp=cp.spawnSync('ffprobe',['-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=nb_read_frames,width,height','-show_entries','format=duration','-of','json','out.mp4'],{cwd:fdir,encoding:'utf8'});
  const pi=JSON.parse(pp.stdout);
  ok(pi.streams[0].width===720&&pi.streams[0].height===1280,'frames video 720x1280');
  ok(Number(pi.streams[0].nb_read_frames)>=40,'animated frames count '+pi.streams[0].nb_read_frames);
  ok(Number(pi.format.duration)>2.7,'frames duration '+pi.format.duration);
  const h1=fs.readFileSync(path.join(fdir,'f0000.jpg'));
  const h2=fs.readFileSync(path.join(fdir,'f0020.jpg'));
  ok(!h1.equals(h2),'frames actually move (differ)');
  fs.rmSync(fdir,{recursive:true,force:true});
}

// optional voice layer: on-device record, trim, enhance, ducking, unified PCM
{
  ok(html.includes('id="voiceBtn"')&&html.includes('سجّل صوتك بالدارجة'),
    'optional voice record button');
  ok(html.includes('id="voiceStop"')&&html.includes('id="voicePlay"')&&
     html.includes('id="voiceClear"'),'voice stop/play/clear');
  ok(js.includes('getUserMedia')&&js.includes('MediaRecorder')&&
     js.includes('echoCancellation: true'),'mic only on tap with cleanup constraints');
  ok(js.includes('ما عطيتش إذن الميكروفون')&&
     js.includes('الفيديو يكمل بالموسيقى المولّدة'),
    'permission failure honest, music continues');
  ok(js.includes('textAudioPCM')&&js.includes('mixVoiceMusicPCM(music.ch, voice'),
    'one unified PCM feeds both engines');
  ok((js.match(/textAudioPCM\(style/g)||[]).length>=2,
    'pro and ffmpeg wav share unified PCM');
  const sr=44100;
  const raw=new Float32Array(sr*4);
  for(let i=sr;i<sr*2;i++)raw[i]=.5*Math.sin(i/20);
  for(let i=sr*3;i<sr*3.5;i++)raw[i]=.5*Math.sin(i/20);
  const trimmed=api.trimSilencePCM(raw,sr);
  ok(trimmed.length<sr*2.2&&trimmed.length>sr*1.2,
    'silence trimmed ends+long pause '+trimmed.length);
  ok(api.trimSilencePCM(new Float32Array(sr),sr).length===0,'pure silence empty');
  const quiet=new Float32Array(sr); for(let i=0;i<sr;i++)quiet[i]=.02*Math.sin(i/15);
  const enh=api.enhanceVoicePCM(quiet,sr);
  const peak=Math.max(...[...enh].map(Math.abs));
  ok(peak>.25&&peak<=.95,'voice enhanced normalized peak '+peak.toFixed(2));
  ok(api.capVoicePCM(new Float32Array(sr*60),sr).length===sr*api.VOICE_MAX_SEC,
    'voice duration capped '+api.VOICE_MAX_SEC+'s');
  const music=new Float32Array(sr*2).fill(.4);
  const voice=new Float32Array(sr*2); for(let i=sr/2;i<sr*1.5;i++)voice[i]=.3;
  const mixed=api.mixVoiceMusicPCM(music,voice,sr,2);
  ok(Math.abs(mixed[sr]-.3-.4*.22)<.06,'ducking music dips under voice '+mixed[sr].toFixed(3));
  ok(Math.abs(mixed[100]-.4)<.01,'no voice moment music full');
  const musicOnly=api.mixVoiceMusicPCM(music,null,sr,2);
  ok(Math.abs(musicOnly[sr]-.4)<1e-6,'no voice = music only unchanged');
  const headers=fs.readFileSync(path.join(root,'_headers'),'utf8');
  const worker=fs.readFileSync(path.join(root,'_worker.js'),'utf8');
  ok(headers.includes('microphone=(self)')&&worker.includes('microphone=(self)'),
    'microphone self only both header paths');
  ok(!headers.includes('microphone=*')&&!worker.includes('microphone=*'),
    'microphone never wildcard');
}

// split screen + audio-reactive zoom (28 Dec): one toggle, same drawFrame
{
  ok(html.includes('id="splitBtn"')&&html.includes('شاشة منقسمة')&&
     html.includes('aria-pressed="false"'),'one split toggle, off by default');
  ok(js.includes('textState.split = !textState.split')&&
     js.includes('split: textState.split'),'toggle wired into frame opts');
  const lay=api.splitLayout();
  ok(lay.splitY===960&&lay.visualCy<lay.splitY&&lay.textY>lay.splitY,
    'split layout visuals top text bottom '+JSON.stringify(lay));
  ok(js.includes('Elegant divider')&&js.includes('Upper half = animated visuals'),
    'elegant divider drawn in unified renderer');
  // pulse envelope from PCM: loud follows, silence decays, smoothed
  const sr=44100, pcm=new Float32Array(sr*3);
  for(let i=sr;i<sr*2;i++)pcm[i]=.6*Math.sin(i/12);
  const env=api.audioPulseEnvelope(pcm,sr);
  ok(env.values.length>=55&&env.values.length<=65,'envelope hops '+env.values.length);
  ok(api.pulseAt(env,.2)<.25,'quiet intro low pulse '+api.pulseAt(env,.2).toFixed(2));
  ok(api.pulseAt(env,1.8)>.7,'loud part high pulse '+api.pulseAt(env,1.8).toFixed(2));
  ok(api.pulseAt(env,2.9)<api.pulseAt(env,1.8),'pulse decays after sound');
  let maxStep=0; for(let i=1;i<env.values.length;i++)
    maxStep=Math.max(maxStep,Math.abs(env.values[i]-env.values[i-1]));
  ok(maxStep<=.56,'smoothed, no jitter step '+maxStep.toFixed(2));
  ok(api.pulseAt(null,1)===0&&api.pulseAt(env,-5)>=0&&api.pulseAt(env,99)<=1,
    'pulseAt safe null/clamp');
  ok(api.pulseScale(0)===1&&api.pulseScale(1)<=1.035&&api.pulseScale(9)===api.pulseScale(1),
    'pulse zoom capped +3.5%');
  ok(api.audioPulseEnvelope(new Float32Array(0),sr).values.length===0,
    'empty pcm empty envelope');
  // same envelope both engines + preview, from the same unified PCM
  ok(js.includes('audioPulseEnvelope(music.ch, music.sr)')&&
     js.includes('audioPulseEnvelope(audioPCM.ch, audioPCM.sr)'),
    'pro and ffmpeg envelope from unified PCM');
  ok(js.includes('schedulePreviewPulse')&&js.includes('frameOpts(previewPulse.env)'),
    'preview same pulse, debounced once per style/voice');
  ok(js.includes('frameOpts(pulseEnv)')&&
     (js.match(/frameOpts\(pulseEnv\)/g)||[]).length>=2,
    'both engines draw with same pulse opts');
  ok(js.includes('split:d.split,pulse:d.pulse')&&
     js.includes('values: Array.from(pulseEnv.values)'),
    'worker frames get split+pulse, identical to main thread');
  ok(js.includes('pulseScale(pulse)'),'keyword visual breathes with pulse');
  // drawn proof: split moves captions to lower half, off stays centred
  const drawCode=slice('function textKeyword','/*textgen-end*/')+slice('function textSeedRand','async function textSceneJPEG');
  const D=new Function(drawCode+';return{drawTextScene};')();
  const draw=(style,opts,pulse)=>{
    const texts=[];const grad={addColorStop(){}};let ty=0;
    const ctx={save(){},restore(){},scale(){},translate(x,y){ty=y;},rotate(){},
      beginPath(){},moveTo(){},lineTo(){},bezierCurveTo(){},quadraticCurveTo(){},closePath(){},fill(){},stroke(){},
      fillRect(){},strokeRect(){},rect(){},roundRect(){},setLineDash(){},arc(){},
      fillText(t,x,y){texts.push({t:String(t),x,y:y+ty});},
      measureText(t){return{width:String(t).length*30};},
      createLinearGradient(){return grad;},createRadialGradient(){return grad;}};
    D.drawTextScene({width:1080,height:1920,getContext:()=>ctx},
      'تربح الوقت في خدمتك',style,0,{t:.6,g:.4,n:3,pulse:pulse||0},opts);
    return texts;
  };
  for(const style of ['manuscript','cards','wave','info']){
    const off=draw(style,{}), on=draw(style,{split:true},1);
    const wordY=a=>{const w=a.find(x=>x.t==='الوقت');return w&&w.y;};
    ok(wordY(on)>1200,style+' split captions lower half y='+wordY(on));
    ok(wordY(on)>wordY(off)+150,style+' off unchanged above split y='+wordY(off));
    ok(!on.some(x=>x.t.includes('MADINDZ')),style+' split no MADINDZ word');
  }
  const css=fs.readFileSync(path.join(root,'studio.css'),'utf8');
  ok(css.includes('.splitRow button{min-height:48px'),'split tap target 48px');
}

{ /* smart reframe 16:9->9:16: crop maths, smoothing, safe fallback */
  const R=new Function(slice('/*reframe-start*/','/*reframe-end*/')+
    ';return{reframeCrop,smoothCropX,motionCenter,reframeReject,REFRAME_MAX_SEC};')();
  const c=R.reframeCrop(1920,1080,.5);
  ok(Math.abs(c.w/c.h-9/16)<.01&&c.h===1080,'crop is 9:16 full height '+c.w+'x'+c.h);
  ok(c.x===Math.round((1920-c.w)/2),'centre crop centred');
  ok(R.reframeCrop(1920,1080,0).x===0,'left subject clamps to left edge');
  const cr=R.reframeCrop(1920,1080,1);
  ok(cr.x+cr.w===1920,'right subject clamps to right edge');
  ok(R.reframeCrop(1920,1080,NaN).x===c.x,'NaN centre falls back to middle');
  const sq=R.reframeCrop(1080,1080,.5);
  ok(Math.abs(sq.w/sq.h-9/16)<.01&&sq.x>=0&&sq.x+sq.w<=1080,'square source crops inside');
  const tall=R.reframeCrop(720,1280,.5);
  ok(tall.w===720&&tall.h===1280,'already 9:16 stays whole');
  // smoothing: no jumps, converges, speed capped
  let x=.1; const trail=[x];
  for(let i=0;i<40;i++){x=R.smoothCropX(x,.9,.25);trail.push(x);}
  ok(x>.85,'smoothed path converges to subject '+x.toFixed(3));
  ok(trail.every((v,i)=>i===0||Math.abs(v-trail[i-1])<=.45*.25+.001),'no jump over speed cap');
  ok(R.smoothCropX(null,.7,.25)===.7,'first sample taken as-is');
  ok(R.smoothCropX(.5,.5,.25)===.5,'still subject stays still');
  // motion centre: moving block found, still frame -> null (honest centre)
  const w=96,h=54,a=new Uint8Array(w*h).fill(100),b=new Uint8Array(w*h).fill(100);
  for(let y=20;y<34;y++)for(let xx=70;xx<84;xx++)b[y*w+xx]=220;
  const mc=R.motionCenter(a,b,w,h);
  ok(mc>.7&&mc<.9,'motion centre finds moving block '+mc);
  ok(R.motionCenter(a,a,w,h)===null,'still frame -> null, centre fallback');
  ok(R.motionCenter(null,b,w,h)===null,'no previous frame -> null');
  // honest limits
  ok(R.reframeReject(500*1024*1024,10)==='','big-but-short clip not rejected by size');
  ok(R.reframeReject(15*1024*1024,20)==='','owner case: 15MB short clip passes, no false size rejection');
  ok(R.reframeReject(500*1024*1024,90)==='duration','big and long rejected by duration only');
  ok(R.reframeReject(1000,R.REFRAME_MAX_SEC+5)==='duration','overlong rejected');
  ok(R.reframeReject(1000,30)==='','normal clip accepted');
  // wiring + honest wording, no upload anywhere in the path
  ok(html.includes('id="reframeFile"')&&html.includes('حوّل فيديو أفقي لعمودي'),'one simple reframe choice');
  ok(html.includes('حتى دقيقة واحدة يصير عمودياً للهاتف'),'duration limit honest, size never rejects (one-line copy 28 Dec)');
  ok(!html.includes('100MB'),'no 100MB in UI text');
  ok(html.indexOf('id="reframeCard"')<html.indexOf('id="textCard"'),'reframe card at top before writing card');
  ok(!js.includes('الحد 100MB'),'no 100MB rejection message');
  ok(js.includes('وصل الفيديو'),'progress from first moment of selection');
  ok(js.includes('if (f) runReframe(f);'),'choosing a video auto-starts conversion, no extra button');
  ok(html.includes('id="reframeGo"')&&html.includes('حوّل الآن'),'one clear retry button when stopped');
  ok(js.includes('"FaceDetector" in window')&&js.includes('motionCenter(prevGray'),'native face then motion fallback');
  // MediaPipe: lazy only on conversion, pinned + hash-verified, timed, honest fallback
  ok(js.includes('loadMediaPipeFace')&&js.includes('@mediapipe/tasks-vision@'),'mediapipe pinned package');
  ok(js.indexOf('await Promise.race([loadMediaPipeFace()')>js.indexOf('async function runReframe')&&(js.match(/loadMediaPipeFace\(\)/g)||[]).length===3&&js.indexOf('async function selfieDetectFace')>js.indexOf('async function runReframe'),'mediapipe loads only inside conversion/selfie, not first load');
  ok(!html.includes('mediapipe')&&!html.includes('tasks-vision'),'no mediapipe tag in first-load HTML');
  ok(js.includes('MP_BUNDLE_SHA384')&&js.includes('MP_MODEL_SHA384')&&js.includes('mp hash mismatch'),'bundle+model SHA-384 verified');
  ok(js.includes('MP_LOAD_TIMEOUT_MS')&&js.includes('mp timeout'),'mediapipe load timeout');
  ok(js.includes('mediapipe unavailable, honest fallback'),'failure falls back honestly');
  ok(js.includes('detectForVideo')&&js.includes('mode = "mediapipe"'),'mediapipe tracking wired');
  ok(js.includes('القصّ تبع الوجه بالتتبع الذكي')&&js.includes('log("tracking: mediapipe'),'result plain words, tech detail in log');
  ok(js.includes('Apache-2.0')&&js.includes('The MediaPipe'),'licence notice kept');
  const hdr=fs.readFileSync(path.join(root,'_headers'),'utf8');
  ok(hdr.includes('https://storage.googleapis.com')&&hdr.includes('https://unpkg.com'),'CSP allows pinned engine/model hosts only');
  ok(js.includes('فقصّينا من الوسط'),'centre fallback said plainly');
  ok(js.includes('captureStream(30)')&&js.includes('new MediaRecorder(stream'),'on-device canvas export');
  ok(js.includes('reframeCancel')&&js.includes('reframeState.stop'),'real cancel wired');
  const seg=slice('async function runReframe','/* Keyboard lift:');
  ok(!/XMLHttpRequest|sendBeacon/.test(seg)&&!/method:\s*["']POST/.test(js.slice(js.indexOf('mpFetchVerified'),js.indexOf('/*reframe-start*/'))),'reframe uploads nothing, engine fetch is GET-only');
  const css2=fs.readFileSync(path.join(root,'studio.css'),'utf8');
  ok(css2.includes('.reframePick{')&&css2.includes('min-height:52px'),'reframe tap target 52px');
  ok(css2.includes('linear-gradient(120deg,#0b5ed7,#7b4ddb,#d6336c)'),'identity gradient on pick');
}

{ /* Studio secrets: ready hooks, reframe identity, pulse, PWA */
  // 1) Ready hooks above the writing box, one tap fills + preview starts
  ok((html.match(/data-hook=/g)||[]).length===4,'four ready hooks');
  for(const label of ['قصة عبرة','معلومة تصدمك','نصيحة للمشاريع','لغز سريع'])
    ok(html.includes(label),'hook label '+label);
  ok(html.indexOf('id="textPrompt"')<html.indexOf('data-hook="story"')&&html.includes('class="promptBig"'),'writing box prominent first, hooks below');
  const H=new Function(slice('/*hooks-start*/','/*hooks-end*/')+';return{HOOK_TEXTS,hookText};')();
  for(const k of ['story','wow','biz','riddle']){
    const t=H.hookText(k);
    ok(t.length>60&&t.length<=300,k+' hook text strong and fits box '+t.length);
    ok(!/\d+\s*%|دراسة|إحصائ/.test(t),k+' hook invents no facts/numbers');
  }
  ok(H.hookText('nope')===''&&H.hookText('__proto__')==='','unknown hook key safe');
  ok(js.includes('promptEl.value = text;')&&js.includes('dispatchEvent(new Event("input"'),'one tap fills text and starts live preview');
  const css3=fs.readFileSync(path.join(root,'studio.css'),'utf8');
  ok(css3.includes('.hookRow button{min-height:48px'),'hook tap target 48px');
  // 2) Reframe + identity: saved name capsule, else small logo only
  const seg2=slice('async function runReframe','/* Keyboard lift:');
  ok(seg2.includes('drawBrandMark(ctx);')&&seg2.includes('drawBrandName(ctx, "cards");'),'reframe draws logo + saved identity capsule');
  ok(seg2.indexOf('ctx.drawImage(v, c.x')<seg2.indexOf('drawBrandName(ctx'),'identity drawn over cropped frame');
  ok(js.includes('اسم حسابك المحفوظ يتحط وحدو صغير لتحت'),'reframe identity said plainly in result status (one-line hints 28 Dec)');
  ok(!js.includes('صُنع عبر')&&!js.includes('fillText("MADINDZ"'),'no MADINDZ word signature in frames (owner rule)');
  // 3) Audio-reactive pulse still wired in preview + both engines
  ok(js.includes('function audioPulseEnvelope')&&js.includes('schedulePreviewPulse'),'PCM pulse in preview');
  ok((js.match(/audioPulseEnvelope\(/g)||[]).length>=4,'PCM pulse feeds preview and both engines');
  ok(api.pulseScale(1)<=1.035&&api.pulseScale(0)===1,'pulse zoom capped, no shake');
  // 4) PWA: manifest + versioned SW, offline shell, updates never stick
  ok(html.includes('<link rel="manifest" href="manifest.webmanifest">'),'manifest linked');
  const mf=JSON.parse(fs.readFileSync(path.join(root,'manifest.webmanifest'),'utf8'));
  ok(mf.display==='standalone'&&mf.start_url==='./'&&mf.scope==='./','pwa standalone scoped to studio');
  ok(mf.lang==='ar-DZ'&&mf.dir==='rtl'&&mf.theme_color==='#081426','pwa identity lang/dir/theme');
  ok(mf.icons.some(i=>i.sizes==='192x192')&&mf.icons.some(i=>i.sizes==='512x512'),'pwa install icons 192+512');
  for(const i of mf.icons) ok(fs.existsSync(path.join(root,i.src.split('?')[0])),'pwa icon exists '+i.src);
  const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
  const vMatch=html.match(/studio\.js\?v=([0-9a-f]{12})/);
  ok(!!vMatch&&sw.includes('madindz-studio-'+vMatch[1]),'sw cache version tied to studio.js hash');
  ok(sw.includes('Promise.allSettled(SHELL.map')&&sw.includes('"./index.html"')&&sw.includes('"./studio.js"'),'sw precaches shell for offline');
  ok(sw.includes('Network-first')&&sw.includes('caches.match("./index.html")'),'shell network-first, offline fallback, updates fresh');
  ok(sw.includes('key.startsWith("madindz-studio-") && key !== CACHE'),'old caches deleted on activate');
  ok(sw.includes('url.origin !== self.location.origin')&&sw.includes('req.method !== "GET"'),'sw never intercepts cross-origin or non-GET');
  ok(js.includes('navigator.serviceWorker.register("sw.js", { updateViaCache: "none" })'),'sw registered guarded');
}

{ /* Poster eye-catch: backlight + glowing smoke + trico layers, first
     second hook, captions readable, engines identical, weak-phone cap */
  const P=new Function(slice('/*poster-start*/','/*poster-end*/')+
    ';return{posterHook,posterSmokePuffs,POSTER_PARTICLE_CAP,POSTER_SMOKE_CAP};')();
  ok(P.posterHook(0,0)===1,'first frame hook max');
  ok(P.posterHook(.5,0)>.8,'first second still strong '+P.posterHook(.5,0));
  ok(P.posterHook(3,0)===.3&&P.posterHook(0,1)===.35,'hook calms after, later scenes calm');
  ok(P.posterHook(null,0)===.8,'static poster catches eye');
  const puffs=P.posterSmokePuffs(.4);
  ok(puffs.length===P.POSTER_SMOKE_CAP&&P.POSTER_SMOKE_CAP<=10,'smoke capped for weak phones');
  ok(P.POSTER_PARTICLE_CAP<=28,'particles capped for weak phones');
  ok(puffs.every(q=>q.a>0&&q.a<=.13&&q.r>=150),'smoke soft, never eats captions');
  ok(JSON.stringify(P.posterSmokePuffs(.4))===JSON.stringify(puffs),'smoke deterministic: preview=Pro=FFmpeg');
  ok(js.includes('drawPosterFX(x, style, idx, at, anim ? anim.sec : null'),'poster FX inside unified drawTextScene');
  const sceneSeg=slice('function drawTextScene','/* Unified renderer');
  ok(sceneSeg.indexOf('drawPosterFX(x, style')<sceneSeg.indexOf('textDrawWords(x, lines'),'glow/smoke drawn before captions: words stay readable');
  ok(js.includes('Readability plate behind captions'),'caption readability plate');
  ok(js.includes('"10,150,90"')&&js.includes('"200,16,46"')&&js.includes('"123,77,219"'),'trico emerald/red + identity halo layers');
  ok(js.includes('grad.addColorStop(0, "#0b5ed7")')||js.includes('addColorStop(0, "#0b5ed7")'),'identity gradient kept');
  ok(!/ctx\.filter|\.filter\s*=\s*["']blur/.test(slice('/*poster-start*/','/*poster-end*/')),'no per-frame blur filter');
  ok(js.includes('posterHook, posterSmokePuffs,')&&js.includes('drawPosterFX, keywordVisuals'),'worker serializes poster FX: FFmpeg frames match');
  ok(js.includes('const POSTER_PARTICLE_CAP=" + POSTER_PARTICLE_CAP'),'worker gets particle/smoke caps');
  ok(js.includes('sec: t, g: totalDur'),'drawFrame passes global seconds for first-second hook');
  ok(!js.includes('fillText("MADINDZ"'),'still no MADINDZ word in frames');
}

{ /* Selfie poster: one button at top, team colours, quick styles,
     on-device Canvas composition, instant share, no official crests */
  ok(html.indexOf('id="selfieCard"')<html.indexOf('id="reframeCard"'),'selfie card at the top');
  ok((html.match(/id="selfieFile"/g)||[]).length===1&&html.includes('accept="image/*" capture="user"'),'one selfie button opens camera/photo');
  ok(html.includes('صوّر واصنع البوستر'),'selfie button label, not duplicated heading');
  ok((html.match(/data-selfie-team=/g)||[]).length===7,'seven team colour icons');
  ok(html.includes('data-selfie-team="harrach"')&&html.includes('aria-label="اتحاد الحراش"'),'harrach yellow/black icon present');
  ok(!/>[^<]*(المنتخب الوطني|مولودية الجزائر|اتحاد العاصمة|شباب بلوزداد|وفاق سطيف|شبيبة القبائل|اتحاد الحراش)[^<]*<\/button>/.test(html),'team icons have no visible name text');
  ok((html.match(/صورة مع فريقك/g)||[]).length===1,'tab + one line explain photo with your team');
  for(const team of ['المنتخب الوطني','مولودية الجزائر','اتحاد العاصمة','شباب بلوزداد','وفاق سطيف','شبيبة القبائل'])
    ok(html.includes(team),'team pick '+team);
  ok((html.match(/data-selfie-style=/g)||[]).length===4,'four style quick picks');
  for(const st of ['ملحمي ناري ','أسطوري سينمائي ','وسط المدرجات ','عالم خيالي '])
    ok(html.includes(st),'style pick '+st);
  for(const plat of ['WhatsApp','Instagram','Facebook'])
    ok(html.includes('data-selfie-share="'+plat+'"'),'selfie share '+plat);
  ok(html.includes('على جهازك بلا رفع')&&!html.includes('crest'),'privacy said plainly, colour icons only no crests');
  const S=new Function(slice('/*selfie-start*/','/*selfie-end*/')+
    ';const brandIdentity={name:"@fan",show:true};'+
    slice('function cleanBrandName','function loadBrandIdentity')+
    slice('function drawBrandMark','/* Poster eye-catch')+
    ';return{SELFIE_TEAMS,SELFIE_STYLES,selfieTeam,selfieStyle,selfiePrompt,selfieCoverCrop,selfieFaceCrop,selfieMaskAlpha,selfieMaskCoverage,selfieSceneLight,selfieHarmonize,selfieBodyLayout,drawSelfiePoster};')();
  ok(Object.keys(S.SELFIE_TEAMS).length===7&&Object.keys(S.SELFIE_STYLES).length===4,'team/style tables complete');
  ok(S.selfieTeam('usma').c1==='#d21034'&&S.selfieTeam('usma').c2==='#141414','usma red/black');
  ok(S.selfieTeam('jsk').c1==='#f5c518'&&S.selfieTeam('national').c1==='#006233','jsk yellow, national flag green');
  /* real-kit code data: every team distinct pattern/sleeves/collar */
  const kits=Object.values(S.SELFIE_TEAMS).map(t=>t.kit);
  ok(kits.every(k=>k&&k.base&&k.pattern&&k.sleeves&&k.collar&&k.smoke),'every team carries real-kit data');
  ok(S.SELFIE_TEAMS.national.kit.pattern==='solid'&&S.SELFIE_TEAMS.national.kit.base==='#f6f8f4'&&S.SELFIE_TEAMS.national.kit.collar==='crew','national white solid green trim crew');
  ok(S.SELFIE_TEAMS.mouloudia.kit.pattern==='stripes'&&S.SELFIE_TEAMS.mouloudia.kit.stripe==='#d21034','mouloudia green/red stripes');
  ok(S.SELFIE_TEAMS.usma.kit.stripe==='#141414'&&S.SELFIE_TEAMS.usma.kit.sleeves==='#141414','usma red/black stripes black sleeves');
  ok(S.SELFIE_TEAMS.crb.kit.pattern==='solid'&&S.SELFIE_TEAMS.crb.kit.sleeves==='#ffffff','crb solid red white sleeves');
  ok(S.SELFIE_TEAMS.ess.kit.stripeW<S.SELFIE_TEAMS.harrach.kit.stripeW,'ess thin stripes vs harrach wide stripes');
  ok(S.SELFIE_TEAMS.jsk.kit.pattern==='hoop'&&S.SELFIE_TEAMS.jsk.kit.sleeves==='#0a7a44','jsk yellow green sleeves hoop');
  ok(new Set(kits.map(k=>k.pattern+'/'+k.base+'/'+k.sleeves+'/'+k.collar)).size===7,'all seven kits visually distinct, not just colour swap');
  ok(js.includes('Real-kit patterns as code data')&&js.includes('no emblems, no copied images'),'kit research encoded, no copied logos/images');
  ok(S.selfieTeam('harrach').c1==='#f5c518'&&S.selfieTeam('harrach').c2==='#141414'&&S.selfieTeam('harrach').label==='اتحاد الحراش','harrach yellow/black, name stays on poster');
  ok(S.selfieTeam('nope')===S.SELFIE_TEAMS.national&&S.selfieStyle('__proto__')===S.SELFIE_STYLES.fire,'unknown keys fall back safely');
  const prompt=S.selfiePrompt('crb','galaxy');
  ok(prompt.includes('#d21034')&&prompt.includes('nebula')&&prompt.includes('no crest')&&prompt.includes('real face unchanged'),'strong internal template for any team');
  const prompt27=S.selfiePrompt('usma','cinematic');
  ok(prompt27.includes('clean neon')&&prompt27.includes('volumetric haze')&&prompt27.includes('2027 sports advertising')&&!prompt27.includes('سينمائي')&&!prompt.includes('سينمائي'),'2027 prompt: clean neon, volumetric haze, no old cinema terms');
  ok(prompt27.indexOf('one football supporter')<prompt27.indexOf('packed night stadium')&&prompt27.indexOf('packed night stadium')<prompt27.indexOf('low angle')&&prompt27.indexOf('low angle')<prompt27.indexOf('2027 sports advertising'),'prompt order: subject > environment > camera/light > style');
  ok(!/masterpiece|best quality|ultra detailed/i.test(prompt27),'prompt has no filler words');
  const alpha=S.selfieMaskAlpha(new Float32Array([0,.35,.5,.65,1]));
  ok(alpha[0]===0&&alpha[1]===0&&alpha[2]>100&&alpha[2]<160&&alpha[3]===255&&alpha[4]===255,'mask alpha smoothstep feather .35-.65');
  ok(Math.abs(S.selfieMaskCoverage(new Uint8ClampedArray([0,255,255,0]))-.5)<.001&&S.selfieMaskCoverage(null)===0,'mask coverage measured, degenerate safe');
  ok(js.includes('MP_SEG_MODEL_SHA384')&&js.includes('selfie_segmenter/float16/1/selfie_segmenter.tflite')&&js.includes('249,537'),'segmenter model pinned by SHA-384, size documented');
  ok(js.includes('loadMediaPipeSegmenter')&&js.includes('ImageSegmenter.createFromOptions')&&js.includes('outputConfidenceMasks: true'),'lazy MediaPipe image segmenter wired');
  ok(js.includes('selfieSegmentPerson')&&js.includes('coverage < .03 || coverage > .92'),'cutout coverage sanity gate, honest fallback');
  ok(js.includes('عزلنا الخلفية على جهازك')&&js.includes('destination-in'),'honest cutout status, alpha composite on device');
  ok(js.includes('shadowBlur = 32')&&!js.includes('shadowBlur = 64'),'rim light halved, thin edge not green aura');
  /* stronger on-device composite: measured scene light, bounded
     harmonize, light wrap, ground shadow, depth, unified grade */
  const sceneDark=S.selfieSceneLight('usma','cinematic',null);
  const sceneBg=S.selfieSceneLight('usma','cinematic',{r:240,g:220,b:200,lum:.88});
  ok(sceneBg.lum>sceneDark.lum,'scene light blends sampled generated-bg pixels');
  ok(sceneDark.rgb.split(',').length===3&&sceneDark.lum>=0&&sceneDark.lum<=1,'scene light measured rgb/luminance');
  const harmBright=S.selfieHarmonize(sceneDark,{lum:.85});
  const harmDark=S.selfieHarmonize(sceneBg,{lum:.12});
  ok(harmBright.brightness<harmDark.brightness,'bright selfie dimmed toward night scene, dark selfie lifted');
  ok([harmBright,harmDark].every(h=>h.brightness>=.94&&h.brightness<=1.10&&h.contrast<=1.12&&h.saturate<=1.16&&h.sepia<=.10),'harmonize bounded, face features untouched');
  ok(harmBright.filter.includes('brightness(')&&harmBright.filter.includes('hue-rotate('),'harmonize filter built from measured light');
  ok(js.includes('selfieTintedSilhouette')&&js.includes('blur(8px)')&&js.includes(': .29'),'light wrap halved alpha/blur on cutout edges');
  ok(js.includes('Ground shadow anchors')&&js.includes('drawSelfieDepth'),'ground shadow + background depth');
  ok(js.includes('drawSelfieGrade')&&js.includes('soft-light')&&js.includes('unified fine grain'),'one 2027 grade + grain over both layers');
  ok(js.includes('drawSelfieGeneratedBg')&&js.includes('blur(18px)'),'generated bg blurred depth base, sharp centre');
  ok(js.includes('selfieSampleStats(src, crop)'),'person light sampled on device only');
  ok(js.includes('Fabric folds following the torso'),'jersey fold shading, not flat');
  /* owner real-photo defects: integrated torso, halved halo, rich stadium */
  const body=S.selfieBodyLayout({x:.4,y:.12,w:.2,h:.15},
    S.selfieFaceCrop(1200,1600,1020,1256,{x:.4,y:.12,w:.2,h:.15}),
    1200,1600,30,352,1020,1256);
  ok(body.shoulderW>=620&&body.shoulderW<=950&&body.torsoW<body.shoulderW&&body.collarHalf>=105,'trico torso follows real shoulder width');
  ok(body.neckY>352&&body.shoulderY>body.neckY&&body.bottom===1812,'collar at neck, torso to poster bottom, no gap');
  const bodyNoFace=S.selfieBodyLayout(null,null,0,0,30,352,1020,1256);
  ok(bodyNoFace.shoulderW===860&&bodyNoFace.cx===540,'no-face honest body estimate');
  ok(js.includes('selfiePersonLayer')&&js.includes('jacket cut below the neckline')&&js.includes('destination-out'),'person mask cut below neckline, jacket replaced by trico');
  ok(js.includes('Integrated trico torso')&&js.includes('collar touching'),'integrated trico, collar meets neck');
  ok(!js.includes('tiered arcs')&&!js.includes('ellipse(540, 900'),'no cartoon stadium arcs');
  ok(js.includes('blurred crowd texture')&&js.includes('LED ribbon')&&js.includes('Floodlight arrays')&&js.includes('mowing stripes'),'rich stadium: crowd depth, LED, floodlights, pitch');
  ok(js.includes('Glowing smoke columns')&&js.includes('spark streaks')&&js.includes('Foreground blurred crowd'),'smoke columns, sparks, foreground crowd depth');
  ok(js.includes('Side stadium light on the face')&&js.includes('Fabric weave'),'side face light + fabric weave, no photorealism claim');
  ok(!js.includes('t.glow, .34')&&js.includes('t.glow, .17'),'backlight halo halved');
  const crop=S.selfieCoverCrop(4000,3000,780,1080,.3);
  ok(Math.abs(crop.w/crop.h-780/1080)<.01&&crop.x>=0&&crop.y>=0&&crop.x+crop.w<=4000&&crop.y+crop.h<=3000,'cover crop inside photo');
  ok(S.selfieCoverCrop(0,0,780,1080).w>0,'degenerate photo size safe');
  const fc=S.selfieFaceCrop(3000,4000,908,1164,{x:.4,y:.12,w:.2,h:.15});
  ok(fc.face&&fc.w<3000*.6&&Math.abs((fc.x+fc.w/2)-1500)<2&&fc.y>=0&&fc.y+fc.h<=4000,'face crop zooms head+shoulders, centred on face');
  ok(!S.selfieFaceCrop(3000,4000,908,1164,null).face,'no face honest centre crop');
  ok(js.includes('selfieDetectFace')&&js.includes('loadMediaPipeFace()')&&js.includes('ركزنا على وجهك'),'lazy face detect wired with honest status');
  // draw proof with mock ctx: photo drawn, team name, identity, no MADINDZ word
  for(const [team,style] of [['national','fire'],['usma','cinematic'],['crb','stands'],['jsk','galaxy']]){
    const texts=[],images=[],fills=[];
    const grad={addColorStop(){}};
    const ctx={save(){},restore(){},scale(){},translate(){},rotate(){},clip(){},
      beginPath(){},moveTo(){},lineTo(){},quadraticCurveTo(){},closePath(){},
      fill(){fills.push(this.fillStyle);},stroke(){},fillRect(){fills.push(this.fillStyle);},
      strokeRect(){},rect(){},arc(){},ellipse(){},
      drawImage(...a){images.push(a);},
      fillText(t){texts.push(String(t));},strokeText(t){texts.push(String(t));},
      measureText(t){return{width:String(t).length*20};},
      createLinearGradient(){return grad;},createRadialGradient(){return grad;}};
    S.drawSelfiePoster({width:1080,height:1920,getContext:()=>ctx},
      {naturalWidth:1200,naturalHeight:1600},team,style);
    ok(images.length===1&&images[0].length===9,team+'/'+style+' user photo drawn once, face untouched crop');
    ok(texts.includes(S.SELFIE_TEAMS[team].label),team+' name on poster');
    ok(texts.includes('@fan'),team+' saved identity capsule on poster');
    ok(!texts.some(t=>t.includes('MADINDZ')),team+' no MADINDZ word in poster');
    ok(fills.includes(S.SELFIE_TEAMS[team].c1),team+' trico colour drawn');
  }
  { /* cutout path: person over stadium, rim draws + main draw */
    const texts=[],images=[];
    const grad={addColorStop(){}};
    const ctx={save(){},restore(){},scale(){},translate(){},rotate(){},clip(){},
      beginPath(){},moveTo(){},lineTo(){},quadraticCurveTo(){},closePath(){},
      fill(){},stroke(){},fillRect(){},strokeRect(){},rect(){},arc(){},ellipse(){},
      drawImage(...a){images.push(a);},
      fillText(t){texts.push(String(t));},strokeText(t){texts.push(String(t));},
      measureText(t){return{width:String(t).length*20};},
      createLinearGradient(){return grad;},createRadialGradient(){return grad;}};
    const cut={width:600,height:800};
    S.drawSelfiePoster({width:1080,height:1920,getContext:()=>ctx},
      {naturalWidth:1200,naturalHeight:1600},'national','fire',
      {x:.4,y:.12,w:.2,h:.15},cut);
    ok(images.length>=3&&images.every(a=>a[0]===cut),'cutout person drawn with thin rim, no full photo frame');
    ok(!texts.some(t=>t.includes('MADINDZ')),'cutout poster still no MADINDZ word');
  }
  const seg=slice('/*selfie-start*/','/* Keyboard lift:');
  ok(!/XMLHttpRequest|sendBeacon/.test(seg),'selfie poster no beacon/xhr upload');
  /* optional generated background: enums only, photo never leaves device */
  ok(html.includes('id="selfieBg"')&&html.includes('خلفية ملعب '),'stronger background button');
  const bgSeg=seg.slice(seg.indexOf('$("selfieBg")'));
  ok(bgSeg.includes('fetch("https://madindz.eu.org/api/studio-bg"'),'bg request to main api (studio worker is GET-only)');
  ok(bgSeg.includes('JSON.stringify({ team: selfieState.team,')&&
     bgSeg.includes('style: selfieState.style })'),'bg body is team/style enums only');
  const bgFetch=bgSeg.slice(bgSeg.indexOf('fetch("https://madindz.eu.org/api/studio-bg"'),
    bgSeg.indexOf('const d ='));
  ok(!/selfieState\.img|FormData|blob|canvas/.test(bgFetch),
     'bg request carries no user photo');
  ok(bgSeg.includes('تعذّر جلب خلفية أقوى')&&bgSeg.includes('صورتك لم تُرفع'),
     'honest soon fallback, drawn poster kept');
  ok(js.includes('bgImg')&&js.includes('end drawn stadium'),
     'generated bg replaces drawn stadium, cutout composites over it');
  const worker=fs.readFileSync(path.join(root,'..','_worker.js'),'utf8');
  ok(worker.includes('"/api/studio-bg": handleStudioBg'),'studio-bg route wired');
  ok(worker.includes('no people,')&&worker.includes('no faces, no text, no letters, no logos, no watermark, no crest'),
     'bg prompt forbids faces/text/logos');
  ok(worker.includes('2027 neon lighting')&&worker.includes('STUDIO_BG_TEAMS')&&
     !/masterpiece|best quality|ultra detailed/i.test(worker.slice(worker.indexOf('function studioBgPrompt'),worker.indexOf('async function handleStudioBg')))&&
     worker.includes('harrach: ["yellow", "black"]'),'bg prompt 2027 neon, team enums server-side');
  ok(worker.includes('rateLimit(request, env, "studio-bg", 6)')&&
     worker.includes('verifyTurnstile(request, env, body.turnstile)'),
     'bg rate limit + turnstile fail-closed');
  ok(worker.includes('runImageModel(env, "fast", studioBgPrompt'),
     'bg uses existing FLUX schnell fast path');
  ok(!/logo|crest|شعار رسمي(?!.*بلا)/i.test(slice('const SELFIE_TEAMS','const SELFIE_STYLES')),'team table carries colours only, no crests');
  ok(js.includes('createImageBitmap(file, { imageOrientation: "from-image" })'),'selfie orientation respected');
  ok(js.includes('publishResult(blob, "madindz-selfie-poster.jpg", "image/jpeg", outUrl, "selfieCard")'),'poster result inside selfie tab');
  ok(js.includes('data-selfie-share')&&js.includes('shareResult(b.dataset.selfieShare)'),'instant platform share wired');
  ok(js.includes('if (selfieState.img) selfieRender()'),'team/style change redraws instantly');
  ok(html.includes('id="selfieLook"')&&html.includes('كرتوني')&&js.includes('look: "real"'),'one small cartoon toggle, realistic default');
  ok(js.includes('وجهك يبقى حقيقي')&&js.includes('never claimed to become a cartoon'),'cartoon honest: poster grade only, face stays real');
  ok(js.includes('contrast(.94) saturate(1.24)')&&js.includes('blur(14px)'),'cartoon softer colours and edges');
  const css4=fs.readFileSync(path.join(root,'studio.css'),'utf8');
  ok(css4.includes('.selfiePick{')&&css4.includes('min-height:56px'),'selfie tap target 56px');
  ok(css4.includes('.selfieTeams button{width:64px;min-width:44px;min-height:64px'),'team icon tap targets at least 44px');
  ok(css4.includes('#selfieCanvas{')&&css4.includes('aspect-ratio:9/16'),'poster preview vertical 9:16');
  /* owner screenshot: topbar no overlap + one-line section hints */
  ok(css4.includes('.topbar{flex-direction:column;align-items:stretch;gap:8px}')&&
     css4.includes('.brand>span{flex:1 1 auto;min-width:0}')&&
     css4.includes('.brand h1{font-size:17px'),'topbar brand row, title shrinks beside MDZ at 360px');
  const hints=[...html.matchAll(/<p class="hint[^"]*"[^>]*>([^<]+)<\/p>/g)].map(m=>m[1].trim());
  ok(hints.length>=10&&hints.every(h=>h.length<=95),'every section hint one short line: '+hints.map(h=>h.length).join(','));
  ok(html.includes('فيديو أفقي حتى دقيقة واحدة يصير عمودياً للهاتف، على جهازك.')&&
     !html.includes('محرك التتبع يتحمّل أول مرة برك عند الاختيار. إذا'),'reframe hint one line, details in status');
  ok(js.includes('يتحمّل أول مرة برك، والفيديو ما يترفعش')&&js.includes('التتبع الذكي')&&
     js.includes('الفيديو أطول من 60 ثانية'),'honest reframe details kept in status messages');
}
{
  /* owner UI list 28 Dec 2026: tabs, no duplicates, plain engine words */
  ok((html.match(/data-tool-tab=/g)||[]).length===3&&html.includes('صورة مع فريقك')&&
     html.includes('فيديو من نص')&&html.includes('تحويل فيديو')&&!html.includes('↕️'),'three tool tabs on top');
  ok((html.match(/data-tool-panel="video"/g)||[]).length===4&&
     (html.match(/data-tool-panel="selfie"/g)||[]).length===1&&
     (html.match(/data-tool-panel="reframe"/g)||[]).length===1,'panels grouped per tool');
  ok(html.indexOf('id="videoFlow"')>html.indexOf('data-tool-tab="reframe"')&&
     /id="videoFlow" data-tool-panel="video"[^>]*hidden/.test(html)&&
     /id="reframeCard" data-tool-panel="reframe" hidden/.test(html),'steps 1-2-3 inside video tab only, one tool at rest');
  ok(js.includes('function activateTool(name)')&&js.includes('TOOL_TABS = ["selfie", "video", "reframe"]')&&
     js.includes('get("tool")')&&js.includes('"hashchange"'),'deep link hash/param + tab switching');
  ok(js.includes('activateTool("video");')&&js.includes('keepHash'),'handoff/autostart opens video, tool hash survives scrub');
  ok((html.match(/صورتك مع فريقك/g)||[]).length===1&&html.includes('صوّر واصنع البوستر'),'selfie CTA not duplicated');
  ok((html.match(/المشاركة تفتح قائمة جهازك/g)||[]).length===1,'share hint said once');
  ok(html.includes('id="themeBtn"')&&html.includes('>المظهر</button>'),'theme button kept (owner dark/light)');
  for(const id of ['cancelBtn','reframeCancel','voiceStop','voicePlay','voiceClear'])
    ok(new RegExp('id="'+id+'"[^>]*hidden').test(html),'stop/listen hidden until started: '+id);
  ok(!/MediaPipe|FFmpeg|محرك Pro/.test(html),'no tech engine names in page copy');
  const uiStrings=[...js.matchAll(/(?:status|reframeStatus|selfieStatus|voiceStatus|logProgress)\((?:mdzPick\()?\s*"([^"]*)"/g)].map(m=>m[1]).join(' ');
  ok(!/MediaPipe|FFmpeg|محرك Pro/.test(uiStrings),'no tech engine names in status copy');
  ok(js.includes('معالجة سريعة')&&js.includes('وضع التوافق')&&js.includes('التتبع الذكي'),'plain engine words in UI');
  ok(js.includes('log("engine: pro-webcodecs')&&js.includes('log("engine: ffmpeg-compat')&&
     js.includes('log("tracking: mediapipe'),'tech details live in processing log only');
  ok(js.includes('publishResult(blob, name, type, outUrl, "reframeCard")'),'reframe result inside its tab');
  const css5=fs.readFileSync(path.join(root,'studio.css'),'utf8');
  ok(css5.includes('.toolTabs{')&&css5.includes('min-height:52px')&&css5.includes('.promptBig{'),'tabs + prominent prompt styles');
}


fs.rmSync(dir,{recursive:true,force:true});
console.log('studio text-only OK',n,'checks');
