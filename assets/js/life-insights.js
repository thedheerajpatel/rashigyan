// Dheeraj Astro Guru — v6 Life Insights Engine
// Grounded 1st–12th Cusp Sub-Lord (CSL) plain-language readings, Characteristics/Nature/Behaviour,
// Past Dasha Verification Milestones, Health/Disease Tendencies & Clarifying Accuracy Questions.
// Pure deterministic logic (works in Browser & Node). Never fabricates proven facts or medical diagnoses.
(function (root, factory) {
  var mod = factory();
  if (typeof module === 'object' && module.exports) module.exports = mod;
  if (root) root.LifeInsights = mod;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  var SIGN_NAMES = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  var SIGN_ELEM = ['Fire', 'Earth', 'Air', 'Water', 'Fire', 'Earth', 'Air', 'Water', 'Fire', 'Earth', 'Air', 'Water'];
  var CAP = function (s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : '—'; };

  var HOUSE_META = {
    1: { en: 'Self, Nature & Behaviour', hg: '1st House — Swabhav & Personality', focus: 'mindset, appearance, strengths & first impression' },
    2: { en: 'Wealth, Family & Speech', hg: '2nd House — Paisa, Family & Boli', focus: 'savings, family warmth, voice & values' },
    3: { en: 'Courage, Siblings & Skills', hg: '3rd House — Himmat, Siblings & Travel', focus: 'initiative, communication, short trips & online work' },
    4: { en: 'Home, Mother & Peace', hg: '4th House — Ghar, Maa & Sukoon', focus: 'property, vehicles, emotional comfort & foundation' },
    5: { en: 'Love, Creativity & Children', hg: '5th House — Love, Talent & Santan', focus: 'romance, speculation, joy & children' },
    6: { en: 'Job, Service & Health', hg: '6th House — Job, Competition & Health', focus: 'daily work, loans, rivalries & wellness habits' },
    7: { en: 'Marriage & Partnerships', hg: '7th House — Shaadi & Partner', focus: 'life partner, business deals & public response' },
    8: { en: 'Transformation & Hidden Depth', hg: '8th House — Badlav, Research & Savdhani', focus: 'sudden shifts, inheritance, deep intuition & caution' },
    9: { en: 'Luck, Father & Higher Learning', hg: '9th House — Bhagya, Guru & Long Travel', focus: 'fortune, mentorship, dharma & long journeys' },
    10: { en: 'Career, Fame & Status', hg: '10th House — Career, Naam & Authority', focus: 'profession, reputation, leadership & achievements' },
    11: { en: 'Gains, Desires & Network', hg: '11th House — Labh, Friends & Wishes', focus: 'income growth, fulfillment, social circle & bonuses' },
    12: { en: 'Expenses, Sleep & Foreign', hg: '12th House — Kharcha, Neend & Videsh', focus: 'spending leaks, rest, foreign stay & spiritual pull' }
  };

  var PLANET_TRAIT = {
    sun: {
      en: 'natural authority, self-respect and a need to lead with dignity',
      hg: 'natural confidence, self-respect aur leadership wali soch',
      health: 'headache, eye strain, acidity or blood-pressure sensitivity under stress'
    },
    moon: {
      en: 'deep emotional awareness, strong memory and sensitivity to surroundings',
      hg: 'gehri feelings, strong memory aur mahaul ka turant asar',
      health: 'sleep irregularity, mood swings, cold/sinus or fluid sensitivity'
    },
    mars: {
      en: 'fast action, protective instinct, frank speech and competitive energy',
      hg: 'tez decision, straight baat, himmat aur competitive energy',
      health: 'heat/acidity, blood/BP spikes, muscle strain or minor injury haste'
    },
    mercury: {
      en: 'quick wit, analytical calculation, business sense and expressive speech',
      hg: 'tez dimaag, calculation power, business sense aur baat-cheet ka skill',
      health: 'nerve fatigue, neck/shoulder tension, skin or digestion irregularity'
    },
    jupiter: {
      en: 'wise judgment, ethical outlook, desire to teach or guide others',
      hg: 'samajhdari, principles, aur dusron ko sahi guide karne ka nature',
      health: 'weight/sugar balance, liver heaviness or lifestyle fatigue'
    },
    venus: {
      en: 'aesthetic taste, diplomatic charm, love for comfort and harmonious bonds',
      hg: 'creative pasand, sweet nature, comfort aur relationship harmony',
      health: 'hormonal/reproductive balance, throat/sweet cravings or kidney hydration'
    },
    saturn: {
      en: 'disciplined patience, practical realism, strong endurance and cautious trust',
      hg: 'mehnat, patience, practical soch aur dheere-dheere trust karne ki aadat',
      health: 'joint/knee stiffness, back pain, dental/bone care or chronic tiredness'
    },
    rahu: {
      en: 'ambitious unconventional thinking, curiosity for tech/new paths and restless drive',
      hg: 'bade sapne, hatt ke soch, tech/growth hunger aur restless energy',
      health: 'overthinking anxiety, irregular sleep, allergies or mystery fatigue'
    },
    ketu: {
      en: 'sharp intuition, sudden detachment, spiritual depth and preference for genuine people',
      hg: 'strong gut feeling, andar ki clarity, fake logo se doori aur spiritual depth',
      health: 'low energy dips, spine/nerve sensitivity, unexplained allergies or worry'
    }
  };

  var HOUSE_OUTCOME = {
    2: 'money flow, savings & family involvement',
    3: 'self-effort, calls/media & short movement',
    4: 'home stability, assets & inner peace',
    5: 'love, creativity & smart risk-taking',
    6: 'routine job, problem-solving & health care',
    7: 'partnerships, spouse & public interaction',
    8: 'sudden twists, delays & deep research',
    9: 'lucky breaks, guidance & higher learning',
    10: 'status, work responsibility & visibility',
    11: 'strong gains, fulfilment & helpful contacts',
    12: 'expenses, foreign links & rest/retreat',
    1: 'personal initiative & direct self-focus'
  };

  function planetHouseMap(kpChart) {
    var map = {};
    (kpChart.scripts || []).forEach(function (sc) {
      var hs = [];
      ['starLordHouses', 'planetHouses', 'subLordHouses'].forEach(function (f) {
        if (Array.isArray(sc[f])) sc[f].forEach(function (h) { if (hs.indexOf(h) < 0) hs.push(h); });
      });
      map[sc.key] = hs;
    });
    if (!Object.keys(map).length) {
      (kpChart.planets || []).forEach(function (p) { map[p.key] = [p.house]; });
    }
    return map;
  }

  function summarizeHouses(hs, lang) {
    if (!hs || !hs.length) return lang === 'hg' ? 'mixed results' : 'mixed results';
    var top = hs.slice(0, 3);
    var pos = top.filter(function (h) { return [2, 4, 5, 7, 9, 10, 11].indexOf(h) >= 0; }).length;
    var hard = top.filter(function (h) { return [6, 8, 12].indexOf(h) >= 0; }).length;
    var areas = top.map(function (h) { return HOUSE_OUTCOME[h] || ('H' + h); }).slice(0, 2).join(' + ');
    if (hard >= 2) return (lang === 'hg' ? 'mehnat aur savdhani ke saath: ' : 'requires patience & effort around ') + areas;
    if (pos >= 2) return (lang === 'hg' ? 'achha support aur growth: ' : 'smooth support around ') + areas;
    return (lang === 'hg' ? 'balanced mix: ' : 'balanced focus on ') + areas;
  }

  function houseTone(hs, hNum) {
    if (!hs || !hs.length) return 'mixed';
    var supportMap = {
      1: [1, 5, 9, 11], 2: [2, 6, 10, 11], 3: [3, 9, 11], 4: [4, 11, 12],
      5: [2, 5, 11], 6: [2, 6, 10, 11], 7: [2, 7, 11], 8: [2, 9, 11],
      9: [3, 9, 11, 12], 10: [2, 6, 10, 11], 11: [2, 6, 10, 11], 12: [3, 9, 12]
    };
    var dragMap = {
      1: [6, 8, 12], 2: [8, 12], 3: [8, 12], 4: [3, 6, 8],
      5: [1, 4, 10], 6: [8, 12], 7: [1, 6, 10], 8: [1, 6, 12],
      9: [6, 8], 10: [5, 8, 12], 11: [8, 12], 12: [6, 8]
    };
    var sup = supportMap[hNum] || [];
    var drg = dragMap[hNum] || [];
    var sCnt = hs.filter(function (h) { return sup.indexOf(h) >= 0; }).length;
    var dCnt = hs.filter(function (h) { return drg.indexOf(h) >= 0; }).length;
    if (sCnt > dCnt) return 'good';
    if (dCnt > sCnt) return 'caution';
    return 'mixed';
  }

  // 1. ALL 12 CUSPAL SUB-LORD (CSL) PLAIN-LANGUAGE READINGS
  function computeCuspReadings(kpChart, lang) {
    if (!kpChart || !Array.isArray(kpChart.cusps) || kpChart.cusps.length < 12) return [];
    var isHg = lang === 'hg';
    var pMap = planetHouseMap(kpChart);
    return kpChart.cusps.slice(0, 12).map(function (c, idx) {
      var h = idx + 1;
      var meta = HOUSE_META[h];
      var subKey = c.subLord || c.signLord;
      var starKey = c.starLord || c.signLord;
      var linked = pMap[subKey] || [c.house || h];
      var trait = PLANET_TRAIT[subKey] || PLANET_TRAIT.jupiter;
      var tone = houseTone(linked, h);
      var summary;
      if (h === 1) {
        var elem = SIGN_ELEM[c.rashi] || 'Earth';
        var elemStyle = {
          Fire: isHg ? 'bold, energetic & action-first' : 'bold, energetic & action-first',
          Earth: isHg ? 'practical, steady & results-focused' : 'practical, steady & value-focused',
          Air: isHg ? 'curious, communicative & smart' : 'curious, expressive & quick-minded',
          Water: isHg ? 'intuitive, caring & deeply observant' : 'intuitive, empathetic & observant'
        }[elem];
        summary = isHg
          ? ('Aapka basic nature ' + elemStyle + ' hai (' + SIGN_NAMES[c.rashi] + ' Lagna). 1st CSL ' + CAP(subKey) + ' aapko ' + trait.hg + ' deta hai.')
          : ('Core nature is ' + elemStyle + ' (' + SIGN_NAMES[c.rashi] + ' rising). 1st CSL ' + CAP(subKey) + ' adds ' + trait.en + '.');
      } else {
        summary = isHg
          ? (meta.hg.split('—')[1].trim() + ': CSL ' + CAP(subKey) + ' (Star ' + CAP(starKey) + ') → ' + summarizeHouses(linked, 'hg') + '.')
          : (meta.en + ': CSL ' + CAP(subKey) + ' (Star ' + CAP(starKey) + ') indicates ' + summarizeHouses(linked, 'en') + '.');
      }
      return {
        house: h,
        title: isHg ? meta.hg : (h + (h === 1 ? 'st' : (h === 2 ? 'nd' : (h === 3 ? 'rd' : 'th'))) + ' House — ' + meta.en),
        sign: SIGN_NAMES[c.rashi] || '',
        subLord: CAP(subKey),
        starLord: CAP(starKey),
        linkedHouses: linked.slice(0, 5),
        tone: tone,
        reading: summary
      };
    });
  }

  // 2. SHARP "WOW, ACCURATE!" CHARACTERISTICS SNAPSHOT (1st CSL + Moon + Mercury + Mars + Venus)
  function computeTraitSnapshot(kpChart, lang) {
    if (!kpChart || !kpChart.cusps || !kpChart.planets) return null;
    var isHg = lang === 'hg';
    var byKey = {};
    kpChart.planets.forEach(function (p) { byKey[p.key] = p; });
    var h1 = kpChart.cusps[0];
    var h1Sub = h1.subLord || h1.signLord;
    var moon = byKey.moon;
    var merc = byKey.mercury;
    var mars = byKey.mars;
    var ven = byKey.venus;
    var bullets = [
      {
        label: isHg ? 'Real Swabhav' : 'Core Nature',
        text: isHg
          ? ('Bahar se calm lagte ho par andar dimaag tez chalta hai — ' + (PLANET_TRAIT[h1Sub] || PLANET_TRAIT.jupiter).hg + '.')
          : ('People notice your ' + (SIGN_ELEM[h1.rashi] || 'steady').toLowerCase() + ' presence — driven by ' + (PLANET_TRAIT[h1Sub] || PLANET_TRAIT.jupiter).en + '.')
      },
      {
        label: isHg ? 'Emotional Side' : 'Mind & Emotions',
        text: moon ? (isHg
          ? ('Moon ' + SIGN_NAMES[moon.rashi] + ' (' + CAP(moon.starLord) + ' Star) — chhoti baatein dil par le lete ho, trust ek baar toote to mushkil se banta hai.')
          : ('Moon in ' + SIGN_NAMES[moon.rashi] + ' (' + CAP(moon.starLord) + ' Star) — you remember how people make you feel and rarely forget broken trust.')) : ''
      },
      {
        label: isHg ? 'Decision & Anger' : 'Drive & Decisions',
        text: (mars && merc) ? (isHg
          ? ('Sochte Mercury (' + SIGN_NAMES[merc.rashi] + ') se ho, aur action Mars (' + SIGN_NAMES[mars.rashi] + ') se — jab faisla le lete ho to peeche hatna pasand nahi.')
          : ('You think through ' + SIGN_NAMES[merc.rashi] + ' Mercury and act through ' + SIGN_NAMES[mars.rashi] + ' Mars — once decided, you hate half-measures.')) : ''
      },
      {
        label: isHg ? 'Love & Trust' : 'Relationships',
        text: ven ? (isHg
          ? ('Venus ' + SIGN_NAMES[ven.rashi] + ' (H' + ven.house + ') — dikhawa kam aur loyalty zyada chahte ho; care karke pyar jatate ho.')
          : ('Venus in ' + SIGN_NAMES[ven.rashi] + ' (H' + ven.house + ') — loyalty matters more to you than loud romance; you show love through reliability.')) : ''
      }
    ].filter(function (b) { return b.text; });
    return bullets;
  }

  // 3. PAST LIFE TURNING POINTS FOR HONEST VERIFICATION (from real past Vimshottari Bhuktis)
  var PERIOD_PROMPT = {
    career_up: {
      en: 'Did you get a new role, income jump, stronger responsibility, or fresh start?',
      hg: 'Kya naya kaam, income growth, promotion ya badi zimmedari mili thi?'
    },
    shift_stress: {
      en: 'Did you face unexpected stress, delays, sudden expenses, or a major change/reset?',
      hg: 'Kya unexpected tension, kaam me delay, kharcha ya bada change/reset hua tha?'
    },
    love_home: {
      en: 'Did relationship, marriage talks, family, home or vehicle become a major focus?',
      hg: 'Kya relationship, shaadi baat, family, ghar ya gadi main focus rahe the?'
    },
    travel_learn: {
      en: 'Did travel, relocation, study, mentorship, or switching direction happen?',
      hg: 'Kya travel, city shift, padhai ya direction badalne jaisa kuch hua tha?'
    }
  };

  function computePastMilestones(kpChart, dasha, birthUtcMs, nowMs, J, lang) {
    if (!kpChart || !dasha || !J || !J.kpDasha) return [];
    var moon = (kpChart.planets || []).filter(function (p) { return p.key === 'moon'; })[0];
    if (!moon) return [];
    var isHg = lang === 'hg';
    var pMap = planetHouseMap(kpChart);
    var out = [];
    // Walk exact completed Bhukti boundaries backward from current Bhukti start (no arbitrary year jumps!)
    var cursorMs = (dasha.currentBhukti && typeof dasha.currentBhukti.startMs === 'number')
      ? dasha.currentBhukti.startMs - 86400000
      : (nowMs - 365.2425 * 86400000);
    var seen = {};
    for (var step = 0; step < 3; step++) {
      if (cursorMs <= birthUtcMs + 180 * 86400000) break;
      var d = J.kpDasha(moon.lon, birthUtcMs, cursorMs);
      if (!d || !d.currentBhukti || !d.currentMaha) break;
      var key = d.currentMaha.lord + '-' + d.currentBhukti.lord + '-' + d.currentBhukti.start.slice(0, 4);
      if (!seen[key]) {
        seen[key] = true;
        var hs = pMap[d.currentBhukti.lord] || [];
        var cat = hs.some(function (h) { return h === 8 || h === 12; }) ? 'shift_stress'
          : (hs.some(function (h) { return h === 7 || h === 4; }) ? 'love_home'
            : (hs.some(function (h) { return h === 9 || h === 3; }) ? 'travel_learn' : 'career_up'));
        out.push({
          id: key,
          period: d.currentBhukti.start + ' → ' + d.currentBhukti.end,
          dashaLabel: CAP(d.currentMaha.lord) + ' – ' + CAP(d.currentBhukti.lord),
          houses: hs.slice(0, 4),
          prompt: isHg ? PERIOD_PROMPT[cat].hg : PERIOD_PROMPT[cat].en,
          category: cat
        });
      }
      if (typeof d.currentBhukti.startMs !== 'number') break;
      cursorMs = d.currentBhukti.startMs - 86400000;
    }
    return out;
  }

  // 4. HEALTH & PAST DISEASE TENDENCIES (H1, H6, H8, H12 + Dosha — traditional tendencies ONLY)
  function computeHealthTendencies(kpChart, healthProfile, lang) {
    if (!kpChart || !kpChart.cusps) return null;
    var isHg = lang === 'hg';
    var h6 = kpChart.cusps[5];
    var h8 = kpChart.cusps[7];
    var h12 = kpChart.cusps[11];
    var items = [];
    [
      { h: 'H6', sub: h6.subLord || h6.signLord, label: isHg ? 'Recurring / Daily Health' : 'Recurring Tendency' },
      { h: 'H8', sub: h8.subLord || h8.signLord, label: isHg ? 'Sudden / Hidden Stress' : 'Sudden / Long-Term Watch' },
      { h: 'H12', sub: h12.subLord || h12.signLord, label: isHg ? 'Sleep / Recovery' : 'Sleep & Recovery' }
    ].forEach(function (x) {
      var info = PLANET_TRAIT[x.sub];
      if (!info) return;
      items.push({ house: x.h, planet: CAP(x.sub), label: x.label, tendency: info.health });
    });
    return {
      dosha: healthProfile ? (healthProfile.primaryDosha + (healthProfile.secondaryDosha ? '–' : '') + (healthProfile.secondaryDosha || '')) : 'Balanced',
      risk: healthProfile ? healthProfile.riskLevel : 'Moderate',
      items: items,
      disclaimer: isHg
        ? 'Note: Yeh traditional astrology tendencies hain — medical diagnosis nahi. Koi bhi bimari ya symptom ho to doctor se checkup zaroor karayein.'
        : 'Note: These are traditional astrology tendencies, NOT a medical diagnosis. Always consult a qualified doctor for symptoms or treatment.'
    };
  }

  // 5. CLARIFYING ACCURACY QUESTIONS (Client answers sharpen AI Guru predictions)
  function buildClarifyingQuestions(milestones, lang) {
    var isHg = lang === 'hg';
    var qs = [
      { id: 'marital', label: isHg ? 'Aapki current status?' : 'Relationship / marital status?', options: isHg ? ['Single', 'Relationship', 'Married', 'Divorced / Separate'] : ['Single', 'In relationship', 'Married', 'Separated'] },
      { id: 'work', label: isHg ? 'Abhi kya kar rahe ho?' : 'Current work situation?', options: isHg ? ['Job', 'Business', 'Student', 'Job Search'] : ['Salaried job', 'Business', 'Student', 'Job hunting'] },
      { id: 'healthFocus', label: isHg ? 'Koi health issue / dhyan?' : 'Main health concern (if any)?', options: isHg ? ['None', 'Acidity / Gut', 'Sleep / Stress', 'Joints / BP'] : ['None', 'Digestion / Acidity', 'Sleep / Stress', 'Joints / BP'] }
    ];
    if (milestones && milestones[0]) {
      qs.push({
        id: 'pastCheck',
        label: (isHg ? (milestones[0].period + ' (' + milestones[0].dashaLabel + '): ') : (milestones[0].period + ' (' + milestones[0].dashaLabel + '): ')) + milestones[0].prompt,
        options: isHg ? ['Haan, exact!', 'Thoda bahut', 'Nahi'] : ['Yes, exact!', 'Partially', 'No']
      });
    }
    return qs;
  }

  return {
    computeCuspReadings: computeCuspReadings,
    computeTraitSnapshot: computeTraitSnapshot,
    computePastMilestones: computePastMilestones,
    computeHealthTendencies: computeHealthTendencies,
    buildClarifyingQuestions: buildClarifyingQuestions
  };
});
