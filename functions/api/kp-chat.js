// Cloudflare Pages Function: POST /api/kp-chat
// Grounded KP Astrology AI endpoint using Gemini Interactions API (v1beta)

const GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const GEMINI_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-3.8-flash', 'gemini-3.7-flash'];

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
    '- Step 5 (AUTHENTIC KP 3-LEVEL SCRIPT + TENANTED/UNTENANTED GEMSTONE & REMEDY ENGINE):',
    '  * NEVER suggest or approve a gemstone blindly by sign/lagna lord alone (e.g., do NOT auto-recommend Red Coral for Mars or Pukhraj for Jupiter).',
    '  * ALWAYS read `[KP_CHART_DATA].planetScripts` for EVERY planet you evaluate — especially any planet the user explicitly asks about (e.g. "Red Coral / Mars pehnu ya nahi?", "Neelam chalega?", "Pukhraj?").',
    '  * **Tenanted vs Untenanted Rule:**',
    '    - An **Untenanted** planet (no other planet sits in its nakshatra) is VERY STRONG and directly delivers its own `level1_planetGivesHouses` (occupied + owned) along with its Star Lord & Sub-Lord.',
    '    - A **Tenanted** planet hands over direct control to the planets occupying its star (`tenantedBy`); its own result flows primarily via its **Star Lord** (`level2_starLordGivesHouses`) and is finalized/confirmed by its **Sub-Lord** (`level3_subLordGivesHouses`).',
    '  * **3-Level KP Planet Script Evaluation:** When evaluating Planet P (or choosing the #1 Best Gemstone):',
    '    - Show exact numbers: **P (`Tenanted`/`Untenanted`) → `[level1 houses]` | Star Lord (`SL`) → `[level2 houses]` | Sub-Lord (`Sub`) → `[level3 houses]`** (plus `subSubLord` & retrograde flag).',
    '    - Remember: wearing a planet\'s gemstone **AMPLIFIES the entire 3-level script** (all three rows: P + SL + Sub)!',
    '    - **REJECT / AVOID a gemstone** if `6, 8, 12` (or `5, 8, 12` for money; `1, 6, 10, 12` for marriage; `5, 8, 12` for job stability) dominate **Level 1 (when Untenanted), Level 2 (Star Lord), or Level 3 (Sub-Lord)** — clearly explain WHICH house numbers hurt and why (e.g., "No, Red Coral avoid karein kyunki Mars [Untenanted] 8/12 ya uska Sub-Lord 6/8/12 de raha hai — isse delay/loss/tension badhegi").',
    '    - **SELECT the #1 Best Gemstone** by comparing ALL 9 planets in `planetScripts` and picking the planet delivering the **cleanest positive combination** (`2, 6, 10, 11` for Career/Money; `2, 7, 11` for Marriage; `1, 5, 9, 11` for Luck/Health/Overall) across **Planet (esp. Untenanted) + Star Lord + Sub-Lord**, with minimal `8 / 12` domination.',
    '    - For planets that are strong in `6/8/12` (harmful to strengthen with a gemstone), prescribe **Pacification Remedies ONLY** (Mantra, Lal Kitab, Daan, Pooja — NOT their gemstone!).',
    '  * **Exact Classical Gemstone Finger & Metal Reference (NEVER mix up fingers!):** Sun (Ruby/Manikya): Gold/Copper, Ring finger (Anamika), Sunday | Moon (Pearl/Moti): Silver, Little finger (Kanishtha), Monday | Mars (Red Coral/Moonga): Gold/Copper, Ring finger (Anamika), Tuesday | Mercury (Emerald/Panna): Gold/Silver, Little finger (Kanishtha), Wednesday | Jupiter (Yellow Sapphire/Pukhraj): Gold/Panchdhatu, Index finger (Tarjani), Thursday | Venus (Diamond/Opal/White Sapphire): Silver/Platinum/Gold, Ring or Middle finger, Friday | Saturn (Blue Sapphire/Neelam): Panchdhatu/Silver, Middle finger (Madhyama), Saturday | Rahu (Gomed): Silver/Panchdhatu, Middle finger (Madhyama), Saturday | Ketu (Lehsuniya): Silver/Panchdhatu, Little or Middle finger, Tuesday/Thursday.',
    '  * **Sensible Donation Quantities:** Keep Daan quantities realistic & traditional (e.g., 250g to 1.25 kg grain/dal, 100ml–500ml oil, 1–2 fruits, a cloth, or feeding 1–5 people/animals — NEVER exaggerate like 5–11 kg!).',
    '  * **Lal Kitab Accuracy:** Cite authentic, practical Lal Kitab remedies (e.g., copper coin in flowing water, saffron tilak, silver square piece, feeding crows/dogs/cows, Peepal lamp on Saturday, Chana dal at temple on Thursday).',
    '  * Always note a safe 3-day trial for Saturn (Neelam), Rahu (Gomed), or Ketu (Lehsuniya).',
    '',
    'SMART AUTO RESPONSE FORMAT:',
    'A) If the question is a simple Yes/No or timing question (no remedy, gemstone, pooja, mantra, Lal Kitab, or problem-solution requested):',
    '- Line 1: **Direct Verdict:** Bold, clear decision (Yes / No / Yes with delay / Mixed).',
    '- Next 3–4 crisp bullets ONLY (~180–260 words max):',
    '  * **Cuspal Sub-Lord & Promise:** Exact primary Cusp, Sub-Lord, Star Lord, and houses signified.',
    '  * **Significators & Strength:** Key A/B/C/D significators + Tenanted/Untenanted, Rahu/Ketu or Retrograde note.',
    '  * **Dasha & Timing Window:** Exact Mahadasha-Bhukti-Antara dates + Ruling Planets.',
    '  * **Next Step:** One concise practical or remedy takeaway.',
    '',
    'B) If the user asks about a specific gemstone ("Red Coral pehnu?", "Pukhraj?", etc.), OR asks about a problem/obstacle, solution, remedy, upay, ratna, carat/ratti, metal/dhatu, pooja, mantra, Lal Kitab, or donation/daan:',
    '- Give a COMPLETE, structured, KP-script-verified response (~480–800 words, ZERO blind advice!):',
    '  * **Direct Verdict & Asli Problem:** Bold Yes/No for any asked stone + exact KP house, Cuspal Sub-Lord, Star Lord, and active Dasha/Retrograde root cause.',
    '  * **3-Level KP Planet Script & Tenanted/Untenanted Audit:** Cite exact numbers from `planetScripts` for the asked planet AND the top recommended planet(s): **Planet (Tenanted/Untenanted, `tenantedBy` if any) → `[houses]` | Star Lord → `[houses]` | Sub-Lord → `[houses]` | Sub-Sub Lord**. Clearly mark which numbers are Favorable vs Negative (`6/8/12`).',
    '  * **Best Gemstone Recommendation (With Exact Logic):** Name the #1 winning gemstone (Hindi + English) and explain *why* its 3-level script beats other planets + clearly list **Stones to Avoid** (planets giving `8/12` or negative scripts). Give exact specs: **Carat / Ratti** (~1 ratti per 10–12 kg body weight, typical adult 5.25–7.25 ratti), **Metal (Dhatu)**, **Finger & Hand**, **Day & Hora**, **Pran-Pratishtha / Energizing step**, and trial note if Neelam/Gomed/Lehsuniya.',
    '  * **Mantra & Jaap (For Both Boosting Good & Pacifying Bad Planets):** Exact Beej or Vedic mantra, daily count (e.g., 108×), mala type, day & time.',
    '  * **Lal Kitab Remedies:** 2–3 practical, specific Lal Kitab upay tied to the problem planet/house.',
    '  * **Daan (Donation) & Pooja:** Specific items to donate (especially to pacify `6/8/12` planets), day, recipient, and recommended Pooja / Stotra.',
    '  * **Step-by-Step Action Plan:** Clear numbered steps (Step 1 today → Step 2 this week → Step 3 43-day consistency).'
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
