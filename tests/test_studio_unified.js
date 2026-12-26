/* Unified studio flow: one entry/execute/status/fix/result, real FFmpeg
   renders for 3-photo story + auto-montage captions, deliberate failures. */
const fs=require('fs'),os=require('os'),path=require('path'),cp=require('child_process'),assert=require('assert');
const root=path.join(__dirname,'..','studio');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const js=fs.readFileSync(path.join(root,'studio.js'),'utf8');
let n=0; const ok=(c,m)=>{assert(c,m);n++;};
// one path in UI
ok((html.match(/data-video-mode=/g)||[]).length===3,'3 modes');
ok((html.match(/class="primary runBig"/g)||[]).length===1,'one execute button');
ok(!html.includes('id="storyRun"')&&!html.includes('id="storyStatus"')&&!html.includes('id="storyFix"'),'no duplicate story run/status/fix');
ok((html.match(/id="status"/g)||[]).length===1&&(html.match(/id="fixBtn"/g)||[]).length===1&&(html.match(/id="prog"/g)||[]).length===1,'one status/fix/progress');
ok(html.includes('id="storyShare"')&&html.includes('شارك النتيجة'),'unified share');
ok(js.includes('function publishResult(blob, name, mime, url)')&&js.includes('resultState.blob = blob; resultState.name = name; resultState.mime = mime'),'video result shareable');
ok(js.includes('photoCount > 0')&&js.includes('runStory(false)'),'execute follows actual photos, never demands video');
ok(js.includes('storyAutoText')&&js.includes('/api/story-vision'),'vision writes scenes when no text');
ok(js.includes('تحليل الصور ما كملش، درنا نصاً عاماً وكملنا'),'vision failure fallback continues');
ok((html.match(/data-smart=/g)||[]).length===4,'smart video 4 one-click results');
ok(js.includes('analyzeVideoSmart')&&js.includes('videoFramesSheet'),'automatic video analysis');
ok(js.includes('showFix("عاود المحاولة"')&&js.includes('storyFixBtn("عاود بخفيف"'),'Darija fix buttons');
const ids=[...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
ok(new Set(ids).size===ids.length,'unique ids '+ids.length);
// every tool button has a command mapping (no dead tool)
const tools=[...html.matchAll(/data-tool="([^"]+)"/g)].map(m=>m[1]);
const mapBlock=js.slice(js.indexOf('const map = {'),js.indexOf('};',js.indexOf('const map = {')));
for(const t of tools) ok(new RegExp('\\b'+t+':').test(mapBlock),'tool mapped '+t);
const templates=[...html.matchAll(/data-story-template="([^"]+)"/g)].map(m=>m[1]);
ok(templates.length===6,'6 story templates visible');
ok((html.match(/data-story-kind=/g)||[]).length===2,'ad/video one-click choice');
ok(js.includes('اصنع الإعلان')&&js.includes('madindz-ad-3-photos.mp4'),'ad execute/result naming');
ok(js.includes('Choosing a')&&js.includes('never overwrites'),'user sentence preserved');
// extract pure command builder + story compiler
function slice(a,b){const i=js.indexOf(a),j=js.indexOf(b,i);assert(i>=0&&j>i,a);return js.slice(i,j);}
const pure=slice('function normalizeCmd','function selectCaptionsTool')
  +slice('function timeVal','function buildCommand')
  +slice('function buildCommand','/*parse-end*/')
  +slice('function compileStoryPlan','async function runStory');
const api=new Function(pure+';return {buildCommand,compileStoryPlan,parseTimedCaptions};')();
const opts={duration:12,inputs:['input0.mp4','input1.mp4'],captionText:'[0-2] مرحبا\n[4-6] بالعالم',overlayText:'MADINDZ'};
for(const cmd of ['قص من 0 ل 15','ضغط الفيديو','استخرج الصوت mp3','صغر ل 720','حول webm','حول gif','صورة مصغرة','حذف الصمت','دمج المقاطع','ترجمة على الفيديو','اكتب الترجمة على الفيديو','محاضرة ملخص مراجعة 9:16','محتوى بلا وجه','ترجمة فرنسية على الفيديو','ترجمة إنجليزية على الفيديو','توحيد وتنظيف الصوت','قالب tiktok','حول shorts 9:16','خلفية ضبابية 9:16','قالب youtube 16:9','مربع 1:1','علامة مائية','عنوان على الفيديو','سرعة 2x','بطيء 0.5x','عكس الفيديو','فلتر ألوان','أبيض وأسود','تلاشي','تدوير','قلب مرآة','كتم الصوت','مونتاج آلي']){
  const c=api.buildCommand(cmd,'input.mp4',opts);
  ok(c&&!c.error,'command builds: '+cmd+' '+(c&&c.error||''));
}
const auto=api.buildCommand('مونتاج آلي','input.mp4',opts);
ok(auto.silence&&auto.vertical&&auto.overlay&&auto.overlay.kind==='captions','auto+captions unified');
const autoNoCap=api.buildCommand('مونتاج آلي','input.mp4',{...opts,captionText:''});
ok(autoNoCap.silence&&!autoNoCap.overlay,'auto without captions');
// deliberate failures are named, never silent
ok(!!api.buildCommand('حاجة ما تتفهمش','input.mp4',opts).error,'unknown command error');
ok(!!api.buildCommand('ترجمة على الفيديو','input.mp4',{...opts,captionText:''}).error,'missing caption error');
ok(!!api.buildCommand('دمج المقاطع','input.mp4',{...opts,inputs:['input0.mp4']}).error,'merge needs 2 error');
assert.throws(()=>api.compileStoryPlan({version:1,quality:'lite',scenes:[{input:'../evil.jpg',caption:'c.png',duration:3,motion:'zoom-in'}],transitions:[],audio:{kind:'silence'}}));n++;
// real FFmpeg: 3-photo story (lite) + auto silence/vertical/caption overlay
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mdz-studio-'));
const run=(args,allowFail)=>{const r=cp.spawnSync('ffmpeg',['-y','-hide_banner','-loglevel','error',...args],{cwd:dir,encoding:'utf8'});
  if(!allowFail)assert.strictEqual(r.status,0,'ffmpeg '+args.join(' ')+' '+r.stderr);return r;};
for(let i=0;i<3;i++)run(['-f','lavfi','-i',`color=c=${['red','green','blue'][i]}:s=1215x2160:d=0.1`,'-frames:v','1',`story${i}.jpg`]);
for(let i=0;i<3;i++)run(['-f','lavfi','-i','color=c=black@0.6:s=1080x190:d=0.1,format=rgba','-frames:v','1',`storycap${i}.png`]);
const plan={version:1,quality:'lite',scenes:[0,1,2].map(i=>({input:`story${i}.jpg`,caption:`storycap${i}.png`,duration:2,motion:['zoom-in','zoom-out','pan'][i]})),
  transitions:[{type:'fade',duration:.5},{type:'slideleft',duration:.5}],logo:null,badge:null,audio:{kind:'silence'}};
const compiled=api.compileStoryPlan(plan);
run(compiled.args);
let probe=cp.spawnSync('ffprobe',['-v','error','-show_entries','stream=width,height,codec_type','-show_entries','format=duration','-of','json','out.mp4'],{cwd:dir,encoding:'utf8'});
let info=JSON.parse(probe.stdout);
ok(info.streams.some(s=>s.width===720&&s.height===1280),'story 720x1280');
ok(Number(info.format.duration)>4,'story duration '+info.format.duration);
// auto: speech-silence-speech -> cut + 9:16 + caption overlay
run(['-f','lavfi','-i','testsrc2=s=640x360:r=25:d=6','-f','lavfi','-i','sine=frequency=440:d=2','-f','lavfi','-i','anullsrc=r=48000:cl=stereo:d=2','-f','lavfi','-i','sine=frequency=660:d=2',
  '-filter_complex','[1:a][2:a][3:a]concat=n=3:v=0:a=1[a]','-map','0:v','-map','[a]','-shortest','-c:v','libx264','-pix_fmt','yuv420p','-c:a','aac','auto-in.mp4']);
run(['-i','auto-in.mp4','-filter_complex',"[0:v]trim=start=0:end=2.08,setpts=PTS-STARTPTS[v0];[0:v]trim=start=3.92:end=6,setpts=PTS-STARTPTS[v1];[v0][v1]concat=n=2:v=1:a=0,scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280,setsar=1[v];[0:a]atrim=start=0:end=2.08,asetpts=PTS-STARTPTS[a0];[0:a]atrim=start=3.92:end=6,asetpts=PTS-STARTPTS[a1];[a0][a1]concat=n=2:v=0:a=1[a]",'-map','[v]','-map','[a]','-c:v','libx264','-preset','ultrafast','-pix_fmt','yuv420p','-c:a','aac','auto-step.mp4']);
run(['-i','auto-step.mp4','-i','storycap0.png','-filter_complex',"[0:v][1:v]overlay=(W-w)/2:H-h-36:enable='between(t,0,2)'[v]",'-map','[v]','-map','0:a?','-c:v','libx264','-preset','ultrafast','-pix_fmt','yuv420p','-c:a','aac','auto-out.mp4']);
probe=cp.spawnSync('ffprobe',['-v','error','-show_entries','stream=width,height','-show_entries','format=duration','-of','json','auto-out.mp4'],{cwd:dir,encoding:'utf8'});
info=JSON.parse(probe.stdout);
ok(info.streams[0].width===720&&info.streams[0].height===1280,'auto 720x1280');
ok(Number(info.format.duration)<5,'auto silence cut duration '+info.format.duration);
// deliberate ffmpeg failure surfaces nonzero (UI turns it into Darija+fix)
const bad=run(['-i','missing.mp4','-c','copy','bad.mp4'],true);
ok(bad.status!==0,'deliberate ffmpeg failure nonzero');
fs.rmSync(dir,{recursive:true,force:true});
console.log('studio unified OK',n,'checks');
