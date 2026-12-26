// Deterministic AI Reply Validator (ESM)
// Cross-checks planet placements, house numbers, active dasha claims, and dates/years
// in an AI reply against the computed chart JSON before displaying it to the user.
// Never silently rewrites or fabricates astrological data — returns honest mismatches/warnings.

const PLANET_ALIASES = {
  sun: ['sun', 'surya', 'soorya', 'सूर्य', 'ସୂର୍ଯ୍ୟ', 'ରବି'],
  moon: ['moon', 'chandra', 'chander', 'चन्द्र', 'चंद्र', 'चंद्रा', 'ଚନ୍ଦ୍ର'],
  mars: ['mars', 'mangal', 'mangala', 'मंगल', 'ମଙ୍ଗଳ'],
  mercury: ['mercury', 'budh', 'budha', 'बुध', 'ବୁଧ'],
  jupiter: ['jupiter', 'guru', 'brihaspati', 'गुरु', 'बृहस्पति', 'ବୃହସ୍ପତି', 'ଗୁରୁ'],
  venus: ['venus', 'shukra', 'sukra', 'शुक्र', 'ଶୁକ୍ର'],
  saturn: ['saturn', 'shani', 'sani', 'शनि', 'ଶନି'],
  rahu: ['rahu', 'राहु', 'ରାହୁ'],
  ketu: ['ketu', 'केतु', 'କେତୁ']
};

const SIGN_ALIASES = {
  aries: ['aries', 'mesh', 'mesha', 'मेष', 'ମେଷ'],
  taurus: ['taurus', 'vrishabh', 'vrishabha', 'वृषभ', 'वृष', 'ବୃଷ'],
  gemini: ['gemini', 'mithun', 'mithuna', 'मिथुन', 'ମିଥୁନ'],
  cancer: ['cancer', 'kark', 'karka', 'कर्क', 'କର୍କଟ'],
  leo: ['leo', 'singh', 'simha', 'सिंह', 'ସିଂହ'],
  virgo: ['virgo', 'kanya', 'कन्या', 'କନ୍ୟା'],
  libra: ['libra', 'tula', 'तुला', 'ତୁଳା'],
  scorpio: ['scorpio', 'vrishchik', 'vrishchika', 'वृश्चिक', 'ବିଛା'],
  sagittarius: ['sagittarius', 'dhanu', 'धनु', 'ଧନୁ'],
  capricorn: ['capricorn', 'makar', 'makara', 'मकर', 'ମକର'],
  aquarius: ['aquarius', 'kumbh', 'kumbha', 'कुंभ', 'କୁମ୍ଭ'],
  pisces: ['pisces', 'meen', 'meena', 'मीन', 'ମୀନ']
};

const MONTH_MAP = {
  jan: 1, january: 1, feb: 2, february: 2, mar: 3, march: 3, apr: 4, april: 4,
  may: 5, jun: 6, june: 6, jul: 7, july: 7, aug: 8, august: 8,
  sep: 9, sept: 9, september: 9, oct: 10, october: 10, nov: 11, november: 11, dec: 12, december: 12
};

