// FS AI — Security audit 2026-12-11 regression tests.
// Checklist (Rish Builds reel): server-side validation, sanitisation,
// rate limiting, SQL-injection protection, password hashing, generic
// auth errors. Each test pins a GAP found in the audit and fixed in
// local source (not deployed — deploy needs owner authorization).
// Run: node --test tests/security-audit-2026-12-11.test.js
'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const nodeCrypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const ROOT = path.join(__dirname, '..');
const {
  readJsonBody, isValidEmail, escapeLikeParam, sanitiseText,
} = require('../backend/middleware/validation.js');
const { hashPassword, verifyPassword, PBKDF2_ITERATIONS } = require('../backend/security/crypto.js');
const { rateLimit, rateBucket } = require('../backend/middleware/rate-limit.js');
const { recordFailedLogin, checkLoginLockout } = require('../backend/middleware/login-lockout.js');
const { requireOwner, createSession } = require('../backend/middleware/auth.js');
const { handleArticles } = require('../backend/routes/articles.js');
const { handleAccounts } = require('../backend/routes/accounts.js');
const { handleAuth } = require('../backend/routes/auth.js');

function realD1(db) {
  return {
    prepare(sql) {
      const stmt = db.prepare(sql);
      const bound = (params) => ({
        all: () => Promise.resolve({ results: stmt.all(...params) }),
        first: () => Promise.resolve(stmt.get(...params) || null),
        run: () => Promise.resolve((() => {
          const r = stmt.run(...params);
          return { success: true, meta: { changes: r.changes, last_row_id: r.lastInsertRowid } };
        })()),
      });
      return {
        bind: (...params) => bound(params),
        all: () => bound([]).all(),
        first: () => bound([]).first(),
        run: () => bound([]).run(),
      };
    },
  };
}

function loadFrontend() {
  const window = { location: { pathname: '/' } };
  const document = { addEventListener() {}, getElementById: () => null };
  const sandbox = { window, document, console };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'frontend/scripts/app.js'), 'utf8'), sandbox);
  return sandbox.window.FSAI;
}

describe('1. server-side validation', () => {
  it('readJsonBody enforces the cap in bytes, not UTF-16 units', async () => {
    const body = JSON.stringify({ x: '€'.repeat(40) }); // 3 bytes each
    const req = new Request('https://fs-ai.test/api/x', { method: 'POST', body });
    await assert.rejects(() => readJsonBody(req, 100), /too large/);
  });

  it('readJsonBody rejects an over-cap Content-Length before reading', async () => {
    const req = new Request('https://fs-ai.test/api/x', {
      method: 'POST', headers: { 'Content-Length': '999999' }, body: '{}',
    });
    await assert.rejects(() => readJsonBody(req, 1024), /too large/);
  });

  it('readJsonBody rejects non-object JSON', async () => {
    for (const body of ['[1,2]', '"text"', '42', 'null']) {
      const req = new Request('https://fs-ai.test/api/x', { method: 'POST', body });
      await assert.rejects(() => readJsonBody(req), /Invalid JSON/);
    }
  });

  it('isValidEmail caps length and rejects malformed domains', () => {
    assert.equal(isValidEmail('owner@example.com'), true);
    assert.equal(isValidEmail('a'.repeat(65) + '@example.com'), false);
    assert.equal(isValidEmail('owner@' + 'a'.repeat(250) + '.com'), false);
    assert.equal(isValidEmail('owner@-bad-.com'), false);
    assert.equal(isValidEmail('owner@example'), false);
    assert.equal(isValidEmail('owner @example.com'), false);
  });

  it('accounts PUT uses the capped JSON reader (no unbounded request.json)', async () => {
    const res = await handleAccounts(new Request('https://fs-ai.test/api/accounts/github', {
      method: 'PUT', body: 'not json',
    }), { DB: {} });
    assert.equal(res.status, 400);
  });
});

