/**
 * CallSure community spam API — standalone Cloudflare Worker (free tier, $0).
 *
 * Separate from the FS AI site Worker and from NetMonitor: its own Worker,
 * its own D1 tables (see schema.sql). Deploying or breaking this Worker
 * cannot affect fs-ai-bd.pages.dev or NetMonitor.
 *
 * PRIVACY — read before launch:
 * - The app NEVER sends a raw phone number. It sends SHA-256 hex of the
 *   normalized number (E.164, e.g. "+8801XXXXXXXXX": strip spaces/dashes,
 *   leading 01 -> +8801). This Worker rejects any body that carries a
 *   raw-number field.
 * - A SHA-256 of a phone number is PSEUDONYMOUS, NOT ANONYMOUS. The
 *   Bangladesh mobile space is small enough to brute-force / rainbow-table,
 *   so anyone holding the database could reverse most hashes back to
 *   numbers. Mitigation: set the HASH_PEPPER secret (Worker Settings ->
 *   Variables and Secrets). Stored keys then become
 *   HMAC-SHA256(HASH_PEPPER, clientHash), so a database dump alone cannot
 *   be reversed. Set it BEFORE real reports arrive; changing it later
 *   orphans existing rows. Even with a pepper, /api/check is inherently a
 *   lookup oracle: anyone can test a number they already suspect. That is
 *   true of every caller-ID lookup service; do not claim anonymity.
 * - No raw IP or device id is stored. Rate-limit keys are SHA-256 hashes
 *   of the IP / app install id, kept only for their rate window.
 * - A label is only returned once report_count reaches SPAM_THRESHOLD,
 *   so one report cannot publicly name/defame a number.
 * - App rule (standing owner rule): incoming numbers are never sent
 *   online automatically. Check/report only on explicit user action or an
 *   opt-in community-protection toggle the user turned on.
 *
 * Endpoints:
 *   GET  /                       health
 *   GET  /api/check?hash=<64hex> -> { isSpam, label, category, reports }
 *                                   Cache-Control: public, max-age=600
 *   POST /api/report             { hash, label?, category?, deviceId? }
 *                                   -> { ok, isSpam, reports }
 *                                   rate-limited per IP and per device,
 *                                   one report per device+number per 24h
 *   GET  /v1/lookup?hash=<64hex> -> { found, spamScore, reportCount,
 *                                     category, lastReported,
 *                                     isSpam, reports, label, safeCount }
 *                                   (isSpam/reports/label = /api/check compat;
 *                                    category/label only at >=3 reports)
 *   POST /v1/name                { hash, name, deviceId? } opt-in
 *                                   community name; shown only at
 *                                   >=3 distinct reporters agreeing
 *                                   on the normalized name
 *   GET  /v1/name?hash=<64hex>   -> { communityName, nameReporters }
 *   DELETE /v1/name              { hash, deviceId } remove own name
 *   POST /v1/report              { hash, category, label?, deviceId? }
 *                                   category: SPAM | MFS_SCAM |
 *                                     TELEMARKETING | SAFE
 *                                   -> { ok, counted, category, reportCount,
 *                                        reports, isSpam, spamScore, safeCount }
 *                                   SAFE is recorded in spam_safe_votes and
 *                                   NEVER erases/decrements spam reports.
 *
 * Category mapping (v1 -> stored /api category):
 *   SPAM -> spam, MFS_SCAM -> scam, TELEMARKETING -> telemarketing.
 *   Reverse on lookup: spam->SPAM, scam->MFS_SCAM,
 *   telemarketing->TELEMARKETING, robocall/other->SPAM.
 * spamScore is a 0-100 heuristic from report count ONLY (not a
 * probability): 0 reports=0, 1=20, 2=40, 3=60, then +10/report, cap 100.
 *
 * Binding required: D1 as env.DB. Optional secret: env.HASH_PEPPER.
 * Free tier: Workers 100k requests/day, D1 free quotas; on the free plan
 * excess requests fail instead of billing. No card, no paid plan.
 *
 * ACCOUNT API (additive; spam endpoints above are unchanged):
 *   POST   /v1/account/email/start  { numberHash, countryIso, email }
 *   POST   /v1/account/email/verify { numberHash, countryIso, email, code }
 *   POST   /v1/account/google       { numberHash, countryIso, idToken }
 *   GET    /v1/account/backup       (Bearer) -> { ok, blob, key, updatedAt }
 *   PUT    /v1/account/backup       (Bearer) { blob, key }
 *   POST   /v1/account/logout       (Bearer)
 *   DELETE /v1/account              (Bearer)
 * numberHash = 64hex SHA-256 of the E.164 number, same as spam hash.
 * No plaintext phone/email/OTP/session token is stored: users are keyed
 * by HMAC(HASH_PEPPER, numberHash), email is AES-GCM encrypted with
 * key SHA-256(HASH_PEPPER), OTPs stored as HMAC only, sessions as
 * SHA-256(token). The backup blob is client-encrypted; its key is
 * wrapped (AES-GCM) with SHA-256(HASH_PEPPER) before storage.
 * TRUST MODEL — NOT end-to-end encrypted: whoever holds HASH_PEPPER
 * (the Worker operator) can decrypt stored emails and unwrap backup
 * keys, hence read backups. Do not claim E2E.
 * Pending states are honest, never faked: no HASH_PEPPER ->
 * 503 account_setup_pending; no email sender env (BREVO_API_KEY or
 * RESEND_API_KEY, plus EMAIL_FROM) -> 503 email_setup_pending; no
 * GOOGLE_CLIENT_ID -> 503 google_setup_pending.
 */

