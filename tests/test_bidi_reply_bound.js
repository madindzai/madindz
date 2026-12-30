/* Writing direction follows the text (owner 30 Dec): Arabic RTL,
   French/English LTR, in the composer and in every bubble.
   Reply wait is bounded: a lost Turnstile callback, hung attachment
   read or idle stream ends in the honest error/retry state instead
   of parking on «وصل طلبك…» forever. */
const fs = require('fs');
const assert = require('assert');
const src = fs.readFileSync(__dirname + '/../madindz.js', 'utf8');
const css = fs.readFileSync(__dirname + '/../madindz.css', 'utf8');
const html = fs.readFileSync(__dirname + '/../index.html', 'utf8');
let n = 0;
const ok = (c, name) => { assert(c, name); n++; };

/* Behavioural: textDir + syncInputDir + setMsgText direction. */
const start = src.indexOf('function textDir');
const end = src.indexOf('window.MADINDZMarkdown');
assert(start > 0 && end > start, 'direction block found');
const inp = { value: '', dir: '' };
let lang = 'ar';
const uiLang = () => lang;
const mdHtml = t => '<p>' + t + '</p>';
const window = {};
eval(src.slice(start, end));

ok(textDir('سلام، واش راك؟') === 'rtl', 'Arabic is RTL');
ok(textDir('Bonjour, comment ça va ?') === 'ltr', 'French is LTR');
ok(textDir('Hello, how are you?') === 'ltr', 'English is LTR');
ok(textDir('123 سلام') === 'rtl', 'digits do not decide, Arabic does');
ok(textDir('… Bonjour') === 'ltr', 'punctuation does not decide, Latin does');
ok(textDir('https://example.com سلام') === 'ltr', 'link-first text is LTR');
ok(textDir('') === '' && textDir('123 …') === '', 'no strong char keeps current dir');

inp.value = 'سلام'; syncInputDir();
ok(inp.dir === 'rtl', 'composer Arabic RTL');
inp.value = 'Bonjour'; syncInputDir();
ok(inp.dir === 'ltr', 'composer French LTR even in Arabic UI');
inp.value = ''; lang = 'fr'; syncInputDir();
ok(inp.dir === 'ltr', 'empty composer follows French UI');
inp.value = ''; lang = 'ar'; syncInputDir();
ok(inp.dir === 'rtl', 'empty composer follows Arabic UI');

const bubble = { dir: 'rtl', innerHTML: '', textContent: '' };
setMsgText(bubble, 'Voici la réponse.', true);
ok(bubble.dir === 'ltr', 'French reply bubble LTR');
setMsgText(bubble, '', true);
ok(bubble.dir === 'ltr', 'empty stream chunk keeps bubble dir');
setMsgText(bubble, 'إليك الرد.', true);
ok(bubble.dir === 'rtl', 'Arabic reply bubble RTL');

/* Static contracts: composer + CSS. */
ok(html.includes('<textarea id="inp" rows="1" dir="auto"'), 'composer starts dir=auto');
ok(src.includes('function syncComposer(){syncInputDir();'),
   'every composer sync re-derives direction (typing/draft/example)');
ok(css.includes('#inp[dir=rtl],.msg .txt[dir=rtl]{text-align:right}') &&
   css.includes('#inp[dir=ltr],.msg .txt[dir=ltr]{text-align:left}'),
   'composer alignment follows its dir');
ok(css.includes('.msg .txt,textarea[dir=auto],input[dir=auto]{unicode-bidi:plaintext}'),
   'bubbles plaintext-bidi, alignment follows text');
ok(css.includes('.msg .mdPre,.msg code,.msg a{direction:ltr;unicode-bidi:isolate}'),
   'code always LTR isolated inside Arabic replies');
ok(src.includes("ta.dir=textDir(before)||'auto'"),
   'edit-result field follows its text');

/* Bounded reply wait contracts. */
ok(src.includes('attempt<(silent?1:2)'),
   'Turnstile executes bounded: silent 1, send 2 (was 3 stacked)');
ok(src.includes('tsArm(60000)') && !src.includes('tsArm(90000)'),
   'interactive wait bounded at 60s for the user tap');
ok(src.includes('phaseDeadline(readAttachments(files),20000'),
   'attachment read deadline with honest fallback note');
ok(src.includes('waitToken(takeTurnstile())') &&
   src.includes('await waitToken(turnstileToken())'),
   'both token waits in ask() are deadline-bound');
ok(src.includes('phaseDeadline(p,30000,0)') &&
   src.includes("b.classList.contains('ts-show')"),
   'silent token wait 30s, extended only while challenge is visible');
ok(src.includes('cancelTurnstileWait();return \'\';'),
   'token timeout cancels the wait, honest empty token, retry bubble');
ok(src.includes("new Error('stream-idle')") && src.includes('reader.cancel()'),
   'idle stream cancelled instead of hanging');
ok(src.includes("wait.dataset.incomplete='length';break;"),
   'partial answer kept and marked incomplete on idle stream');
ok(src.includes('},100000);p.then(()=>clearTimeout(t)'),
   'central turnstileToken backstop for voice/tools callers');

console.log('bidi-reply-bound tests OK:', n);
