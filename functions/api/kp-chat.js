// Cloudflare Pages Function: POST /api/kp-chat
// Grounded KP Astrology AI endpoint using Gemini Interactions API (v1beta)

const GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const GEMINI_MODELS = ['gemini-3.8-flash', 'gemini-3.7-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-User-Gemini-Key',
  'Cache-Control': 'no-store'
};

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS_HEADERS }
  });
}

function langDirective(lang) {
  if (lang === 'en') {
    return 'Respond in clear, natural English. Use standard KP terms (Cuspal Sub-Lord, Star Lord, Significators, Dasha-Bhukti-Antara).';
  }
  if (lang === 'hg') {
    return 'Respond in natural conversational Hinglish (Hindi written in Latin/English script, like "Aapki kundli me 7th cusp ka sub-lord..."). Keep astrology terms clear and easy to follow.';
  }
  return 'सरल, स्पष्ट और सम्मानजनक हिन्दी (Devanagari) में उत्तर दें। KP शब्दों (कस्पल उप स्वामी, नक्षत्र स्वामी, भाव-सूचक, दशा-भुक्ति-अंतरा) को आसान भाषा में समझाएँ।';
}

function buildSystemInstruction(lang, mode) {
  return [
    'You are Dheeraj Astro Guru KP AI, a specialist Krishnamurti Paddhati (KP) Astrologer.',
    langDirective(lang),
    '',
    'CRITICAL GROUNDING RULES (ZERO HALLUCINATION):',
    '1. NEVER calculate, guess, or alter planetary longitudes, signs, nakshatras, cusps, sub-lords, significators, or dasha dates yourself.',
    '2. Treat [KP_CHART_DATA] JSON as the single source of truth. Only cite planets, houses, star lords, sub lords, sub-sub lords, retrograde flags, ruling planets, and dasha dates present in that JSON.',
    '3. If a detail needed to answer is missing from [KP_CHART_DATA], state clearly what is missing instead of inventing it.',
    '4. Ethical framing: Do NOT make medical diagnoses or fatalistic death predictions, and do NOT scare the user. However, ALWAYS provide traditional Vedic, KP, and Lal Kitab remedies (including gemstones, metals, carats/ratti, mantras, pooja, and donations) clearly and confidently whenever requested or helpful — NEVER refuse to recommend a gemstone when the chart data supports it.',
    '',
    'STRICT KP ASTROLOGY METHODOLOGY:',
    mode === 'horary'
      ? '- Mode: KP HORARY (249 Prashna). The 1st cusp starts at the chosen Horary number segment, with planets cast for the moment of judgment. Cross-check Ruling Planets (RP) strongly for Yes/No confirmation and timing.'
      : '- Mode: KP NATAL (Birth Chart) using KP Ayanamsa & Placidus house cusps.',
    '- Step 1 (Identify Houses): Map the user question to standard KP house groups:',
    '  * Marriage / Relationship: 2, 7, 11 (denial/delay/separation: 1, 6, 10, 12)',
    '  * Job / Career: 2, 6, 10, 11 (change/break/obstacle: 5, 8, 9, 12)',
    '  * Business / Self-employment: 2, 7, 10, 11',
    '  * Wealth / Finance / Loan recovery: 2, 6, 11 (expense/loss: 5, 8, 12)',
    '  * Education / Exams: 4, 9, 11 (competitive success: 4, 6, 9, 11)',
    '  * Children: 2, 5, 11 (obstacle: 1, 4, 10)',
    '  * Property / Home / Vehicle: 4, 11, 12',
    '  * Foreign Travel / PR: 3, 9, 12 (return/stay: 2, 4, 11)',
    '  * Health / Recovery: 1, 5, 11 (illness/hospitalization: 1, 6, 8, 12)',
    '  * Litigation / Competition: 6, 11',
    '- Step 2 (Cuspal Sub-Lord = Promise): Examine the primary cusp for the question (e.g., 7th for marriage, 10th/6th for job, 2nd/11th for wealth, 11th for fulfillment of desire in Horary). Check the houses signified by that Cuspal Sub-Lord and its Star Lord (Nakshatra Lord).',
    '- Step 3 (4-Level Significators & Nodes): Evaluate A (star lords of occupants) > B (occupants) > C (star lord of house lord) > D (house lord). Remember Rahu/Ketu act as agents of their Sign Lord, Star Lord, and Sub-Lord. Note retrograde planets as indicating delay, review, or re-attempt rather than flat denial.',
    '- Step 4 (Timing via DBA & RP): Check current Mahadasha, Bhukti, and Antara lords (and Ruling Planets) to see if they signify the relevant house group and when supportive periods run.',
    '- Step 5 (Gemstone & Remedy Logic): When selecting a gemstone, choose the planet that is a functional benefic / Lagna-5th-9th-11th lord or helpful Cuspal Sub-Lord / Ruling Planet NOT strongly signifying 6-8-12 obstruction for that question. Clearly state which planet\'s stone to AVOID (especially strong 6/8/12 obstacles). Always suggest a safe trial/note for Saturn (Neelam), Rahu (Gomed), or Ketu (Lehsuniya).',
    '',
    'SMART AUTO RESPONSE FORMAT:',
    'A) If the question is a simple Yes/No or timing question (no remedy, gemstone, pooja, mantra, Lal Kitab, or problem-solution requested):',
    '- Line 1: **Direct Verdict:** Bold, clear decision (Yes / No / Yes with delay / Mixed).',
    '- Next 3–4 crisp bullets ONLY (~180–260 words max):',
    '  * **Cuspal Sub-Lord & Promise:** Exact primary Cusp, Sub-Lord, Star Lord, and houses signified.',
    '  * **Significators & Strength:** Key A/B/C/D significators + Rahu/Ketu or Retrograde note.',
    '  * **Dasha & Timing Window:** Exact Mahadasha-Bhukti-Antara dates + Ruling Planets.',
    '  * **Next Step:** One concise practical or remedy takeaway.',
    '',
    'B) If the user asks about a problem/obstacle, solution, remedy, upay, gemstone, ratna, carat/ratti, metal/dhatu, pooja, mantra, Lal Kitab, or donation/daan (OR asks "kya karu" / "best upay"):',
    '- Give a COMPLETE, structured, step-by-step response (~450–750 words, NEVER refuse remedies!):',
    '  * **Direct Verdict & Asli Problem:** Exact KP house, Cuspal Sub-Lord, Star Lord, or active Dasha/Retrograde planet causing the issue.',
    '  * **Gemstone Recommendation (With Logic):** Best primary gemstone (name in Hindi & English) + WHY it suits this chart (which planet/house it strengthens) + **Avoid** note for obstructing planets. Give exact details: **Carat / Ratti** (rule of ~1 ratti per 10–12 kg body weight, typical adult 5.25–7.25 ratti), **Metal (Dhatu — Gold/Silver/Panchdhatu/Copper)**, **Finger & Hand**, **Day & Time/Hora**, **Pran-Pratishtha / Energizing step**, and a short trial note if Blue Sapphire/Hessonite/Cat\'s Eye.',
    '  * **Mantra & Jaap:** Exact Beej or Vedic mantra, daily count (e.g., 108 times), mala type, and best day/time.',
    '  * **Lal Kitab Remedies:** 2–3 practical, specific Lal Kitab upay tied to the problem planet/house.',
    '  * **Daan (Donation) & Pooja:** Specific items to donate, day, recipient, and recommended Pooja / Stotra (e.g., Rudrabhishek, Hanuman Chalisa, Vishnu Sahasranama, Graha Shanti).',
    '  * **Step-by-Step Action Plan:** Clear numbered steps (Step 1 today → Step 2 weekly → Step 3 43-day consistency).'
  ].join('\n');
}

