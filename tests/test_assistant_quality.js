const fs=require('fs'),assert=require('assert'),vm=require('vm');
const w=fs.readFileSync('_worker.js','utf8'),h=fs.readFileSync('index.html','utf8');
let n=0;const ok=(x,m)=>{assert(x,m);n++;};
ok(!w.includes('كونيكسيون نافيكاتور سيت'),'lexicon dump removed from prompt');
ok(!w.includes('علاش؟→والو')&&!w.includes('kifech ndir→ساهلة'),'canned few-shot removed');
ok(!w.includes('local-capabilities'),'no hardcoded capabilities reply');
ok(w.includes('حقائق قدراتك')&&w.includes('دون قالب محفوظ'),'capabilities facts, model phrasing');
ok(w.includes('localSafeText'),'safety fallback kept');
const ctx={};
vm.runInNewContext(w.slice(w.indexOf('function normalizeText'),w.indexOf('function fetchTimeout'))+
 w.slice(w.indexOf('const TECH_LEXICON'),w.indexOf('const SECURITY_HEADERS'))+
 '\nthis.bad=replyQualityBad;',ctx);
ok(ctx.bad('واحد شغال كونيكسيون نافيكاتور سيت ليان باج كونط مودباس ميزاجور تيليشارجي أنسطالي بلونطا بوغ روديماري','dz'),'owner gibberish screenshot detected');
ok(ctx.bad('حسناً فكرة عامة خطوات عامة للعمل: 1. تحقق من الأمان قبل ما تبدأ في أي مشروع تقني، تحقق أولاً إن الأجهزة آمنة. 2. اختيار الأدوات المناسبة لعملك اليومي.','fusha'),'generic template detected');
ok(ctx.bad('أمرك عندي فكرة ما لو تاني تخليك تعرف إني مش بس كيسخترش ولكن كيعملش هكا ثاني واش علاش بزاف درك خويا','fusha'),'fusha request with darija mix detected');
ok(ctx.bad('لاباس خويا، نقدر نعاونك تكتب إعلان لخدمتك، ولا نشرحلك أي موضوع خطوة بخطوة. قولّي واش حاب تبدا بيه درك ونكملو مع بعض.','fusha'),'darija reply banned in fusha mode');
ok(!ctx.bad('أستطيع مساعدتك في كتابة إعلان واضح لمنتجك، وشرح أي موضوع بالعربية الفصحى، وقراءة صورة ترفعها لاستخراج النص منها بدقة.','fusha'),'clean fusha passes');
ok(w.includes('gateChecked')&&w.includes('suppress = true'),'buffered prefix gate wired');
ok(w.includes('أعد من الصفر')&&w.includes('aiRun(env, TEXT_MODEL'),'strong retry once');
ok(/\?v=[0-9a-f]{12}/.test(h),'cache bump');
console.log('assistant_quality '+n+'/'+n);
