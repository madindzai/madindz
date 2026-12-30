/* Music follows the written words; recorded commentary stays clear. */
const fs=require('fs'),path=require('path'),crypto=require('crypto'),assert=require('assert');
const root=path.join(__dirname,'..');
const js=fs.readFileSync(path.join(root,'studio/studio.js'),'utf8');
const html=fs.readFileSync(path.join(root,'studio/index.html'),'utf8');
const explain=fs.readFileSync(path.join(root,'studio/explain.js'),'utf8');
let n=0; const ok=(c,m)=>{assert(c,m);n++;};
function slice(a,b){const i=js.indexOf(a),j=js.indexOf(b,i);assert(i>=0&&j>i,a);return js.slice(i,j);}
const pure=slice('/*textgen-start*/','/*textgen-end*/');
const api=new Function(pure+';return {textKeyword,mixVoiceMusicPCM,sceneTiming,captionMusicCues,sceneBodyWords};')();
const scenes=['الصبر طريق النجاح','كمّل خطوة بخطوة وما تحبسش','راك أقرب مما تظن اليوم'];
const timing=api.sceneTiming(scenes,18.257,.3);
ok(Math.abs(timing.total-18.957)<.001,'video clock follows 18.257s sample + tail '+timing.total);
ok(timing.durations[1]>timing.durations[0],'more written words get more time');
ok(Math.abs(timing.starts[1]-(timing.durations[0]-.3))<1e-9,'scene starts use real crossfade clock, no drift');
const cues=api.captionMusicCues(scenes,timing);
ok(cues[0].t===0&&cues.some(c=>Math.abs(c.t-timing.starts[1])<1e-9),'music cues land on scene starts');
ok(cues.every((c,i)=>i===0||c.t-cues[i-1].t>=.4),'cues sparse, not a metronome on every syllable');
const noVoice=api.sceneTiming(scenes,0,.3);
ok(noVoice.total===9.9&&noVoice.durations.every(d=>d===3.5),'no voice keeps familiar timing');
// Strong sample-like voice: music must sit far under it, waveform only level-trimmed.
const sr=48000,music=new Float32Array(sr*3).fill(.3),voice=new Float32Array(sr*3);
for(let i=sr;i<sr*2;i++)voice[i]=.55*Math.sin(i/18);
const mixed=api.mixVoiceMusicPCM(music,voice,sr,3);
const rms=a=>Math.sqrt(a.reduce((s,v)=>s+v*v,0)/a.length);
const during=rms([...mixed.slice(sr*1.2,sr*1.8)]);
ok(during>.14&&during<.26,'commentary audible, music low under it rms='+during.toFixed(3));
let peak=0; for(const v of mixed)peak=Math.max(peak,Math.abs(v));
ok(peak<=.995,'mix does not hard clip');
ok(mixed[100]<.18,'music already low before first word');
// Quiet commentary is raised by mix gain only.
const quiet=new Float32Array(sr*2); for(let i=sr/2;i<sr*1.5;i++)quiet[i]=.04*Math.sin(i/18);
const qmix=api.mixVoiceMusicPCM(new Float32Array(sr*2),quiet,sr,2);
ok(rms([...qmix.slice(sr*.7,sr*1.3)])>.08,'quiet voice made audible by mix gain');
ok(!html.includes('voiceSampleBtn')&&!js.includes('useMustafaSample'),
  'failed sample-in-studio path not reintroduced, no clone claim');
ok(!fs.existsSync(path.join(root,'studio/voice-madindz.mp3')),
  'no duplicated sample asset in studio');
ok(html.includes('id="voiceScript"')&&js.includes('اقرأ نفس الكلمات المكتوبة قدامك'),
  'exact written words shown to read');
ok(js.includes('master.gain.value = hasVoice ? .46 : .68')&&js.includes('hasVoice ? 560 : 720'),
  'music lower and darker under commentary');
ok(js.includes('captionMusicCues(scenes || [], timing'),'plucks follow caption cues');
ok(explain.includes('master.gain.value = .11')&&explain.includes('lp.frequency.value = 620'),
  'explain music lower/darker too');
console.log('music voice sync OK',n,'checks');
