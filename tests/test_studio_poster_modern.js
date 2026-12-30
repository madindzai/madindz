const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','studio');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const css=fs.readFileSync(path.join(root,'studio.css'),'utf8');
const js=fs.readFileSync(path.join(root,'studio.js'),'utf8');
let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m);}};
const slice=(a,b)=>js.slice(js.indexOf(a),js.indexOf(b));
ok(!/id="selfieCanvas"[^>]*hidden/.test(html),'live preview visible before photo');
ok(html.indexOf('id="selfieCanvas"')<html.indexOf('id="selfieFile"'),'preview above shoot button');
ok(html.includes('class="selfieRetake" for="selfieFile"'),'retake one tap');
ok((html.match(/class="(selected )?tc-\w+" data-selfie-team=/g)||[]).length===7,'seven team tiles carry team colour');
ok(css.includes('grid-template-columns:repeat(4,1fr)')&&css.includes('min-height:96px'),'large team tiles');
ok(css.includes('clip-path:polygon(30% 0,70% 0,100% 18%'),'jersey-shaped team icon');
ok(css.includes('outline:3px solid var(--c1'),'selection ring in team colour');
ok(css.includes('width:min(420px,92vw)'),'large result preview');
ok(css.includes('.selfieActions{')&&css.includes('position:sticky'),'sticky result actions');
const S=new Function(slice('/*selfie-start*/','/*selfie-end*/')+
  ';const brandIdentity={name:"@fan",show:true};'+
  slice('function cleanBrandName','function loadBrandIdentity')+
  slice('function drawBrandMark','/* Poster eye-catch')+
  ';return{SELFIE_TEAMS,drawSelfiePoster};')();
function mock(){const texts=[],images=[];const grad={addColorStop(){}};
  const ctx={save(){},restore(){},scale(){},translate(){},rotate(){},clip(){},
    beginPath(){},moveTo(){},lineTo(){},quadraticCurveTo(){},closePath(){},
    fill(){},stroke(){},fillRect(){},strokeRect(){},rect(){},roundRect(){},arc(){},ellipse(){},
    drawImage(...a){images.push(a);},
    fillText(t){texts.push(String(t));},strokeText(t){texts.push(String(t));},
    measureText(t){return{width:String(t).length*20};},
    createLinearGradient(){return grad;},createRadialGradient(){return grad;}};
  return{texts,images,ctx};}
for(const team of Object.keys(S.SELFIE_TEAMS)){
  const m=mock();
  S.drawSelfiePoster({width:1080,height:1920,getContext:()=>m.ctx},null,team,'fire');
  ok(m.images.length===0,team+' preview silhouette, no photo needed');
  ok(m.texts.filter(t=>t===S.SELFIE_TEAMS[team].label).length>=3,team+' name huge behind + top + plate');
}
{const m=mock();
 S.drawSelfiePoster({width:1080,height:1920,getContext:()=>m.ctx},
   {naturalWidth:1200,naturalHeight:1600},'mouloudia','cinematic');
 ok(m.images.length===1,'real photo still drawn once, face untouched');
 ok(!m.texts.some(t=>t.includes('MADINDZ')),'no MADINDZ word');}
ok(js.includes('function selfiePreview()')&&js.includes('else selfiePreview()'),'team/style change updates preview');
ok(js.includes('selfiePreview();\nconst _sd='),'preview drawn on first load');
ok(!js.includes('Poster frame in identity gradient')&&js.includes('Modern bottom name plate'),'no gradient frame, modern plate');
console.log(`test_studio_poster_modern ${n-f}/${n}`);
process.exit(f?1:0);
