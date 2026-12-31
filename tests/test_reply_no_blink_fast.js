/* Owner video 31 Dec: reply writing blinks («تغمز») and stays dim.
   Root: .skeleton pulse removed only on first streamed piece, so every
   non-streamed final answer (vision/local/JSON, error, stop) kept
   pulsing opacity .65<->.35 forever. Plus full innerHTML markdown
   rebuild every 70ms tick (node destruction = repaint flicker, O(n^2)). */
const fs = require('fs'); let n = 0, f = 0;
const ok = (c, m) => { n++; if (!c) { f++; console.log('FAIL', m); } };
const client = fs.readFileSync('madindz.js', 'utf8');
const css = fs.readFileSync('madindz.css', 'utf8');

// Skeleton off on every exit path, not only streaming.
ok(client.includes("wait.classList.remove('skeleton');setMsgText(wait._txt,answer,true)"),
  'JSON/vision answer clears skeleton before display');
ok(client.includes("}finally{clearTimeout(timer);cancelTurnstileWait();wait.classList.remove('skeleton');"),
  'finally clears skeleton (error/stop/empty)');
ok((client.match(/classList\.remove\('skeleton'\)/g) || []).length >= 3,
  'skeleton removed in stream + JSON + finally');
// No blank flicker between status and first token.
ok(!client.includes("let buf='';setMsgText(wait._txt,'',true)"),
  'no blank clear before stream');
// Incremental stable-prefix stream render.
ok(client.includes('function setStreamText') && client.includes('lastIndexOf'),
  'stable-prefix stream renderer exists');
ok(client.includes("setStreamText(wait._txt,answer.replace"),
  'stream tick uses incremental renderer');
ok(!/setTimeout\(\(\)=>\{wait\._renderPending=false;setMsgText\(wait\._txt,answer/.test(client),
  'stream tick no longer full-rebuilds');
// CSS: finished reply full opacity, gentle status pulse, instant follow.
ok(css.includes('.msg .txt{opacity:1;animation:none}'),
  'finished reply never animated/dim');
ok(css.includes('.speaking main{scroll-behavior:auto}'),
  'instant scroll-follow while answering');
ok(css.includes('#chat{overflow-anchor:none}'), 'no scroll-anchor fighting');
ok(css.includes('.skeleton,.msg:last-child{content-visibility:visible}'),
  'live bubble exempt from size guessing');

eval(client.slice(client.indexOf('function mdHtml'), client.indexOf('function decorateCodeBlocks')));
// Organisation preserved: final full render headings/lists/links intact.
const html = mdHtml('# عنوان\n\n- واحد\n- اثنان\n\n[رابط](https://madindz.eu.org/)');
ok(html.includes('<h2') && html.includes('<ul') && html.includes('href="https://madindz.eu.org/"'),
  'organised reply structure intact');
// Speed: incremental tail work vs full rebuild on a long reply.
const long = Array.from({ length: 60 }, (_, i) => '## قسم ' + i + '\n\n' + 'كلمة '.repeat(60)).join('\n\n');
let t0 = Date.now(); for (let i = 0; i < 50; i++) mdHtml(long);
const fullMs = Date.now() - t0;
const tail = long.slice(long.lastIndexOf('\n\n')+2);
t0 = Date.now(); for (let i = 0; i < 50; i++) mdHtml(tail);
const tailMs = Date.now() - t0;
console.log(`render bench full=${fullMs}ms tail=${tailMs}ms (50 ticks, ${long.length} chars)`);
ok(tailMs < fullMs, 'incremental tail cheaper than full rebuild');
console.log(`reply_no_blink_fast ${n - f}/${n}`); process.exit(f ? 1 : 0);
