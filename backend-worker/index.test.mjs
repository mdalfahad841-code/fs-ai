// Local tests for backend-worker/index.js with an in-memory mock D1.
// Run: node --test backend-worker/index.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import worker from './index.js';

const sha = (s) => createHash('sha256').update(s).digest('hex');
const HASH_A = sha('+8801700000001');
const HASH_B = sha('+8801700000002');
const HASH_UNKNOWN = sha('callsure-update6-unknown-test-hash');

function mockDb() {
  const numbers = new Map();
  const rates = new Map();
  const safeVotes = new Map();
  const users = new Map(); // id -> row
  const otps = new Map(); // `${number_hmac}|${email_hash}` -> row
  const sessions = new Map(); // token_hash -> row
  const names = []; // community_names rows
  const otpKey = (a, b) => `${a}|${b}`;
  return {
    _numbers: numbers,
    _rates: rates,
    _safeVotes: safeVotes,
    _users: users,
    _otps: otps,
    _sessions: sessions,
    _names: names,
    prepare(sql) {
      return {
        _args: [],
        bind(...args) { this._args = args; return this; },
        async first() {
          if (sql.includes('FROM acct_users WHERE number_hmac')) {
            return [...users.values()].find((u) => u.number_hmac === this._args[0]) || null;
          }
          if (sql.includes('FROM acct_users WHERE id')) return users.get(this._args[0]) || null;
          if (sql.includes('FROM acct_otps')) return otps.get(otpKey(...this._args)) || null;
          if (sql.includes('FROM acct_sessions')) return sessions.get(this._args[0]) || null;
          if (sql.includes('FROM spam_safe_votes')) return safeVotes.get(this._args[0]) || null;
          if (sql.includes('FROM spam_numbers')) return numbers.get(this._args[0]) || null;
          if (sql.includes('FROM spam_rate_limits')) return rates.get(this._args[0]) || null;
          throw new Error('mock: unexpected SELECT ' + sql);
        },
        async all() {
          if (sql.includes('FROM community_names')) {
            const rows = names.filter((r) => r.phone_hash === this._args[0]);
            const byNorm = new Map();
            for (const r of rows) {
              if (!byNorm.has(r.name_norm)) byNorm.set(r.name_norm, []);
              byNorm.get(r.name_norm).push(r);
            }
            const results = [...byNorm.values()].map((g) => ({
              name_display: g[0].name_display,
              reporters: new Set(g.map((r) => r.reporter_hash)).size,
              first: g.map((r) => r.created_at).sort()[0],
            })).sort((a, b) => b.reporters - a.reporters ||
              (a.first < b.first ? -1 : 1));
            return { results };
          }
          throw new Error('mock: unexpected ALL ' + sql);
        },
        async run() {
          if (sql.startsWith('INSERT INTO acct_users')) {
            const [id, number_hmac, country_iso, email_hash, email_enc, google_sub_hash,
              backup_blob, backup_key_wrapped, backup_updated_at, created_at, updated_at] = this._args;
            users.set(id, {
              id, number_hmac, country_iso, email_hash, email_enc, google_sub_hash,
              backup_blob, backup_key_wrapped, backup_updated_at, created_at, updated_at,
            });
            return { success: true };
          }
          if (sql.startsWith('UPDATE acct_users SET country_iso')) {
            const [country_iso, email_hash, email_enc, google_sub_hash, updated_at, id] = this._args;
            Object.assign(users.get(id), { country_iso, email_hash, email_enc, google_sub_hash, updated_at });
            return { success: true };
          }
          if (sql.startsWith('UPDATE acct_users SET backup_blob')) {
            const [backup_blob, backup_key_wrapped, backup_updated_at, updated_at, id] = this._args;
            Object.assign(users.get(id),
              { backup_blob, backup_key_wrapped, backup_updated_at, updated_at });
            return { success: true };
          }
          if (sql.startsWith('DELETE FROM acct_users')) {
            users.delete(this._args[0]);
            return { success: true };
          }
          if (sql.startsWith('INSERT OR REPLACE INTO acct_otps')) {
            const [number_hmac, email_hash, email_enc, country_iso, code_hmac,
              expires_at, created_at] = this._args;
            otps.set(otpKey(number_hmac, email_hash), {
              number_hmac, email_hash, email_enc, country_iso, code_hmac,
              expires_at, attempts: 0, created_at,
            });
            return { success: true };
          }
          if (sql.startsWith('UPDATE acct_otps SET attempts')) {
            const [attempts, number_hmac, email_hash] = this._args;
            otps.get(otpKey(number_hmac, email_hash)).attempts = attempts;
            return { success: true };
          }
          if (sql.startsWith('DELETE FROM acct_otps WHERE number_hmac = ? AND')) {
            otps.delete(otpKey(...this._args));
            return { success: true };
          }
          if (sql.startsWith('DELETE FROM acct_otps')) {
            for (const [k, row] of otps) if (row.number_hmac === this._args[0]) otps.delete(k);
            return { success: true };
          }
          if (sql.startsWith('INSERT INTO acct_sessions')) {
            const [token_hash, user_id, expires_at, created_at] = this._args;
            sessions.set(token_hash, { token_hash, user_id, expires_at, created_at });
            return { success: true };
          }
          if (sql.startsWith('DELETE FROM acct_sessions WHERE token_hash')) {
            sessions.delete(this._args[0]);
            return { success: true };
          }
          if (sql.startsWith('DELETE FROM acct_sessions WHERE user_id')) {
            for (const [k, row] of sessions) if (row.user_id === this._args[0]) sessions.delete(k);
            return { success: true };
          }
          if (sql.startsWith('INSERT INTO spam_safe_votes')) {
            const [phone_hash, updated_at] = this._args;
            const existing = safeVotes.get(phone_hash);
            if (existing) { existing.safe_count += 1; existing.updated_at = updated_at; }
            else safeVotes.set(phone_hash, { phone_hash, safe_count: 1, updated_at });
            return { success: true };
          }
          if (sql.startsWith('INSERT INTO spam_numbers')) {
            const [phone_hash, label, category, updated_at] = this._args;
            const existing = numbers.get(phone_hash);
            if (existing) {
              existing.report_count += 1;
              existing.label = existing.label ?? label;
              existing.category = category;
              existing.updated_at = updated_at;
            } else {
              numbers.set(phone_hash, { phone_hash, label, category, report_count: 1, updated_at });
            }
            return { success: true };
          }
          if (sql.startsWith('INSERT OR REPLACE INTO spam_rate_limits')) {
            const [rate_key, window_start] = this._args;
            const count = this._args[2] ?? 1;
            rates.set(rate_key, { rate_key, window_start, count });
            return { success: true };
          }
          if (sql.startsWith('CREATE TABLE IF NOT EXISTS community_names')) {
            return { success: true };
          }
          if (sql.startsWith('DELETE FROM community_names')) {
            for (let i = names.length - 1; i >= 0; i--) {
              if (names[i].phone_hash === this._args[0] &&
                  names[i].reporter_hash === this._args[1]) names.splice(i, 1);
            }
            return { success: true };
          }
          if (sql.startsWith('INSERT INTO community_names')) {
            const [phone_hash, name_norm, name_display, reporter_hash,
              created_at, updated_at] = this._args;
            names.push({ phone_hash, name_norm, name_display,
              reporter_hash, created_at, updated_at });
            return { success: true };
          }
          throw new Error('mock: unexpected write ' + sql);
        },
      };
    },
  };
}