describe('2. sanitisation', () => {
  it('sanitiseText strips bidi override marks', () => {
    assert.equal(sanitiseText('a\u202Eevil\u2066b', 100), 'aevilb');
  });

  it('markdown bodies escape raw HTML and drop javascript: links', () => {
    const F = loadFrontend();
    const html = F.renderBody('## Head\nText <script>alert(1)</script> and [click](javascript:alert(1)) and [ok](https://example.com/x)');
    assert.ok(!html.includes('<script>'), 'no script tag survives');
    assert.ok(html.includes('&lt;script&gt;'), 'script is escaped text');
    assert.ok(!html.includes('javascript:'), 'javascript: URL dropped');
    assert.ok(html.includes('<a href="https://example.com/x">ok</a>'), 'https link kept');
  });

  it('HTML bodies: dangerous markup stripped, safe body byte-identical', () => {
    const F = loadFrontend();
    const evil = '<p onclick="alert(1)">hi</p><script>alert(2)</script><img src=x onerror=alert(3)><a href="javascript:alert(4)">x</a><iframe src="https://evil.example"></iframe>';
    const out = F.sanitizeArticleHtml(evil);
    assert.ok(!/script|onclick|onerror|javascript:|iframe/i.test(out), out);
    assert.ok(out.includes('<p>hi</p>'));
    const safe = '<h2>Title</h2><p>Text <strong>bold</strong> <a href="/pages/article?id=2">link</a></p><ul><li>One</li></ul>';
    assert.equal(F.sanitizeArticleHtml(safe), safe, 'safe body unchanged byte-for-byte');
    assert.equal(F.renderBody(safe), safe);
  });

  it('Pages _headers carry nosniff / referrer / permissions hardening', () => {
    const headers = fs.readFileSync(path.join(ROOT, 'frontend/_headers'), 'utf8');
    assert.match(headers, /X-Content-Type-Options: nosniff/);
    assert.match(headers, /Referrer-Policy: strict-origin-when-cross-origin/);
    assert.match(headers, /Permissions-Policy:/);
  });
});

describe('3. rate limiting', () => {
  it('login and newsletter POSTs get the stricter sensitive bucket', () => {
    assert.deepEqual(
      rateBucket(new Request('https://fs-ai.test/api/auth/login', { method: 'POST' })),
      { name: 'login', limit: 20 });
    assert.equal(rateBucket(new Request('https://fs-ai.test/api/newsletter/subscribe', { method: 'POST' })).name, 'newsletter');
    assert.equal(rateBucket(new Request('https://fs-ai.test/api/articles')).limit, 100);
    assert.equal(rateBucket(new Request('https://fs-ai.test/api/admin/articles', { method: 'POST' })).limit, 30);
  });

  it('D1 counter is atomic: 25 concurrent logins, exactly 20 allowed', async () => {
    const db = new DatabaseSync(':memory:');
    db.exec('CREATE TABLE rate_limits (key TEXT PRIMARY KEY, count INTEGER NOT NULL DEFAULT 0, reset_at TEXT NOT NULL)');
    const env = { DB: realD1(db) };
    const req = () => new Request('https://fs-ai.test/api/auth/login', {
      method: 'POST', headers: { 'CF-Connecting-IP': '203.0.113.9' },
    });
    const results = await Promise.all(Array.from({ length: 25 }, () => rateLimit(req(), env)));
    assert.equal(results.filter((r) => r === null).length, 20, 'exactly the bucket limit passes');
    assert.equal(results.filter((r) => r && r.status === 429).length, 5);
  });

  it('login lockout counting is atomic under concurrency', async () => {
    const db = new DatabaseSync(':memory:');
    db.exec(fs.readFileSync(path.join(ROOT, 'database/migrations/031_login_attempts.sql'), 'utf8'));
    const env = { DB: realD1(db) };
    await Promise.all(Array.from({ length: 10 }, () => recordFailedLogin(env, 'owner@example.com')));
    const row = db.prepare('SELECT failed_count, locked_until FROM login_attempts WHERE email = ?')
      .get('owner@example.com');
    assert.equal(row.failed_count, 5, 'count stops at the threshold; locked attempts record nothing');
    assert.ok(row.locked_until, 'locked');
    assert.equal((await checkLoginLockout(env, 'owner@example.com')).locked, true);
  });
});

