/**
 * FS AI — Rate-limit middleware.
 * Free-tier friendly: D1-backed when env.DB is bound so limits survive
 * across Worker isolates, in-memory fallback otherwise. Returns a 429
 * Response when the limit is hit, otherwise null (allow).
 *
 * The D1 counter is ONE atomic upsert (INSERT ... ON CONFLICT DO
 * UPDATE ... RETURNING): the old SELECT-then-UPDATE let a concurrent
 * burst all read the same count and slip past the limit together, and
 * its per-request DELETE sweep cost a D1 write on every request.
 * An expired window is reset inside the same upsert.
 *
 * Buckets: reads 100/min, writes 30/min, and a stricter 20/min for
 * the public credential/abuse surfaces (login, newsletter subscribe /
 * unsubscribe) so password guessing and list-bombing hit a wall long
 * before the generic write budget. The OAuth callback (a GET that
 * exchanges a code) gets its own 30/min bucket.
 */
import { jsonError } from './validation.js';

const memoryStore = new Map(); // key -> { count, resetAt }

const DEFAULT_LIMIT = 100; // requests
const DEFAULT_WINDOW_MS = 60 * 1000; // per minute
const WRITE_LIMIT = 30; // stricter for POST/PUT/DELETE
const SENSITIVE_LIMIT = 20; // login + newsletter public POSTs (per IP; login also has the 5/email lockout)

export function clientKey(request) {
  // CF-Connecting-IP is set by Cloudflare on every real request and
  // cannot be spoofed through the edge; X-Forwarded-For is only a
  // local-dev fallback where no edge exists.
  return request.headers.get('CF-Connecting-IP')
    || request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim()
    || 'unknown';
}

export function rateBucket(request) {
  const method = request.method.toUpperCase();
  let path = '/';
  try { path = new URL(request.url).pathname.replace(/\/+$/, '') || '/'; } catch { /* keep '/' */ }
  if (method === 'POST' && path === '/api/auth/login') return { name: 'login', limit: SENSITIVE_LIMIT };
  if (method === 'POST' && (path === '/api/newsletter/subscribe' || path === '/api/newsletter/unsubscribe')) {
    return { name: 'newsletter', limit: SENSITIVE_LIMIT };
  }
  if (method === 'GET' && /^\/api\/social\/oauth\/[a-z]+\/callback$/.test(path)) {
    return { name: 'oauth-callback', limit: WRITE_LIMIT };
  }
  return method === 'GET'
    ? { name: 'read', limit: DEFAULT_LIMIT }
    : { name: 'write', limit: WRITE_LIMIT };
}

const UPSERT_SQL =
  'INSERT INTO rate_limits (key, count, reset_at) VALUES (?, 1, ?) ' +
  'ON CONFLICT(key) DO UPDATE SET ' +
  'count = CASE WHEN rate_limits.reset_at <= ? THEN 1 ELSE rate_limits.count + 1 END, ' +
  'reset_at = CASE WHEN rate_limits.reset_at <= ? THEN ? ELSE rate_limits.reset_at END ' +
  'RETURNING count, reset_at';

async function d1Check(env, key, limit, windowMs) {
  const now = Date.now();
  const nowIso = new Date(now).toISOString();
  const resetIso = new Date(now + windowMs).toISOString();
  try {
    const { results } = await env.DB.prepare(UPSERT_SQL)
      .bind(key, resetIso, nowIso, nowIso, resetIso).all();
    const row = results && results[0];
    if (!row) return null;
    const count = Number(row.count) || 0;
    return { allowed: count <= limit, remaining: Math.max(0, limit - count) };
  } catch {
    return null; // D1 table missing — fall through to in-memory.
  }
}

function memoryCheck(key, limit, windowMs) {
  const now = Date.now();
  const entry = memoryStore.get(key);
  if (!entry || entry.resetAt <= now) {
    memoryStore.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1 };
  }
  entry.count += 1;
  return { allowed: entry.count <= limit, remaining: Math.max(0, limit - entry.count) };
}

export async function rateLimit(request, env) {
  const bucket = rateBucket(request);
  const key = `${clientKey(request)}:${bucket.name}`;
  let result = null;
  if (env && env.DB) result = await d1Check(env, key, bucket.limit, DEFAULT_WINDOW_MS);
  if (!result) result = memoryCheck(key, bucket.limit, DEFAULT_WINDOW_MS);
  if (!result.allowed) {
    return jsonError('Too many requests — please slow down and try again in a minute.', 429, { retryAfterSeconds: 60 });
  }
  return null;
}