const get = (env, path) => worker.fetch(new Request(`https://x.test${path}`), env);
const check = (env, hash) => get(env, `/api/check?hash=${hash}`);
const lookup = (env, hash) => get(env, `/v1/lookup?hash=${hash}`);
const post = (env, path, body, ip = '203.0.113.7') =>
  worker.fetch(new Request(`https://x.test${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': ip },
    body: JSON.stringify(body),
  }), env);
const report = (env, body, ip) => post(env, '/api/report', body, ip);
const reportV1 = (env, body, ip) => post(env, '/v1/report', body, ip);

test('compat: health + unknown /api/check shape unchanged, cached', async () => {
  const env = { DB: mockDb() };
  assert.equal((await get(env, '/')).status, 200);
  const res = await check(env, HASH_A);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('Cache-Control'), 'public, max-age=600');
  assert.deepEqual(await res.json(), { isSpam: false, label: null, category: null, reports: 0, communityName: null, nameReporters: 0 });
});

test('v1 lookup unknown hash: found=false, score 0, compat fields present', async () => {
  const env = { DB: mockDb() };
  const res = await lookup(env, HASH_UNKNOWN);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), {
    found: false, spamScore: 0, reportCount: 0, category: null,
    lastReported: null, isSpam: false, reports: 0, label: null, safeCount: 0,
    communityName: null, nameReporters: 0,
  });
  assert.equal((await lookup(env, '01700000001')).status, 400);
  assert.equal((await lookup(env, '')).status, 400);
});

test('v1 report categories map to stored; threshold gates naming on lookup', async () => {
  const env = { DB: mockDb() };
  let r = await reportV1(env, { hash: HASH_A, category: 'MFS_SCAM', label: 'bKash scam', deviceId: 'd1' });
  assert.equal(r.status, 200);
  let body = await r.json();
  assert.equal(body.counted, true);
  assert.equal(body.category, 'MFS_SCAM');
  assert.equal(body.reportCount, 1);
  assert.equal(body.spamScore, 20);
  assert.equal(env.DB._numbers.get(HASH_A).category, 'scam');

  body = await (await lookup(env, HASH_A)).json();
  assert.equal(body.found, true);
  assert.equal(body.reportCount, 1);
  assert.equal(body.category, null); // below 3: no naming
  assert.equal(body.label, null);
  assert.equal(body.isSpam, false);
  assert.ok(body.lastReported);

  await reportV1(env, { hash: HASH_A, category: 'MFS_SCAM', deviceId: 'd2' });
  r = await reportV1(env, { hash: HASH_A, category: 'MFS_SCAM', deviceId: 'd3' });
  body = await r.json();
  assert.equal(body.isSpam, true);
  assert.equal(body.spamScore, 60);

  body = await (await lookup(env, HASH_A)).json();
  assert.equal(body.category, 'MFS_SCAM');
  assert.equal(body.label, 'bKash scam');
  assert.equal(body.reports, 3);
  // /api/check compat view of the same row:
  assert.deepEqual(await (await check(env, HASH_A)).json(),
    { isSpam: true, label: 'bKash scam', category: 'scam', reports: 3, communityName: null, nameReporters: 0 });
});

test('v1 SPAM/TELEMARKETING mapping; invalid category + raw number rejected', async () => {
  const env = { DB: mockDb() };
  await reportV1(env, { hash: HASH_A, category: 'SPAM', deviceId: 'd1' });
  assert.equal(env.DB._numbers.get(HASH_A).category, 'spam');
  await reportV1(env, { hash: HASH_B, category: 'TELEMARKETING', deviceId: 'd1' });
  assert.equal(env.DB._numbers.get(HASH_B).category, 'telemarketing');
  assert.equal((await reportV1(env, { hash: HASH_A, category: 'EVIL', deviceId: 'd9' })).status, 400);
  assert.equal((await reportV1(env, { category: 'SPAM', deviceId: 'd9' })).status, 400);
  for (const field of ['phone', 'number', 'phoneNumber', 'msisdn', 'mobile']) {
    assert.equal((await reportV1(env, { hash: HASH_A, category: 'SPAM', [field]: '+8801700000001' })).status, 400, field);
    assert.equal((await report(env, { hash: HASH_A, [field]: '+8801700000001' })).status, 400, field);
  }
});

test('SAFE recorded separately: never erases/decrements spam reports', async () => {
  const env = { DB: mockDb() };
  for (const deviceId of ['d1', 'd2', 'd3']) {
    await reportV1(env, { hash: HASH_A, category: 'SPAM', deviceId });
  }
  const r = await reportV1(env, { hash: HASH_A, category: 'SAFE', deviceId: 'd4' });
  assert.equal(r.status, 200);
  const body = await r.json();
  assert.equal(body.counted, true);
  assert.equal(body.category, 'SAFE');
  assert.equal(body.safeCount, 1);
  assert.equal(body.reportCount, 3); // unchanged
  assert.equal(body.isSpam, true);   // still named spam
  assert.match(body.note, /does not erase or decrement/);
  assert.equal(env.DB._numbers.get(HASH_A).report_count, 3);
  assert.equal(env.DB._safeVotes.get(HASH_A).safe_count, 1);

  const look = await (await lookup(env, HASH_A)).json();
  assert.equal(look.reportCount, 3);
  assert.equal(look.safeCount, 1);
  assert.equal(look.isSpam, true);
});

test('SAFE on unknown hash creates no spam row; found stays false', async () => {
  const env = { DB: mockDb() };
  const r = await reportV1(env, { hash: HASH_UNKNOWN, category: 'SAFE', deviceId: 'd1' });
  const body = await r.json();
  assert.equal(body.reportCount, 0);
  assert.equal(body.safeCount, 1);
  assert.equal(env.DB._numbers.size, 0);
  const look = await (await lookup(env, HASH_UNKNOWN)).json();
  assert.equal(look.found, false);
  assert.equal(look.spamScore, 0);
  assert.equal(look.safeCount, 1);
});

test('duplicate rules: same device+number 24h 429 for spam and for SAFE separately', async () => {
  const env = { DB: mockDb() };
  assert.equal((await reportV1(env, { hash: HASH_A, category: 'SPAM', deviceId: 'd1' })).status, 200);
  assert.equal((await reportV1(env, { hash: HASH_A, category: 'SPAM', deviceId: 'd1' })).status, 429);
  // Same device may still cast one SAFE vote (separate namespace)...
  assert.equal((await reportV1(env, { hash: HASH_A, category: 'SAFE', deviceId: 'd1' })).status, 200);
  // ...but not two.
  assert.equal((await reportV1(env, { hash: HASH_A, category: 'SAFE', deviceId: 'd1' })).status, 429);
  const look = await (await lookup(env, HASH_A)).json();
  assert.equal(look.reportCount, 1);
  assert.equal(look.safeCount, 1);
});

test('compat: /api/report shape + threshold + duplicate unchanged', async () => {
  const env = { DB: mockDb() };
  for (const deviceId of ['dev-1', 'dev-2']) {
    const r = await report(env, { hash: HASH_A, label: 'Loan scam', category: 'scam', deviceId });
    assert.deepEqual(await r.json(), { ok: true, isSpam: false, reports: deviceId === 'dev-1' ? 1 : 2 });
  }
  assert.deepEqual(await (await check(env, HASH_A)).json(),
    { isSpam: false, label: null, category: null, reports: 2, communityName: null, nameReporters: 0 });
  const r3 = await report(env, { hash: HASH_A, label: 'Other', category: 'scam', deviceId: 'dev-3' });
  assert.deepEqual(await r3.json(), { ok: true, isSpam: true, reports: 3 });
  assert.deepEqual(await (await check(env, HASH_A)).json(),
    { isSpam: true, label: 'Loan scam', category: 'scam', reports: 3, communityName: null, nameReporters: 0 });
  assert.equal((await report(env, { hash: HASH_A, deviceId: 'dev-1' })).status, 429);
});

test('rate limits still apply on v1 (per-device 16th/hour 429)', async () => {
  const env = { DB: mockDb() };
  for (let i = 0; i < 15; i++) {
    const r = await reportV1(env, {
      hash: sha('+8801700001' + String(i).padStart(3, '0')),
      category: 'SPAM', deviceId: 'dev-x',
    });
    assert.equal(r.status, 200, `report ${i + 1}`);
  }
  assert.equal((await reportV1(env, { hash: HASH_B, category: 'SPAM', deviceId: 'dev-x' })).status, 429);
});

test('HASH_PEPPER: stored key is HMAC for spam + safe; lookup works', async () => {
  const env = { DB: mockDb(), HASH_PEPPER: 'test-pepper' };
  for (const deviceId of ['a', 'b', 'c']) {
    assert.equal((await reportV1(env, { hash: HASH_A, category: 'MFS_SCAM', deviceId })).status, 200);
  }
  assert.equal((await reportV1(env, { hash: HASH_A, category: 'SAFE', deviceId: 'd' })).status, 200);
  assert.ok(!env.DB._numbers.has(HASH_A));
  assert.ok(!env.DB._safeVotes.has(HASH_A));
  const look = await (await lookup(env, HASH_A)).json();
  assert.equal(look.isSpam, true);
  assert.equal(look.reportCount, 3);
  assert.equal(look.safeCount, 1);
  assert.equal(look.category, 'MFS_SCAM');
});

test('spamScore scale: 0,20,40,60,70,... capped 100', async () => {
  const env = { DB: mockDb() };
  const scores = [];
  for (let i = 0; i < 9; i++) {
    await reportV1(env, { hash: HASH_A, category: 'SPAM', deviceId: 'dev-' + i }, '198.51.100.' + i);
    scores.push((await (await lookup(env, HASH_A)).json()).spamScore);
  }
  assert.deepEqual(scores, [20, 40, 60, 70, 80, 90, 100, 100, 100]);
});

test('no DB -> 503 on v1 too; wrong method 405; unknown path 404', async () => {
  assert.equal((await lookup({}, HASH_A)).status, 503);
  assert.equal((await reportV1({}, { hash: HASH_A, category: 'SPAM' })).status, 503);
  const env = { DB: mockDb() };
  assert.equal((await post(env, '/v1/lookup', {})).status, 405);
  assert.equal((await get(env, '/v1/report')).status, 405);
  assert.equal((await get(env, '/v1/nope')).status, 404);
});

// ---------------------------------------------------------------------------
// Account API tests
// ---------------------------------------------------------------------------

const ACCT = { numberHash: HASH_A, countryIso: 'BD', email: 'User@Example.com' };
const acctEnv = (extra = {}) => ({
  DB: mockDb(), HASH_PEPPER: 'test-pepper',
  BREVO_API_KEY: 'brevo-test-key', EMAIL_FROM: 'no-reply@example.com', ...extra,
});
const req = (env, method, path, body, token) => worker.fetch(new Request(`https://x.test${path}`, {
  method,
  headers: {
    'Content-Type': 'application/json', 'CF-Connecting-IP': '203.0.113.9',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  },
  ...(body === undefined ? {} : { body: JSON.stringify(body) }),
}), env);

