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
 *
 * Binding required: D1 as env.DB. Optional secret: env.HASH_PEPPER.
 * Free tier: Workers 100k requests/day, D1 free quotas; on the free plan
 * excess requests fail instead of billing. No card, no paid plan.
 */

const SPAM_THRESHOLD = 3;
const HASH_RE = /^[a-f0-9]{64}$/;
const CATEGORIES = new Set(['spam', 'scam', 'telemarketing', 'robocall', 'other']);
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
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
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

async function handleCheck(request, env) {
  const hash = (new URL(request.url).searchParams.get('hash') || '').toLowerCase();
  if (!HASH_RE.test(hash)) {
    return json({ error: 'hash must be 64 lowercase hex chars (SHA-256 of the normalized number)' }, 400);
  }
  const key = await storedKey(env, hash);
  const row = await env.DB
    .prepare('SELECT label, category, report_count FROM spam_numbers WHERE phone_hash = ?')
    .bind(key)
    .first();
  const reports = row ? row.report_count : 0;
  const isSpam = reports >= SPAM_THRESHOLD;
  return json(
    {
      isSpam,
      label: isSpam ? (row.label || null) : null,
      category: isSpam ? (row.category || null) : null,
      reports,
    },
    200,
    // 10-minute public cache: cuts D1 reads on the free tier. Trade-off:
    // a number crossing the threshold can take up to 10 min to appear.
    { 'Cache-Control': 'public, max-age=600' },
  );
}

async function handleReport(request, env) {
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
  for (const field of ['phone', 'number', 'phoneNumber', 'msisdn', 'mobile']) {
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
  const category = body.category == null ? 'spam' : body.category;
  if (!CATEGORIES.has(category)) {
    return json({ error: `category must be one of: ${[...CATEGORIES].join(', ')}` }, 400);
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
  const dupKey = `dup:${await sha256Hex(deviceId || ip)}:${key}`;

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
  await env.DB
    .prepare(
      'INSERT INTO spam_numbers (phone_hash, label, category, report_count, updated_at) VALUES (?, ?, ?, 1, ?) ' +
      'ON CONFLICT(phone_hash) DO UPDATE SET report_count = report_count + 1, ' +
      'label = COALESCE(spam_numbers.label, excluded.label), ' +
      'category = excluded.category, updated_at = excluded.updated_at',
    )
    .bind(key, label, category, nowIso)
    .run();

  const row = await env.DB
    .prepare('SELECT report_count FROM spam_numbers WHERE phone_hash = ?')
    .bind(key)
    .first();
  const reports = row ? row.report_count : 1;
  return json({ ok: true, isSpam: reports >= SPAM_THRESHOLD, reports });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') return json({ ok: true });
    if (url.pathname === '/' && request.method === 'GET') {
      return json({ ok: true, service: 'callsure-spam-api' });
    }
    if (url.pathname === '/api/check' || url.pathname === '/api/report') {
      if (!env.DB) return json({ error: 'database not configured' }, 503);
      try {
        if (url.pathname === '/api/check') {
          if (request.method !== 'GET') return json({ error: 'method not allowed' }, 405);
          return await handleCheck(request, env);
        }
        if (request.method !== 'POST') return json({ error: 'method not allowed' }, 405);
        return await handleReport(request, env);
      } catch {
        // Never leak internals (or the hash) in an error response or log.
        return json({ error: 'internal error' }, 500);
      }
    }
    return json({ error: 'not found' }, 404);
  },
};
