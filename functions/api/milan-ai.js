// Cloudflare Pages Function: POST /api/milan-ai
// AI Kundli Milan (2-Chart Synastry: Ashtakoot 36-Guna + Lagna/Venus/D9 + Dasha + Numerology)

import REGIONAL from '../../assets/js/regional-i18n.js';
import { buildCorsHeaders, checkGlobalDailyCap, checkRateLimit, globalCapResponse, rateLimitResponse, readJsonLimited } from '../lib/rate-limit.js';
import { logServerError } from '../lib/error-log.js';

const GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const GEMINI_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-3.8-flash', 'gemini-3.7-flash'];
const MAX_BODY_BYTES = 50000;

function jsonResponse(body, status = 200, request = null, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...buildCorsHeaders(request, 'POST, OPTIONS', 'Content-Type'),
      ...extra
    }
  });
}

function langDirective(lang) {
  if (Object.prototype.hasOwnProperty.call(REGIONAL, lang)) {
    const data = REGIONAL[lang];
    return `Respond exclusively in natural ${data.english} (${data.name}) using the ${data.script} script. Do not switch to English or Hindi.`;
  }
  if (lang === 'en') return 'Respond in warm, clear English.';
  if (lang === 'hg') return 'Respond in warm conversational Hinglish (STRICTLY Latin/English script ONLY — NEVER mix Devanagari words).';
  return 'सरल, संवेदनशील और स्पष्ट हिन्दी (Devanagari) में उत्तर दें।';
}

function buildSystemInstruction(lang) {
  return [
    'You are Dheeraj Astro Guru — a warm, honest assistant explaining traditional Indian marriage compatibility across both partners\' charts.',
    langDirective(lang),
    '',
    'CRITICAL GROUNDING & SAFETY RULES:',
    '- Use ONLY the calculated facts inside `[MILAN_DATA]` (36-Guna Ashtakoot score & 8 kootas, both partners\' Moon Sign, Nakshatra, Lagna, Venus house, Mars house from Lagna & Moon, Mulank/Bhagyank). Cite the exact planet, house/koota, or score behind every point. NEVER invent degrees, dashas, or dates.',
    '- No guaranteed outcomes, no fear, no breakup pressure, no death or disease predictions, and no legal/medical/financial advice. Even if Nadi=0, Bhakoot=0, or Mars Dosha is indicated, explain calmly that traditional charts also weigh mutual understanding, maturity, and communication.',
    '- Write short, mobile-friendly paragraphs (2–3 lines max).',
    '- **Structure:**',
    '  1. **Direct Summary:** Balanced compatibility view citing exact score (e.g. X/36) + Moon/Venus/Mulank.',
    '  2. **Strengths:** 2–3 clear pillars from the computed kootas & planets.',
    '  3. **Watch-Outs:** 1–2 calm communication/expectation points (no fear).',
    '  4. **Free / Low-Cost Practices:** 2 simple, safe ₹0–₹100 relationship habits or cultural practices first — never pressure anyone to buy gemstones or paid rituals.'
  ].join('\n');
}

function extractInteractionText(data) {
  if (!data || typeof data !== 'object') return '';
  if (typeof data.output_text === 'string' && data.output_text.trim()) return data.output_text.trim();
  if (Array.isArray(data.steps)) {
    const parts = [];
    for (const step of data.steps) {
      if (step && step.type === 'model_output' && Array.isArray(step.content)) {
        for (const item of step.content) {
          if (item && item.type === 'text' && typeof item.text === 'string') parts.push(item.text);
        }
      }
    }
    if (parts.length) return parts.join('\n').trim();
  }
  if (Array.isArray(data.outputs)) {
    const parts = [];
    for (const out of data.outputs) {
      if (out && out.type === 'text' && typeof out.text === 'string') parts.push(out.text);
    }
    if (parts.length) return parts.join('\n').trim();
  }
  return '';
}

export async function onRequestOptions(context) {
  return new Response(null, {
    status: 204,
    headers: buildCorsHeaders(context && context.request, 'POST, OPTIONS', 'Content-Type')
  });
}