// Replaces global fetch (outbound Brevo/Resend/Google) for one test.
async function withFetch(handler, fn) {
  const original = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, init) => {
    calls.push({ url: String(url), init });
    return handler(String(url), init);
  };
  try {
    return await fn(calls);
  } finally {
    globalThis.fetch = original;
  }
}
const okJson = (obj = {}) => new Response(JSON.stringify(obj), { status: 200 });
const codeFromBrevo = (calls) =>
  JSON.parse(calls[0].init.body).textContent.match(/\b(\d{6})\b/)[1];

async function loginViaOtp(env) {
  let code;
  await withFetch(() => okJson({ messageId: 'x' }), async (calls) => {
    const r = await req(env, 'POST', '/v1/account/email/start', ACCT);
    assert.equal(r.status, 200);
    code = codeFromBrevo(calls);
  });
  const r = await req(env, 'POST', '/v1/account/email/verify', { ...ACCT, code });
  assert.equal(r.status, 200);
  return r.json();
}

test('account pending states are honest 503s, never faked', async () => {
  // No pepper at all:
  let r = await req({ DB: mockDb() }, 'POST', '/v1/account/email/start', ACCT);
  assert.equal(r.status, 503);
  assert.deepEqual(await r.json(), { error: 'account_setup_pending' });
  r = await req({ DB: mockDb() }, 'POST', '/v1/account/email/verify', { ...ACCT, code: '123456' });
  assert.equal(r.status, 503);
  assert.equal((await r.json()).error, 'account_setup_pending');
  // Pepper but no sender (key without EMAIL_FROM, and neither):
  for (const extra of [{}, { BREVO_API_KEY: 'k' }, { EMAIL_FROM: 'a@b.co' }]) {
    r = await req({ DB: mockDb(), HASH_PEPPER: 'p', ...extra },
      'POST', '/v1/account/email/start', ACCT);
    assert.equal(r.status, 503, JSON.stringify(extra));
    assert.equal((await r.json()).error, 'email_setup_pending');
  }
  // Google pending:
  r = await req({ DB: mockDb(), HASH_PEPPER: 'p' }, 'POST', '/v1/account/google',
    { numberHash: HASH_A, countryIso: 'BD', idToken: 'tok' });
  assert.equal(r.status, 503);
  assert.equal((await r.json()).error, 'google_setup_pending');
});