const PLANET_CANON = {};
const PLANET_PAT_PARTS = [];
for (const [key, list] of Object.entries(PLANET_ALIASES)) {
  for (const alias of list) {
    PLANET_CANON[alias.toLowerCase()] = key;
    PLANET_PAT_PARTS.push(alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  }
}
PLANET_PAT_PARTS.sort((a, b) => b.length - a.length);
const P_ALT = PLANET_PAT_PARTS.join('|');

const SIGN_CANON = {};
const SIGN_PAT_PARTS = [];
for (const [key, list] of Object.entries(SIGN_ALIASES)) {
  for (const alias of list) {
    SIGN_CANON[alias.toLowerCase()] = key;
    SIGN_PAT_PARTS.push(alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  }
}
SIGN_PAT_PARTS.sort((a, b) => b.length - a.length);
const S_ALT = SIGN_PAT_PARTS.join('|');

// Boundary helper supporting Latin, Devanagari & Odia scripts (JS \b only handles ASCII)
const WORD_PRE = '(?:^|[\\s(\\[,.;:!?"\'–—-])';
const WORD_POST = '(?=$|[\\s)\\],.;:!?"\'–—/-])';

function normPlanet(str) {
  return PLANET_CANON[String(str || '').trim().toLowerCase()] || null;
}

function normSign(str) {
  return SIGN_CANON[String(str || '').trim().toLowerCase()] || null;
}

function cap(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
}

function buildChartIndex(chart) {
  const natalHouses = {};   // planet -> Set<number>
  const ownedHouses = {};   // planet -> Set<number>
  const natalSigns = {};    // planet -> Set<string>
  const transitHouses = {}; // planet -> Set<number>
  const transitSigns = {};  // planet -> Set<string>
  const planetsSeen = new Set();

  const add = (map, key, val) => {
    if (!key || val == null || val === '') return;
    if (!map[key]) map[key] = new Set();
    map[key].add(val);
  };

  for (const p of (chart && Array.isArray(chart.planets) ? chart.planets : [])) {
    const pk = normPlanet(p.planet || p.key || p.p);
    if (!pk) continue;
    planetsSeen.add(pk);
    const h = Number(p.house != null ? p.house : p.h);
    if (h >= 1 && h <= 12) add(natalHouses, pk, h);
    const wsH = Number(p.wsHouse != null ? p.wsHouse : p.wsH);
    if (wsH >= 1 && wsH <= 12) add(natalHouses, pk, wsH);
    const ow = p.ownedHouses || p.own || [];
    for (const oh of ow) {
      const n = Number(oh);
      if (n >= 1 && n <= 12) add(ownedHouses, pk, n);
    }
    const sg = normSign(p.sign || p.s);
    if (sg) add(natalSigns, pk, sg);
  }

  for (const c of (chart && Array.isArray(chart.cusps) ? chart.cusps : [])) {
    const h = Number(c.house != null ? c.house : c.h);
    const sl = normPlanet(c.signLord || c.sl);
    if (sl && h >= 1 && h <= 12) {
      add(ownedHouses, sl, h);
      planetsSeen.add(sl);
    }
  }

  const lt = chart && chart.liveTransit;
  if (lt && Array.isArray(lt.planets)) {
    for (const t of lt.planets) {
      const pk = normPlanet(t.planet || t.key);
      if (!pk) continue;
      const h = Number(t.natalHouse != null ? t.natalHouse : t.house);
      if (h >= 1 && h <= 12) add(transitHouses, pk, h);
      const sg = normSign(t.sign);
      if (sg) add(transitSigns, pk, sg);
    }
  }

  const dasha = chart && chart.dasha ? chart.dasha : null;
  const activeMd = dasha && (dasha.currentMaha?.lord || dasha.active?.mahadasha || dasha.mahadasha);
  const activeAd = dasha && (dasha.currentBhukti?.lord || dasha.active?.bhukti || dasha.bhukti);
  const activePd = dasha && (dasha.currentAntara?.lord || dasha.active?.antara || dasha.antara);

  // Collect all allowed years and exact boundary ISO dates from chart JSON
  const allowedDates = new Set();
  const allowedYears = new Set();
  const dateRanges = []; // { startYear, endYear, startMs, endMs }

  const registerDateStr = (s) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || ''));
    if (!m) return null;
    const iso = `${m[1]}-${m[2]}-${m[3]}`;
    allowedDates.add(iso);
    allowedYears.add(Number(m[1]));
    return Date.parse(`${iso}T00:00:00Z`);
  };

  const scanDates = (obj, depth = 0) => {
    if (!obj || depth > 5) return;
    if (typeof obj === 'string') {
      const isoMatches = obj.match(/\b(19|20|21)\d{2}-\d{2}-\d{2}\b/g);
      if (isoMatches) isoMatches.forEach(registerDateStr);
      const ymMatches = obj.match(/\b(19|20|21)\d{2}-\d{2}\b/g);
      if (ymMatches) ymMatches.forEach(x => allowedYears.add(Number(x.slice(0, 4))));
      return;
    }
    if (Array.isArray(obj)) { obj.forEach(x => scanDates(x, depth + 1)); return; }
    if (typeof obj === 'object') {
      if (obj.start && obj.end) {
        const sMs = registerDateStr(obj.start);
        const eMs = registerDateStr(obj.end);
        if (sMs && eMs && eMs >= sMs) {
          const sy = Number(String(obj.start).slice(0, 4));
          const ey = Number(String(obj.end).slice(0, 4));
          for (let y = sy; y <= ey && y <= sy + 30; y++) allowedYears.add(y);
          dateRanges.push({ startMs: sMs, endMs: eMs, startYear: sy, endYear: ey });
        }
      }
      for (const v of Object.values(obj)) scanDates(v, depth + 1);
    }
  };
  scanDates(chart);

  return {
    natalHouses, ownedHouses, natalSigns, transitHouses, transitSigns, planetsSeen,
    activeMd: normPlanet(activeMd),
    activeAd: normPlanet(activeAd),
    activePd: normPlanet(activePd),
    allowedDates, allowedYears, dateRanges
  };
}