const SPAM_THRESHOLD = 3;
const HASH_RE = /^[a-f0-9]{64}$/;
const CATEGORIES = new Set(['spam', 'scam', 'telemarketing', 'robocall', 'other']);
const V1_TO_STORED = { SPAM: 'spam', MFS_SCAM: 'scam', TELEMARKETING: 'telemarketing' };
const STORED_TO_V1 = {
  spam: 'SPAM', scam: 'MFS_SCAM', telemarketing: 'TELEMARKETING',
  robocall: 'SPAM', other: 'SPAM',
};
const RAW_NUMBER_FIELDS = ['phone', 'number', 'phoneNumber', 'msisdn', 'mobile'];

function spamScore(reportCount) {
  if (!reportCount || reportCount <= 0) return 0;
  if (reportCount < SPAM_THRESHOLD) return reportCount * 20;
  return Math.min(100, 60 + (reportCount - SPAM_THRESHOLD) * 10);
}
const MAX_BODY_BYTES = 2048;
const RATE = {
  ip: { limit: 30, windowSec: 3600 },
  device: { limit: 15, windowSec: 3600 },
  duplicate: { limit: 1, windowSec: 86400 },
};

function json(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'X-Content-Type-Options': 'nosniff',
      ...extraHeaders,
    },
  });
}

async function sha256Hex(text) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function hmacHex(secret, text) {
  const key = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(text));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Stored key for a client hash; peppered when the secret is configured.
async function storedKey(env, clientHash) {
  return env.HASH_PEPPER ? hmacHex(env.HASH_PEPPER, clientHash) : clientHash;
}

function cleanLabel(value) {
  if (value == null) return null;
  if (typeof value !== 'string') return undefined; // invalid type
  const label = value.replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, 40);
  return label === '' ? null : label;
}

/**
 * Fixed-window rate limit in D1. Returns { allowed, retryAfterSec }.
 * Consumes one slot when allowed. Keys passed in are already hashed.
 */
async function consumeRate(db, key, limit, windowSec, nowSec) {
  const row = await db
    .prepare('SELECT window_start, count FROM spam_rate_limits WHERE rate_key = ?')
    .bind(key)
    .first();
  if (!row || nowSec - row.window_start >= windowSec) {
    await db
      .prepare('INSERT OR REPLACE INTO spam_rate_limits (rate_key, window_start, count) VALUES (?, ?, 1)')
      .bind(key, nowSec)
      .run();
    return { allowed: true, retryAfterSec: 0 };
  }
  if (row.count >= limit) {
    return { allowed: false, retryAfterSec: Math.max(1, row.window_start + windowSec - nowSec) };
  }
  await db
    .prepare('INSERT OR REPLACE INTO spam_rate_limits (rate_key, window_start, count) VALUES (?, ?, ?)')
    .bind(key, row.window_start, row.count + 1)
    .run();
  return { allowed: true, retryAfterSec: 0 };
}

async function lookupRow(env, hash) {
  const key = await storedKey(env, hash);
  const row = await env.DB
    .prepare('SELECT label, category, report_count, updated_at FROM spam_numbers WHERE phone_hash = ?')
    .bind(key)
    .first();
  let safeCount = 0;
  try {
    const safe = await env.DB
      .prepare('SELECT safe_count FROM spam_safe_votes WHERE phone_hash = ?')
      .bind(key)
      .first();
    safeCount = safe ? safe.safe_count : 0;
  } catch {
    // Table not migrated yet: SAFE counting unavailable, spam lookup
    // must keep working. Schema migration creates the table.
    safeCount = 0;
  }
  return { key, row, safeCount };
}

function parseHashParam(request) {
  const hash = (new URL(request.url).searchParams.get('hash') || '').toLowerCase();
  return HASH_RE.test(hash) ? hash : null;
}

const HASH_ERROR = 'hash must be 64 lowercase hex chars (SHA-256 of the normalized number)';


