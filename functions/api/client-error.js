// Cloudflare Pages Function: POST /api/client-error
// Lightweight privacy-safe client JS error intake (strips query strings & PII; never logs birth data).

import { buildCorsHeaders, checkRateLimit, rateLimitResponse, readJsonLimited } from '../lib/rate-limit.js';
import { logServerError, sanitizeErrorMessage } from '../lib/error-log.js';

function json(body, status = 200, request = null) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...buildCorsHeaders(request, 'POST, OPTIONS', 'Content-Type')
    }
  });
}

export async function onRequestOptions(context) {
  return new Response(null, {
    status: 204,
    headers: buildCorsHeaders(context && context.request, 'POST, OPTIONS', 'Content-Type')
  });
}

export async function onRequestPost({ request, env }) {
  const rl = await checkRateLimit(request, env, 'client-err-hour', 20, 3600);
  if (!rl.allowed) return rateLimitResponse(request, rl, 'POST, OPTIONS', 'Content-Type');

  const parsed = await readJsonLimited(request, 2048);
  if (!parsed.ok) return json({ ok: false, error: parsed.error }, parsed.status, request);
  const body = parsed.body || {};

  const kind = body.kind === 'unhandledrejection' ? 'unhandledrejection' : 'error';
  const rawRoute = String(body.route || '/').split('?')[0].split('#')[0];
  const route = rawRoute.startsWith('/') ? rawRoute.slice(0, 64) : '/';
  const message = sanitizeErrorMessage(body.message || 'client error');
  const line = Number.isFinite(Number(body.line)) ? Math.max(0, Math.min(999999, Math.floor(Number(body.line)))) : 0;

  logServerError(route, `CLIENT_${kind.toUpperCase()}`, message, { status: line });
  return json({ ok: true }, 202, request);
}
