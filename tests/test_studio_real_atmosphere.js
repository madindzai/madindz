const fs=require('fs'),path=require('path');
const js=fs.readFileSync(path.join(__dirname,'..','studio','studio.js'),'utf8');
const worker=fs.readFileSync(path.join(__dirname,'..','_worker.js'),'utf8');
let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m);}};
for(const s of ['drawSelfieAtmosphere','tifo mosaic','scarf wave','flare smoke','Only the strong'])
  ok(js.includes(s),'layer '+s);
ok(!js.includes('drawSelfieScarf')&&!js.includes('drawSelfieForeground'),'nothing drawn over the person, background only');
ok(js.includes('No copied photo, no text, no official crest'),'original abstraction honest');
const slice=(a,b)=>js.slice(js.indexOf(a),js.indexOf(b));
const S=new Function(slice('/*selfie-start*/','/*selfie-end*/')+
  ';const brandIdentity={name:"@fan",show:true};'+
  slice('function cleanBrandName','function loadBrandIdentity')+
  slice('function drawBrandMark','/* Poster eye-catch')+
  ';return{drawSelfiePoster,selfiePrompt};')();
let arcs=0,rects=0,texts=[];
const grad={addColorStop(){}};
const ctx={save(){},restore(){},scale(){},translate(){},rotate(){},clip(){},
  beginPath(){},moveTo(){},lineTo(){},quadraticCurveTo(){},closePath(){},
  fill(){},stroke(){},fillRect(){rects++;},strokeRect(){},rect(){rects++;},roundRect(){},
  arc(){arcs++;},ellipse(){arcs++;},drawImage(){},
  fillText(t){texts.push(String(t));},strokeText(t){texts.push(String(t));},
  measureText(t){return{width:String(t).length*20};},
  createLinearGradient(){return grad;},createRadialGradient(){return grad;}};
for(const team of ['national','mouloudia','usma','crb','ess','jsk','harrach']){
  arcs=0;rects=0;texts=[];
  S.drawSelfiePoster({width:1080,height:1920,getContext:()=>ctx},null,team,'cinematic');
  ok(arcs>2300,team+' atmosphere drawn arcs='+arcs);
  ok(rects>300,team+' tifo/scarf/confetti rects='+rects);
}
ok(S.selfiePrompt('harrach','cinematic').includes('tifo mosaic'),'internal prompt tifo');
ok(worker.includes('distant crowd holding scarves overhead'),'bg prompt scarves');
ok(worker.includes('geometric tifo mosaic'),'bg prompt tifo');
ok(worker.includes('empty dark negative space'),'bg prompt centre for person');
ok(worker.includes('no close faces'),'bg prompt no close faces');
ok(worker.includes('style + "-v3"'),'bg cache v3 fresh generation');
ok(!worker.includes('empty football stadium bowl'),'old empty-bowl contradiction gone');
ok(!js.includes('fillRect(0, 826'),'old flat side banners deleted from roots');
console.log(`test_studio_real_atmosphere ${n-f}/${n}`);
process.exit(f?1:0);