// ---- Community name (v1.6.0): opt-in, hash-only, >=3 agree ----
const NAME_THRESHOLD = 3;
function normalizeName(value) {
  if (typeof value !== 'string') return null;
  const norm = value.trim().toLowerCase()
    .replace(/[^\p{L}\p{N} ]/gu, ' ')
    .replace(/\s+/g, ' ').trim().slice(0, 40);
  return norm.length >= 2 ? norm : null;
}
function cleanDisplayName(value) {
  return value.replace(/[\u0000-\u001f\u007f<>]/g, '')
    .replace(/\s+/g, ' ').trim().slice(0, 40);
}
async function ensureNameTable(env) {
  await env.DB.prepare(
    'CREATE TABLE IF NOT EXISTS community_names (' +
    'phone_hash TEXT NOT NULL, name_norm TEXT NOT NULL, ' +
    'name_display TEXT NOT NULL, reporter_hash TEXT NOT NULL, ' +
    'created_at TEXT NOT NULL, updated_at TEXT NOT NULL, ' +
    'PRIMARY KEY (phone_hash, name_norm, reporter_hash))',
  ).run();
}
async function topCommunityName(env, key) {
  try {
    await ensureNameTable(env);
    const out = await env.DB.prepare(
      'SELECT name_display, COUNT(DISTINCT reporter_hash) AS reporters ' +
      'FROM community_names WHERE phone_hash = ? ' +
      'GROUP BY name_norm ORDER BY reporters DESC, MIN(created_at) ASC LIMIT 1',
    ).bind(key).all();
    const row = out && out.results ? out.results[0] : null;
    if (!row) return { communityName: null, nameReporters: 0 };
    const reporters = row.reporters || 0;
    return {
      communityName: reporters >= NAME_THRESHOLD
        ? row.name_display : null,
      nameReporters: reporters,
    };
  } catch {
    return { communityName: null, nameReporters: 0 };
  }
}
async function parseNameBody(request) {
  const length = Number(request.headers.get('Content-Length') || 0);
  if (length > MAX_BODY_BYTES) return { error: 'body too large', status: 413 };
  let body;
  try { body = await request.json(); } catch {
    return { error: 'body must be JSON', status: 400 };
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'body must be a JSON object', status: 400 };
  }
  for (const field of RAW_NUMBER_FIELDS) {
    if (field in body) {
      return { error: 'raw phone numbers are not accepted; send hash only', status: 400 };
    }
  }
  const hash = typeof body.hash === 'string' ? body.hash.toLowerCase() : '';
  if (!HASH_RE.test(hash)) return { error: HASH_ERROR, status: 400 };
  const deviceId = body.deviceId == null ? '' : body.deviceId;
  if (typeof deviceId !== 'string' || deviceId.length > 128) {
    return { error: 'deviceId must be a string up to 128 chars', status: 400 };
  }
  return { body, hash, deviceId };
}
async function handleNameGet(request, env) {
  const hash = parseHashParam(request);
  if (!hash) return json({ error: HASH_ERROR }, 400);
  const key = await storedKey(env, hash);
  const top = await topCommunityName(env, key);
  return json(top, 200, { 'Cache-Control': 'public, max-age=600' });
}
async function handleNameWrite(request, env, remove) {
  const parsed = await parseNameBody(request);
  if (parsed.error) return json({ error: parsed.error }, parsed.status);
  const { body, hash, deviceId } = parsed;
  const nowSec = Math.floor(Date.now() / 1000);
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const ipRate = await consumeRate(
    env.DB, `ip:${await sha256Hex(ip)}`,
    RATE.ip.limit, RATE.ip.windowSec, nowSec);
  if (!ipRate.allowed) {
    return json({ error: 'rate limit exceeded' }, 429,
      { 'Retry-After': String(ipRate.retryAfterSec) });
  }
  if (deviceId) {
    const devRate = await consumeRate(
      env.DB, `dev:${await sha256Hex(deviceId)}`,
      RATE.device.limit, RATE.device.windowSec, nowSec);
    if (!devRate.allowed) {
      return json({ error: 'rate limit exceeded' }, 429,
        { 'Retry-After': String(devRate.retryAfterSec) });
    }
  }
  const key = await storedKey(env, hash);
  const reporterHash = await sha256Hex(deviceId || ip);
  await ensureNameTable(env);
  if (remove) {
    await env.DB.prepare(
      'DELETE FROM community_names WHERE phone_hash = ? AND reporter_hash = ?',
    ).bind(key, reporterHash).run();
    const top = await topCommunityName(env, key);
    return json({ ok: true, removed: true, ...top });
  }
  const norm = normalizeName(body.name);
  if (!norm) return json({ error: 'name must be at least 2 characters' }, 400);
  const display = cleanDisplayName(body.name);
  const nowIso = new Date(nowSec * 1000).toISOString();
  // One name per reporter per number: a new submit replaces own old.
  await env.DB.prepare(
    'DELETE FROM community_names WHERE phone_hash = ? AND reporter_hash = ?',
  ).bind(key, reporterHash).run();
  await env.DB.prepare(
    'INSERT INTO community_names (phone_hash, name_norm, name_display, reporter_hash, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
  ).bind(key, norm, display, reporterHash, nowIso, nowIso).run();
  const top = await topCommunityName(env, key);
  return json({ ok: true, ...top });
}

async function handleCheck(request, env) {
  const hash = parseHashParam(request);
  if (!hash) return json({ error: HASH_ERROR }, 400);
  const { row, key } = await lookupRow(env, hash);
  const reports = row ? row.report_count : 0;
  const isSpam = reports >= SPAM_THRESHOLD;
  const top = await topCommunityName(env, key);
  return json(
    {
      isSpam,
      label: isSpam ? (row.label || null) : null,
      category: isSpam ? (row.category || null) : null,
      reports,
      communityName: top.communityName,
      nameReporters: top.nameReporters,
    },
    200,
    // 10-minute public cache: cuts D1 reads on the free tier. Trade-off:
    // a number crossing the threshold can take up to 10 min to appear.
    { 'Cache-Control': 'public, max-age=600' },
  );
}

