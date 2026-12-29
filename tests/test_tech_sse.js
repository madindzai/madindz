/* Tech answer SSE guard: browser test showed raw `data: {...}` because
   tech.js read delta/text/content while /api/chat streams
   choices[0].delta.content (and response), then fell back to raw text.
   Protocol bytes must never reach the answer; empty/malformed streams
   retry once with a fresh Turnstile token instead. */
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const ROOT = path.join(__dirname, '..');
const js = fs.readFileSync(path.join(ROOT, 'tech.js'), 'utf8');
const html = fs.readFileSync(path.join(ROOT, 'tech.html'), 'utf8');
let n = 0;
const ok = (c, name) => { assert(c, name); n++; };

const start = js.indexOf('function techPiece');
const end = js.indexOf('/* tech stream parser end */');
ok(start >= 0 && end > start, 'parser block present');
const { techPiece, techClean, techParseSse, techRead } = new Function(
  js.slice(start, end) + ';return {techPiece,techClean,techParseSse,techRead};')();

const sse = (...objs) => objs.map(o =>
  'data: ' + (typeof o === 'string' ? o : JSON.stringify(o)) + '\n\n').join('');

ok(techParseSse(sse(
  { choices: [{ delta: { content: 'الخطوة ' } }] },
  { choices: [{ delta: { content: 'الأولى.' } }] },
  '[DONE]')) === 'الخطوة الأولى.', 'choices delta content parsed clean');
ok(techParseSse(sse({ response: 'جواب ' }, { response: 'نظيف' })) === 'جواب نظيف',
  'response provider shape parsed');
ok(techParseSse(sse({ delta: 'أ' }, { delta: { content: 'ب' } },
  { choices: [{ message: { content: 'ج' } }] })) === 'أبج',
  'delta string/object and message shapes parsed');
ok(techPiece({ content: [{ text: 'أ' }, { content: 'ب' }] }) === 'أب',
  'content parts parsed');
ok(techParseSse('data: {"response":"سطر\\nثانٍ"}\r\n\r\ndata: [DONE]\r\n\r\n') ===
  'سطر\nثانٍ', 'CRLF stream parsed');
ok(techParseSse('data: {"response":\ndata: "متعدد"}\n\n') === 'متعدد',
  'multi-line data event joined');
ok(techParseSse('data: {broken json}\n\ndata: {"response":"بعد الخطأ"}\n\n') ===
  'بعد الخطأ', 'malformed event skipped, later text kept');
ok(techParseSse('data: {broken json}\n\ndata: [DONE]\n\n') === '',
  'malformed-only stream is empty, never raw');
ok(techClean('<think>سر</think>الجواب [Refresh]') === 'الجواب',
  'think and leaked token stripped');
ok(techClean('{"reply":"مغلف نظيف","bridge_command":{"action":"open_tech"}}') ===
  'مغلف نظيف', 'structured envelope unwrapped to reply only');

(async () => {
  const raw = sse({ choices: [{ delta: { content: 'نص عربي ' } }] },
    { choices: [{ delta: { content: 'مقسوم' } }] }, '[DONE]');
  const bytes = new TextEncoder().encode(raw);
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(bytes.slice(0, 17));       // split inside JSON
      controller.enqueue(bytes.slice(17, 61));      // split inside Arabic/JSON
      controller.enqueue(bytes.slice(61));
      controller.close();
    }
  });
  const seen = [];
  const out = await techRead(new Response(stream, {
    headers: { 'content-type': 'text/event-stream; charset=utf-8' }
  }), t => seen.push(t));
  ok(out === 'نص عربي مقسوم', 'chunk-split stream parsed clean');
  ok(seen.length > 0 && seen.every(t => !t.includes('data:') && !t.includes('{')),
    'progressive render never shows protocol bytes');

  ok(await techRead(new Response(JSON.stringify({ reply: 'JSON نظيف' }), {
    headers: { 'content-type': 'application/json' } })) === 'JSON نظيف',
    'non-SSE JSON reply parsed');
  ok(await techRead(new Response(sse({ response: 'SSE بلا نوع' }), {
    headers: { 'content-type': 'text/plain' } })) === 'SSE بلا نوع',
    'SSE body parsed even if content-type is wrong');
  ok(await techRead(new Response('data: {broken}\n\n', {
    headers: { 'content-type': 'text/event-stream' } })) === '',
    'broken stream returns empty for retry');

  ok(!js.includes('out.trim()||raw.trim()') && !js.includes('answerText.textContent=raw'),
    'no raw-response fallback to the answer');
  ok(js.includes('for(var attempt=0;attempt<2;attempt++)') &&
     js.includes("throw new Error('empty-answer')") &&
     js.includes('نعاودو المحاولة مرة وحدة'),
    'empty/unparseable answer retries exactly once');
  ok(js.includes('window.turnstile.reset(tsId)') &&
     js.includes('window.turnstile.execute(tsId)'),
    'retry gets a fresh Turnstile token');
  ok(/\/tech\.js\?v=[0-9a-f]{12}/.test(html), 'tech.js cache bumped');
  console.log(`tech_sse ${n}/${n}`);
})().catch(e => { console.error(e); process.exit(1); });
