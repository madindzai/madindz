// Plain-user clarity: no internal limits/terms on the ordinary face,
// bridge renamed, dead promises hidden.
const fs=require('fs');let fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('FAIL',m);}};
const read=f=>fs.readFileSync(f,'utf8');
const extras=read('extras.js'),index=read('index.html'),integ=read('integrated.js'),
 pro=read('proactive.js'),studio=read('studio/studio.js'),studioHtml=read('studio/index.html'),
 todayJs=read('today.js'),todayHtml=read('today.html'),tech=read('tech.html'),worker=read('_worker.js');
ok(!/Neuron|كتابات KV|حدود مجانية تقريبية/.test(extras),'no KV/Neuron limits in settings');
ok(index.includes('المساعد الآلي في جهازك'),'bridge renamed for ordinary user');
ok(!/>الجسر</.test(index),'old bridge name not visible');
ok(/bridgeDemo" hidden/.test(index),'dead bridge demo hidden');
ok(!pro.includes('وافق وانشر'),'no publish promise that only saves');
ok(studio.includes('lb.open = false')&&!studio.includes('lb.open = true'),'studio log never auto-opens');
ok(!todayJs.includes('راجع، وافق'),'no instruction burned into today image');
ok(!todayHtml.includes('publishBtn'),'dead publish button removed');
ok(/techKinds"[^>]*hidden/.test(tech)&&/techCanvas" hidden/.test(tech),'tech choices folded, one writing box');
ok(!worker.includes('تعذر جميع مزودي'),'no provider failure shown as assistant voice');
ok(!worker.includes('حصة الخلفية المجانية'),'no free-quota wording');
ok(studioHtml.includes('selfieShareRow" hidden'),'duplicate platform share hidden');
console.log(fail?fail+' failures':'PLAIN_USER_CLARITY_OK');process.exit(fail?1:0);