async function handleLookup(request, env) {
  const hash = parseHashParam(request);
  if (!hash) return json({ error: HASH_ERROR }, 400);
  const { row, safeCount, key } = await lookupRow(env, hash);
  const top = await topCommunityName(env, key);
  const reportCount = row ? row.report_count : 0;
  const isSpam = reportCount >= SPAM_THRESHOLD;
  return json(
    {
      found: reportCount > 0,
      spamScore: spamScore(reportCount),
      reportCount,
      // Naming (category/label) only at the 3-report threshold.
      category: isSpam ? (STORED_TO_V1[row.category] || 'SPAM') : null,
      lastReported: row ? (row.updated_at || null) : null,
      // /api/check compatibility fields:
      isSpam,
      reports: reportCount,
      label: isSpam ? (row.label || null) : null,
      safeCount,
      communityName: top.communityName,
      nameReporters: top.nameReporters,
    },
    200,
    { 'Cache-Control': 'public, max-age=600' },
  );
}

async function handleReport(request, env, version = 'api') {
  const length = Number(request.headers.get('Content-Length') || 0);
  if (length > MAX_BODY_BYTES) return json({ error: 'body too large' }, 413);

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'body must be JSON' }, 400);
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return json({ error: 'body must be a JSON object' }, 400);
  }
  // Raw numbers are never accepted, in any field name we can foresee.
  for (const field of RAW_NUMBER_FIELDS) {
    if (field in body) {
      return json({ error: 'raw phone numbers are not accepted; send hash only' }, 400);
    }
  }
  const hash = typeof body.hash === 'string' ? body.hash.toLowerCase() : '';
  if (!HASH_RE.test(hash)) {
    return json({ error: 'hash must be 64 lowercase hex chars (SHA-256 of the normalized number)' }, 400);
  }
  const label = cleanLabel(body.label);
  if (label === undefined) return json({ error: 'label must be a string' }, 400);
  // v1 categories map onto the existing stored categories; SAFE is not a
  // spam category at all and is recorded separately (never decrements).
  let category;
  let v1Category = null;
  let isSafe = false;
  if (version === 'v1') {
    v1Category = typeof body.category === 'string' ? body.category.toUpperCase() : '';
    if (v1Category === 'SAFE') {
      isSafe = true;
      category = null;
    } else if (V1_TO_STORED[v1Category]) {
      category = V1_TO_STORED[v1Category];
    } else {
      return json({ error: 'category must be one of: SPAM, MFS_SCAM, TELEMARKETING, SAFE' }, 400);
    }
  } else {
    category = body.category == null ? 'spam' : body.category;
    if (!CATEGORIES.has(category)) {
      return json({ error: `category must be one of: ${[...CATEGORIES].join(', ')}` }, 400);
    }
  }
  const deviceId = body.deviceId == null ? '' : body.deviceId;
  if (typeof deviceId !== 'string' || deviceId.length > 128) {
    return json({ error: 'deviceId must be a string up to 128 chars' }, 400);
  }

  const nowSec = Math.floor(Date.now() / 1000);
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const ipKey = `ip:${await sha256Hex(ip)}`;
  const deviceKey = deviceId ? `dev:${await sha256Hex(deviceId)}` : null;
  const key = await storedKey(env, hash);
  const dupKey = `${isSafe ? 'dup-safe' : 'dup'}:${await sha256Hex(deviceId || ip)}:${key}`;

  // IP first, device second, duplicate last: a duplicate slot is only
  // consumed when the report will actually be counted.
  const ipRate = await consumeRate(env.DB, ipKey, RATE.ip.limit, RATE.ip.windowSec, nowSec);
  if (!ipRate.allowed) {
    return json({ error: 'rate limit exceeded' }, 429, { 'Retry-After': String(ipRate.retryAfterSec) });
  }
  if (deviceKey) {
    const devRate = await consumeRate(env.DB, deviceKey, RATE.device.limit, RATE.device.windowSec, nowSec);
    if (!devRate.allowed) {
      return json({ error: 'rate limit exceeded' }, 429, { 'Retry-After': String(devRate.retryAfterSec) });
    }
  }
  const dupRate = await consumeRate(env.DB, dupKey, RATE.duplicate.limit, RATE.duplicate.windowSec, nowSec);
  if (!dupRate.allowed) {
    return json(
      { error: 'already reported by this device in the last 24h' },
      429,
      { 'Retry-After': String(dupRate.retryAfterSec) },
    );
  }

  const nowIso = new Date(nowSec * 1000).toISOString();
  if (isSafe) {
    // SAFE votes live in their own table. They never erase, decrement or
    // otherwise touch spam_numbers: other users' reports stand.
    await env.DB
      .prepare(
        'INSERT INTO spam_safe_votes (phone_hash, safe_count, updated_at) VALUES (?, 1, ?) ' +
        'ON CONFLICT(phone_hash) DO UPDATE SET safe_count = safe_count + 1, ' +
        'updated_at = excluded.updated_at',
      )
      .bind(key, nowIso)
      .run();
  } else {
    await env.DB
      .prepare(
        'INSERT INTO spam_numbers (phone_hash, label, category, report_count, updated_at) VALUES (?, ?, ?, 1, ?) ' +
        'ON CONFLICT(phone_hash) DO UPDATE SET report_count = report_count + 1, ' +
        'label = COALESCE(spam_numbers.label, excluded.label), ' +
        'category = excluded.category, updated_at = excluded.updated_at',
      )
      .bind(key, label, category, nowIso)
      .run();
  }

  const { row, safeCount } = await lookupRow(env, hash);
  const reports = row ? row.report_count : 0;
  const isSpam = reports >= SPAM_THRESHOLD;
  if (version !== 'v1') {
    return json({ ok: true, isSpam, reports });
  }
  return json({
    ok: true,
    counted: true,
    category: v1Category,
    reportCount: reports,
    reports,
    isSpam,
    spamScore: spamScore(reports),
    safeCount,
    ...(isSafe
      ? { note: 'SAFE recorded separately; it does not erase or decrement spam reports' }
      : {}),
  });
}

