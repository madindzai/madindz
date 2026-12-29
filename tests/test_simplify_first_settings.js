// Simplification regression: one entry per intent on the first screen,
// heavy settings folded, every advanced option explained by its result.
const fs = require('fs');
let n = 0, f = 0;
const ok = (c, m) => { n++; if (!c) { f++; console.log('FAIL', m); } };
const read = x => fs.readFileSync(x, 'utf8');
const html = read('index.html'), css = read('madindz.css'),
  boot = read('boot.js'), js = read('madindz.js'),
  pro = read('proactive.js'), extras = read('extras.js');

// --- First screen: hero + four icon+word chips + composer, nothing competing
const first = html.slice(html.indexOf('id="hero"'), html.indexOf('id="msgs"'));
ok((first.match(/data-q=/g) || []).length === 4, 'exactly four intent chips');
ok((first.match(/<button/g) || []).length === 5 && first.includes('id="ctx" hidden'),
   'only chips plus the hidden resume button before messages');
for (const dead of ['moreIdeas', 'أفكار أخرى', 'categoryRail', 'ocStart',
                    'todayLink', 'followIcons', 'oneClick'])
  ok(!first.includes(dead), 'competing entry gone: ' + dead);
ok(!js.includes('moreIdeas') && !js.includes('categoryRail'),
   'no dead wiring for removed entries');
ok(css.includes('main:has(>#msgs:empty){justify-content:safe center}'),
   'first screen centred as one group, no void in the middle');
ok(css.includes('.btnLbl,.composer .btnLbl{display:block!important'),
   'icon+word on phones, labels never hidden');
ok(!css.includes('.moreIdeas{display:none!important}') &&
   !css.includes('.proChoices{display:none}'),
   'no CSS-hidden dead entries left behind');

// --- Proactive welcome: resume only, never a competing choice card
ok(!pro.includes('data-pro-path'), 'welcome renders no competing choices');
ok(pro.includes('only a resume offer'), 'welcome is resume-only by contract');
{
  // Behaviour: run welcome() with no saved service -> no bubble, chips stay.
  const seg = pro.slice(pro.indexOf('let welcomed=false;'),
                        pro.indexOf('\nfunction detect(q){'));
  const mk = () => ({ style: {}, children: [], classList: { add() {} },
    querySelector: () => null, querySelectorAll: () => [] });
  const els = { hero: mk(), chips: mk(), msgs: mk(), inp: mk() };
  els.hero.style.display = 'none'; els.chips.style.display = 'none';
  let bubbles = 0;
  const api = new Function('$', 'msgs', 'inp', 'bubble', 'esc', 'userSay',
    'startPlan', 'serviceMemory', 'forgetServiceMemory', 'scroll', 'window',
    seg + ';return{welcome};')(
    id => els[id] || null, els.msgs, els.inp,
    () => { bubbles++; return mk(); }, s => s, () => {}, () => {},
    () => null, async () => {}, () => {}, {});
  api.welcome(true);
  ok(bubbles === 0, 'no saved service: welcome adds no card');
  ok(els.chips.style.display === '' && els.hero.style.display === '',
     'chips stay visible as the one entry');
}

// --- Settings: advanced folded for everyone, never auto-revealed
ok(html.includes('<details class="advancedSettings" id="advancedSettings">') &&
   !html.includes('id="advancedSettings" open'),
   'advanced folded and closed by default');
ok(!boot.includes('uses()>=7') && !boot.includes('madindz-uses'),
   'nothing auto-reveals after N messages');
ok(!html.includes('registerGuide'), 'no register nag');
for (const sub of ['تُحسَّن صياغة طلبك قبل النتيجة',
                   'يُجهِّز فقط، وكل إجراء خارجي بموافقتك',
                   'تنتقل فكرتك معك بين المحادثة والأدوات',
                   'لا يُحفظ شيء دون موافقتك'])
  ok(html.includes(sub), 'option explained by result: ' + sub);
ok(!html.includes('التمرير والدعم المتبادل'), 'extra advanced heading gone');

// --- Voice sample + speeds folded; memory/dashboard/transfer folded
ok(html.includes('<details class="settingsFold" id="voiceSampleFold"><summary>صوت مصطفى</summary>') &&
   html.indexOf('voiceSampleFold') < html.indexOf('data-voice-rate='),
   'voice sample and speeds behind one fold');
ok((extras.match(/<details class="settingsFold" data-settings-extra=/g) || []).length === 3,
   'memories, dashboard and transfer each folded');
ok(extras.includes('id="memLoad" data-feature="memory" hidden') &&
   extras.includes("$('memLoad').onclick=loadMems;loadMems();"),
   'memories load automatically, no manual load button');
ok(!extras.includes('data-settings-extra="memory">\n <p class="panel'),
   'memory card lives inside its fold, not beside it');

// --- Guide: short lines + legal links, charter folded, no button wall
const guide = html.slice(html.indexOf('id="panelGuide"'),
                         html.indexOf('id="extrasAccountSlot"'));
ok(!guide.includes('guideButtons'), 'no per-button explanation wall');
ok(guide.includes('<details class="settingsFold"><summary>🛡 ميثاق الأمان</summary>'),
   'safety charter folded inside the guide');
ok(guide.includes('href="/terms"') && guide.includes('href="/privacy"') &&
   guide.includes('href="/data-deletion"'), 'legal links kept');
ok((guide.match(/<li>/g) || []).length === 6, 'charter points kept, folded');

// --- Bridge honesty unchanged
ok(/id="settingsTabBridge"[^>]*data-bridge-only hidden/.test(html) &&
   html.includes('المساعد الآلي في جهازك') && /var b=false/.test(boot),
   'remote bridge stays locked and honestly named');

console.log(`simplify_first_settings ${n - f}/${n}`);
process.exit(f ? 1 : 0);
