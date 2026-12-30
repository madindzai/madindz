/* Service completion: every service must feel finished in the user's hand.
   Retry works, incomplete answers say so with a continue action, local
   memories reach the assistant, attachments are honest, export/import meet,
   studio/today/poster/tech results complete visibly. */
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const main = read('madindz.js'), worker = read('_worker.js'),
  integrated = read('integrated.js'), extras = read('extras.js'),
  hybrid = read('hybrid.js'), index = read('index.html'),
  studio = read('studio/studio.js') + read('studio/explain.js'), today = read('today.js'),
  tech = read('tech.js'), notFound = read('404.html');
let n = 0; const ok = (c, m) => { assert(c, m); n++; };
// Retry / duplicate question no longer 400s
ok(main.includes("conversation[conversation.length-1].role==='user'&&window.__madindzLastShown"),
  'dup guard only when last role is user');
ok(main.includes("opts.addUser===false") && main.includes("conversation.push({role:'user',content:q})"),
  'retry pushes a user turn');
// Incomplete answer is labelled, with a continue action
ok(worker.includes('madindz_incomplete') && worker.includes('finishReason'),
  'worker reports truncation/unavailable');
ok(main.includes('wait.dataset.incomplete') && main.includes('توقف الرد هنا قبل اكتماله'),
  'client labels incomplete answer');
ok(main.includes("['أكمل'") && main.includes('أكمل من حيث توقف الرد السابق'),
  'continue action exists');
ok(!main.includes("['darija','بالدارجة']"), 'shortcut no longer promises darija');
// Local memories reach the assistant
ok(main.includes("localStorage.getItem('madindz-memories-local')") &&
   !main.includes('localMemory:[]'), 'client sends local memories');
ok(worker.includes('body.localMemory') && worker.includes('ذكريات وافق عليها المستخدم'),
  'worker injects approved memories');
// Attachments honest at selection
ok(index.includes('accept="image/*,.txt,.md,.csv'), 'accept only readable types');
ok(main.includes('بعض الملفات لا تُقرأ هنا بعد'), 'unreadable files refused with reason');
// Export and import meet
ok(integrated.includes('conversations:conv.length') && integrated.includes('memories:mems'),
  'export carries conversations and memories');
ok(extras.includes('d.conversation') && extras.includes('محادثة و'), 'import accepts export, counts result');
// Voice empty + lazy load retry
ok(integrated.includes('لم أسمع كلاماً واضحاً'), 'empty transcript speaks');
ok(hybrid.includes('delete P[k]'), 'lazy load can retry');
// Account state element exists; bridge honest with a next step
ok(index.includes('id="gmailState"'), 'account state visible');
ok(index.includes('لا يعمل بعد، وكل فعل بموافقتك وحدك') && index.includes('جرّب <a href="/tech">تقني</a>'),
  'bridge has a next step');
// Today photo visible in result
ok(today.includes("globalCompositeOperation='source-over'") &&
   !today.includes('destination-over'), 'today photo drawn visibly');
// Studio cancel unlocks; explain fallback has editable parts
ok(studio.includes('يمكنك البدء من جديد') && studio.includes('setRunning(false)'),
  'cancel unlocks studio');
ok(studio.includes('جزء 1') && studio.includes('جزء 3'), 'explain fallback parts named');
// Poster plan failure keeps user text
ok(integrated.includes("if(plan&&$('posterCaption'))"), 'failed plan keeps caption');
ok(!integrated.includes('المسودة واجدة') && integrated.includes('المسودة جاهزة داخل MADINDZ'), 'poster ready label fusha');
// Tech draft survives navigation; error status preserved
ok(tech.includes('madindz-tech-draft'), 'tech draft saved');
ok(tech.includes('he.status=r.status'), 'tech error status kept');
// 404 offers a way back
ok(notFound.includes('history.back()') && notFound.includes('الاستوديو'), '404 back + fusha names');
console.log('service_completion ' + n + '/' + n);
// System prompt: one clean short source, no contradictions or dead promises
const workerPrompt = worker;
ok(!workerPrompt.includes('خلاصة أولاً، ثم مثال، ثم خطوة واحدة'), 'no forced answer shape');
ok(!workerPrompt.includes('تنزيل PDF بنقرة') && !workerPrompt.includes('حرق الترجمة'),
  'no dead persona promises');
const skillsBlock = workerPrompt.split('const PERSONAS')[0];
ok(!skillsBlock.includes('Worker Secrets') && !skillsBlock.includes('عقد DAG'),
  'no internal terms in skill prompts');
ok(workerPrompt.includes('لغة الجواب تحددها آخر تعليمة لغة'), 'one language authority');
ok(!workerPrompt.includes('languageLine(userLang).trim()'), 'language line not duplicated');
console.log('prompt_clean +5');
