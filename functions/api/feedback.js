// Cloudflare Pages Function: POST / GET /api/feedback
// Anonymous accuracy analytics backed by Cloudflare D1 (zero PII / no birth data)

import { buildCorsHeaders, checkRateLimit, constantTimeEqual, rateLimitResponse, readJsonLimited } from '../lib/rate-limit.js';
import { logServerError } from '../lib/error-log.js';

function json(body, status = 200, request = null) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...buildCorsHeaders(request, 'GET, POST, OPTIONS', 'Content-Type, Authorization')
    }
  });
}

function cleanShort(val, fallback, maxLen = 32) {
  const s = String(val || '').trim().toLowerCase().replace(/[^a-z0-9._-]+/g, '');
  return s ? s.slice(0, maxLen) : fallback;
}

export async function onRequestOptions(context) {
  return new Response(null, {
    status: 204,
    headers: buildCorsHeaders(context && context.request, 'GET, POST, OPTIONS', 'Content-Type, Authorization')
  });
}

const ALLOWED_REASONS = ['', 'inaccurate_timing', 'wrong_chart_data', 'too_technical', 'wrong_language', 'unhelpful_remedy', 'other'];

export async function onRequestPost({ request, env }) {
  const rl = await checkRateLimit(request, env, 'feedback-hour', 30, 3600);
  if (!rl.allowed) return rateLimitResponse(request, rl, 'GET, POST, OPTIONS', 'Content-Type, Authorization');

  const parsed = await readJsonLimited(request, 8192);
  if (!parsed.ok) return json({ ok: false, error: parsed.error }, parsed.status, request);
  const body = parsed.body;
  const vote = body && body.vote === 'up' ? 'up' : (body && body.vote === 'down' ? 'down' : '');
  if (!vote) return json({ ok: false, error: 'vote must be "up" or "down"' }, 400, request);
  const mode = body.mode === 'horary' ? 'horary' : 'birth';
  const lang = ['hi', 'en', 'hg', 'or', 'mr', 'gu', 'bn'].includes(body.lang) ? body.lang : 'en';
  const model = cleanShort(body.model, 'unknown', 40);
  const topic = cleanShort(body.topic, 'general', 32);
  const rawReason = vote === 'down' ? cleanShort(body.reason, '', 32) : '';
  const reason = ALLOWED_REASONS.includes(rawReason) ? rawReason : (rawReason ? 'other' : '');

  if (!env || !env.DB) {
    return json({ ok: true, stored: 'none', note: 'D1 binding DB not configured' }, 200, request);
  }
  try {
    await env.DB.prepare(
      'INSERT INTO feedback (vote, mode, lang, model, topic, reason) VALUES (?, ?, ?, ?, ?, ?)'
    ).bind(vote, mode, lang, model, topic, reason).run();
    return json({ ok: true, stored: 'd1' }, 201, request);
  } catch (err) {
    // Graceful compatibility if migration 0004_feedback_reason.sql has not been applied yet on remote D1
    if (/no such column|has no column/i.test(String(err && err.message || err))) {
      try {
        await env.DB.prepare(
          'INSERT INTO feedback (vote, mode, lang, model, topic) VALUES (?, ?, ?, ?, ?)'
        ).bind(vote, mode, lang, model, topic).run();
        return json({ ok: true, stored: 'd1' }, 201, request);
      } catch (e2) {
        logServerError('/api/feedback', 'D1_INSERT_LEGACY_FAIL', e2);
        return json({ ok: false, error: 'Failed to store feedback' }, 500, request);
      }
    }
    logServerError('/api/feedback', 'D1_INSERT_FAIL', err);
    return json({ ok: false, error: 'Failed to store feedback' }, 500, request);
  }
}

export async function onRequestGet({ request, env }) {
  const adminToken = env && env.FEEDBACK_ADMIN_TOKEN ? String(env.FEEDBACK_ADMIN_TOKEN).trim() : '';
  if (!adminToken) {
    return json({ ok: false, error: 'Analytics endpoint is disabled (FEEDBACK_ADMIN_TOKEN not configured).' }, 503, request);
  }
  const auth = String((request && request.headers && request.headers.get('Authorization')) || '');
  const expected = `Bearer ${adminToken}`;
  if (!constantTimeEqual(auth, expected)) {
    return json({ ok: false, error: 'Unauthorized' }, 401, request);
  }
  if (!env || !env.DB) {
    return json({ ok: false, error: 'D1 binding DB not configured' }, 503, request);
  }
  try {
    const totals = await env.DB.prepare(
      "SELECT COUNT(*) AS total, SUM(CASE WHEN vote = 'up' THEN 1 ELSE 0 END) AS up, SUM(CASE WHEN vote = 'down' THEN 1 ELSE 0 END) AS down FROM feedback"
    ).first();
    const byModel = await env.DB.prepare(
      "SELECT model, COUNT(*) AS total, SUM(CASE WHEN vote = 'up' THEN 1 ELSE 0 END) AS up FROM feedback GROUP BY model ORDER BY total DESC LIMIT 10"
    ).all();
    const byLang = await env.DB.prepare(
      "SELECT lang, COUNT(*) AS total, SUM(CASE WHEN vote = 'up' THEN 1 ELSE 0 END) AS up FROM feedback GROUP BY lang ORDER BY total DESC"
    ).all();
    let byReason = [];
    try {
      const rRows = await env.DB.prepare(
        "SELECT reason, COUNT(*) AS total FROM feedback WHERE vote = 'down' AND reason != '' GROUP BY reason ORDER BY total DESC LIMIT 10"
      ).all();
      byReason = (rRows && rRows.results) || [];
    } catch {}
    const total = Number((totals && totals.total) || 0);
    const up = Number((totals && totals.up) || 0);
    const down = Number((totals && totals.down) || 0);
    const accuracyPct = total > 0 ? Math.round((up / total) * 100) : null;
    return json({
      ok: true,
      total,
      up,
      down,
      accuracyPct,
      byModel: (byModel && byModel.results) || [],
      byLang: (byLang && byLang.results) || [],
      byReason
    }, 200, request);
  } catch (err) {
    logServerError('/api/feedback', 'D1_ANALYTICS_FAIL', err);
    return json({ ok: false, error: 'Failed to load analytics' }, 500, request);
  }
}
