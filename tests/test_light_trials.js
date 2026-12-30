/* Light daily trials (owner 30 Dec): simple Algerian Darija requests,
   light typos, mixing, one-letter follow-up, ordinary question,
   small goal — as-is. Measured 11/12 before: «راني حاب titre قصير»
   and «نحب نص قصير» fell to chat (want-verb + deliverable noun
   was not a writing request). */
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..');
const w = fs.readFileSync(path.join(root, '_worker.js'), 'utf8');
function ex(a, b) { const i = w.indexOf(a), j = w.indexOf(b, i);
  assert(i >= 0 && j > i, 'extract ' + a); return w.slice(i, j); }
const api = new Function(
  'const platformIntent=()=>false,detectTools=()=>[],' +
  'autopilotPlan=()=>({action:"answer"}),' +
  'SENSITIVE_RE=/كلمة السر|password|otp/i;' +
  ex('function normalizeText', 'function dynamicPrompt') +
  ex('function dynamicPrompt', '// Post-processing') +
  ex('function needsSearch', 'async function liveSearch') +
  ex('const TECH_LEXICON', 'const SECURITY_HEADERS') +
  ex('const AGENT_TOOLS', '// Bridge light tools') +
  ';return { resolveSkill, followUpSkill };')();
let n = 0; const fails = [];
function skill(t, want) { n++; const got = api.resolveSkill(t);
  if (got !== want) fails.push(t + ' -> ' + got + ' (want ' + want + ')'); }
skill('سلام، واش راك اليوم؟', 'chat');
skill('اكتبلي رساله قصيره لصاحبي', 'write');
skill('لخصلي هاد الفقره', 'summarize');
skill('طرجم هذي للفرنسيه', 'translate');
skill('اشرحلي واش معناها الصدقه', 'explain');
skill('راني حاب titre قصير', 'write');
skill('راني حاب عنوان قصير', 'write');
skill('نحب نص قصير', 'write');
skill('merci خويا، لخصلي هذي', 'summarize');
skill('نظمني نهاري غدوه', 'chat');
skill('صححلي هاد الجمله', 'write');
skill('ديرلي قائمه تسوق للدار', 'chat');
skill('حاب رسالة قصيرة لصاحبي', 'write');
skill('بغيت إعلان صغير', 'write');
/* One-letter follow-up inherits, no context asks (null) */
const hist = t => [{ role: 'user', content: 'اكتبلي إعلان قصير على محل قهوة' },
  { role: 'assistant', content: 'إعلان' }, { role: 'user', content: t }];
for (const t of ['؟', 'زيد', 'نفسها بالفرنسية']) { n++;
  if (api.followUpSkill(t, hist(t)) !== 'write')
    fails.push('followup ' + t + ' -> ' + api.followUpSkill(t, hist(t))); }
n++; if (api.followUpSkill('؟', []) !== null) fails.push('one char no context');
if (fails.length) { console.error('FAIL ' + fails.join('\n')); process.exit(1); }
console.log('test_light_trials ' + n + '/' + n);