// ---------------------------------------------------------------------------
// Account API
// ---------------------------------------------------------------------------

const OTP_TTL_SEC = 600; // 10 minutes
const OTP_MAX_ATTEMPTS = 5;
const SESSION_TTL_SEC = 180 * 86400;
const BACKUP_MAX_BYTES = 700 * 1024;
const ACCOUNT_BODY_MAX = 4096;
const BACKUP_BODY_MAX = BACKUP_MAX_BYTES + 8192;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const COUNTRY_RE = /^[A-Za-z]{2}$/;

function acctJson(body, status = 200, extraHeaders = {}) {
  return json(body, status, { 'Cache-Control': 'no-store', ...extraHeaders });
}

function bytesToHex(bytes) {
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function bytesToB64(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
}

function b64ToBytes(text) {
  if (typeof text !== 'string' || !/^[A-Za-z0-9+/]+={0,2}$/.test(text) || text.length % 4 !== 0) {
    return null;
  }
  try {
    const bin = atob(text);
    return Uint8Array.from(bin, (c) => c.charCodeAt(0));
  } catch {
    return null;
  }
}

function randomHex(byteCount) {
  return bytesToHex(crypto.getRandomValues(new Uint8Array(byteCount)));
}

function timingSafeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// AES-GCM with key = SHA-256(HASH_PEPPER). Stored form: base64(iv || ct).
async function aesKey(env) {
  const raw = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(env.HASH_PEPPER));
  return crypto.subtle.importKey('raw', raw, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

async function encryptBytes(env, plaintext) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aesKey(env), plaintext);
  const out = new Uint8Array(iv.length + ct.byteLength);
  out.set(iv);
  out.set(new Uint8Array(ct), iv.length);
  return bytesToB64(out);
}

async function decryptBytes(env, stored) {
  const bytes = b64ToBytes(stored);
  if (!bytes || bytes.length <= 12) throw new Error('bad ciphertext');
  const pt = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: bytes.subarray(0, 12) }, await aesKey(env), bytes.subarray(12),
  );
  return new Uint8Array(pt);
}

const encryptText = (env, text) => encryptBytes(env, new TextEncoder().encode(text));

async function parseJsonBody(request, maxBytes) {
  const length = Number(request.headers.get('Content-Length') || 0);
  if (length > maxBytes) return { error: acctJson({ error: 'body too large' }, 413) };
  let text;
  try {
    text = await request.text();
  } catch {
    return { error: acctJson({ error: 'body must be JSON' }, 400) };
  }
  if (new TextEncoder().encode(text).length > maxBytes) {
    return { error: acctJson({ error: 'body too large' }, 413) };
  }
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    return { error: acctJson({ error: 'body must be JSON' }, 400) };
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: acctJson({ error: 'body must be a JSON object' }, 400) };
  }
  for (const field of RAW_NUMBER_FIELDS) {
    if (field in body) {
      return { error: acctJson({ error: 'raw phone numbers are not accepted; send numberHash only' }, 400) };
    }
  }
  return { body };
}

// { numberHash, countryIso } shared by start/verify/google.
function validateIdentity(body) {
  const numberHash = typeof body.numberHash === 'string' ? body.numberHash.toLowerCase() : '';
  if (!HASH_RE.test(numberHash)) {
    return { error: acctJson({ error: 'numberHash must be 64 hex chars (SHA-256 of the E.164 number)' }, 400) };
  }
  if (typeof body.countryIso !== 'string' || !COUNTRY_RE.test(body.countryIso)) {
    return { error: acctJson({ error: 'countryIso must be a 2-letter code' }, 400) };
  }
  return { numberHash, countryIso: body.countryIso.toUpperCase() };
}

function normalizeEmail(value) {
  if (typeof value !== 'string') return null;
  const email = value.trim().toLowerCase();
  if (email.length > 254 || !EMAIL_RE.test(email)) return null;
  return email;
}

function senderConfig(env) {
  if (!env.EMAIL_FROM) return null;
  if (env.BREVO_API_KEY) return { provider: 'brevo', apiKey: env.BREVO_API_KEY, from: env.EMAIL_FROM };
  if (env.RESEND_API_KEY) return { provider: 'resend', apiKey: env.RESEND_API_KEY, from: env.EMAIL_FROM };
  return null;
}

async function sendOtpEmail(env, sender, email, code) {
  const subject = 'Your CallSure verification code';
  const text = `Your CallSure verification code is ${code}. It expires in 10 minutes. ` +
    'If you did not request this, ignore this email.';
  let res;
  if (sender.provider === 'brevo') {
    res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': sender.apiKey, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        sender: { email: sender.from, name: env.EMAIL_FROM_NAME || 'CallSure' },
        to: [{ email }],
        subject,
        textContent: text,
      }),
    });
  } else {
    res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${sender.apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: sender.from, to: [email], subject, text }),
    });
  }
  if (!res.ok) throw new Error(`email provider responded ${res.status}`);
}

function generateOtpCode() {
  // Rejection sampling avoids modulo bias.
  const buf = new Uint32Array(1);
  do {
    crypto.getRandomValues(buf);
  } while (buf[0] >= 4294000000);
  return String(buf[0] % 1000000).padStart(6, '0');
}

