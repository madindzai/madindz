/* Visitors hung on «وصل طلبك…» for a very long time then got a
   retry message, while the owner's warm phone answered normally.
   Root causes stacked: a stalled first provider ate 60s before any
   fallback, quality-held replies emitted nothing (client idle timer
   killed them), no heartbeat during hold/retry, and the Turnstile
   wait ate the client's single 90s abort budget. */
const fs = require('fs');
const assert = require('assert');
const worker = fs.readFileSync(__dirname + '/../_worker.js', 'utf8');
const main = fs.readFileSync(__dirname + '/../madindz.js', 'utf8');
let n = 0;
const ok = (c, name) => { assert(c, name); n++; };

/* Behavioural: extract the two helpers and run them. */
const start = worker.indexOf('async function fetchFirstByte');
const end = worker.indexOf('/* One shared deadline budget');
assert(start > 0 && end > start, 'helpers found');
eval(worker.slice(start, end));

(async () => {
  /* First-byte: headers fast, body slow -> body must NOT be cut. */
  const slowBody = new ReadableStream({
    start(c) {
      setTimeout(() => { c.enqueue(new TextEncoder().encode('late')); c.close(); }, 120);
    },
  });
  global.fetch = async () => new Response(slowBody, { status: 200 });
  const res = await fetchFirstByte('https://x.test/', {}, 30);
  ok(res.ok, 'fast headers pass');
  ok((await res.text()) === 'late', 'slow body survives first-byte timer');

  /* First-byte: stalled headers -> abort quickly, fallback can run. */
  global.fetch = (url, opts) => new Promise((_, rej) => {
    opts.signal.addEventListener('abort', () => rej(opts.signal.reason), { once: true });
  });
  const t0 = Date.now();
  await assert.rejects(fetchFirstByte('https://x.test/', {}, 40),
    /first_byte_timeout/);
  n++;
  ok(Date.now() - t0 < 1000, 'stalled provider cut fast');

  /* Idle guard: silent stream closes honestly instead of hanging. */
  const silent = new ReadableStream({ start() {} });
  const reader = idleGuardStream(silent, 40).getReader();
  const first = await reader.read();
  ok(first.done === true, 'idle stream closes');

  /* Idle guard: live chunks pass through untouched. */
  const live = new ReadableStream({
    start(c) { c.enqueue(new TextEncoder().encode('a')); c.close(); },
  });
  const liveText = await new Response(idleGuardStream(live, 1000)).text();
  ok(liveText === 'a', 'live stream untouched');

  /* Wiring: every chat provider path is first-byte bounded. */
  ok(worker.includes('budget ? budget.cap(15000) : 15000'),
    'free providers + gemini first-byte 15s');
  ok(worker.includes('budget ? budget.cap(20000) : 20000'),
    'openrouter first-byte 20s');
  ok(!worker.includes('budget.cap(120000)'),
    'no 60/120s provider stall left');
  ok(worker.includes('ai_first_byte_timeout'),
    'workers stream creation first-byte bounded');
  ok(worker.includes('idleGuardStream(stream).pipeThrough(capture)'),
    'reply stream idle-guarded');
  ok(worker.includes('": ping\\n\\n"') && worker.includes('clearInterval(heartbeat)'),
    'heartbeat during hold/retry, cleared at flush end');
  ok(worker.includes('}, 5000);') && worker.includes('fetchTimeout(url, {}, 5000)'),
    'search capped 5s per provider before the model');

  /* Client: phase-based abort, fast token failure, visible box. */
  ok(main.includes('armReplyTimer'), 'reply timer arms at fetch start');
  ok(main.includes("if(!tok)throw new Error('http 403 turnstile');armReplyTimer();"),
    'empty token fails fast, no second silent wait');
  ok(main.includes("b.scrollIntoView({block:'center'"),
    'verification box scrolls into view');
  ok(main.includes('Date.now()-tsCachedAt<240000'),
    'prewarmed token survives typing a long message');

  console.log('test_visitor_hang ' + n + '/' + n);
})().catch(e => { console.error(e); process.exit(1); });