test('OTP flow via Brevo: code only in email, nothing plaintext at rest', async () => {
  const env = acctEnv();
  const session = await withFetch(() => okJson({ messageId: 'm1' }), async (calls) => {
    const r = await req(env, 'POST', '/v1/account/email/start', ACCT);
    assert.equal(r.status, 200);
    assert.equal((await r.json()).ok, true);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, 'https://api.brevo.com/v3/smtp/email');
    assert.equal(calls[0].init.headers['api-key'], 'brevo-test-key');
    const sent = JSON.parse(calls[0].init.body);
    assert.equal(sent.sender.email, 'no-reply@example.com');
    assert.equal(sent.to[0].email, 'user@example.com'); // normalized
    const code = codeFromBrevo(calls);

    // OTP row: no plaintext email/code, expiry ~10min, attempts 0.
    assert.equal(env.DB._otps.size, 1);
    const otp = [...env.DB._otps.values()][0];
    assert.ok(!JSON.stringify(otp).includes('user@example.com'));
    assert.ok(!JSON.stringify(otp).includes(code));
    assert.equal(otp.attempts, 0);
    assert.ok(Math.abs(otp.expires_at - (Date.now() / 1000 + 600)) < 5);

    // Wrong code: 401, attempt counted.
    const wrong = code === '000000' ? '111111' : '000000';
    const bad = await req(env, 'POST', '/v1/account/email/verify', { ...ACCT, code: wrong });
    assert.equal(bad.status, 401);
    assert.equal((await bad.json()).attemptsRemaining, 4);
    assert.equal([...env.DB._otps.values()][0].attempts, 1);

    const good = await req(env, 'POST', '/v1/account/email/verify', { ...ACCT, code });
    assert.equal(good.status, 200);
    return good.json();
  });
  assert.equal(session.ok, true);
  assert.match(session.token, /^[a-f0-9]{64}$/);
  assert.equal(session.hasBackup, false);
  assert.equal(session.countryIso, 'BD');
  // OTP consumed; user + session stored without plaintext email/token.
  assert.equal(env.DB._otps.size, 0);
  assert.equal(env.DB._users.size, 1);
  const user = [...env.DB._users.values()][0];
  assert.ok(!JSON.stringify(user).includes('user@example.com'));
  assert.ok(user.email_enc && user.email_hash);
  assert.notEqual(user.number_hmac, HASH_A);
  assert.equal(env.DB._sessions.size, 1);
  const sess = [...env.DB._sessions.values()][0];
  assert.equal(sess.token_hash, sha(session.token));
  assert.ok(Math.abs(sess.expires_at - (Date.now() / 1000 + 180 * 86400)) < 5);
  // Code cannot be replayed.
  const replay = await req(env, 'POST', '/v1/account/email/verify', { ...ACCT, code: '123456' });
  assert.equal(replay.status, 401);
});

