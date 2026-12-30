// DOM order + hidden-content guard.
// Closed sheets are programmatically hidden (hidden + inert +
// aria-hidden), transient notes carry no text in the page source,
// and every stylesheet honors [hidden] so no CSS display rule can
// resurrect closed content for eyes, search engines or screen readers.
const fs = require('fs');
let n = 0;
const ok = (c, m) => { n++; if (!c) { console.error('FAIL', m); process.exit(1); } };
const r = f => fs.readFileSync(f, 'utf8');

const html = r('index.html');
// Element order: header, main, composer, sheets, bottom nav.
const pos = s => html.indexOf(s);
ok(pos('<header') < pos('<main') && pos('<main') < pos('class="composer'),
   'header > main > composer order');
ok(pos('class="composer') < pos('id="sheetSettings"') &&
   pos('id="sheetSettings"') < pos('class="passbar'),
   'sheets after composer, before bottom nav');
// Closed sheets start hidden, inert and aria-hidden.
for (const id of ['sheetStudio', 'sheetPlatform', 'sheetSettings'])
  ok(new RegExp('id="' + id + '" hidden inert aria-hidden="true"').test(html),
     id + ' closed = hidden+inert+aria-hidden');
// Transient wipe note: empty in source, text set only when shown.
ok(html.includes('id="clearedNote" hidden></div>'), 'clearedNote empty in DOM source');
ok(!html.includes('تمسحت الذاكرة'), 'no stale wipe text in page source');
const js = r('madindz.js');
ok(js.includes("$('clearedNote')") &&
   js.includes('تم مسح الذاكرة') && js.includes('tech.madindz.eu.org'),
   'wipe note text set on show, honest about tech subdomain storage');
// Sheet lifecycle: open unhides before showing, close re-hides.
ok(js.includes('el.hidden=false') && js.includes('if(openId!==id)el.hidden=true'),
   'renderSheets hidden lifecycle');
ok(r('extras.js').includes("sheet.hidden=true"), 'chats sheet created hidden');
// Every stylesheet honors [hidden] globally.
for (const f of ['madindz.css', 'tech.css', 'today.css', 'pages.css',
                 '404.css', 'resilience.css', 'studio/studio.css', 'studio/404.css'])
  ok(/(^|[}\n])\[hidden\]\{display:none!important\}/.test(r(f)),
     f + ' global [hidden] rule');
ok(r('poster/index.html').includes('[hidden]{display:none!important}'),
   'poster inline [hidden] rule');
// Hidden result regions stay hidden until they hold a result.
ok(r('tech.html').includes('id="techAnswer" aria-busy="false" hidden') && !r('tech.html').includes('aria-live="polite"'),
   'tech answer hidden until result, streaming is not a live region');
ok(r('today.html').includes('id="result" hidden'), 'today result hidden until result');
ok(r('poster/index.html').includes('id="techHandoff" hidden'),
   'poster handoff hidden until present');
console.log('test_dom_hidden_order', n + '/' + n);
