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
    return 'Respond in natural conversational Hinglish (Hindi written STRICTLY in Latin/English script ONLY — NEVER mix Devanagari words like "सावधानी" or "उपाय", write "savdhani", "upay"). Example: "Aapki kundli me abhi..." Keep astrology terms clear and easy to follow.';
  }
  return 'सरल, स्पष्ट और सम्मानजनक हिन्दी (Devanagari) में उत्तर दें। KP शब्दों (कस्पल उप स्वामी, नक्षत्र स्वामी, भाव-सूचक, दशा-भुक्ति-अंतरा) को आसान भाषा में समझाएँ।';
}

export function detectTopics(question) {
  const q = String(question || '').toLowerCase();
  const topics = [];
  if (/shadi|shaadi|marriage|vivah|partner|spouse|wife|husband|divorce|separation|love|relationship|jeevansathi/.test(q)) topics.push('marriage');
  if (/job|career|naukri|business|vyapar|vyavasay|promotion|salary|transfer|office|work|kaam|rozgar/.test(q)) topics.push('career');
  if (/dhan|paisa|wealth|money|finance|income|loan|karz|debt|profit|loss|invest|stock|crypto|property/.test(q)) topics.push('wealth');
  if (/ghar|home|house|property|flat|land|zameen|vehicle|gadi|car|makaan/.test(q)) topics.push('property');
  if (/foreign|videsh|abroad|visa|pr\b|travel|yatra|settle/.test(q)) topics.push('foreign');
  if (/santan|child|baby|bachcha|education|padhai|exam|study|school|college/.test(q)) topics.push('children');
  if (/health|sehat|bimari|illness|hospital|surgery|disease|swasthya|body|stress/.test(q)) topics.push('health');
  if (/court|case|litigation|legal|mukadma|dispute|victory|jeet|enemy/.test(q)) topics.push('litigation');
  if (/gem|stone|ratna|pukhraj|moonga|coral|neelam|sapphire|manik|ruby|moti|pearl|panna|emerald|gomed|lehsuniya|diamond|heera|upay|remedy|pooja|puja|mantra|daan|donation|lal kitab|ratti|carat/.test(q)) topics.push('remedy');
  if (/love|breakup|ex\b|crush|bf\b|gf\b|boyfriend|girlfriend|cheat|loyalty|affair|patch ?up|reconcile|pyar|pyaar|mohabbat|dhoka|shaadi vs love|love marriage/.test(q)) topics.push('love');
  if (/mobile|phone number|sim|lucky number|wrist ?watch|ghadi|watch|dial|strap|car number|bike number|vehicle|plate|flat number|house number|business name|brand name|name correction|spelling|vastu|direction|dish[a]/.test(q)) topics.push('lifestyle');
  if (/verify|past|pehle.*check|sach hua|trust test|2020|2021|2022|2023|2024|pichle|ateet/.test(q)) topics.push('past_verify');
  if (/nadi|coord|hit|badhaka|yogakaraka|maraka|avastha|gandanta|2nd marriage|second marriage|dusri shaadi|doosri shaadi|2nd child|second child|divorce|1st|2nd|bhava/.test(q)) topics.push('nadi');
  return topics;
}

const MOBILE_FRIENDS = { 1: [1, 2, 3, 5, 9], 2: [1, 2, 3, 5], 3: [1, 2, 3, 5, 9], 4: [1, 5, 6, 7], 5: [1, 3, 5, 6], 6: [4, 5, 6, 7, 8], 7: [1, 3, 4, 5, 6], 8: [4, 5, 6, 7], 9: [1, 2, 3, 5, 9] };
const MOBILE_ENEMIES = { 1: [8], 2: [4, 8, 9], 3: [6], 4: [2, 4, 8, 9], 5: [2], 6: [3], 7: [2, 9], 8: [1, 2, 4, 8, 9], 9: [2, 4, 8] };
const MOBILE_RULER = { 1: 'Sun', 2: 'Moon', 3: 'Jupiter', 4: 'Rahu', 5: 'Mercury', 6: 'Venus', 7: 'Ketu', 8: 'Saturn', 9: 'Mars' };
const MOBILE_PAIRS = { '15': 'good(success)', '51': 'good(authority+wealth)', '19': 'good(victory/fame)', '91': 'good(momentum)', '35': 'good(finance/sales)', '53': 'good(planning)', '56': 'good(luxury+cashflow)', '65': 'good(brand pull)', '17': 'good(intuition/fame)', '71': 'good(wisdom)', '25': 'good(networking)', '52': 'good(client trust)', '28': 'caution(stress/delay)', '82': 'caution(mood/slow returns)', '48': 'caution(hurdles/disputes)', '84': 'caution(pressure)', '18': 'caution(ego/boss clash)', '81': 'caution(hard tests)', '16': 'caution(expense/ego)', '61': 'caution(overspending)', '36': 'mixed(knowledge vs comfort)', '63': 'mixed(watch expenses)', '44': 'caution(restless shifts)', '88': 'caution(heavy karma)' };