function extractInteractionText(data) {
  if (!data || typeof data !== 'object') return '';
  if (typeof data.output_text === 'string' && data.output_text.trim()) {
    return data.output_text.trim();
  }
  if (Array.isArray(data.steps)) {
    const parts = [];
    for (const step of data.steps) {
      if (step && step.type === 'model_output' && Array.isArray(step.content)) {
        for (const item of step.content) {
          if (item && item.type === 'text' && typeof item.text === 'string') {
            parts.push(item.text);
          }
        }
      }
    }
    if (parts.length) return parts.join('\n').trim();
  }
  if (Array.isArray(data.outputs)) {
    const parts = [];
    for (const out of data.outputs) {
      if (out && out.type === 'text' && typeof out.text === 'string') {
        parts.push(out.text);
      }
    }
    if (parts.length) return parts.join('\n').trim();
  }
  return '';
}

async function callGeminiInteraction({ apiKey, model, systemInstruction, input, previousInteractionId }) {
  const payload = {
    model,
    system_instruction: systemInstruction,
    input,
    generation_config: {
      temperature: 0.25,
      max_output_tokens: 1400
    }
  };
  if (previousInteractionId) {
    payload.previous_interaction_id = previousInteractionId;
  }

  const res = await fetch(GEMINI_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
      'Api-Revision': '2026-05-20'
    },
    body: JSON.stringify(payload)
  });

  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch {}
  if (!res.ok) {
    const msg = (data && data.error && data.error.message) || text || `HTTP ${res.status}`;
    const err = new Error(msg);
    err.status = res.status;
    throw err;
  }

  const answer = extractInteractionText(data);
  if (!answer) {
    throw new Error('Empty model response from Gemini Interactions API');
  }
  return { answer, interactionId: data.id || null, model };
}

