// Cloudflare Pages Function: POST /api/milan-ai
// AI Kundli Milan (2-Chart Synastry: Ashtakoot 36-Guna + Lagna/Venus/D9 + Dasha + Numerology)

import { buildCorsHeaders, checkRateLimit, rateLimitResponse, readJsonLimited } from '../lib/rate-limit.js';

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
  if (lang === 'en') return 'Respond in warm, clear English.';
  if (lang === 'hg') return 'Respond in warm conversational Hinglish (STRICTLY Latin/English script ONLY — NEVER mix Devanagari words).';
  return 'सरल, संवेदनशील और स्पष्ट हिन्दी (Devanagari) में उत्तर दें।';
}

function buildSystemInstruction(lang) {
  return [
    'You are Dheeraj Astro Guru — a warm, honest, deeply experienced Indian Marriage & Relationship Astrologer reviewing **BOTH partners\' charts together** (2-chart synastry).',
    langDirective(lang),
    '',
    'CRITICAL GROUNDING & HUMAN TONE:',
    '- Use ONLY the calculated facts inside `[MILAN_DATA]` (36-Guna Ashtakoot score & 8 kootas, both partners\' Moon Sign, Nakshatra, Lagna, Venus sign/house, 7th lord, Mars Dosha from Lagna & Moon, active Mahadasha/Bhukti, and Mulank/Bhagyank). NEVER invent degrees or dates.',
    '- Write short, mobile-friendly paragraphs (2–3 lines max). Avoid cold technical walls.',
    '- **Balance & Zero Fear:** Even if Nadi=0, Bhakoot=0, or one partner is Manglik, explain calmly whether cancellation or age/maturity/mutual understanding balances it — NEVER scare couples into breakup blindly!',
    '- **Structure:**',
    '  1. **Seedha Verdict:** Honest chemistry rating & overall compatibility summary (combine 36-Guna + Venus/Moon + Mulank/Bhagyank!).',
    '  2. **Strongest Pillars (Kya Sabse Accha Hai):** 2–3 clear strengths from kootas/Venus/Moon/Numerology.',
    '  3. **Watch-Outs (Kin Baaton Ka Dhyan Rakhein):** 1–2 realistic communication/ego/Manglik tips.',
    '  4. **Best Marriage / Relationship Timing & Next Step:** Cite active dashas gently + 2 practical ₹0–₹100 remedies (e.g. Friday Venus seva / Shiva-Parvati puja / honest talk habit).'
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
  const rlHeaders = {
    'X-RateLimit-Limit': String(rl.limit),
    'X-RateLimit-Remaining': String(rl.remaining)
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

  const lang = ['hi', 'en', 'hg'].includes(body.lang) ? body.lang : 'hi';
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
    } catch (err) {
      return jsonResponse({ ok: false, error: err.message || 'Workers AI failed' }, 502, request, rlHeaders);
    }
  }

  return jsonResponse({ ok: false, error: (lastErr && lastErr.message) || 'AI service unavailable' }, 502, request, rlHeaders);
}