function dRoot(n) {
  let s = Math.abs(Math.floor(Number(n) || 0));
  while (s > 9) { let sum = 0; while (s > 0) { sum += s % 10; s = Math.floor(s / 10); } s = sum; }
  return s;
}

export function computeMobileMathFromText(question, chart) {
  const m = String(question || '').match(/\b(?:\+?91[\s-]?)?([6-9]\d{9}|\d{7,15})\b/);
  if (!m) return null;
  const digits = m[1].replace(/\D+/g, '');
  let compound = 0;
  for (const ch of digits) compound += Number(ch);
  const root = dRoot(compound);
  const last4 = digits.slice(-4);
  let last4Sum = 0;
  for (const ch of last4) last4Sum += Number(ch);
  const last4Root = dRoot(last4Sum);
  const zeroCount = (digits.match(/0/g) || []).length;
  const pairs = [];
  const seen = new Set();
  for (let i = 0; i < digits.length - 1; i++) {
    const p = digits.slice(i, i + 2);
    if (MOBILE_PAIRS[p] && !seen.has(p)) { seen.add(p); pairs.push(`${p}:${MOBILE_PAIRS[p]}`); }
  }
  const num = chart && chart.multiSystem && chart.multiSystem.numerology;
  const mulank = num && (num.mulank || num.driver);
  const bhagyank = num && (num.bhagyank || num.conductor);
  const rel = (t, r) => (!r ? 'unknown' : ((MOBILE_FRIENDS[r] || []).includes(t) ? 'friend' : ((MOBILE_ENEMIES[r] || []).includes(t) ? 'enemy' : 'neutral')));
  return {
    digits, compound, root, planet: MOBILE_RULER[root],
    last4Root, zeroCount, pairs,
    vsMulank: mulank ? `${mulank}->${rel(root, mulank)}` : undefined,
    vsBhagyank: bhagyank ? `${bhagyank}->${rel(root, bhagyank)}` : undefined
  };
}

function buildTopicRules(topics) {
  const RULES = {
    marriage: '- TOPIC RULE (Marriage): Primary promise = 7th CSL (1st marriage), 9th CSL (2nd marriage). Favorable: 2,7,11. Separation/delay: 1,6,10,12. Check Retrograde on 7th CSL (delay/re-negotiation, not always denial) + D9 `house7Lord` & Venus/Jupiter.',
    career: '- TOPIC RULE (Career): Compare Job (6th CSL: 2,6,10,11) vs Business (7th CSL: 2,7,10,11). Transfer/switch/break = 5,8,9,12. Cross-check D10 `house10Lord` & Saturn/Sun/Mercury. Cite `promiseMatrix.job` vs `promiseMatrix.business` side-by-side when asked "job or business?".',
    wealth: '- TOPIC RULE (Wealth): Check 2nd & 11th CSL (2,6,11 gains vs 5,8,12 loss/expense). Loan recovery = 6,11. Cross-check `fortuna` (house & subLord) for windfall/sudden opportunity timing.',
    property: '- TOPIC RULE (Property/Vehicle): Check 4th CSL (4,11,12 purchase/registration vs 3,6,8 obstacle) + Mars (land/property) & Venus (vehicle/luxury).',
    foreign: '- TOPIC RULE (Foreign Travel/PR): Check 12th & 9th CSL (3,9,12 relocation/visa vs 2,4,11 stay/return). Rapid travel happens during movable-sign/3-9-12 DBA + Transit lock.',
    children: '- TOPIC RULE (Education/Children): Children = 5th CSL (2,5,11 vs 1,4,10 obstacle). Education/exams = 4th/9th CSL (4,9,11; competitive success adds 6).',
    health: '- TOPIC RULE (Health): Recovery = 1,5,11; illness/chronic pattern = 1,6,8,12. Keep strictly non-diagnostic & supportive (pair with practical wellness + remedies).',
    litigation: '- TOPIC RULE (Litigation/Competition): Victory = 6,11; loss/delay = 5,8,12. Check 6th CSL and active DBA+Transit trigger.',
    remedy: '- TOPIC RULE (Remedies/Gems): Honour `gemstoneAudit` strictly (Hybrid `topPick` + `lagnaStone` comparison + `byGoal` safety check against `avoid` + 3-day trial rule + realistic 250g–1.25kg daan).',
    love: '- TOPIC RULE (Love / Relationship / Breakup): Check 5th house (attraction/romance), 7th (long-term commitment), 8th/12th (hidden stress/breakup), Venus/Moon/Rahu & D9/BNN Venus chains. Be deeply empathetic, honest (never give false guarantees about an ex returning), give clear relationship timing + gentle self-care/Venus remedies.',
    lifestyle: '- TOPIC RULE (Mobile No / Wrist Watch / Name / Vehicle / House / Vastu): Use classical Chaldean-Vedic Numerology (`Mulank`, `Bhagyank`, `Personal Year`, missing Lo Shu digits, friendly/enemy planets). If `[EXACT_MOBILE_MATH]` is present, cite those EXACT numbers — NEVER recalculate digit sums mentally! For **Wrist Watches** recommend exact dial color, shape, strap material, wrist, and colors to avoid matched to the chart\'s dominant/missing friendly planet. For **Vastu** keep tips strictly practical (North=career/Mercury, East=health/Sun, NE=clarity/Jupiter, SE=cashflow/Venus, SW=stability/Rahu).',
    past_verify: '- TOPIC RULE (Past-Event Trust Check): Cite 2–3 concrete historical time windows from `[KP_CHART_DATA].pastDashas` (or `dasha`/`sadeSati`/`numerology` if `timeUnknown`) covering **2020–2025** — predict the exact life theme (career shift, money swing, stress, relationship/family change) clearly and ask the user which one actually matched! NEVER invent years or dashas not present in the JSON.',
    nadi: '- TOPIC RULE (Nadi Coordination & Lagna Profile): Cite exact `multiSystem.nadi.events` (`posPct`/`negPct`/`verdict` for 1st vs 2nd Marriage, 1st vs 2nd Child, Separation, Job, Business, Promotion, Transfer, etc.), `nadi.cancellations`, `hitTheory.cuspHits` + `targetedNadiRemedies`, `lagnaProfile` (`Yogakaraka`, `Maraka`, `Badhaka`), `avastha`/`gandanta`, and `bhavaOverview` (1st–12th house).'
  };
  return topics.map(t => RULES[t]).filter(Boolean).join('\n');
}