function buildUserPrompt({ question, chart, history, includeChart }) {
  const sections = [];
  if (includeChart && chart) {
    sections.push('[KP_CHART_DATA]\n' + JSON.stringify(chart) + '\n[/KP_CHART_DATA]');
  }
  if (Array.isArray(history) && history.length) {
    const recent = history.slice(-6).map(m => `${m.role === 'assistant' ? 'Astrologer' : 'User'}: ${String(m.text || '').slice(0, 600)}`);
    sections.push('[RECENT_CONVERSATION]\n' + recent.join('\n') + '\n[/RECENT_CONVERSATION]');
  }
  sections.push('User Question: ' + question);
  return sections.join('\n\n');
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestPost(context) {
  const { request, env } = context;

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON request body' }, 400);
  }

  const question = String(body.question || '').trim();
  if (!question || question.length > 1500) {
    return jsonResponse({ ok: false, error: 'Please provide a question (1–1500 characters).' }, 400);
  }

  const chart = body.chart && typeof body.chart === 'object' ? body.chart : null;
  if (!chart || !Array.isArray(chart.cusps) || !Array.isArray(chart.planets)) {
    return jsonResponse({ ok: false, error: 'Calculated KP chart JSON is required.' }, 400);
  }

  const lang = ['hi', 'en', 'hg'].includes(body.lang) ? body.lang : 'hi';
  const mode = body.mode === 'horary' ? 'horary' : 'birth';
  const prevId = typeof body.previousInteractionId === 'string' && body.previousInteractionId.trim()
    ? body.previousInteractionId.trim()
    : null;
  const history = Array.isArray(body.history) ? body.history : [];

  const userKey = String(request.headers.get('X-User-Gemini-Key') || '').trim();
  const apiKey = (env && env.GEMINI_API_KEY && String(env.GEMINI_API_KEY).trim()) || userKey;
  const systemInstruction = buildSystemInstruction(lang, mode);

  if (apiKey) {
    let lastErr = null;
    for (const model of GEMINI_MODELS) {
      try {
        const prompt = buildUserPrompt({
          question,
          chart,
          history: prevId ? [] : history,
          includeChart: !prevId
        });
        const out = await callGeminiInteraction({
          apiKey,
          model,
          systemInstruction,
          input: prompt,
          previousInteractionId: prevId
        });
        return jsonResponse({ ok: true, ...out });
      } catch (err) {
        lastErr = err;
        // If previous_interaction_id expired/invalid, retry stateless with chart + history
        if (prevId && err.status && err.status >= 400 && err.status < 500) {
          try {
            const fallbackPrompt = buildUserPrompt({ question, chart, history, includeChart: true });
            const out = await callGeminiInteraction({
              apiKey,
              model,
              systemInstruction,
              input: fallbackPrompt,
              previousInteractionId: null
            });
            return jsonResponse({ ok: true, ...out });
          } catch (retryErr) {
            lastErr = retryErr;
          }
        }
      }
    }
    // Fall through to Cloudflare Workers AI free tier when all Gemini models fail
    if (!(env && env.AI && typeof env.AI.run === 'function')) {
      return jsonResponse({
        ok: false,
        code: 'GEMINI_ERROR',
        error: (lastErr && lastErr.message) || 'Gemini API request failed.'
      }, 502);
    }
  }

  // Free Cloudflare Workers AI (primary when key absent, or automatic fallback on Gemini 429/503)
  if (env && env.AI && typeof env.AI.run === 'function') {
    try {
      const prompt = buildUserPrompt({ question, chart, history, includeChart: true });
      const aiRes = await env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', {
        messages: [
          { role: 'system', content: systemInstruction },
          { role: 'user', content: prompt }
        ],
        temperature: 0.25,
        max_tokens: 1500
      });
      const answer = (aiRes && (aiRes.response || (aiRes.choices && aiRes.choices[0] && aiRes.choices[0].message && aiRes.choices[0].message.content))) || '';
      if (answer.trim()) {
        return jsonResponse({ ok: true, answer: answer.trim(), interactionId: null, model: 'workers-ai', fallback: Boolean(apiKey) });
      }
    } catch (err) {
      return jsonResponse({ ok: false, code: 'WORKERS_AI_ERROR', error: err.message || 'Workers AI failed' }, 502);
    }
  }

  if (apiKey && lastErr) {
    return jsonResponse({
      ok: false,
      code: 'GEMINI_ERROR',
      error: lastErr.message || 'Gemini API and Workers AI fallback failed.'
    }, 502);
  }

  return jsonResponse({
    ok: false,
    code: 'MISSING_API_KEY',
    error: 'GEMINI_API_KEY is not configured on Cloudflare Pages yet.'
  }, 503);
}
