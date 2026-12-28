// Cloudflare Pages Function: POST / GET /api/event
// Anonymous daily funnel step counters backed by Cloudflare D1 (zero PII, no birth data, no IP stored)

import { buildCorsHeaders, checkRateLimit, constantTimeEqual, rateLimitResponse, readJsonLimited } from '../lib/rate-limit.js';
import { logServerError } from '../lib/error-log.js';

const ALLOWED_STEPS = new Set(['form_started', 'chart_created', 'question_asked', 'error']);
const ALLOWED_LANGS = new Set(['en', 'hg', 'hi', 'or', 'mr', 'gu', 'bn']);

function json(body, status = 200, request = null) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...buildCorsHeaders(request, 'GET, POST, OPTIONS', 'Content-Type, Authorization')
    }
  });
}

export async function onRequestOptions(context) {
  return new Response(null, {
    status: 204,
    headers: buildCorsHeaders(context && context.request, 'GET, POST, OPTIONS', 'Content-Type, Authorization')
  });
}

export async function onRequestPost({ request, env }) {
  const rl = await checkRateLimit(request, env, 'event-hour', 120, 3600);
  if (!rl.allowed) return rateLimitResponse(request, rl, 'GET, POST, OPTIONS', 'Content-Type, Authorization');

  const parsed = await readJsonLimited(request, 1024);
  if (!parsed.ok) return json({ ok: false, error: parsed.error }, parsed.status, request);
  const body = parsed.body || {};

  const step = String(body.step || '').trim();
  if (!ALLOWED_STEPS.has(step)) {
    return json({ ok: false, error: 'step must be one of: form_started, chart_created, question_asked, error' }, 400, request);
  }
  const rawLang = String(body.lang || 'en').trim().toLowerCase();
  const lang = ALLOWED_LANGS.has(rawLang) ? rawLang : 'en';
  const day = new Date().toISOString().slice(0, 10);

  if (!env || !env.DB) {
    return json({ ok: true, stored: 'none' }, 202, request);
  }
  try {
    await env.DB.prepare(
      `INSERT INTO funnel_events (day, step, lang, count) VALUES (?, ?, ?, 1)
       ON CONFLICT(day, step, lang) DO UPDATE SET count = count + 1`
    ).bind(day, step, lang).run();
    return json({ ok: true, stored: 'd1' }, 202, request);
  } catch (err) {
    // Graceful no-op before migration 0005_funnel_events.sql is applied on remote D1
    if (/no such table/i.test(String((err && err.message) || err))) {
      return json({ ok: true, stored: 'pending_migration' }, 202, request);
    }
    logServerError('/api/event', 'D1_EVENT_FAIL', err);
    return json({ ok: false, error: 'Failed to record event' }, 500, request);
  }
}

export async function onRequestGet({ request, env }) {
  const adminToken = env && env.FEEDBACK_ADMIN_TOKEN ? String(env.FEEDBACK_ADMIN_TOKEN).trim() : '';
  if (!adminToken) {
    return json({ ok: false, error: 'Analytics endpoint is disabled (FEEDBACK_ADMIN_TOKEN not configured).' }, 503, request);
  }
  const auth = String((request && request.headers && request.headers.get('Authorization')) || '');
  if (!constantTimeEqual(auth, `Bearer ${adminToken}`)) {
    return json({ ok: false, error: 'Unauthorized' }, 401, request);
  }
  if (!env || !env.DB) {
    return json({ ok: false, error: 'D1 binding DB not configured' }, 503, request);
  }
  try {
    const byStep = await env.DB.prepare(
      'SELECT step, SUM(count) AS total FROM funnel_events GROUP BY step ORDER BY total DESC'
    ).all();
    const byDay = await env.DB.prepare(
      'SELECT day, step, SUM(count) AS total FROM funnel_events GROUP BY day, step ORDER BY day DESC, step ASC LIMIT 120'
    ).all();
    const byLang = await env.DB.prepare(
      'SELECT lang, step, SUM(count) AS total FROM funnel_events GROUP BY lang, step ORDER BY lang ASC, step ASC'
    ).all();
    return json({
      ok: true,
      byStep: (byStep && byStep.results) || [],
      byDay: (byDay && byDay.results) || [],
      byLang: (byLang && byLang.results) || []
    }, 200, request);
  } catch (err) {
    if (/no such table/i.test(String((err && err.message) || err))) {
      return json({ ok: true, byStep: [], byDay: [], byLang: [], note: 'pending_migration' }, 200, request);
    }
    logServerError('/api/event', 'D1_EVENT_ANALYTICS_FAIL', err);
    return json({ ok: false, error: 'Failed to load event analytics' }, 500, request);
  }
}
