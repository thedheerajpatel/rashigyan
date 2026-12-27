// Shared CORS allowlist & privacy-safe rate limiter for Cloudflare Pages Functions
// Stores only SHA-256 hashed IP+bucket keys (no raw IP addresses persisted in D1).

const ALLOWED_EXACT = new Set([
  'https://dheerajastroguru.pages.dev',
  'https://dheerajastroguru.com',
  'https://www.dheerajastroguru.com'
]);

const PREVIEW_RE = /^https:\/\/[a-z0-9-]+\.dheerajastroguru\.pages\.dev$/i;
const LOCAL_RE = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i;

export function isAllowedOrigin(origin) {
  if (!origin) return false;
  return ALLOWED_EXACT.has(origin) || PREVIEW_RE.test(origin) || LOCAL_RE.test(origin);
}

export function buildCorsHeaders(request, methods = 'POST, OPTIONS', extraHeaders = 'Content-Type') {
  const origin = (request && request.headers && request.headers.get('Origin')) || '';
  const headers = {
    'Access-Control-Allow-Methods': methods,
    'Access-Control-Allow-Headers': extraHeaders,
    'Cache-Control': 'no-store',
    Vary: 'Origin'
  };
  if (isAllowedOrigin(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
  }
  return headers;
}

export function constantTimeEqual(a, b) {
  const sa = String(a || '');
  const sb = String(b || '');
  const len = Math.max(sa.length, sb.length);
  let diff = sa.length ^ sb.length;
  for (let i = 0; i < len; i++) {
    diff |= (sa.charCodeAt(i) || 0) ^ (sb.charCodeAt(i) || 0);
  }
  return diff === 0;
}

export function getClientIp(request) {
  if (!request || !request.headers) return 'unknown';
  const cfIp = String(request.headers.get('CF-Connecting-IP') || '').trim();
  if (cfIp) return cfIp;
  const xff = String(request.headers.get('X-Forwarded-For') || '').split(',')[0].trim();
  return xff || 'unknown';
}

async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
}

const memBuckets = new Map();

export function resetMemoryLimits() {
  memBuckets.clear();
}

export async function checkRateLimit(request, env, bucket, limit, windowSeconds) {
  const nowSec = Math.floor(Date.now() / 1000);
  const ip = getClientIp(request);
  const salt = (env && env.RATE_LIMIT_SALT) ? String(env.RATE_LIMIT_SALT) : 'dag-rl-v1';
  const key = `${bucket}:${await sha256Hex(`${salt}|${bucket}|${ip}`)}`;
  const nextWindowEnd = nowSec + windowSeconds;

  if (env && env.DB && typeof env.DB.prepare === 'function') {
    try {
      const row = await env.DB.prepare(
        `INSERT INTO rate_limits (key, count, window_end) VALUES (?, 1, ?)
         ON CONFLICT(key) DO UPDATE SET
           count = CASE WHEN window_end <= ? THEN 1 ELSE count + 1 END,
           window_end = CASE WHEN window_end <= ? THEN ? ELSE window_end END
         RETURNING count, window_end`
      ).bind(key, nextWindowEnd, nowSec, nowSec, nextWindowEnd).first();

      const count = Number((row && row.count) || 1);
      const windowEnd = Number((row && row.window_end) || nextWindowEnd);
      // Opportunistic light cleanup (~2% of requests)
      if (Math.random() < 0.02) {
        env.DB.prepare('DELETE FROM rate_limits WHERE window_end <= ?').bind(nowSec).run().catch(() => {});
      }
      return {
        allowed: count <= limit,
        limit,
        remaining: Math.max(0, limit - count),
        retryAfter: Math.max(1, windowEnd - nowSec),
        store: 'd1'
      };
    } catch {
      // Fall through to in-memory isolate limiter if D1 table isn't migrated yet
    }
  }

  let entry = memBuckets.get(key);
  if (!entry || entry.windowEnd <= nowSec) {
    entry = { count: 1, windowEnd: nextWindowEnd };
    memBuckets.set(key, entry);
    if (memBuckets.size > 5000) {
      for (const [k, v] of memBuckets) {
        if (v.windowEnd <= nowSec) memBuckets.delete(k);
      }
    }
  } else {
    entry.count += 1;
  }

  return {
    allowed: entry.count <= limit,
    limit,
    remaining: Math.max(0, limit - entry.count),
    retryAfter: Math.max(1, entry.windowEnd - nowSec),
    store: 'memory'
  };
}

