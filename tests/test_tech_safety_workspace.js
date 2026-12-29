/* تقني simple guard (owner 29 Dec 2026 screenshots: «تكرير موافقة
   وتعقيد… نخمو خصوصية الناس مشي نعقدو استخدام»).
   One approval only: no checkbox, no confirm box, no log, no
   control workspace, no step repetition. Real stop kept. */
const fs = require('fs');
let n = 0, f = 0;
const ok = (c, m) => { n++; if (!c) { f++; console.log('FAIL', m); } };
const h = fs.readFileSync('tech.html', 'utf8'),
      c = fs.readFileSync('tech.css', 'utf8'),
      j = fs.readFileSync('tech.js', 'utf8');
for (const gone of ['techAgree','techConfirm','techLog','techControl','techPlan','techBar','techCurrent','مساحة التحكم','قريت الخطة','تأكيد صريح','سجل المهمة','الخطوة ١ من ٣'])
  ok(!h.includes(gone) && !j.includes(gone), 'removed: ' + gone);
ok((h.match(/id="techApprove"/g) || []).length === 1 &&
   (h.match(/>نوافق</g) || []).length === 1, 'exactly one approval button');
ok(h.includes('الموافقة على النتيجة برك — التنفيذ على الجهاز ما زال مقفول'), 'one honest line');
ok(h.includes('id="techStop"') && j.includes('AbortController') &&
   j.includes("e.name==='AbortError'"), 'real stop kept, no retry after stop');
ok(h.includes('النص يبقى عندك حتى تبعثو'), 'privacy one simple line');
ok(!h.includes('koudrimustapha'), 'owner private');
ok(/\/tech\.css\?v=[0-9a-f]{12}/.test(h) && /\/tech\.js\?v=[0-9a-f]{12}/.test(h), 'cache bumped');
ok(!c.includes('.techControl') && !c.includes('.techPlan') && !c.includes('.techAgree'), 'dead styles removed');
const code = j.replace(/\/\*[\s\S]*?\*\//g, '');
ok(!code.includes('/api/bridge') && j.includes("persona:'tech'"), 'no execution API');
console.log(`tech_simple_approval ${n - f}/${n}`);
process.exit(f ? 1 : 0);