describe('4. SQL injection protection', () => {
  it('escapeLikeParam neutralises LIKE wildcards', () => {
    assert.equal(escapeLikeParam('100%_\\'), '100\\%\\_\\\\');
  });

  it('article search binds an escaped LIKE pattern with ESCAPE', async () => {
    let seen = null;
    const env = {
      DB: {
        prepare(sql) {
          return {
            bind(...params) {
              seen = { sql, params };
              return { all: () => Promise.resolve({ results: [] }) };
            },
          };
        },
      },
    };
    const res = await handleArticles(
      new Request('https://fs-ai.test/api/articles?search=' + encodeURIComponent('%')), env);
    assert.equal(res.status, 200);
    assert.match(seen.sql, /LIKE \? ESCAPE/);
    assert.deepEqual(seen.params.slice(2, 4), ['%\\%%', '%\\%%'], 'the % is escaped, not a match-all wildcard');
  });
});

describe('5. password hashing (PBKDF2, Workers-native)', () => {
  it('new hashes mint at 600000 iterations and verify', async () => {
    assert.equal(PBKDF2_ITERATIONS, 600000);
    const stored = await hashPassword('correct horse battery staple');
    assert.match(stored, /^pbkdf2\$600000\$[0-9a-f]{32}\$[0-9a-f]{64}$/);
    assert.equal(await verifyPassword('correct horse battery staple', stored), true);
    assert.equal(await verifyPassword('wrong password', stored), false);
  });

  it('legacy 100000-iteration hashes still verify (owner hash untouched)', async () => {
    const salt = nodeCrypto.randomBytes(16);
    const hash = nodeCrypto.pbkdf2Sync('legacy-password-123', salt, 100000, 32, 'sha256');
    const stored = `pbkdf2$100000$${salt.toString('hex')}$${hash.toString('hex')}`;
    assert.equal(await verifyPassword('legacy-password-123', stored), true);
  });

  it('absurd stored iteration counts are refused, not executed', async () => {
    const stored = 'pbkdf2$999999999$' + 'ab'.repeat(16) + '$' + 'cd'.repeat(32);
    assert.equal(await verifyPassword('whatever-password', stored), false);
  });
});

describe('6. generic auth errors + session expiry', () => {
  async function authEnv(extra = {}) {
    const db = new DatabaseSync(':memory:');
    db.exec(fs.readFileSync(path.join(ROOT, 'database/migrations/003_sessions.sql'), 'utf8'));
    return {
      DB: realD1(db),
      SESSION_SECRET: 'test-secret-for-security-audit',
      OWNER_PASSWORD_HASH: await hashPassword('owner-password-123'),
      ...extra,
    };
  }
  function login(email, password) {
    return new Request('https://fs-ai.test/api/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
  }

  it('malformed email and wrong password answer identically', async () => {
    const env = await authEnv();
    env.DB = undefined; // lockout/session writes fail open / skip
    const bad1 = await handleAuth(login('not-an-email', 'owner-password-123'), env);
    const bad2 = await handleAuth(login('owner@example.com', 'wrong-password-123'), env);
    assert.equal(bad1.status, 401);
    assert.equal(bad2.status, 401);
    assert.deepEqual(await bad1.json(), await bad2.json());
  });

  it('OWNER_EMAIL allowlist: correct password + wrong email still generic 401', async () => {
    const env = await authEnv({ OWNER_EMAIL: 'owner@example.com' });
    const wrong = await createSession(env, 'attacker@example.com', 'owner-password-123');
    assert.equal(wrong.ok, false);
    assert.equal(wrong.error, 'Invalid email or password.');
    const right = await createSession(env, 'Owner@Example.com', 'owner-password-123');
    assert.equal(right.ok, true);
  });

  it('a session with no expiry is invalid, never immortal', async () => {
    const db = new DatabaseSync(':memory:');
    db.exec(fs.readFileSync(path.join(ROOT, 'database/migrations/003_sessions.sql'), 'utf8'));
    const { hashSessionToken } = require('../backend/security/crypto.js');
    const hash = await hashSessionToken('tok-no-expiry', 'test-secret-for-security-audit');
    db.prepare('INSERT INTO sessions (token_hash, owner_email, expires_at, created_at) VALUES (?, ?, NULL, ?)')
      .run(hash, 'owner@example.com', new Date().toISOString());
    const auth = await requireOwner(new Request('https://fs-ai.test/api/agents', {
      headers: { Authorization: 'Bearer tok-no-expiry' },
    }), { DB: realD1(db), SESSION_SECRET: 'test-secret-for-security-audit' });
    assert.equal(auth.ok, false);
    assert.equal(auth.response.status, 401);
  });
});