async function findUserByNumber(env, numberHmac) {
  return env.DB.prepare('SELECT * FROM acct_users WHERE number_hmac = ?').bind(numberHmac).first();
}

async function createSession(env, userId, nowSec) {
  const token = randomHex(32);
  await env.DB
    .prepare('INSERT INTO acct_sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)')
    .bind(await sha256Hex(token), userId, nowSec + SESSION_TTL_SEC, new Date(nowSec * 1000).toISOString())
    .run();
  return token;
}

function sessionResponse(token, user, countryIso) {
  return acctJson({
    ok: true,
    token,
    hasBackup: Boolean(user && user.backup_blob),
    countryIso: countryIso || (user && user.country_iso) || null,
  });
}

// Insert or update the user row (merged fields computed in JS).
async function upsertUser(env, existing, fields, nowIso) {
  if (existing) {
    const merged = { ...existing, ...fields };
    await env.DB
      .prepare('UPDATE acct_users SET country_iso = ?, email_hash = ?, email_enc = ?, ' +
        'google_sub_hash = ?, updated_at = ? WHERE id = ?')
      .bind(merged.country_iso, merged.email_hash, merged.email_enc,
        merged.google_sub_hash, nowIso, existing.id)
      .run();
    return merged;
  }
  const user = {
    id: crypto.randomUUID(),
    backup_blob: null,
    backup_key_wrapped: null,
    backup_updated_at: null,
    email_hash: null,
    email_enc: null,
    google_sub_hash: null,
    ...fields,
  };
  await env.DB
    .prepare('INSERT INTO acct_users (id, number_hmac, country_iso, email_hash, email_enc, ' +
      'google_sub_hash, backup_blob, backup_key_wrapped, backup_updated_at, created_at, updated_at) ' +
      'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(user.id, user.number_hmac, user.country_iso, user.email_hash, user.email_enc,
      user.google_sub_hash, null, null, null, nowIso, nowIso)
    .run();
  return user;
}

async function handleEmailStart(request, env) {
  if (!env.HASH_PEPPER) return acctJson({ error: 'account_setup_pending' }, 503);
  const sender = senderConfig(env);
  if (!sender) return acctJson({ error: 'email_setup_pending' }, 503);

  const { body, error } = await parseJsonBody(request, ACCOUNT_BODY_MAX);
  if (error) return error;
  const identity = validateIdentity(body);
  if (identity.error) return identity.error;
  const email = normalizeEmail(body.email);
  if (!email) return acctJson({ error: 'email is invalid' }, 400);
  const { numberHash, countryIso } = identity;

  const nowSec = Math.floor(Date.now() / 1000);
  const numberHmac = await hmacHex(env.HASH_PEPPER, numberHash);
  const emailHash = await hmacHex(env.HASH_PEPPER, `email:${email}`);
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const limits = [
    [`acct-otp-ip:${await sha256Hex(ip)}`, 10],
    [`acct-otp-email:${emailHash}`, 5],
    [`acct-otp-num:${numberHmac}`, 5],
  ];
  for (const [key, limit] of limits) {
    const rate = await consumeRate(env.DB, key, limit, 3600, nowSec);
    if (!rate.allowed) {
      return acctJson({ error: 'rate_limited' }, 429, { 'Retry-After': String(rate.retryAfterSec) });
    }
  }

  const code = generateOtpCode();
  await env.DB
    .prepare('INSERT OR REPLACE INTO acct_otps (number_hmac, email_hash, email_enc, country_iso, ' +
      'code_hmac, expires_at, attempts, created_at) VALUES (?, ?, ?, ?, ?, ?, 0, ?)')
    .bind(
      numberHmac,
      emailHash,
      await encryptText(env, email),
      countryIso,
      await hmacHex(env.HASH_PEPPER, numberHash + email + code),
      nowSec + OTP_TTL_SEC,
      new Date(nowSec * 1000).toISOString(),
    )
    .run();

  try {
    await sendOtpEmail(env, sender, email, code);
  } catch {
    // Never fake success: drop the OTP so no undelivered code stays valid.
    await env.DB
      .prepare('DELETE FROM acct_otps WHERE number_hmac = ? AND email_hash = ?')
      .bind(numberHmac, emailHash)
      .run();
    return acctJson({ error: 'email_send_failed' }, 502);
  }
  return acctJson({ ok: true, expiresInSec: OTP_TTL_SEC });
}

