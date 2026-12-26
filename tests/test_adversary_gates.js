const fs=require('fs'),assert=require('assert');let n=0;const ok=(c,m)=>{assert(c,m);n++};
const read=f=>fs.readFileSync(f,'utf8');
ok(read('.gitignore').includes('.deploy_key'),'deploy key ignored');
const ex=read('extras.js'),ig=read('integrated.js'),idx=read('index.html');
ok(!/IsmaelNeural|AminaNeural|صوت رجل جزائري|صوت مرا جزائرية/.test(ex+ig+idx),'no generic gender voices');
ok(!/speechSynthesis|voicePitch|voicePick|قراءة عامة بالمتصفح|browserSpeak/.test(ex),'generic browser reading removed');
ok(idx.includes('voice-madindz.mp3')&&idx.includes('صوت MADINDZ الثابت'),'fixed voice sample only');
for(const k of ['poster.publish','poster.orders','poster.schedule','poster.shop-page'])
 ok(new RegExp("'"+k.replace('.','\\.')+"':\\{state:'soon'").test(ig),k+' soon');
ok(ig.includes('btn.disabled=true; /* Poster routes absent'),'poster fail closed');
for(const f of ['index.html','extras.js','integrated.js'])ok(!read(f).includes('style="'),f+' no style attr');
ok(read('_headers').includes("style-src-attr 'none'"),'CSP style attr none');
const w=read('_worker.js');ok(w.includes('"/api/voice": handleTranscribe'),'voice alias');
ok(!w.includes('/api/poster/'),'poster routes absent honest');
ok(w.includes('url.pathname === "/api/auth/me"')&&w.includes('role: "guest"'),'guest fail-closed');
ok(w.includes('bridge_not_connected')&&w.includes('auth_not_connected'),'guard routes fail closed');
for(const k of ['auth.email','dashboard','bridge'])
 ok(new RegExp("'"+k.replace('.','\\.')+"':\\{state:'soon'").test(ig),k+' soon');
for(const f of ['README.md','CONTRACTS.md','wrangler.toml'])ok(/Worker الحي المسترجع|live Worker recovered/.test(read(f)),f+' worker contract');
console.log('adversary gates OK',n,'checks');

assert(!ig.includes('Poster / CloudDZ'),'Poster must not mix CloudDZ identity');