test('OTP attempts cap at 5, then even the right code fails; Resend fallback', async () => {
  const env = acctEnv({ BREVO_API_KEY: undefined, RESEND_API_KEY: 'resend-test-key' });
  await withFetch(() => okJson({ id: 'r1' }), async (calls) => {
    assert.equal((await req(env, 'POST', '/v1/account/email/start', ACCT)).status, 200);
    assert.equal(calls[0].url, 'https://api.resend.com/emails');
    assert.equal(calls[0].init.headers.Authorization, 'Bearer resend-test-key');
    const code = JSON.parse(calls[0].init.body).text.match(/\b(\d{6})\b/)[1];
    const wrong = code === '000000' ? '111111' : '000000';
    for (let i = 0; i < 5; i++) {
      assert.equal((await req(env, 'POST', '/v1/account/email/verify',
        { ...ACCT, code: wrong })).status, 401);
    }
    assert.equal(env.DB._otps.size, 0); // burned
    assert.equal((await req(env, 'POST', '/v1/account/email/verify',
      { ...ACCT, code })).status, 401);
  });
});

test('email provider failure -> 502 and OTP dropped (no fake ok)', async () => {
  const env = acctEnv();
  await withFetch(() => new Response('nope', { status: 401 }), async () => {
    const r = await req(env, 'POST', '/v1/account/email/start', ACCT);
    assert.equal(r.status, 502);
    assert.equal((await r.json()).error, 'email_send_failed');
  });
  assert.equal(env.DB._otps.size, 0);
});