async function handleEmailVerify(request, env) {
  if (!env.HASH_PEPPER) return acctJson({ error: 'account_setup_pending' }, 503);
  const { body, error } = await parseJsonBody(request, ACCOUNT_BODY_MAX);
  if (error) return error;
  const identity = validateIdentity(body);
  if (identity.error) return identity.error;
  const email = normalizeEmail(body.email);
  if (!email) return acctJson({ error: 'email is invalid' }, 400);
  if (typeof body.code !== 'string' || !/^\d{6}$/.test(body.code)) {
    return acctJson({ error: 'code must be 6 digits' }, 400);
  }
  const { numberHash, countryIso } = identity;
  const nowSec = Math.floor(Date.now() / 1000);
  const numberHmac = await hmacHex(env.HASH_PEPPER, numberHash);
  const emailHash = await hmacHex(env.HASH_PEPPER, `email:${email}`);

  const otp = await env.DB
    .prepare('SELECT * FROM acct_otps WHERE number_hmac = ? AND email_hash = ?')
    .bind(numberHmac, emailHash)
    .first();
  const invalid = () => acctJson({ error: 'invalid_or_expired_code' }, 401);
  if (!otp) return invalid();
  if (otp.expires_at <= nowSec || otp.attempts >= OTP_MAX_ATTEMPTS) {
    await env.DB
      .prepare('DELETE FROM acct_otps WHERE number_hmac = ? AND email_hash = ?')
      .bind(numberHmac, emailHash)
      .run();
    return otp.attempts >= OTP_MAX_ATTEMPTS
      ? acctJson({ error: 'too_many_attempts' }, 429)
      : invalid();
  }
  const expected = await hmacHex(env.HASH_PEPPER, numberHash + email + body.code);
  if (!timingSafeEqual(expected, otp.code_hmac)) {
    const attempts = otp.attempts + 1;
    if (attempts >= OTP_MAX_ATTEMPTS) {
      await env.DB
        .prepare('DELETE FROM acct_otps WHERE number_hmac = ? AND email_hash = ?')
        .bind(numberHmac, emailHash)
        .run();
    } else {
      await env.DB
        .prepare('UPDATE acct_otps SET attempts = ? WHERE number_hmac = ? AND email_hash = ?')
        .bind(attempts, numberHmac, emailHash)
        .run();
    }
    return acctJson(
      { error: 'invalid_or_expired_code', attemptsRemaining: OTP_MAX_ATTEMPTS - attempts }, 401,
    );
  }

  await env.DB
    .prepare('DELETE FROM acct_otps WHERE number_hmac = ? AND email_hash = ?')
    .bind(numberHmac, emailHash)
    .run();
  const nowIso = new Date(nowSec * 1000).toISOString();
  const existing = await findUserByNumber(env, numberHmac);
  const user = await upsertUser(env, existing, {
    number_hmac: numberHmac,
    country_iso: countryIso,
    email_hash: emailHash,
    email_enc: otp.email_enc,
    google_sub_hash: existing ? existing.google_sub_hash : null,
  }, nowIso);
  const token = await createSession(env, user.id, nowSec);
  return sessionResponse(token, user, countryIso);
}

