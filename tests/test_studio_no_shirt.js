const fs=require('fs'),path=require('path');
const js=fs.readFileSync(path.join(__dirname,'..','studio','studio.js'),'utf8');
let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m);}};
/* Owner 30 Dec 2026: drawn shirt removed for good; head and whole
   person appear complete in their own clothes, stadium behind. */
ok(!js.toLowerCase().includes('jersey'),'no jersey code anywhere');
ok(!js.includes('.kit')&&!js.includes('kit:'),'no kit/shirt data');
ok(!js.includes('destination-out'),'body never cut below the neck');
ok(js.includes('Person untouched')&&js.includes('own clothes'),'no-shirt rule encoded');
ok(js.includes('whole person kept in their own clothes'),'whole person layer kept');
ok(js.includes('appears complete'),'whole-person crop rule encoded');
ok(!js.includes('drawSelfieScarf')&&!js.includes('drawSelfieForeground'),'only strong background, nothing over person');
const slice=(a,b)=>js.slice(js.indexOf(a),js.indexOf(b));
const S=new Function(slice('/*selfie-start*/','/*selfie-end*/')+
  ';const brandIdentity={name:"@fan",show:true};'+
  slice('function cleanBrandName','function loadBrandIdentity')+
  slice('function drawBrandMark','/* Poster eye-catch')+
  ';return{SELFIE_TEAMS,drawSelfiePoster,selfieFaceCrop,selfiePrompt};')();
ok(Object.values(S.SELFIE_TEAMS).every(t=>!('kit' in t)),'teams carry colours only');
const fc=S.selfieFaceCrop(3000,4000,1020,1256,{x:.4,y:.12,w:.2,h:.15});
ok(fc.w>=3000*.66,'crop wide enough for whole person w='+Math.round(fc.w));
ok(S.selfiePrompt('usma','cinematic').includes('no drawn shirt'),'prompt says no drawn shirt');
const grad={addColorStop(){}};
for(const team of Object.keys(S.SELFIE_TEAMS)){
  const images=[],texts=[];
  const ctx={save(){},restore(){},scale(){},translate(){},rotate(){},clip(){},
    beginPath(){},moveTo(){},lineTo(){},quadraticCurveTo(){},closePath(){},
    fill(){},stroke(){},fillRect(){},strokeRect(){},rect(){},roundRect(){},
    arc(){},ellipse(){},drawImage(...a){images.push(a);},
    fillText(t){texts.push(String(t));},strokeText(t){texts.push(String(t));},
    measureText(t){return{width:String(t).length*20};},
    createLinearGradient(){return grad;},createRadialGradient(){return grad;}};
  S.drawSelfiePoster({width:1080,height:1920,getContext:()=>ctx},
    {naturalWidth:1200,naturalHeight:1600},team,'cinematic',
    {x:.4,y:.12,w:.2,h:.15});
  ok(images.length===1,team+' real photo drawn once, complete');
  ok(texts.includes(S.SELFIE_TEAMS[team].label),team+' name on poster');
  /* preview without photo: neutral silhouette, no shirt colours torso */
  const fills=[];
  const ctx2={...ctx,fill(){fills.push(this.fillStyle);},
    fillRect(){fills.push(this.fillStyle);},drawImage(){}};
  S.drawSelfiePoster({width:1080,height:1920,getContext:()=>ctx2},
    null,team,'cinematic');
  ok(fills.length>50,team+' preview strong background+silhouette drawn');
}
console.log(`test_studio_no_shirt ${n-f}/${n}`);
process.exit(f?1:0);