test('backup put/get round-trip, key wrapped at rest, auth + limits enforced', async () => {
  const env = acctEnv();
  const { token } = await loginViaOtp(env);
  // No / bad token:
  assert.equal((await req(env, 'GET', '/v1/account/backup')).status, 401);
  assert.equal((await req(env, 'GET', '/v1/account/backup', undefined, 'deadbeef')).status, 401);
  // Empty backup:
  let r = await req(env, 'GET', '/v1/account/backup', undefined, token);
  assert.equal(r.status, 404);
  assert.equal((await r.json()).error, 'no_backup');

  const key = Buffer.alloc(32, 7).toString('base64');
  const blob = Buffer.from('client-encrypted-backup-bytes').toString('base64');
  r = await req(env, 'PUT', '/v1/account/backup', { blob, key }, token);
  assert.equal(r.status, 200);
  const put = await r.json();
  assert.equal(put.ok, true);
  assert.ok(put.updatedAt);
  const user = [...env.DB._users.values()][0];
  assert.equal(user.backup_blob, blob);
  assert.notEqual(user.backup_key_wrapped, key);
  assert.ok(!user.backup_key_wrapped.includes(key));

  r = await req(env, 'GET', '/v1/account/backup', undefined, token);
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { ok: true, blob, key, updatedAt: put.updatedAt });

  // Invalid key / oversize blob:
  assert.equal((await req(env, 'PUT', '/v1/account/backup',
    { blob, key: Buffer.alloc(16).toString('base64') }, token)).status, 400);
  assert.equal((await req(env, 'PUT', '/v1/account/backup',
    { blob: 'x'.repeat(700 * 1024 + 1), key }, token)).status, 413);
  // Stored backup untouched by failed PUTs:
  r = await req(env, 'GET', '/v1/account/backup', undefined, token);
  assert.equal((await r.json()).blob, blob);
});