// Global daily AI circuit-breaker cap across all IPs (protects free Gemini / Workers AI quotas).
// Reuses the existing D1 `rate_limits` table — zero schema migration required.
export async function checkGlobalDailyCap(env, bucket, defaultCap = 500) {
  const envCap = Number(env && env.DAILY_AI_CAP);
  const limit = Number.isFinite(envCap) && envCap > 0 ? Math.floor(envCap) : defaultCap;
  const now = new Date();
  const day = now.toISOString().slice(0, 10);
  const nextUtcMidnight = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  const nowSec = Math.floor(now.getTime() / 1000);
  const endSec = Math.floor(nextUtcMidnight / 1000);
  const retryAfter = Math.max(60, endSec - nowSec);
  const key = `global:${bucket}:${day}`;

  if (env && env.DB && typeof env.DB.prepare === 'function') {
    try {
      const row = await env.DB.prepare(
        `INSERT INTO rate_limits (key, count, window_end) VALUES (?, 1, ?)
         ON CONFLICT(key) DO UPDATE SET
           count = CASE WHEN window_end <= ? THEN 1 ELSE count + 1 END,
           window_end = CASE WHEN window_end <= ? THEN ? ELSE window_end END
         RETURNING count, window_end`
      ).bind(key, endSec, nowSec, nowSec, endSec).first();
      const used = Number((row && row.count) || 1);
      return { allowed: used <= limit, limit, used, remaining: Math.max(0, limit - used), retryAfter, store: 'd1' };
    } catch {
      // Fall through to in-memory isolate counter if D1 unavailable
    }
  }

  let entry = memBuckets.get(key);
  if (!entry || entry.windowEnd <= nowSec) {
    entry = { count: 1, windowEnd: endSec };
    memBuckets.set(key, entry);
  } else {
    entry.count += 1;
  }
  return { allowed: entry.count <= limit, limit, used: entry.count, remaining: Math.max(0, limit - entry.count), retryAfter, store: 'memory' };
}

export function globalCapResponse(request, cap, methods = 'POST, OPTIONS', extraHeaders = 'Content-Type') {
  return new Response(JSON.stringify({
    ok: false,
    code: 'DAILY_QUOTA_REACHED',
    error: 'Daily free AI limit has been reached to keep this service free. Please try again after 00:00 UTC (05:30 IST). Offline Kundli, KP Chart & Panchang continue to work freely.'
  }), {
    status: 429,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...buildCorsHeaders(request, methods, extraHeaders),
      'Retry-After': String(cap.retryAfter),
      'X-Daily-Quota-Limit': String(cap.limit),
      'X-Daily-Quota-Remaining': '0'
    }
  });
}

export function rateLimitResponse(request, rl, methods = 'POST, OPTIONS', extraHeaders = 'Content-Type') {
  return new Response(JSON.stringify({
    ok: false,
    code: 'RATE_LIMITED',
    error: `Too many requests. Please wait ${rl.retryAfter} seconds and try again.`
  }), {
    status: 429,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...buildCorsHeaders(request, methods, extraHeaders),
      'Retry-After': String(rl.retryAfter),
      'X-RateLimit-Limit': String(rl.limit),
      'X-RateLimit-Remaining': '0'
    }
  });
}

export async function readJsonLimited(request, maxBytes) {
  const lenHeader = Number((request && request.headers && request.headers.get('Content-Length')) || 0);
  if (lenHeader > maxBytes) return { ok: false, status: 413, error: 'Request payload is too large.' };
  let text = '';
  try {
    text = await request.text();
  } catch {
    return { ok: false, status: 400, error: 'Unable to read request body.' };
  }
  if (text.length > maxBytes) return { ok: false, status: 413, error: 'Request payload is too large.' };
  try {
    return { ok: true, body: JSON.parse(text) };
  } catch {
    return { ok: false, status: 400, error: 'Invalid JSON request body.' };
  }
}