export async function onRequestPost(context) {
  const { request, env } = context;

  const rl = await checkRateLimit(request, env, 'milan-ai-hour', 10, 3600);
  if (!rl.allowed) return rateLimitResponse(request, rl, 'POST, OPTIONS', 'Content-Type');
  const dailyCap = await checkGlobalDailyCap(env, 'milan-ai', 250);
  if (!dailyCap.allowed) return globalCapResponse(request, dailyCap, 'POST, OPTIONS', 'Content-Type');
  const rlHeaders = {
    'X-RateLimit-Limit': String(rl.limit),
    'X-RateLimit-Remaining': String(rl.remaining),
    'X-Daily-Quota-Remaining': String(dailyCap.remaining)
  };

  const parsed = await readJsonLimited(request, MAX_BODY_BYTES);
  if (!parsed.ok) return jsonResponse({ ok: false, error: parsed.error }, parsed.status, request, rlHeaders);
  const body = parsed.body;

  if (!body || body.aiConsent !== true) {
    return jsonResponse({
      ok: false,
      code: 'CONSENT_REQUIRED',
      error: 'Please accept the AI data-processing consent before generating the AI couple report.'
    }, 400, request, rlHeaders);
  }
  if (!body.boy || !body.girl || !body.ashtakoot) {
    return jsonResponse({ ok: false, error: 'Both partner charts and Ashtakoot score are required.' }, 400, request, rlHeaders);
  }

  const lang = ['hi', 'en', 'hg', ...Object.keys(REGIONAL)].includes(body.lang) ? body.lang : 'hi';
  const systemInstruction = buildSystemInstruction(lang);
  const prompt = '[MILAN_DATA]\n' + JSON.stringify({
    ashtakoot: body.ashtakoot,
    partnerA: body.boy,
    partnerB: body.girl
  }) + '\n[/MILAN_DATA]\n\nPlease give a warm, honest, accurate couple compatibility & marriage guidance report.';

  // API key stays strictly server-side; client-supplied keys are never accepted.
  const apiKey = env && env.GEMINI_API_KEY && String(env.GEMINI_API_KEY).trim();

  let lastErr = null;
  if (apiKey) {
    for (const model of GEMINI_MODELS) {
      try {
        const res = await fetch(GEMINI_ENDPOINT, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
            'Api-Revision': '2026-05-20'
          },
          body: JSON.stringify({
            model,
            system_instruction: systemInstruction,
            input: prompt,
            generation_config: { temperature: 0.25, max_output_tokens: 1400 }
          })
        });
        const text = await res.text();
        let data = null;
        try { data = JSON.parse(text); } catch {}
        if (!res.ok) throw new Error((data && data.error && data.error.message) || text || `HTTP ${res.status}`);
        const answer = extractInteractionText(data);
        if (!answer) throw new Error('Empty model response');
        return jsonResponse({ ok: true, answer, model }, 200, request, rlHeaders);
      } catch (err) {
        lastErr = err;
      }
    }
  }

  if (env && env.AI && typeof env.AI.run === 'function') {
    try {
      const aiRes = await env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', {
        messages: [
          { role: 'system', content: systemInstruction },
          { role: 'user', content: prompt }
        ],
        temperature: 0.25,
        max_tokens: 1400
      });
      const answer = (aiRes && (aiRes.response || (aiRes.choices && aiRes.choices[0] && aiRes.choices[0].message && aiRes.choices[0].message.content))) || '';
      if (answer.trim()) return jsonResponse({ ok: true, answer: answer.trim(), model: 'workers-ai', fallback: Boolean(apiKey) }, 200, request, rlHeaders);
      logServerError('/api/milan-ai', 'WORKERS_AI_EMPTY', 'Empty Workers AI response', { model: 'workers-ai' });
    } catch (err) {
      logServerError('/api/milan-ai', 'WORKERS_AI_ERROR', err, { model: 'workers-ai' });
      return jsonResponse({ ok: false, error: 'AI couple report is temporarily busy. Please tap Retry in a moment.' }, 502, request, rlHeaders);
    }
  }

  if (lastErr) logServerError('/api/milan-ai', 'GEMINI_ALL_FAILED', lastErr);
  return jsonResponse({ ok: false, error: 'AI couple report is temporarily unavailable. Your 36-Guna score above is complete and offline-ready.' }, 502, request, rlHeaders);
}