test('logout kills the session; delete removes user, sessions, otps, backup', async () => {
  const env = acctEnv();
  const first = await loginViaOtp(env);
  const key = Buffer.alloc(32, 9).toString('base64');
  await req(env, 'PUT', '/v1/account/backup', { blob: 'YmxvYg==', key }, first.token);
  assert.equal((await req(env, 'POST', '/v1/account/logout', {}, first.token)).status, 200);
  assert.equal((await req(env, 'GET', '/v1/account/backup', undefined, first.token)).status, 401);

  const second = await loginViaOtp(env); // same user found again
  assert.equal(second.hasBackup, true);
  assert.equal(env.DB._users.size, 1);
  assert.equal((await req(env, 'DELETE', '/v1/account', undefined, second.token)).status, 200);
  assert.equal(env.DB._users.size, 0);
  assert.equal(env.DB._sessions.size, 0);
  assert.equal(env.DB._otps.size, 0);
  assert.equal((await req(env, 'GET', '/v1/account/backup', undefined, second.token)).status, 401);
});

test('google sign-in: tokeninfo checks, session issued, sub conflict 409', async () => {
  const env = acctEnv({ GOOGLE_CLIENT_ID: 'client-123.apps.googleusercontent.com' });
  const info = (over = {}) => ({
    sub: 'google-sub-1', aud: 'client-123.apps.googleusercontent.com',
    iss: 'https://accounts.google.com', exp: String(Math.floor(Date.now() / 1000) + 3600),
    email: 'person@example.com', email_verified: 'true', ...over,
  });
  const body = { numberHash: HASH_A, countryIso: 'BD', idToken: 'id-token-xyz' };
  await withFetch((url) => {
    assert.ok(url.startsWith('https://oauth2.googleapis.com/tokeninfo?id_token='));
    return okJson(info());
  }, async () => {
    const r = await req(env, 'POST', '/v1/account/google', body);
    assert.equal(r.status, 200);
    const session = await r.json();
    assert.match(session.token, /^[a-f0-9]{64}$/);
    assert.equal(session.hasBackup, false);
  });
  const user = [...env.DB._users.values()][0];
  assert.ok(user.google_sub_hash && !user.google_sub_hash.includes('google-sub-1'));
  assert.ok(!JSON.stringify(user).includes('person@example.com'));

  // Same Google account again: fine. Different sub on same number: 409.
  await withFetch(() => okJson(info()), async () => {
    assert.equal((await req(env, 'POST', '/v1/account/google', body)).status, 200);
  });
  await withFetch(() => okJson(info({ sub: 'someone-else' })), async () => {
    const r = await req(env, 'POST', '/v1/account/google', body);
    assert.equal(r.status, 409);
    assert.equal((await r.json()).error, 'google_account_conflict');
  });
  // Wrong audience / expired / unverified email: 401.
  for (const over of [{ aud: 'other' }, { exp: '1' }, { email_verified: 'false' },
    { iss: 'https://evil.example' }]) {
    await withFetch(() => okJson(info(over)), async () => {
      assert.equal((await req(env, 'POST', '/v1/account/google', body)).status, 401,
        JSON.stringify(over));
    });
  }
});

