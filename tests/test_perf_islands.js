const fs=require('fs'),vm=require('vm');let n=0,f=0;const ok=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const hybrid=fs.readFileSync('hybrid.js','utf8'),css=fs.readFileSync('resilience.css','utf8'),html=fs.readFileSync('index.html','utf8');
function run(opts={}){const links=[],listeners={},store=opts.store||{};const document={hidden:!!opts.hidden,head:{append:e=>links.push(e)},createElement:t=>({tag:t}),addEventListener:(t,fn)=>{(listeners[t]=listeners[t]||[]).push(fn)}};
const ctx={console,URL,Map,Set,Promise,Event:class{},document,location:{href:'https://madindz.eu.org/',hash:''},navigator:{connection:opts.conn||{}},localStorage:{getItem:k=>store[k]||null,...store},fetch:async()=>({ok:true,headers:{get:()=>''},clone(){return this}}),setTimeout,clearTimeout};ctx.self=ctx;ctx.window=ctx;ctx.requestIdleCallback=cb=>cb();
vm.createContext(ctx);vm.runInContext(hybrid,ctx);return{ctx,links,listeners,store}}
let r=run();ok(r.ctx.MDZHybrid.prefetchWing('https://studio.madindz.eu.org/')===1,'wing prefetch');ok(r.links[0].rel==='prefetch'&&r.links[0].href.includes('studio.'),'prefetch link');
ok(r.ctx.MDZHybrid.prefetchWing('https://studio.madindz.eu.org/')===0,'once only');ok(r.ctx.MDZHybrid.prefetchWing('https://evil.example/')===0,'allowlist only');
r=run({conn:{saveData:true}});ok(r.ctx.MDZHybrid.prefetchWing('https://poster.madindz.eu.org/')===0&&!r.links.length,'save-data blocks');
r=run({conn:{effectiveType:'2g'}});ok(!r.ctx.MDZHybrid.prefetchWing('https://poster.madindz.eu.org/'),'2g blocks');
r=run({hidden:true});ok(!r.ctx.MDZHybrid.prefetchWing('https://poster.madindz.eu.org/'),'hidden blocks');
r=run({store:{mdzWing:'https://studio.madindz.eu.org/'}});ok(r.links.some(l=>l.href.includes('studio.')),'predictive last wing idle');
r=run();const ev={target:{closest:()=>({href:'https://poster.madindz.eu.org/'})}};r.listeners.pointerover.forEach(fn=>fn(ev));ok(r.links.length===1,'intent hover prefetch');
r.listeners.click[0](ev);ok(r.ctx.localStorage.mdzWing.includes('poster.'),'click remembers locally');
ok(typeof r.ctx.MDZHybrid.yieldMain==='function','yield helper');
ok(!/idle\(async/.test(hybrid)&&!/loadExtras\(\).*loadProactive/s.test(hybrid.split('idle(')[1]||''),'no idle heavy islands');
ok(css.includes('.msg{content-visibility:auto'),'CLS island messages');
ok(/hybrid\.js\?v=[0-9a-f]{12}/.test(html)&&/resilience\.css\?v=[0-9a-f]{12}/.test(html)&&/boot\.js\?v=[0-9a-f]{12}/.test(html),'cache bump');
ok(!/react|next|vercel|langchain/i.test(hybrid),'no heavy framework');
console.log(`perf_islands ${n-f}/${n}`);process.exit(f?1:0);
