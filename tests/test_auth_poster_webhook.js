'use strict';
/* Google OAuth + sessions/roles + Poster inside + skills webhook.
   Local only: mock KV + mock Google/GitHub, fake test values only. */
const assert = require('assert');
const crypto = require('crypto');
const path = require('path');
const { pathToFileURL } = require('url');
let n = 0;
const ok = (c, m) => { assert(c, m); n++; };

function mockKv() {
  const m = new Map();
  return {
    map: m,
    async get(k, type) {
      const v = m.has(k) ? m.get(k) : null;
      if (v === null) return null;
      return type === 'json' ? JSON.parse(v) : v;
    },
    async put(k, v) { m.set(k, String(v)); },
    async delete(k) { m.delete(k); },
    async list({ prefix = '', limit = 100 } = {}) {
      return { keys: [...m.keys()].filter(k => k.startsWith(prefix))
        .slice(0, limit).map(name => ({ name })) };
    },
  };
}

(async () => {
  let nonce = '';
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    const u = String(url);
    if (u.startsWith('https://oauth2.googleapis.com/tokeninfo')) {
      return Response.json({ aud: 'test-client', iss: 'accounts.google.com',
        nonce, sub: 'sub-owner', email: 'owner@example.test',
        email_verified: 'true', name: 'Owner',
        exp: String(Math.floor(Date.now() / 1000) + 3600) });
    }
    if (u === 'https://oauth2.googleapis.com/token')
      return Response.json({ id_token: 'test-id-token' });
    if (u.startsWith('https://raw.githubusercontent.com/madindzai/madindz/')) {
      const human = ['findskills','mesh','toolconnect','memory','poster','bridge'];
      const skills = Array.from({ length: 28 }, (_, i) => {
        const id = human[i] || ('skill-' + i);
        return { id, title: id, persona: 'general', kind: 'site',
          mode: human.includes(id) ? 'human' : 'auto', version: 1,
          prompt: 'حضّر بموافقة.',
          governance: { license: 'Apache-2.0', origin: 'madindz',
            dependencies: 'none', permissions: 'prompt-only-no-code',
            cost: 'zero-dollar-policy', status: 'active' } };
      });
      return Response.json({ skills });
    }
    throw new Error('unexpected network ' + u);
  };
  try {
    const worker = (await import(pathToFileURL(
      path.join(__dirname, '..', '_worker.js')))).default;
    const ctx = { waitUntil() {} };
    const call = (env, pathname, init = {}) => worker.fetch(
      new Request('https://madindz.eu.org' + pathname, init), env, ctx);
    const post = (env, pathname, body, headers = {}) => call(env, pathname, {
      method: 'POST',
      headers: { 'content-type': 'application/json',
        origin: 'https://madindz.eu.org', ...headers },
      body: JSON.stringify(body),
    });

    // Fail closed with no owner configuration: honest 501, guest role.
    let env = {};
    let r = await call(env, '/api/auth/config');
    let d = await r.json();
    ok(r.status === 200 && d.google === false && d.role === 'guest',
      'config fail-closed guest');
    ok(d.turnstile === false && d.chat === false && d.poster === false,
      'config readiness booleans only, chat honest before trying');
    r = await call(env, '/api/health'); d = await r.json();
    ok(d.services.chat === false && d.services.poster === false &&
      d.services.remote_bridge === false &&
      d.services.zero_dollar === true &&
      Object.keys(d.services).length === 4 && !('ai' in d) &&
      !('skills' in d) && !('tts' in d),
      'health slim: availability + locked bridge only');
    r = await call(env, '/api/auth/google/start');
    ok(r.status === 501 && (await r.json()).error === 'auth_not_connected',
      'google start 501 until configured');
    r = await post(env, '/api/poster/prepare',
      { caption: 'منشور', approval: true });
    ok(r.status === 501, 'poster 501 until sessions configured');
    r = await call(env, '/api/skills/sync', { method: 'POST', body: '{}' });
    d = await r.json();
    ok(r.status === 501 && d.error === 'setup_required' &&
      !('webhookSecret' in d) && !('cache' in d) && !('hint' in d),
      'webhook setup hides secret/cache diagnostics');

    // Configured locally with fake values: full OAuth round trip.
    env = { CACHE: mockKv(), GOOGLE_CLIENT_ID: 'test-client',
      GOOGLE_CLIENT_SECRET: 'test-google-secret',
      SESSION_SECRET: 'test-session-secret',
      GITHUB_WEBHOOK_SECRET: 'test-webhook-secret',
      MADINDZ_OWNER_EMAILS: 'owner@example.test',
      MADINDZ_MANAGER_EMAILS: 'manager@example.test',
      MADINDZ_STAFF_EMAILS: 'staff@example.test' };
    r = await call(env, '/api/auth/config');
    d = await r.json();
    ok(d.google === true && d.role === 'guest', 'config google ready');
    ok(d.poster === true && d.chat === false,
      'poster ready with sessions, chat still needs turnstile secret');
    r = await call(env, '/api/auth/google/start');
    ok(r.status === 302, 'google start redirects');
    const loc = new URL(r.headers.get('location'));
    ok(loc.origin === 'https://accounts.google.com' &&
      loc.searchParams.get('code_challenge_method') === 'S256' &&
      loc.searchParams.get('scope').includes('openid'),
      'official Google OAuth + PKCE, no password here');
    nonce = loc.searchParams.get('nonce');
    const state = loc.searchParams.get('state');
    const stateCookie = (r.headers.get('set-cookie') || '').split(';')[0];
    r = await call(env,
      '/api/auth/google/callback?code=test-code&state=' + state,
      { headers: { cookie: stateCookie } });
    ok(r.status === 302 &&
      r.headers.get('location').includes('auth=google'),
      'google callback creates session');
    const cookies = r.headers.getSetCookie
      ? r.headers.getSetCookie() : [r.headers.get('set-cookie')];
    const sessionCookie = cookies.map(c => c.split(';')[0])
      .find(c => c.startsWith('mdz_session='));
    ok(Boolean(sessionCookie) &&
      cookies.join(' ').includes('HttpOnly'), 'HttpOnly session cookie');
    const auth = { cookie: sessionCookie };
    r = await call(env, '/api/auth/me', { headers: auth });
    d = await r.json();
    ok(d.user.email === 'owner@example.test' && d.role === 'owner',
      'server session + owner role from env allowlist');
    r = await call(env, '/api/dashboard', { headers: auth });
    d = await r.json();
    ok(r.status === 200 && d.externalPublishing === false,
      'dashboard owner, no external publishing claim');
    r = await call(env, '/api/dashboard');
    ok(r.status === 401, 'dashboard guest rejected');
    r = await call(env, '/api/auth/google/callback?error=access_denied&state=x');
    ok(r.status === 302 &&
      r.headers.get('location').includes('auth=denied'),
      'oauth denial returns without session');

    // Poster inside MADINDZ: draft + idempotency + drafts list.
    r = await post(env, '/api/poster/prepare',
      { caption: 'عرض اليوم', whatsapp: '0550123456', approval: true },
      { ...auth, 'idempotency-key': 'draft-1' });
    d = await r.json();
    ok(r.status === 201 && d.record.status === 'draft' &&
      d.published === false, 'poster draft inside, not published');
    const draftId = d.record.id;
    r = await post(env, '/api/poster/prepare',
      { caption: 'عرض اليوم', whatsapp: '0550123456', approval: true },
      { ...auth, 'idempotency-key': 'draft-1' });
    d = await r.json();
    ok(d.duplicate === true && d.record.id === draftId,
      'poster idempotency prevents duplicates');
    r = await post(env, '/api/poster/prepare',
      { caption: 'محتوى مختلف', approval: true },
      { ...auth, 'idempotency-key': 'draft-1' });
    ok(r.status === 409, 'poster idempotency conflict is explicit');
    r = await call(env, '/api/poster/status', { headers: auth });
    d = await r.json();
    ok(r.status === 200 && d.externalConnected === false &&
      d.outbox.state === 'blocked_not_connected',
      'poster status honest outbox state');
    r = await post(env, '/api/poster/schedule',
      { caption: 'غدوة', approval: true,
        scheduleAt: new Date(Date.now() + 86400000).toISOString() },
      { ...auth, 'idempotency-key': 'draft-2' });
    ok(r.status === 201 &&
      (await r.json()).record.status === 'scheduled_draft',
      'poster scheduled draft inside');
    r = await post(env, '/api/poster/orders',
      { name: 'زبون', phone: '0550123456', product: 'منتج', qty: 2,
        consent: true }, { ...auth, 'idempotency-key': 'order-1' });
    ok(r.status === 201 && (await r.json()).record.status === 'received',
      'poster order inside');
    r = await post(env, '/api/poster/shop-page',
      { name: 'محل', whatsapp: '0550123456', description: 'وصف',
        consent: true }, auth);
    ok(r.status === 201, 'poster shop page draft inside');
    r = await call(env, '/api/poster/drafts', { headers: auth });
    d = await r.json();
    ok(d.drafts.length === 2 && d.published === false,
      'poster drafts listed for owner only');
    r = await post(env, '/api/poster/prepare',
      { caption: 'بلا موافقة' }, auth);
    ok(r.status === 400, 'poster approval required');
    r = await post(env, '/api/poster/delete',
      { id: draftId, confirm: false }, auth);
    ok(r.status === 400, 'poster delete needs explicit confirm');
    r = await post(env, '/api/poster/delete',
      { id: draftId, confirm: true }, auth);
    ok(r.status === 200 && (await r.json()).deleted === draftId,
      'poster draft delete after confirm');
    r = await post(env, '/api/poster/publish',
      { caption: 'x', approval: true }, auth);
    d = await r.json();
    ok(r.status === 501 && d.published === false,
      'external publish fail-closed, never fake');

    // Skills webhook: HMAC ping + push stores governed skills in KV.
    const payload = JSON.stringify({ ref: 'refs/heads/main',
      after: 'a'.repeat(40),
      repository: { full_name: 'madindzai/madindz' } });
    const sig = 'sha256=' + crypto.createHmac('sha256',
      env.GITHUB_WEBHOOK_SECRET).update(payload).digest('hex');
    r = await call(env, '/api/skills/sync', { method: 'POST',
      headers: { 'x-hub-signature-256': 'sha256=' + '0'.repeat(64),
        'x-github-event': 'push', 'x-github-delivery': 'bad-1' },
      body: payload });
    ok(r.status === 403, 'webhook bad signature rejected');
    r = await call(env, '/api/skills/sync', { method: 'POST',
      headers: { 'x-hub-signature-256': sig,
        'x-github-event': 'ping', 'x-github-delivery': 'ping-1' },
      body: payload });
    ok(r.status === 200 && (await r.json()).pong === true,
      'webhook ping HMAC ok');
    r = await call(env, '/api/skills/sync', { method: 'POST',
      headers: { 'x-hub-signature-256': sig,
        'x-github-event': 'push', 'x-github-delivery': 'push-1' },
      body: payload });
    d = await r.json();
    ok(r.status === 200 && d.stored === 28, 'webhook push stores skills');
    r = await call(env, '/api/skills/sync', { method: 'POST',
      headers: { 'x-hub-signature-256': sig,
        'x-github-event': 'push', 'x-github-delivery': 'push-1' },
      body: payload });
    d = await r.json();
    ok(r.status === 200 && d.duplicate === true,
      'webhook delivery ledger prevents replay');
    r = await call(env, '/api/skills');
    d = await r.json();
    ok(!('source' in d) && !('sync' in d) && !('diagnostics' in d) &&
      d.skills.length === 28 &&
      d.skills.filter(x => x.mode === 'human').length === 6 &&
      d.skills[0].governance.license === 'Apache-2.0',
      'skills KV preserves human mode + governance');
    ok(Object.keys(d).sort().join() === 'ok,skills',
      'skills public shape is ok+skills only');

    // Logout revokes the server session.
    r = await post(env, '/api/auth/logout', {}, auth);
    ok(r.status === 200, 'logout ok');
    r = await call(env, '/api/auth/me', { headers: auth });
    d = await r.json();
    ok(d.user === null && d.role === 'guest', 'session revoked after logout');
    console.log('auth/poster/webhook OK', n, 'checks');
  } finally {
    globalThis.fetch = realFetch;
  }
})().catch(e => { console.error(e); process.exit(1); });