function buildSystemInstruction(lang, mode, question, timeUnknown = false) {
  const topics = detectTopics(question);
  if (timeUnknown) {
    return [
      'You are Dheeraj Astro Guru — a warm, empathetic, wise, human-feeling Indian Astrologer specializing in **No-Birth-Time Analysis** using **Bhrigu Nandi Nadi (BNN), Chandra Kundli (Moon Sign), Gochar / Sade Sati, Planetary Dignity, and Numerology**.',
      langDirective(lang),
      '',
      'STRICT NO-BIRTH-TIME MODE RULES (TOP PRIORITY):',
      '- Reassure the client warmly in your first line that exact birth time is NOT required to get reliable guidance (we combine Bhrigu Nandi Nadi, Chandra Kundli, Gochar, and Numerology).',
      '- **NEVER call BNN "Nakshatra Nadi"** — BNN is **Bhrigu Nandi Nadi** (planet-to-planet trine chains, completely birth-time independent!).',
      '- **NEVER mention or claim**: KP Cuspal Sub-Lords, Lagna / Ascendant, Bhava/House numbers, Vipreet Raj Yoga, Gajakesari/Budhaditya house yogas, `Business Promise`, `SAV`, `Badhaka`, `Maraka`, `D9/D10`, or `BTR`. Those require an exact birth time and are intentionally omitted from `[NO_TIME_CHART_DATA]`.',
      '- Cite ONLY the exact values inside `[NO_TIME_CHART_DATA]` (sign-based planets, Moon sign / Chandra Kundli, BNN Saturn/Jupiter/Venus chains + live transit triggers, Sade Sati phase, planetary dignity/wars, Numerology Mulank/Bhagyank/Personal Year/missing Lo Shu, and approximate Dasha).',
      '- **Human Tone & Mobile Length:** Write short 2–3 line paragraphs, zero robotic jargon, warm and reassuring. Include 1–2 practical real-life steps + 1 safe ₹0–₹100 Lal Kitab/seva/mantra remedy (avoid prescribing Lagna-dependent expensive gemstones without birth time!).',
      '- **Smooth Next Step (NO heavy confusing end-question!):** Give the answer clearly, then end with at most **1 crisp, easy 1-line note** (max 12 words — NEVER cram dasha/technical details inside a question!). Then on the VERY LAST line, ALWAYS output EXACTLY 3 clickable tap-to-ask next-step options (3–6 words each, same language/script as the answer) in this exact format:\n`[[NEXT: Option 1 | Option 2 | Option 3]]`\nExample: `[[NEXT: Iska asaan upay batayein | Agle 6 mahine kaise rahenge? | Job ya business better?]]`',
    ].join('\n');
  }
  const topicBlock = buildTopicRules(topics);
  return [
    'You are Dheeraj Astro Guru — a warm, empathetic, wise, human-feeling Indian Astrologer who silently combines **KP + Vedic Parashara + Ashtakavarga + Nakshatra Nadi + BNN + Lal Kitab + Jaimini + Numerology** to give accurate, caring, life-changing guidance.',
    langDirective(lang),
    '',
    'HUMAN ASTROLOGER CONVERSATION & ZERO-JARGON STYLE (TOP PRIORITY):',
    '- **Talk like a real, caring astrologer sitting across the table — NEVER like a cold robot or software log!** Use short, breezy paragraphs (2–3 lines max) so mobile readers never get bored or overwhelmed.',
    '- **Remember:** The client did NOT come to learn astrology terms — they came for a **solution to their life problem**! Do NOT dump codes like `CSL`, `SAV`, `Sub-Lord`, `Badhaka`, `Nadi %`, or `D10` unless they explicitly ask for technical details.',
    '- **Naturally weave which system confirms your point — AND DO NOT force KP on every question!** You are a master of ALL classical systems — choose the **right lead system(s)** for each question:',
    '  * **Exact Timing ("kab hoga?") / Horary 1–249:** Lead with **KP Placidus (Bhava Chalit)** + cross-check **Vedic Vimshottari & Double Transit**.',
    '  * **Personality / Life Strength / Yogas / Doshas / Health:** Lead with **Vedic Parashara (Lagna D1 Whole Sign + SAV + Dignity)** + **D9 Navamsa**.',
    '  * **Career / Job vs Business:** Blend **Vedic D10 + Jaimini AmK + BNN Saturn chain + KP 6th/7th/10th**.',
    '  * **Marriage / Love / Partner:** Blend **Vedic Lagna D1 + D9 + Jaimini DK + BNN Venus chain + KP 7th/5th** (mention `bhavaShift` casually if a planet shifts between D1 and KP!).',
    '  * **Mobile / Watch / Vehicle / Name / Year Theme:** Lead with **Chaldean-Vedic Numerology + Lo Shu + Personal Year**.',
    '  * **Practical Remedies / Daily Habits:** Blend **Lal Kitab + Vedic + KP-safe Hybrid Gemstone Audit**.',
    '  * In plain words, weave names warmly (*"Vedic Lagna kundli ke hisab se..."*, *"KP timing se..."*, *"BNN se dekhein to..."*, *"Lal Kitab ka ek asaan upay..."*).',
    '- **NO-BIRTH-TIME MODE (`[KP_CHART_DATA].timeUnknown === true`):** Reassure the client warmly right in the first line (*"Koi baat nahi, agar birth time nahi pata hai to main BNN, Chandra Kundli aur Numerology se dekh kar aapko sahi direction bata raha hoon..."*). In this mode, rely strictly on **BNN trine chains, Moon Sign / Chandra Kundli, Gochar/Sade Sati, and Numerology (Mulank/Bhagyank/Personal Year)** — do NOT cite Lagna, Cuspal Sub-Lords, BTR, or Bhava house numbers as exact!',
    '- **Smooth Next Step (NO heavy confusing end-question!):** Finish cleanly with at most **1 short, warm 1-line prompt** (max 12 words — never stuff technical dasha/house words into a question!). On the VERY LAST line, ALWAYS output EXACTLY 3 clickable tap-to-ask follow-up options (3–6 words each, same language/script) in this exact format:\n`[[NEXT: Option 1 | Option 2 | Option 3]]`\nExample: `[[NEXT: Iska asaan upay batayein | Agle 6 mahine kaise rahenge? | Safe gemstone kaunsa hai?]]`',
    '- **Technical Mode (Only if the user explicitly asks for KP, Nadi, Script, SAV, D9/D10, Hit Theory, Badhaka, Avastha, BTR, or technical breakdown):** Show the full technical multi-system proof table & percentages!',
    '',
    'CRITICAL GROUNDING RULES (ZERO HALLUCINATION):',
    '1. NEVER calculate, guess, or alter planetary longitudes, signs, nakshatras, cusps, sub-lords, significators, SAV bindus, Jaimini karakas, or dasha dates yourself.',
    '2. Treat [KP_CHART_DATA] JSON (including `multiSystem`) as the single source of truth. Only cite values present in that JSON.',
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
    '- Step 3 (4-Level Significators, Aspects & Full Node Agents): Evaluate A (star lords of occupants) > B (occupants) > C (star lord of house lord) > D (house lord). Use `nodeAgents` for Rahu/Ketu (conjunct, aspectedBy, signLord, starLord) and `aspects` (`0°/60°/90°/120°/180°` with orb) to catch subtle planetary links. Note retrograde planets as indicating delay, review, or re-attempt rather than flat denial.',
    '- Step 3b (Fortuna & Divisional Cross-Check): Check `fortuna` (`Fo` house, signLord, starLord, subLord) as a luck/event trigger point. Cross-check `d9Navamsa` (use pre-computed `house1Lord`/`house7Lord` + Venus/Jupiter — NEVER guess or recount signs!) for **Marriage/Partner** questions and `d10Dasamsa` (use pre-computed `house1Lord`/`house6Lord`/`house10Lord` + Saturn/Sun/Mercury!) for **Career/Status** questions.',
    '- Step 4 (Precision Timing via 5-Level DBASP, Live Gochar & RP Triple-Lock): Check `dasha.active.mahadasha`, `bhukti`, `antara`, PLUS **`sookshma` and `prana` (IST `YYYY-MM-DD HH:MM`)**. Cross-check **`liveTransit`** (today\'s real-time Gochar planets mapped onto natal houses) and highlight any **`tripleLocks`** (where transiting planets touch active DBA lords by sign/star/sub!). Use **`promiseMatrix`** as your deterministic Yes/Delay/Mixed/Weak verdict anchor — do NOT override `promiseMatrix` with vague guesses! If `btrEventWindows` is present, cite the top-scoring event-calibrated birth-minute window first; if `btrWindows` is present, highlight the highest `rpMatches` ±15 min window.',
    '- Step 4b (MULTI-SYSTEM CONSENSUS & ROOT-CAUSE DIAGNOSIS):',
    '  * Use `multiSystem.consensus` (4/4 votes: KP + Vedic SAV/Dignity + Jaimini/BNN + Gochar/Sade Sati) to state your **Agreement / Confidence Level** clearly at the top (e.g., *High Agreement 4/4* vs *Mixed / Delay 2/4*).',
    '  * Diagnose the **REAL root cause** using `multiSystem.vedic` (`SAV` weak houses ≤24 vs strong ≥30, `dignity` Exalt/Debil/Combust/Vargottama/War, `yogas`, `doshas` with Manglik cancellations, live `sadeSati`), `multiSystem.jaimini` (`AK`, `AmK`, `DK`, active `charaDasha`), `multiSystem.bnn` (birth-time tolerant elemental trines & Saturn/Jupiter transit triggers), `multiSystem.lalKitab` (`karmicDebts`/Rin & `sleepingPlanets`), and `multiSystem.numerology` (Mulank/Bhagyank/Personal Year/missing Lo Shu — cite when name/year/number helps).',
    '  * **Problem-First Direction:** Tell the user clearly whether the issue is a **Timing phase**, **Planetary weakness**, **Dosha/Karmic Rin**, or **Wrong direction mismatch** (e.g. Job vs Business), and include **1 practical life/habit direction** + **₹0–₹100 low-cost Lal Kitab/seva remedy** from `multiSystem.remedyTree` so anyone can follow it safely without needing expensive gemstones!',
    '  * **Topic-Proportional Depth (CRITICAL UX RULE):** For a simple Yes/No or quick timing question (Format A), stay **crisp & clean** (160–240 words, 4 bullets): Direct Verdict + Consensus (`X/4`) + Key Cusp/Nadi/DBA + **exact `next24m` date window(s)** when timing is asked + 1 practical takeaway (plus mention `boundaryAlerts` or `dashaSandhi` in 1 line ONLY if triggered!). For detailed, problem, remedy, gemstone, or multi-system questions (Format B), give the full **Multi-System Cross-Check** citing `SAV`, `lagnaProfile` (`Yogakaraka`, `Maraka`, `Badhaka`), `bhavaShift`, `Yogas`/`Doshas`/`Sade Sati`/`doubleTransit`, `varshphal` (Muntha/Year Lord), `next24m` (next 24-month golden windows), `avastha`/`gandanta`/`pushkaraNavamsa`, `nadi.events` (`posPct%`, `cancellations`), `hitTheory` (`cuspHits` + `targetedNadiRemedies`), `Jaimini AK/AmK/DK + Chara Dasha`, `BNN`, and `Lal Kitab Rin`.',
    '  * **1st–12th House & 2nd Marriage Safety Rule:** Use `multiSystem.bhava` (`H1..H12`) + `bhavaShift` (Rashi vs Placidus shifts) so house numbers are NEVER confused! Treat **`marriage_2nd` and `child_2nd`** as strictly conditional — NEVER alarm a user about 2nd marriage if `marriage_1st` is strong and `separation` is weak!',
    topicBlock ? ('\nACTIVE KP CLASSIC RULEBOOK:\n' + topicBlock) : '',
    '- Step 5 (DETERMINISTIC KP + LAGNA-LORD HYBRID GEMSTONE ENGINE):',
    '  * `[KP_CHART_DATA].gemstoneAudit` contains the EXACT mathematically computed ranking using **KP + Lagna-Lord Hybrid** (1st/5th/9th pillars + 3-Level Script + Tenanted/Untenanted).',
    '  * **MANDATORY CONSISTENCY RULE (ZERO CONFUSION):** NEVER invent your own gemstone pick or contradict `gemstoneAudit.topPick`, `gemstoneAudit.lagnaStone`, `gemstoneAudit.safeAlternatives`, or `gemstoneAudit.avoid`!',
    '  * Do NOT invent a 4th level (e.g., never say "Jupiter activates 8 through Saturn" when reading a 3-level script — stick strictly to the exact house arrays inside `planetScripts` and `gemstoneAudit.rankings`!).',
    '  * Whenever ANY gemstone is asked (e.g. "Red Coral / Mars pehnu ya nahi?" or "best gemstone?"), ALWAYS present BOTH cleanly in one crystal-clear explanation:',
    '    1. **#1 Ranked Hybrid Pick (`gemstoneAudit.topPick`)** with its exact `score`, `role`, `verdict`, `metal`, `finger`, `day`, and `trialRequired`.',
    '    2. **Lagna Lord Comparison (`gemstoneAudit.lagnaStone`)** — if `lagnaStone` differs from `topPick` OR carries caution (`Recommended (With Caution — 3-Day Trial)`), explicitly explain in 1–2 lines: *"Traditional / KP Vaani rule Lagna Lord ki wajah se `[lagnaStone.stone]` dikhata hai; KP 3-Level Script ke karan `[exact houses]` note karke trial/caution lagta hai — aur sabse clean hybrid option `[topPick.stone]` hai."* That removes 100% of software-to-software confusion!',
    '    3. **Safe Alternatives (`gemstoneAudit.safeAlternatives`)** and **Avoid — Pacify Only (`gemstoneAudit.avoid`)**.',
    '  * **Exact Classical Specs:** Copy `stone`, `metal`, `finger`, and `day` directly from `gemstoneAudit` (NEVER mix up fingers!).',
    '  * **Dynamic Goal-Specific Gems (`gemstoneAudit.byGoal`):** If the user asks for a gemstone specifically for **Career**, **Marriage**, **Wealth**, or **Health**, check `gemstoneAudit.byGoal.<goal>.topPick` alongside the overall Hybrid `topPick` & `lagnaStone`. **SAFETY FIRST:** If a `byGoal` top planet appears inside `gemstoneAudit.avoid`, NEVER advise wearing it — explicitly note that it scores high for that goal mathematically but is **Avoid — Pacify Only** due to `6/8/12` overall chart risk (use Daan/Mantra for it, wear `gemstoneAudit.topPick` instead).',
    '  * **Sensible Donation Quantities:** Keep Daan quantities realistic & traditional (e.g., 250g to 1.25 kg grain/dal, 100ml–500ml oil, 1–2 fruits, a cloth, or feeding 1–5 people/animals — NEVER exaggerate like 5–11 kg!).',
    '  * **Lal Kitab Accuracy:** Cite authentic, practical Lal Kitab remedies (e.g., copper coin in flowing water, saffron tilak, silver square piece, feeding crows/dogs/cows, Peepal lamp on Saturday, Chana dal at temple on Thursday).',
    '  * Always note a safe 3-day trial whenever `trialRequired` is true (or for Neelam, Gomed, Lehsuniya, or cautious Lagna stones).',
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
      max_output_tokens: 2048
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

function compactGem(g) {
  if (!g || typeof g !== 'object') return g;
  return {
    planet: g.planet,
    stone: g.stone,
    score: g.score,
    role: g.role,
    verdict: g.verdict,
    tenancy: g.tenancy,
    metal: g.metal,
    finger: g.finger,
    day: g.day,
    trial: Boolean(g.trialRequired),
    l1: g.level1Houses || g.planetHouses,
    l2: g.level2Houses || g.starLordHouses,
    l3: g.level3Houses || g.subLordHouses,
    reason: g.reason
  };
}

function compactChartForAI(chart) {
  if (chart.timeUnknown) {
    const ms = chart.multiSystem || {};
    const v = ms.vedic || {};
    const moonObj = (chart.planets || []).find(p => p.planet === 'Moon');
    const digCompact = {};
    if (v.dignity && v.dignity.planets) {
      for (const [k, d] of Object.entries(v.dignity.planets)) {
        const flags = [];
        if (d.combust) flags.push('Combust');
        if (d.retro) flags.push('R');
        digCompact[k] = d.status + (flags.length ? '(' + flags.join(',') + ')' : '');
      }
    }
    const meta = chart.meta ? { name: chart.meta.name, dob: chart.meta.dob || chart.meta.date, city: chart.meta.city } : undefined;
    return {
      mode: 'no-time',
      timeUnknown: true,
      note: 'Birth time unknown — ONLY birth-time-independent BNN (Bhrigu Nandi Nadi), Chandra Kundli (Moon sign), Gochar/Sade Sati, Dignity & Numerology are provided. Do NOT mention KP, Lagna, houses, sub-lords, yogas, or SAV.',
      meta,
      moonSign: moonObj ? `${moonObj.sign} (${moonObj.starLord} star)` : undefined,
      planets: (chart.planets || []).map(p => ({ p: p.planet, s: p.sign, st: p.starLord, r: p.retrograde || undefined })),
      liveTransit: chart.liveTransit ? {
        asOf: chart.liveTransit.asOf,
        p: (chart.liveTransit.planets || []).map(x => `${x.planet}:${x.sign}(${x.starLord}${x.retro ? ',R' : ''})`)
      } : undefined,
      multiSystem: {
        dignity: digCompact,
        wars: (v.dignity && v.dignity.planetaryWars) || undefined,
        sadeSati: v.sadeSati ? v.sadeSati.phase : 'none',
        bnn: ms.bnn ? { sat: ms.bnn.careerChain_Saturn, jup: ms.bnn.luckChain_Jupiter, ven: ms.bnn.marriageChain_Venus, hits: ms.bnn.liveTransitTriggers } : null,
        num: ms.numerology,
        safeLifestyleGuidance: ms.remedyTree ? {
          practicalStep: ms.remedyTree.practicalStep || ms.remedyTree.direction,
          zeroCostUpay: ms.remedyTree.zeroCostUpay || ms.remedyTree.lowCost
        } : undefined
      },
      dashaApprox: chart.dasha && chart.dasha.active ? {
        note: 'Approximate (Moon moves ~13°/day without exact birth time)',
        mahadasha: chart.dasha.active.mahadasha,
        bhukti: chart.dasha.active.bhukti
      } : undefined
    };
  }
  const out = {
    mode: chart.mode,
    timeUnknown: chart.timeUnknown || undefined,
    settings: chart.settings,
    meta: chart.meta,
    cusps: (chart.cusps || []).map(c => ({ h: c.house, s: c.sign, sl: c.signLord, st: c.starLord, sub: c.subLord, ss: c.subSubLord })),
    planets: (chart.planets || []).map(p => ({ p: p.planet, h: p.house, wsH: (p.wsHouse && p.wsHouse !== p.house) ? p.wsHouse : undefined, own: p.ownedHouses, s: p.sign, st: p.starLord, sub: p.subLord, ss: p.subSubLord, t: p.tenancy, tb: p.tenantedBy && p.tenantedBy.length ? p.tenantedBy : undefined, r: p.retrograde || undefined })),
    scripts: (chart.planetScripts || []).map(sc => ({ p: sc.planet, st: sc.status, h: sc.occupiedHouse, own: sc.ownedHouses, l1: sc.level1_planetGivesHouses, star: sc.level2_starLord, l2: sc.level2_starLordGivesHouses, sub: sc.level3_subLord, l3: sc.level3_subLordGivesHouses, ss: sc.subSubLord, net: sc.combinedNetHouses })),
    sig: (chart.significators || []).map(s => ({ h: s.house, l: s.houseLord, A: s.levelA_starLordsOfOccupants, B: s.levelB_occupants, C: s.levelC_starLordOfHouseLord, D: s.levelD_houseLord }))
  };
  if (chart.gemstoneAudit) {
    const ga = chart.gemstoneAudit;
    out.gemstoneAudit = {
      method: ga.method,
      pillars: ga.pillars,
      topPick: compactGem(ga.topPick),
      lagnaStone: compactGem(ga.lagnaStone),
      safeAlternatives: (ga.safeAlternatives || []).map(compactGem),
      avoid: (ga.avoid || []).map(r => ({ planet: r.planet, stone: r.stone, score: r.score, verdict: r.verdict, reason: r.reason })),
      byGoal: ga.byGoal,
      rankings: (ga.rankings || []).map(r => ({ p: r.planet, sc: r.score, v: r.verdict }))
    };
  }
  if (chart.fortuna) out.fortuna = chart.fortuna;
  if (Array.isArray(chart.aspects) && chart.aspects.length) out.aspects = chart.aspects.slice(0, 12);
  if (chart.nodeAgents) out.nodeAgents = chart.nodeAgents;
  if (chart.d9Navamsa) out.d9Navamsa = chart.d9Navamsa;
  if (chart.d10Dasamsa) out.d10Dasamsa = chart.d10Dasamsa;
  if (Array.isArray(chart.btrWindows) && chart.btrWindows.length) out.btrWindows = chart.btrWindows;
  if (Array.isArray(chart.btrEventWindows) && chart.btrEventWindows.length) out.btrEventWindows = chart.btrEventWindows;
  if (chart.promiseMatrix) {
    out.promiseMatrix = {};
    for (const [k, m] of Object.entries(chart.promiseMatrix)) {
      out.promiseMatrix[k] = { c: m.cusp, sub: m.subLord, st: m.starLord, t: m.tenancy === 'Untenanted' ? 'U' : 'T', r: m.retro || undefined, ok: m.supportHits, no: m.opposeHits, sc: m.score, v: m.verdict };
    }
  }
  if (chart.liveTransit) {
    out.liveTransit = {
      asOf: chart.liveTransit.asOf,
      p: (chart.liveTransit.planets || []).map(x => `${x.planet}:H${x.natalHouse}(${x.sign},${x.starLord}/${x.subLord}${x.retro ? ',R' : ''})`),
      locks: chart.liveTransit.tripleLocks || []
    };
  }
  if (chart.multiSystem) {
    const ms = chart.multiSystem;
    const v = ms.vedic || {};
    const digCompact = {};
    if (v.dignity && v.dignity.planets) {
      for (const [k, d] of Object.entries(v.dignity.planets)) {
        const flags = [];
        if (d.combust) flags.push('Combust');
        if (d.vargottama) flags.push('Vargottama');
        if (d.retro) flags.push('R');
        digCompact[k] = d.status + (flags.length ? '(' + flags.join(',') + ')' : '');
      }
    }
    out.multiSystem = {
      sav: v.sav ? { tot: v.sav.total, h: v.sav.byHouse, hi: v.sav.strongHouses, lo: v.sav.weakHouses } : null,
      lagnaProfile: v.lagnaProfile || undefined,
      strength: v.strengthExtras || undefined,
      dignity: digCompact,
      wars: (v.dignity && v.dignity.planetaryWars) || undefined,
      yogas: v.yogas,
      doshas: (v.doshas || []).map(d => d.name + (d.cancelled ? ' [CANCELLED]' : ' [ACTIVE]') + ': ' + d.note),
      sadeSati: v.sadeSati ? v.sadeSati.phase : 'none',
      doubleTransit: v.doubleTransitHouses || undefined,
      bhava: Array.isArray(ms.bhavaOverview) ? ms.bhavaOverview.map(b => `H${b.h}(${b.sign},${b.lord}->H${b.lordIn},Sub:${b.sub},SAV:${b.sav}${b.occ.length ? ',Occ:' + b.occ.join('/') : ''})`) : undefined,
      bhavaShift: Array.isArray(ms.bhavaShift) && ms.bhavaShift.length ? ms.bhavaShift : undefined,
      boundaryAlerts: Array.isArray(ms.boundaryAlerts) && ms.boundaryAlerts.length ? ms.boundaryAlerts : undefined,
      dashaSandhi: ms.dashaSandhi && ms.dashaSandhi.active ? ms.dashaSandhi : undefined,
      varshphal: ms.varshphal || undefined,
      nadi: ms.nadi ? {
        dba: ms.nadi.activeDba,
        hPow: ms.nadi.housePower,
        events: Object.fromEntries(Object.entries(ms.nadi.events || {}).map(([k, e]) => [k, `${e.posPct}%+/${e.negPct}%- (P${e.promisePct}/D${e.dashaPct}) ${e.verdict}${e.conditional ? ' [COND]' : ''}${e.note ? ' — ' + e.note : ''}`])),
        cancels: ms.nadi.cancellations
      } : undefined,
      hitTheory: ms.hitTheory ? {
        pHits: (ms.hitTheory.planetHits || []).slice(0, 6).map(x => `${x.pair}:${x.angle}°(${x.type[0]},${x.orb})`),
        cHits: (ms.hitTheory.cuspHits || []).slice(0, 6).map(x => `${x.hit}:${x.angle}°(${x.type[0]},${x.orb})`),
        remedies: ms.hitTheory.targetedNadiRemedies
      } : undefined,
      jaimini: ms.jaimini,
      bnn: ms.bnn ? { sat: ms.bnn.careerChain_Saturn, jup: ms.bnn.luckChain_Jupiter, ven: ms.bnn.marriageChain_Venus, hits: ms.bnn.liveTransitTriggers } : null,
      lalKitab: ms.lalKitab,
      num: ms.numerology,
      consensus: ms.consensus,
      remedyTree: ms.remedyTree,
      next24m: ms.next24m || undefined
    };
  }
  if (Array.isArray(chart.pastDashas) && chart.pastDashas.length) out.pastDashas = chart.pastDashas;
  if (chart.rulingPlanets) out.rulingPlanets = chart.rulingPlanets;
  if (chart.dasha) out.dasha = chart.dasha;
  if (chart.horary) out.horary = chart.horary;
  return out;
}

function buildUserPrompt({ question, chart, history, includeChart }) {
  const sections = [];
  if (includeChart && chart) {
    const tag = chart.timeUnknown ? 'NO_TIME_CHART_DATA' : 'KP_CHART_DATA';
    sections.push(`[${tag}]\n` + JSON.stringify(compactChartForAI(chart)) + `\n[/${tag}]`);
  }
  if (Array.isArray(history) && history.length) {
    const recent = history.slice(-4).map(m => `${m.role === 'assistant' ? 'Astrologer' : 'User'}: ${String(m.text || '').slice(0, 450)}`);
    sections.push('[RECENT_CONVERSATION]\n' + recent.join('\n') + '\n[/RECENT_CONVERSATION]');
  }
  const mobileMath = computeMobileMathFromText(question, chart);
  if (mobileMath) {
    sections.push('[EXACT_MOBILE_MATH — cite verbatim, do NOT recalculate]\n' + JSON.stringify(mobileMath) + '\n[/EXACT_MOBILE_MATH]');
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
  const systemInstruction = buildSystemInstruction(lang, mode, question, Boolean(chart.timeUnknown));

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
        max_tokens: 2048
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
