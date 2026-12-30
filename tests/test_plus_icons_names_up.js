/* Owner 2026-12-31: + menu icons only; on + press names cascade
   upward one after another, then all writing erases, clean. */
const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),r=f=>fs.readFileSync(path.join(root,f),'utf8');
let n=0;const ok=(c,m)=>{assert(c,m);n++};
const html=r('index.html'),css=r('madindz.css'),boot=r('boot.js');
const menu=html.slice(html.indexOf('id="composerMenu"'),html.indexOf('id="turnstileBox"'));
// Every action is an icon; report is no longer bare writing.
for(const id of ['attach','reportBtn','deepBtn','mic']){
  const seg=menu.slice(menu.indexOf('id="'+id+'"'),menu.indexOf('</button>',menu.indexOf('id="'+id+'"')));
  ok(seg.includes('class="icSvg"'),id+' has icon');
  ok(seg.includes('class="btnLbl"')||seg.includes('id="micLbl"'),id+' name kept for cascade/aria');
}
ok(menu.includes('aria-label="بلّغ بصورة"'),'report aria name');
ok(!menu.includes('id="reportBtn">بلّغ</button>'),'report bare writing gone');
// Icons only at rest: circles, labels floating + invisible.
ok(css.includes('.composerMenu .tool.labeled{flex:0 0 48px;height:48px'),'icon circles 48');
ok(css.includes('border-radius:50%;position:relative;display:grid;place-items:center}'),'round icon buttons');
ok(css.includes('.composerMenu .btnLbl{position:absolute;left:50%;bottom:calc(100% + 9px)'),'names float above icons');
ok(css.includes('opacity:0;pointer-events:none'),'writing erased at rest');
ok(!css.includes('content:" ✓"'),'deep check writing gone');
// Names cascade upward staggered, then erase.
ok(css.includes('@keyframes mdzNameUp'),'upward cascade keyframes');
ok(css.includes('100%{opacity:0;transform:translate(-50%,-10px)}'),'names rise and erase');
const delays=[0,...['#reportBtn','#deepBtn','#mic'].map(id=>{
  const m=css.match(new RegExp('\\.composerMenu '+id+'\\{--d:([0-9.]+)s\\}'));
  assert(m,id+' delay');return parseFloat(m[1]);})];
ok(delays.every((d,i)=>i===0||d>delays[i-1]),'names stagger one after another: '+delays.join(','));
ok(boot.includes("m.classList.add('names')")&&boot.includes('2300'),'press + starts cascade, timer erases');
ok(boot.includes("m.classList.remove('names')"),'close erases names');
// State stays honest without permanent writing.
ok(css.includes('.composerMenu #mic.live .btnLbl{opacity:1'),'mic live status name stays');
ok(css.includes('.composerMenu .tool:focus-visible .btnLbl'),'focus shows name');
ok(css.includes('html.lite .composerMenu.names .btnLbl{opacity:1'),'lite phones still see names');
ok(css.includes('@media (prefers-reduced-motion:reduce){.composerMenu.names .btnLbl{animation:none;opacity:1'),'reduced motion names static then erased');

// Behaviour: press + -> names on; timer -> erased; press again -> back.
{
  const vm=require('vm');
  const start=boot.indexOf("(function(){var b=document.getElementById('plusBtn')");
  const seg=boot.slice(start,boot.indexOf('\n\n',start));
  const mk=()=>{const c=new Set();return{hidden:true,attrs:{},listeners:{},offsetWidth:222,
    classList:{add:x=>c.add(x),remove:x=>c.delete(x),contains:x=>c.has(x)},
    setAttribute(k,v){this.attrs[k]=String(v)},
    addEventListener(e,f){this.listeners[e]=f},focus(){}}};
  const b=mk(),m=mk();let timer=null;
  const sb={document:{getElementById:id=>id==='plusBtn'?b:m,addEventListener(){}}, 
    setTimeout:(f,ms)=>{timer={f,ms};return 1},clearTimeout:()=>{timer=null}};
  vm.createContext(sb);vm.runInContext(seg,sb);
  b.listeners.click();
  ok(m.hidden===false&&m.classList.contains('names'),'press + opens icons with names cascading');
  ok(b.attrs['aria-expanded']==='true','expanded true');
  ok(timer&&timer.ms===2300,'erase timer armed');
  timer.f();
  ok(!m.classList.contains('names')&&m.hidden===false,'writing erased, icons stay clean');
  b.listeners.click();
  ok(m.hidden===true&&!m.classList.contains('names'),'press + again closes clean');
}
console.log('test_plus_icons_names_up: '+n+' checks passed');
