const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','studio');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const js=fs.readFileSync(path.join(root,'studio.js'),'utf8');
let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m);}};
ok(html.includes('class="selected" data-selfie-style="cinematic"'),'cinematic stadium is default');
ok(js.includes('style: "cinematic"'),'state starts cinematic');
for(const s of ['drawSelfieStadium','Floodlight banks','Tiered stands','Perspective pitch','Team haze'])
  ok(js.includes(s),'stadium layer '+s);
const slice=(a,b)=>js.slice(js.indexOf(a),js.indexOf(b));
const S=new Function(slice('/*selfie-start*/','/*selfie-end*/')+
  ';const brandIdentity={name:"@fan",show:true};'+
  slice('function cleanBrandName','function loadBrandIdentity')+
  slice('function drawBrandMark','/* Poster eye-catch')+
  ';return{drawSelfiePoster};')();
let arcs=0,rects=0,texts=[];
const grad={addColorStop(){}};
const ctx={save(){},restore(){},scale(){},translate(){},rotate(){},clip(){},
  beginPath(){},moveTo(){},lineTo(){},quadraticCurveTo(){},closePath(){},
  fill(){},stroke(){},fillRect(){rects++;},strokeRect(){},rect(){},roundRect(){},
  arc(){arcs++;},ellipse(){arcs++;},drawImage(){},
  fillText(t){texts.push(String(t));},strokeText(t){texts.push(String(t));},
  measureText(t){return{width:String(t).length*20};},
  createLinearGradient(){return grad;},createRadialGradient(){return grad;}};
S.drawSelfiePoster({width:1080,height:1920,getContext:()=>ctx},null,'usma','cinematic');
ok(arcs>2200,'crowd floodlights and embers drawn: '+arcs);
ok(rects>40,'stands banners pitch drawn: '+rects);
ok(texts.filter(t=>t==='اتحاد العاصمة').length>=3,'team typography present');
ok(html.includes('id="selfieTs"'),'selfie turnstile host present');
ok(js.includes('selfieTurnstileToken')&&js.includes('turnstile: token'),'bg request sends token');
ok(js.includes('bgTried'),'cinematic bg auto once');
const worker=fs.readFileSync(path.join(__dirname,'..','_worker.js'),'utf8');
ok(worker.includes('studio-bg-cache')&&worker.includes('max-age=604800'),'bg cached one week');
ok(worker.includes('width: 768, height: 1344'),'vertical stadium generated');
console.log(`test_studio_cinematic_example ${n-f}/${n}`);
process.exit(f?1:0);
