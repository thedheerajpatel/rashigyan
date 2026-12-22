// Cloudflare Pages Function: POST / GET /api/feedback
// Anonymous accuracy analytics backed by Cloudflare D1 (zero PII / no birth data)

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Cache-Control': 'no-store'
};

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS_HEADERS }
  });
}

function cleanShort(val, fallback, maxLen = 32) {
  const s = String(val || '').trim().toLowerCase().replace(/[^a-z0-9._-]+/g, '');
  return s ? s.slice(0, maxLen) : fallback;
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestPost({ request, env }) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: 'Invalid JSON' }, 400);
  }
  const vote = body && body.vote === 'up' ? 'up' : (body && body.vote === 'down' ? 'down' : '');
  if (!vote) return json({ ok: false, error: 'vote must be "up" or "down"' }, 400);
  const mode = body.mode === 'horary' ? 'horary' : 'birth';
  const lang = ['hi', 'en', 'hg'].includes(body.lang) ? body.lang : 'hi';
  const model = cleanShort(body.model, 'unknown', 40);
  const topic = cleanShort(body.topic, 'general', 32);

  if (!env || !env.DB) {
    return json({ ok: true, stored: 'none', note: 'D1 binding DB not configured' }, 200);
  }
  try {
    await env.DB.prepare(
      'INSERT INTO feedback (vote, mode, lang, model, topic) VALUES (?, ?, ?, ?, ?)'
    ).bind(vote, mode, lang, model, topic).run();
    return json({ ok: true, stored: 'd1' }, 201);
  } catch (err) {
    return json({ ok: false, error: 'Failed to store feedback' }, 500);
  }
}

export async function onRequestGet({ env }) {
  if (!env || !env.DB) {
    return json({ ok: false, error: 'D1 binding DB not configured' }, 503);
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
      byLang: (byLang && byLang.results) || []
    });
  } catch (err) {
    return json({ ok: false, error: 'Failed to load analytics' }, 500);
  }
}