async function handleGoogle(request, env) {
  if (!env.HASH_PEPPER) return acctJson({ error: 'account_setup_pending' }, 503);
  if (!env.GOOGLE_CLIENT_ID) return acctJson({ error: 'google_setup_pending' }, 503);
  const { body, error } = await parseJsonBody(request, ACCOUNT_BODY_MAX);
  if (error) return error;
  const identity = validateIdentity(body);
  if (identity.error) return identity.error;
  if (typeof body.idToken !== 'string' || body.idToken.length === 0 || body.idToken.length > 4096) {
    return acctJson({ error: 'idToken is required' }, 400);
  }
  const { numberHash, countryIso } = identity;

  let info;
  try {
    const res = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(body.idToken)}`,
    );
    if (!res.ok) return acctJson({ error: 'invalid_google_token' }, 401);
    info = await res.json();
  } catch {
    return acctJson({ error: 'google_verify_failed' }, 502);
  }
  const nowSec = Math.floor(Date.now() / 1000);
  const issOk = info.iss === 'accounts.google.com' || info.iss === 'https://accounts.google.com';
  const emailVerified = info.email_verified === true || info.email_verified === 'true';
  if (!info.sub || info.aud !== env.GOOGLE_CLIENT_ID || !issOk ||
      !(Number(info.exp) > nowSec) || !emailVerified) {
    return acctJson({ error: 'invalid_google_token' }, 401);
  }

  const numberHmac = await hmacHex(env.HASH_PEPPER, numberHash);
  const googleSubHash = await hmacHex(env.HASH_PEPPER, `google-sub:${info.sub}`);
  const existing = await findUserByNumber(env, numberHmac);
  if (existing && existing.google_sub_hash && existing.google_sub_hash !== googleSubHash) {
    return acctJson({ error: 'google_account_conflict' }, 409);
  }
  const email = normalizeEmail(info.email);
  const nowIso = new Date(nowSec * 1000).toISOString();
  const user = await upsertUser(env, existing, {
    number_hmac: numberHmac,
    country_iso: countryIso,
    email_hash: email
      ? await hmacHex(env.HASH_PEPPER, `email:${email}`)
      : (existing ? existing.email_hash : null),
    email_enc: email ? await encryptText(env, email) : (existing ? existing.email_enc : null),
    google_sub_hash: googleSubHash,
  }, nowIso);
  const token = await createSession(env, user.id, nowSec);
  return sessionResponse(token, user, countryIso);
}

// Returns { user, tokenHash } or { error: Response }.
async function authenticate(request, env) {
  if (!env.HASH_PEPPER) return { error: acctJson({ error: 'account_setup_pending' }, 503) };
  const header = request.headers.get('Authorization') || '';
  const match = /^Bearer\s+([A-Za-z0-9._-]+)$/.exec(header.trim());
  if (!match) return { error: acctJson({ error: 'unauthorized' }, 401) };
  const tokenHash = await sha256Hex(match[1]);
  const session = await env.DB
    .prepare('SELECT * FROM acct_sessions WHERE token_hash = ?')
    .bind(tokenHash)
    .first();
  if (!session) return { error: acctJson({ error: 'unauthorized' }, 401) };
  if (session.expires_at <= Math.floor(Date.now() / 1000)) {
    await env.DB.prepare('DELETE FROM acct_sessions WHERE token_hash = ?').bind(tokenHash).run();
    return { error: acctJson({ error: 'unauthorized' }, 401) };
  }
  const user = await env.DB
    .prepare('SELECT * FROM acct_users WHERE id = ?')
    .bind(session.user_id)
    .first();
  if (!user) return { error: acctJson({ error: 'unauthorized' }, 401) };
  return { user, tokenHash };
}

async function handleBackupGet(request, env) {
  const auth = await authenticate(request, env);
  if (auth.error) return auth.error;
  const { user } = auth;
  if (!user.backup_blob || !user.backup_key_wrapped) {
    return acctJson({ error: 'no_backup' }, 404);
  }
  const keyBytes = await decryptBytes(env, user.backup_key_wrapped);
  return acctJson({
    ok: true,
    blob: user.backup_blob,
    key: bytesToB64(keyBytes),
    updatedAt: user.backup_updated_at,
  });
}

async function handleBackupPut(request, env) {
  const auth = await authenticate(request, env);
  if (auth.error) return auth.error;
  const { body, error } = await parseJsonBody(request, BACKUP_BODY_MAX);
  if (error) return error;
  if (typeof body.blob !== 'string' || body.blob.length === 0) {
    return acctJson({ error: 'blob must be a non-empty string' }, 400);
  }
  if (new TextEncoder().encode(body.blob).length > BACKUP_MAX_BYTES) {
    return acctJson({ error: 'blob too large (max 700KB)' }, 413);
  }
  const keyBytes = b64ToBytes(body.key);
  if (!keyBytes || keyBytes.length !== 32) {
    return acctJson({ error: 'key must be base64 of 32 bytes' }, 400);
  }
  const nowIso = new Date().toISOString();
  await env.DB
    .prepare('UPDATE acct_users SET backup_blob = ?, backup_key_wrapped = ?, ' +
      'backup_updated_at = ?, updated_at = ? WHERE id = ?')
    .bind(body.blob, await encryptBytes(env, keyBytes), nowIso, nowIso, auth.user.id)
    .run();
  return acctJson({ ok: true, updatedAt: nowIso });
}

async function handleLogout(request, env) {
  const auth = await authenticate(request, env);
  if (auth.error) return auth.error;
  await env.DB
    .prepare('DELETE FROM acct_sessions WHERE token_hash = ?')
    .bind(auth.tokenHash)
    .run();
  return acctJson({ ok: true });
}

async function handleDeleteAccount(request, env) {
  const auth = await authenticate(request, env);
  if (auth.error) return auth.error;
  await env.DB.prepare('DELETE FROM acct_sessions WHERE user_id = ?').bind(auth.user.id).run();
  await env.DB.prepare('DELETE FROM acct_otps WHERE number_hmac = ?').bind(auth.user.number_hmac).run();
  await env.DB.prepare('DELETE FROM acct_users WHERE id = ?').bind(auth.user.id).run();
  return acctJson({ ok: true });
}

const ACCOUNT_ROUTES = {
  '/v1/account/email/start': { POST: handleEmailStart },
  '/v1/account/email/verify': { POST: handleEmailVerify },
  '/v1/account/google': { POST: handleGoogle },
  '/v1/account/backup': { GET: handleBackupGet, PUT: handleBackupPut },
  '/v1/account/logout': { POST: handleLogout },
  '/v1/account': { DELETE: handleDeleteAccount },
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') return json({ ok: true });
    if (url.pathname === '/' && request.method === 'GET') {
      return json({ ok: true, service: 'callsure-spam-api' });
    }
    const accountRoute = ACCOUNT_ROUTES[url.pathname];
    if (accountRoute) {
      if (!env.DB) return json({ error: 'database not configured' }, 503);
      const handler = accountRoute[request.method];
      if (!handler) return acctJson({ error: 'method not allowed' }, 405);
      try {
        return await handler(request, env);
      } catch {
        // Never leak internals, codes, tokens or emails in an error.
        return acctJson({ error: 'internal error' }, 500);
      }
    }
    const routes = ['/api/check', '/api/report', '/v1/lookup', '/v1/report', '/v1/name'];
    if (routes.includes(url.pathname)) {
      if (!env.DB) return json({ error: 'database not configured' }, 503);
      try {
        if (url.pathname === '/v1/name') {
          if (request.method === 'GET') return await handleNameGet(request, env);
          if (request.method === 'POST') return await handleNameWrite(request, env, false);
          if (request.method === 'DELETE') return await handleNameWrite(request, env, true);
          return json({ error: 'method not allowed' }, 405);
        }
        if (url.pathname === '/api/check' || url.pathname === '/v1/lookup') {
          if (request.method !== 'GET') return json({ error: 'method not allowed' }, 405);
          return url.pathname === '/v1/lookup'
            ? await handleLookup(request, env)
            : await handleCheck(request, env);
        }
        if (request.method !== 'POST') return json({ error: 'method not allowed' }, 405);
        return await handleReport(request, env, url.pathname === '/v1/report' ? 'v1' : 'api');
      } catch {
        // Never leak internals (or the hash) in an error response or log.
        return json({ error: 'internal error' }, 500);
      }
    }
    return json({ error: 'not found' }, 404);
  },
};