export function validateAiReply(replyText, chart, opts = {}) {
  const text = String(replyText || '');
  const stripped = text.replace(/\[\[\s*NEXT\s*:[^\]]*\]\]/gi, '');
  const idx = buildChartIndex(chart || {});
  const mismatches = [];
  const warnings = [];
  const timeUnknown = Boolean(opts.timeUnknown || (chart && chart.timeUnknown));

  const seenPlanets = new Set();
  const seenHouses = new Set();
  let dashaClaims = 0;
  let datesChecked = 0;

  const pushUnique = (arr, msg) => { if (!arr.includes(msg)) arr.push(msg); };

  // Collect years explicitly mentioned in the user's question (e.g. "2020–2025")
  const questionYears = new Set();
  const qStr = String(opts.question || '');
  for (const m of qStr.matchAll(/\b((?:19|20|21)\d{2})\b/g)) questionYears.add(Number(m[1]));
  const rangeM = qStr.match(/\b((?:19|20|21)\d{2})\s*[–—-]\s*((?:19|20|21)\d{2})\b/);
  if (rangeM) {
    for (let y = Number(rangeM[1]); y <= Number(rangeM[2]) && y <= Number(rangeM[1]) + 25; y++) questionYears.add(y);
  }
  const nowYear = new Date().getUTCFullYear();
  questionYears.add(nowYear);
  questionYears.add(nowYear + 1);

  // 1. Track all mentioned planets
  const planetScanRe = new RegExp(`${WORD_PRE}(${P_ALT})${WORD_POST}`, 'gi');
  for (const m of stripped.matchAll(planetScanRe)) {
    const pk = normPlanet(m[1]);
    if (pk) seenPlanets.add(pk);
  }

  // 2. Check all explicit house numbers (H1–H12, "7th house", "house 7", "10वें भाव", "10ମ ଭାବ")
  const housePatterns = [
    /\bH(\d{1,2})\b/g,
    /\bhouse\s*(\d{1,2})\b/gi,
    /\b(\d{1,2})(?:st|nd|rd|th)\s+house\b/gi,
    /(\d{1,2})\s*(?:वें|वे|वैं)?\s*भाव/g,
    /(\d{1,2})\s*ମ\s*ଭାବ/g
  ];
  for (const re of housePatterns) {
    for (const m of stripped.matchAll(re)) {
      const h = Number(m[1]);
      if (h < 1 || h > 12) {
        pushUnique(mismatches, `Invalid house number "${m[0].trim()}" (only H1–H12 exist).`);
      } else {
        seenHouses.add(h);
      }
    }
  }

  // 3. No-birth-time strict check: flag house/lagna/D9/D10 claims presented affirmatively
  if (timeUnknown && seenHouses.size > 0) {
    const negatedLine = /cannot|can't|not\s+(?:judged|known|available|reliable|verified)|nahi\s+(?:dekh|bata|judge)|नहीं\s+(?:देखा|बताया)|ବିନା|unknown|without\s+(?:a\s+)?birth\s*time/i;
    const hitBadHouse = stripped.split(/\n+/).some(line => {
      if (negatedLine.test(line)) return false;
      return /\b(?:in|at|occupies|sitting|placed)\s+(?:the\s+)?(?:H([1-9]|1[0-2])|([1-9]|1[0-2])(?:st|nd|rd|th)\s+house)\b|\b(?:lagna|ascendant)\s+(?:is\s+|in\s+)(?:aries|taurus|gemini|cancer|leo|virgo|libra|scorpio|sagittarius|capricorn|aquarius|pisces|mesh|vrishabh|mithun|kark|singh|kanya|tula|vrishchik|dhanu|makar|kumbh|meen)\b/i.test(line);
    });
    if (hitBadHouse) {
      pushUnique(mismatches, 'Reply asserts specific house/Lagna placement despite unknown birth time.');
    }
  }

  // 4. Planet-in-House placement checks (skip when line is about ownership/lordship/signification!)
  if (!timeUnknown && Object.keys(idx.natalHouses).length > 0) {
    const pHouseRe1 = new RegExp(`${WORD_PRE}(${P_ALT})\\s+(?:is\\s+|sits?\\s+|placed\\s+|located\\s+|occupies\\s+|transits?\\s+|transiting\\s+)?(?:in|at)?\\s*(?:the\\s+)?(?:H(\\d{1,2})|(\\d{1,2})(?:st|nd|rd|th)\\s+house|house\\s*(\\d{1,2}))${WORD_POST}`, 'gi');
    const pHouseParen = new RegExp(`${WORD_PRE}(${P_ALT})\\s*\\(\\s*H(\\d{1,2})\\s*\\)`, 'gi');
    const pHouseHi = new RegExp(`${WORD_PRE}(${P_ALT})\\s+(?:आपके\\s+)?(\\d{1,2})\\s*(?:वें|वे)?\\s*भाव\\s*(?:में|मे)`, 'gi');
    const pHouseOr = new RegExp(`${WORD_PRE}(${P_ALT})\\s+(?:ଆପଣଙ୍କ\\s+)?(\\d{1,2})\\s*ମ\\s*ଭାବରେ`, 'gi');
    const checkPlanetHouse = (match, rawP, hVal, isTransitLine) => {
      const pk = normPlanet(rawP);
      const h = Number(hVal);
      if (!pk || !(h >= 1 && h <= 12)) return;
      const before = stripped.slice(Math.max(0, match.index - 28), match.index);
      const after = stripped.slice(match.index + match[0].length, match.index + match[0].length + 28);
      // Skip lordship / signification / cusp sub-lord phrases
      if (/\b(?:lord|owns?|ruler|signifies?|gives?|aspect|drishti|sub[\s-]*lord|star[\s-]*lord)\b/i.test(before + ' ' + match[0] + ' ' + after)) return;
      const natalOk = idx.natalHouses[pk] && idx.natalHouses[pk].has(h);
      const transitOk = idx.transitHouses[pk] && idx.transitHouses[pk].has(h);
      if (isTransitLine ? (transitOk || natalOk) : (natalOk || transitOk)) return;
      const actualNatal = idx.natalHouses[pk] ? [...idx.natalHouses[pk]].join('/') : 'none';
      const actualTransit = idx.transitHouses[pk] ? ` (transit H${[...idx.transitHouses[pk]].join('/')})` : '';
      pushUnique(mismatches, `${cap(pk)} is NOT in H${h} — computed natal H${actualNatal}${actualTransit}.`);
    };
    for (const m of stripped.matchAll(pHouseRe1)) {
      const h = m[2] || m[3] || m[4];
      const ctx = stripped.slice(Math.max(0, m.index - 24), m.index + m[0].length + 24);
      checkPlanetHouse(m, m[1], h, /transit|gochar|गोचर|ଗୋଚର/i.test(ctx));
    }
    for (const m of stripped.matchAll(pHouseParen)) {
      const ctx = stripped.slice(Math.max(0, m.index - 24), m.index + m[0].length + 24);
      checkPlanetHouse(m, m[1], m[2], /transit|gochar|गोचर|ଗୋଚର/i.test(ctx));
    }
    for (const m of stripped.matchAll(pHouseHi)) {
      checkPlanetHouse(m, m[1], m[2], /गोचर/.test(m[0]));
    }
    for (const m of stripped.matchAll(pHouseOr)) {
      checkPlanetHouse(m, m[1], m[2], /ଗୋଚର/.test(m[0]));
    }
  }

  // 5. Planet-in-Sign checks ("Saturn in Aries", "Mars transiting Leo")
  if (Object.keys(idx.natalSigns).length > 0) {
    const pSignRe = new RegExp(`${WORD_PRE}(${P_ALT})\\s+(?:is\\s+|placed\\s+|sitting\\s+|transits?\\s+|transiting\\s+)?in\\s+(${S_ALT})${WORD_POST}`, 'gi');
    for (const m of stripped.matchAll(pSignRe)) {
      const pk = normPlanet(m[1]);
      const sg = normSign(m[2]);
      if (!pk || !sg) continue;
      const natalOk = idx.natalSigns[pk] && idx.natalSigns[pk].has(sg);
      const transitOk = idx.transitSigns[pk] && idx.transitSigns[pk].has(sg);
      if (natalOk || transitOk) continue;
      const actualN = idx.natalSigns[pk] ? [...idx.natalSigns[pk]].map(cap).join('/') : 'none';
      const actualT = idx.transitSigns[pk] ? ` (transit ${[...idx.transitSigns[pk]].map(cap).join('/')})` : '';
      pushUnique(mismatches, `${cap(pk)} is NOT in ${cap(sg)} — computed natal ${actualN}${actualT}.`);
    }
  }

  // 6. Active Mahadasha / Bhukti / Antara claim checks
  if (idx.activeMd && !timeUnknown) {
    const mdPatterns = [
      new RegExp(`(?:current(?:ly)?|running|active|abhi|present)\\s+(?:is\\s+|in\\s+|aapki\\s+|your\\s+|period\\s*[:\\-]\\s*)?(${P_ALT})\\s+(?:mahadasha|maha\\s*dasha|MD)(?![\\w])`, 'gi'),
      new RegExp(`(?:active|current)\\s+(?:dasha|maha\\s*dasha|mahadasha)(?:[-–/](?:bhukti|antardasha|ad|antara|pd)){0,2}\\s*[:\\-–]\\s*(${P_ALT})(?:\\s+(?:mahadasha|maha\\s*dasha|MD))?(?![\\w])`, 'gi'),
      new RegExp(`${WORD_PRE}(${P_ALT})\\s+(?:mahadasha|maha\\s*dasha)\\s+(?:is\\s+(?:active|running)|chal\\s+rahi)`, 'gi'),
      new RegExp(`(${P_ALT})\\s*(?:की\\s*)?(?:महादशा)\\s*(?:चल\\s*रही|सक्रिय)`, 'gi'),
      new RegExp(`(${P_ALT})\\s*ମହାଦଶା\\s*ଚାଲୁ`, 'gi')
    ];
    for (const re of mdPatterns) {
      for (const m of stripped.matchAll(re)) {
        const pk = normPlanet(m[1]);
        if (!pk) continue;
        dashaClaims++;
        if (pk !== idx.activeMd) {
          pushUnique(mismatches, `Reply claims ${cap(pk)} Mahadasha is active, but computed active Mahadasha is ${cap(idx.activeMd)}.`);
        }
      }
    }
  }
  if (idx.activeAd && !timeUnknown) {
    const adPatterns = [
      new RegExp(`(?:current(?:ly)?|running|active|abhi|present)\\s+(?:bhukti|antardasha|antara|AD)\\s+(?:is\\s+|of\\s+|[:\\-]\\s*)?(${P_ALT})${WORD_POST}`, 'gi'),
      new RegExp(`${WORD_PRE}(?:mahadasha|maha\\s*dasha|MD)\\s*[,;\\-–/]\\s*(${P_ALT})\\s+(?:bhukti|antardasha|AD)(?![\\w])`, 'gi'),
      new RegExp(`${WORD_PRE}(${P_ALT})\\s+(?:bhukti|antardasha|AD)\\s+(?:is\\s+(?:active|running)|chal\\s+rahi)`, 'gi'),
      new RegExp(`(${P_ALT})\\s*(?:की\\s*)?(?:भुक्ति|अंतर्दशा)\\s*(?:चल\\s*रही|सक्रिय)`, 'gi')
    ];
    for (const re of adPatterns) {
      for (const m of stripped.matchAll(re)) {
        const pk = normPlanet(m[1]);
        if (!pk) continue;
        dashaClaims++;
        if (pk !== idx.activeAd) {
          pushUnique(mismatches, `Reply claims ${cap(pk)} Bhukti/AD is active, but computed active Bhukti is ${cap(idx.activeAd)}.`);
        }
      }
    }
  }
  if (idx.activePd && !timeUnknown) {
    const pdPatterns = [
      new RegExp(`${WORD_PRE}(?:bhukti|antardasha|AD)\\s*[,;\\-–/]\\s*(${P_ALT})\\s+(?:antara|pratyantar(?:dasha)?|PD)(?![\\w])`, 'gi'),
      new RegExp(`${WORD_PRE}(${P_ALT})\\s+(?:antara|pratyantar(?:dasha)?|PD)\\s+(?:is\\s+(?:active|running)|chal\\s+rahi)`, 'gi')
    ];
    for (const re of pdPatterns) {
      for (const m of stripped.matchAll(re)) {
        const pk = normPlanet(m[1]);
        if (!pk) continue;
        dashaClaims++;
        if (pk !== idx.activePd) {
          pushUnique(mismatches, `Reply claims ${cap(pk)} Antara/PD is active, but computed active Antara is ${cap(idx.activePd)}.`);
        }
      }
    }
  }

  // 7. ISO date & standalone year checks
  const hasDateData = idx.allowedDates.size > 0 || idx.allowedYears.size > 0;
  if (hasDateData) {
    for (const m of stripped.matchAll(/\b((?:19|20|21)\d{2}-\d{2}-\d{2})\b/g)) {
      const iso = m[1];
      datesChecked++;
      if (!idx.allowedDates.has(iso)) {
        const ms = Date.parse(`${iso}T00:00:00Z`);
        const insideRange = idx.dateRanges.some(r => ms >= r.startMs && ms <= r.endMs);
        if (!insideRange) {
          pushUnique(mismatches, `Date ${iso} does not match any computed chart period.`);
        } else {
          pushUnique(warnings, `Exact day ${iso} is inside a period range, not a computed boundary date.`);
        }
      }
    }
    // Check named calendar dates like "14 March 2029" / "March 14, 2029"
    const namedRe = /\b(\d{1,2})\s+(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+((?:19|20|21)\d{2})\b|\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+(\d{1,2}),?\s+((?:19|20|21)\d{2})\b/gi;
    for (const m of stripped.matchAll(namedRe)) {
      const d = Number(m[1] || m[5]);
      const mo = MONTH_MAP[String(m[2] || m[4]).toLowerCase()];
      const y = Number(m[3] || m[6]);
      if (!mo || d < 1 || d > 31) continue;
      const iso = `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      datesChecked++;
      if (!idx.allowedDates.has(iso)) {
        const ms = Date.parse(`${iso}T00:00:00Z`);
        const insideRange = idx.dateRanges.some(r => ms >= r.startMs && ms <= r.endMs);
        if (!insideRange) {
          pushUnique(mismatches, `Date "${m[0]}" (${iso}) is outside all computed chart periods.`);
        } else if (y >= nowYear) {
          pushUnique(warnings, `Exact day "${m[0]}" is not a computed period boundary; treat as broad window only.`);
        }
      }
    }
    // Check standalone 4-digit years (ignore ISO dates already checked)
    for (const m of stripped.matchAll(/\b((?:19|20|21)\d{2})\b/g)) {
      const y = Number(m[1]);
      if (y < 1900 || y > 2100) continue;
      if (stripped[m.index + 4] === '-' || stripped[m.index - 1] === '-') continue;
      datesChecked++;
      if (!idx.allowedYears.has(y) && !questionYears.has(y)) {
        pushUnique(mismatches, `Year ${y} does not appear in any computed dasha, transit, or trigger period.`);
      }
    }
  }

  return {
    ok: mismatches.length === 0,
    checked: {
      planets: seenPlanets.size,
      houses: seenHouses.size,
      dashaClaims,
      dates: datesChecked
    },
    mismatches,
    warnings
  };
}
