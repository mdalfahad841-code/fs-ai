// Local tests for callsure-spam-api.js with an in-memory mock D1.
// Run: node --test workers/callsure-spam-api.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import worker from './callsure-spam-api.js';

const sha = (s) => createHash('sha256').update(s).digest('hex');
const HASH_A = sha('+8801700000001');
const HASH_B = sha('+8801700000002');

// Mock D1: implements only the exact statements the Worker issues.
function mockDb() {
  const numbers = new Map(); // phone_hash -> row
  const rates = new Map();   // rate_key -> row
  return {
    _numbers: numbers,
    _rates: rates,
    prepare(sql) {
      return {
        _args: [],
        bind(...args) { this._args = args; return this; },
        async first() {
          if (sql.includes('FROM spam_numbers')) return numbers.get(this._args[0]) || null;
          if (sql.includes('FROM spam_rate_limits')) return rates.get(this._args[0]) || null;
          throw new Error('mock: unexpected SELECT ' + sql);
        },
        async run() {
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
            const count = this._args[2] ?? 1; // first-window INSERT has literal 1 in SQL
            rates.set(rate_key, { rate_key, window_start, count });
            return { success: true };
          }
          throw new Error('mock: unexpected write ' + sql);
        },
      };
    },
  };
}

const check = (env, hash) =>
  worker.fetch(new Request(`https://x.test/api/check?hash=${hash}`), env);
const report = (env, body, ip = '203.0.113.7') =>
  worker.fetch(new Request('https://x.test/api/report', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': ip },
    body: JSON.stringify(body),
  }), env);

test('health + unknown hash check is cached, not spam', async () => {
  const env = { DB: mockDb() };
  const health = await worker.fetch(new Request('https://x.test/'), env);
  assert.equal(health.status, 200);
  const res = await check(env, HASH_A);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('Cache-Control'), 'public, max-age=600');
  assert.deepEqual(await res.json(), { isSpam: false, label: null, category: null, reports: 0 });
});

test('invalid hash rejected on check and report; raw number rejected', async () => {
  const env = { DB: mockDb() };
  assert.equal((await check(env, '01700000001')).status, 400);
  assert.equal((await check(env, '')).status, 400);
  assert.equal((await report(env, { hash: 'xyz' })).status, 400);
  assert.equal((await report(env, { hash: HASH_A, phone: '+8801700000001' })).status, 400);
  assert.equal((await report(env, { hash: HASH_A, category: 'evil' })).status, 400);
  assert.equal(env.DB._numbers.size, 0);
});

test('threshold: label hidden below 3 reports, shown at 3', async () => {
  const env = { DB: mockDb() };
  for (const deviceId of ['dev-1', 'dev-2']) {
    const r = await report(env, { hash: HASH_A, label: 'Loan scam', category: 'scam', deviceId });
    assert.equal(r.status, 200);
  }
  let body = await (await check(env, HASH_A)).json();
  assert.deepEqual(body, { isSpam: false, label: null, category: null, reports: 2 });

  const r3 = await report(env, { hash: HASH_A, label: 'Other label', category: 'scam', deviceId: 'dev-3' });
  assert.deepEqual(await r3.json(), { ok: true, isSpam: true, reports: 3 });
  body = await (await check(env, HASH_A)).json();
  // First label wins; later reporters cannot overwrite it.
  assert.deepEqual(body, { isSpam: true, label: 'Loan scam', category: 'scam', reports: 3 });
});

test('duplicate report from same device within 24h is 429 and not counted', async () => {
  const env = { DB: mockDb() };
  assert.equal((await report(env, { hash: HASH_A, deviceId: 'dev-1' })).status, 200);
  const dup = await report(env, { hash: HASH_A, deviceId: 'dev-1' });
  assert.equal(dup.status, 429);
  assert.ok(Number(dup.headers.get('Retry-After')) > 0);
  assert.equal((await (await check(env, HASH_A)).json()).reports, 1);
  // Same device, different number: allowed.
  assert.equal((await report(env, { hash: HASH_B, deviceId: 'dev-1' })).status, 200);
});

test('per-device rate limit: 16th report in an hour is 429', async () => {
  const env = { DB: mockDb() };
  for (let i = 0; i < 15; i++) {
    const r = await report(env, { hash: sha('+8801700001' + String(i).padStart(3, '0')), deviceId: 'dev-x' });
    assert.equal(r.status, 200, `report ${i + 1}`);
  }
  const over = await report(env, { hash: HASH_B, deviceId: 'dev-x' });
  assert.equal(over.status, 429);
});

test('per-IP rate limit: 31st report in an hour is 429 (rotating devices)', async () => {
  const env = { DB: mockDb() };
  for (let i = 0; i < 30; i++) {
    const r = await report(
      env,
      { hash: sha('+8801700002' + String(i).padStart(3, '0')), deviceId: 'dev-' + i },
      '198.51.100.9',
    );
    assert.equal(r.status, 200, `report ${i + 1}`);
  }
  const over = await report(env, { hash: HASH_B, deviceId: 'dev-new' }, '198.51.100.9');
  assert.equal(over.status, 429);
  // A different IP is unaffected.
  assert.equal((await report(env, { hash: HASH_B, deviceId: 'dev-new' }, '198.51.100.10')).status, 200);
});

test('label sanitization: control chars and angle brackets stripped, capped at 40', async () => {
  const env = { DB: mockDb() };
  await report(env, { hash: HASH_A, label: '<b>Hi</b>\u0007' + 'x'.repeat(60), deviceId: 'd1' });
  const stored = env.DB._numbers.get(HASH_A).label;
  assert.equal(stored.length, 40);
  assert.ok(!/[<>]/.test(stored));
});

test('HASH_PEPPER: stored key is HMAC, client hash never stored, check still works', async () => {
  const env = { DB: mockDb(), HASH_PEPPER: 'test-pepper' };
  for (const deviceId of ['a', 'b', 'c']) {
    assert.equal((await report(env, { hash: HASH_A, label: 'Scam', deviceId })).status, 200);
  }
  assert.ok(!env.DB._numbers.has(HASH_A), 'raw client hash must not be a stored key');
  assert.equal(env.DB._numbers.size, 1);
  const body = await (await check(env, HASH_A)).json();
  assert.equal(body.isSpam, true);
  assert.equal(body.reports, 3);
});

test('no DB binding -> 503; wrong method -> 405; unknown path -> 404', async () => {
  assert.equal((await check({}, HASH_A)).status, 503);
  const env = { DB: mockDb() };
  const post = await worker.fetch(new Request('https://x.test/api/check', { method: 'POST' }), env);
  assert.equal(post.status, 405);
  assert.equal((await worker.fetch(new Request('https://x.test/nope'), env)).status, 404);
});

test('rate-limit storage holds no raw IP or device id', async () => {
  const env = { DB: mockDb() };
  await report(env, { hash: HASH_A, deviceId: 'my-device-id' }, '203.0.113.7');
  for (const key of env.DB._rates.keys()) {
    assert.ok(!key.includes('203.0.113.7'), key);
    assert.ok(!key.includes('my-device-id'), key);
  }
});