test('account validation + CORS preflight allows Authorization/PUT/DELETE', async () => {
  const env = acctEnv();
  assert.equal((await req(env, 'POST', '/v1/account/email/start',
    { numberHash: '01700000001', countryIso: 'BD', email: 'a@b.co' })).status, 400);
  assert.equal((await req(env, 'POST', '/v1/account/email/start',
    { ...ACCT, email: 'not-an-email' })).status, 400);
  assert.equal((await req(env, 'POST', '/v1/account/email/start',
    { ...ACCT, phone: '+8801700000001' })).status, 400);
  assert.equal((await req(env, 'GET', '/v1/account/email/start')).status, 405);
  const pre = await worker.fetch(new Request('https://x.test/v1/account/backup',
    { method: 'OPTIONS' }), env);
  assert.match(pre.headers.get('Access-Control-Allow-Headers'), /Authorization/);
  assert.match(pre.headers.get('Access-Control-Allow-Methods'), /PUT/);
  assert.match(pre.headers.get('Access-Control-Allow-Methods'), /DELETE/);
});


test('community name: hidden below 3 agreeing reporters, shown at 3, dispute removes own', async () => {
  const env = { DB: mockDb() };
  const namePost = (body, ip) => post(env, '/v1/name', body, ip);
  let r = await namePost({ hash: HASH_A, name: 'Rahim  Store!', deviceId: 'n1' }, '203.0.113.11');
  assert.equal(r.status, 200);
  let body = await r.json();
  assert.equal(body.communityName, null);
  assert.equal(body.nameReporters, 1);
  // Same reporter again does not count twice (replaces own).
  await namePost({ hash: HASH_A, name: 'rahim store', deviceId: 'n1' }, '203.0.113.11');
  body = await (await get(env, `/v1/name?hash=${HASH_A}`)).json();
  assert.equal(body.nameReporters, 1);
  assert.equal(body.communityName, null);
  await namePost({ hash: HASH_A, name: 'Rahim Store', deviceId: 'n2' }, '203.0.113.12');
  body = await (await get(env, `/v1/name?hash=${HASH_A}`)).json();
  assert.equal(body.communityName, null);
  assert.equal(body.nameReporters, 2);
  await namePost({ hash: HASH_A, name: 'RAHIM STORE', deviceId: 'n3' }, '203.0.113.13');
  body = await (await get(env, `/v1/name?hash=${HASH_A}`)).json();
  assert.equal(body.nameReporters, 3);
  assert.ok(body.communityName.toLowerCase().includes('rahim'));
  // Check endpoint carries it too; reporter never exposed.
  body = await (await check(env, HASH_A)).json();
  assert.ok(body.communityName);
  assert.ok(!JSON.stringify(body).includes('n1'));
  // Raw number + short name rejected.
  assert.equal((await namePost({ hash: HASH_A, name: 'X Shop', phone: '01700000001', deviceId: 'n9' })).status, 400);
  assert.equal((await namePost({ hash: HASH_A, name: 'x', deviceId: 'n9' })).status, 400);
  // Dispute: remove own -> back below threshold, name hidden.
  const del = await worker.fetch(new Request('https://x.test/v1/name', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '203.0.113.13' },
    body: JSON.stringify({ hash: HASH_A, deviceId: 'n3' }),
  }), env);
  assert.equal(del.status, 200);
  body = await del.json();
  assert.equal(body.removed, true);
  assert.equal(body.communityName, null);
  assert.equal(body.nameReporters, 2);
});
