// Dheeraj Astro Guru — Advanced KP Timing, Khullar-style CIL, Retro/Node Exceptions
// & Complete Client Remedy Pack (Safe Gemstone + Carat/Mantra/Uparatna + Safe Lal Kitab House Remedies)
// Pure deterministic engine (Browser & Node). Never guarantees outcomes or suggests unsafe/expensive remedies.
(function (root, factory) {
  var mod = factory();
  if (typeof module === 'object' && module.exports) module.exports = mod;
  if (root) root.KpAdvanced = mod;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  var CAP = function (s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : '—'; };
  var SIGN_NAMES = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  var NAK_LORDS = ['ketu', 'venus', 'sun', 'moon', 'mars', 'rahu', 'jupiter', 'saturn', 'mercury'];

  function norm360(x) { x = x % 360; return x < 0 ? x + 360 : x; }
  function angDiff(a, b) { var d = Math.abs(norm360(a - b)); return d > 180 ? 360 - d : d; }
  function houseFrom(sign, base) { return ((sign - base + 12) % 12) + 1; }
  function isoDate(ms) { return new Date(ms + 19800000).toISOString().slice(0, 10); }

  /* ================= 1. KHULLAR-STYLE CUSPAL INTERLINKS (CIL) + KP EXCEPTIONS ================= */
  var CIL_RULES = {
    1:  { area: 'Self & Vitality', pos: [1, 5, 9, 11], neg: [6, 8, 12] },
    2:  { area: 'Wealth & Family', pos: [2, 6, 10, 11], neg: [8, 12] },
    3:  { area: 'Courage & Communication', pos: [3, 9, 11], neg: [8, 12] },
    4:  { area: 'Home & Property', pos: [4, 11, 12], neg: [3, 6, 8] },
    5:  { area: 'Love & Children', pos: [2, 5, 11], neg: [1, 4, 10] },
    6:  { area: 'Job & Competition', pos: [2, 6, 10, 11], neg: [8, 12] },
    7:  { area: 'Marriage & Partner', pos: [2, 7, 11], neg: [1, 6, 10, 12] },
    8:  { area: 'Sudden Changes / Research', pos: [2, 9, 11], neg: [1, 6, 12] },
    9:  { area: 'Luck & Higher Growth', pos: [3, 9, 11, 12], neg: [6, 8] },
    10: { area: 'Career & Status', pos: [2, 6, 10, 11], neg: [5, 8, 12] },
    11: { area: 'Gains & Desires', pos: [2, 6, 10, 11], neg: [8, 12] },
    12: { area: 'Foreign & Expenses', pos: [3, 9, 12], neg: [6, 8] }
  };

  function computeCuspalInterlinks(kpChart) {
    if (!kpChart || !kpChart.cusps || !kpChart.planets) return null;
    var byKey = {};
    kpChart.planets.forEach(function (p) { byKey[p.key] = p; });
    var scriptBy = {};
    (kpChart.scripts || []).forEach(function (sc) { scriptBy[sc.key] = sc; });

    function housesOf(key) {
      var sc = scriptBy[key];
      if (!sc) return byKey[key] ? [byKey[key].house] : [];
      var hs = [];
      ['starLordHouses', 'planetHouses', 'subLordHouses'].forEach(function (f) {
        if (Array.isArray(sc[f])) sc[f].forEach(function (h) { if (hs.indexOf(h) < 0) hs.push(h); });
      });
      return hs;
    }

    var exceptions = [];
    // Retrograde exceptions (KP Reader IV/V)
    kpChart.planets.forEach(function (p) {
      if (p.key === 'rahu' || p.key === 'ketu') return;
      if (p.retro && p.starLord === p.key) {
        exceptions.push({ planet: CAP(p.key), kind: 'Retro in Own Star', note: 'Strong inner drive — results often come on 2nd attempt or after review.' });
      } else if (p.starLord && byKey[p.starLord] && byKey[p.starLord].retro) {
        exceptions.push({ planet: CAP(p.key), kind: 'Star Lord Retro (' + CAP(p.starLord) + ')', note: 'Expect slight delay, revision or re-negotiation before final outcome.' });
      }
    });
    // Node representation conflict check
    ['rahu', 'ketu'].forEach(function (nk) {
      var np = byKey[nk];
      var sc = scriptBy[nk];
      if (!np || !sc) return;
      var ag = sc.fourStep && sc.fourStep.nodeAgency;
      if (ag && ag.conjunct && ag.conjunct.length) {
        exceptions.push({ planet: CAP(nk), kind: 'Node Conjunct Override', note: CAP(nk) + ' primarily acts for tight-orb conjunct planet(s): ' + ag.conjunct.map(CAP).join(', ') + ' before its sign lord (' + CAP(np.signLord) + ').' });
      }
    });

    var links = kpChart.cusps.slice(0, 12).map(function (c, i) {
      var h = i + 1;
      var rule = CIL_RULES[h];
      var sl = c.subLord || c.signLord;
      var ssl = c.subSubLord || sl;
      var slObj = byKey[sl];
      var slStar = (slObj && slObj.starLord) || c.starLord || sl;
      var chainHs = housesOf(sl).concat(housesOf(slStar)).concat(housesOf(ssl));
      var uniq = [];
      chainHs.forEach(function (x) { if (uniq.indexOf(x) < 0) uniq.push(x); });
      var posCnt = rule.pos.filter(function (x) { return uniq.indexOf(x) >= 0; }).length;
      var negCnt = rule.neg.filter(function (x) { return uniq.indexOf(x) >= 0; }).length;
      var slRetro = !!(slObj && slObj.retro && sl !== 'rahu' && sl !== 'ketu');
      var starRetro = !!(byKey[slStar] && byKey[slStar].retro && slStar !== 'rahu' && slStar !== 'ketu');

      var verdict = 'Mixed (Effort)';
      if (posCnt >= 2 && negCnt === 0) verdict = (slRetro || starRetro) ? 'Promised (Delayed)' : 'Promised';
      else if (posCnt > negCnt) verdict = (slRetro || starRetro) ? 'Delayed (Retry)' : 'Supportive';
      else if (negCnt > posCnt + 1) verdict = 'Weak / Challenged';

      return {
        house: h, area: rule.area,
        subLord: CAP(sl), starOfSub: CAP(slStar), ssl: CAP(ssl),
        linkedHouses: uniq.slice(0, 6),
        verdict: verdict,
        retroNote: (slRetro || starRetro) ? 'Retry/delay flag' : ''
      };
    });

    return { links: links, exceptions: exceptions.slice(0, 6) };
  }

  /* ================= 2. DAY-LEVEL TRANSIT DEGREE TRIGGERS (Next 120 Days) ================= */
  var KEY_CUSPS = [
    { h: 1, area: 'Self / Vitality' },
    { h: 2, area: 'Wealth / Family' },
    { h: 6, area: 'Job / Health Routine' },
    { h: 7, area: 'Marriage / Partner' },
    { h: 10, area: 'Career / Authority' },
    { h: 11, area: 'Gains / Wishes' }
  ];

  function computeTransitTriggers(kpChart, dasha, nowMs, input, opts, J) {
    if (!kpChart || !kpChart.cusps || !J || !J.kpChart) return [];
    var tz = (input && input.tzOffset != null) ? input.tzOffset : 5.5;
    var lat = (input && input.lat != null) ? input.lat : 28.6139;
    var lon = (input && input.lon != null) ? input.lon : 77.2090;
    var activeBhukti = dasha && dasha.currentBhukti ? dasha.currentBhukti.lord : null;
    var activeAntara = dasha && dasha.currentAntara ? dasha.currentAntara.lord : null;

    var windows = {};
    var stepDays = 2;
    var totalDays = 120;
    for (var d = 0; d <= totalDays; d += stepDays) {
      var ms = nowMs + d * 86400000;
      var loc = new Date(ms + tz * 3600000);
      var tr = J.kpChart({
        year: loc.getUTCFullYear(), month: loc.getUTCMonth() + 1, day: loc.getUTCDate(),
        hour: 12, minute: 0, second: 0, tzOffset: tz, lat: lat, lon: lon
      }, opts);
      var sun = tr.planets.filter(function (p) { return p.key === 'sun'; })[0];
      var jup = tr.planets.filter(function (p) { return p.key === 'jupiter'; })[0];
      var dateStr = isoDate(ms);

      KEY_CUSPS.forEach(function (kc) {
        var cLon = kpChart.cusps[kc.h - 1].lon;
        if (sun && angDiff(sun.lon, cLon) <= 1.8) {
          var keyS = 'sun-h' + kc.h;
          if (!windows[keyS]) windows[keyS] = { planet: 'Sun', house: kc.h, area: kc.area, start: dateStr, end: dateStr, note: 'Solar spotlight activates H' + kc.h + ' (' + kc.area + ')' };
          else windows[keyS].end = dateStr;
        }
        if (jup && angDiff(jup.lon, cLon) <= 1.5) {
          var keyJ = 'jup-h' + kc.h;
          if (!windows[keyJ]) windows[keyJ] = { planet: 'Jupiter', house: kc.h, area: kc.area, start: dateStr, end: dateStr, note: 'Major Jupiter blessing crosses natal H' + kc.h + ' cusp' };
          else windows[keyJ].end = dateStr;
        }
      });

      // Sun enters active Bhukti or Antara lord's Nakshatra
      if (sun) {
        var nakIdx = Math.floor(norm360(sun.lon) / (360 / 27));
        var nLord = NAK_LORDS[nakIdx % 9];
        if (nLord === activeBhukti || nLord === activeAntara) {
          var kN = 'sun-nak-' + nLord;
          if (!windows[kN]) {
            windows[kN] = {
              planet: 'Sun in ' + CAP(nLord) + ' Star',
              house: 0,
              area: nLord === activeBhukti ? 'Active Bhukti Trigger' : 'Active Antara Trigger',
              start: dateStr, end: dateStr,
              note: 'Transiting Sun activates your running ' + CAP(nLord) + ' period star'
            };
          } else {
            windows[kN].end = dateStr;
          }
        }
      }
    }

    var list = Object.keys(windows).map(function (k) { return windows[k]; });
    list.sort(function (a, b) { return a.start.localeCompare(b.start); });
    return list.slice(0, 8);
  }

  /* ================= 3. COMPLETE SAFE GEMSTONE + LAL KITAB REMEDY PACK ================= */
  var GEM_DETAILS = {
    sun:     { stone: 'Ruby (Manikya)', sub: 'Red Garnet / Sunstone', ratti: '5.25–6.25 ratti (approx. 1 ratti/12kg)', metal: 'Gold / Copper', finger: 'Right Ring Finger', day: 'Sunday morning (6–9 AM)', mantra: 'Om Hram Hreem Hroum Sah Suryaya Namah', count: '108x / 7x daily' },
    moon:    { stone: 'Pearl (Moti)', sub: 'Moonstone', ratti: '5.25–6.25 ratti', metal: 'Silver', finger: 'Right Little Finger', day: 'Monday morning (Shukla Paksha)', mantra: 'Om Shram Shreem Shroum Sah Chandraya Namah', count: '108x / Mondays' },
    mars:    { stone: 'Red Coral (Moonga)', sub: 'Carnelian', ratti: '5.25–7.25 ratti', metal: 'Gold / Copper', finger: 'Right Ring Finger', day: 'Tuesday morning', mantra: 'Om Kram Kreem Kroum Sah Bhaumaya Namah', count: '108x / Tuesdays' },
    mercury: { stone: 'Emerald (Panna)', sub: 'Peridot / Green Onyx', ratti: '5.25–6.25 ratti', metal: 'Gold / Silver', finger: 'Right Little Finger', day: 'Wednesday morning', mantra: 'Om Bram Breem Broum Sah Budhaya Namah', count: '108x / Wednesdays' },
    jupiter: { stone: 'Yellow Sapphire (Pukhraj)', sub: 'Citrine / Yellow Topaz', ratti: '5.25–6.25 ratti', metal: 'Gold / Panchdhatu', finger: 'Right Index Finger', day: 'Thursday morning', mantra: 'Om Gram Greem Groum Sah Gurave Namah', count: '108x / Thursdays' },
    venus:   { stone: 'Opal / White Sapphire (or Diamond)', sub: 'White Zircon / Clear Quartz', ratti: '5.25–7.25 ratti (Opal)', metal: 'Silver / Platinum / Gold', finger: 'Right Ring or Middle Finger', day: 'Friday morning', mantra: 'Om Dram Dreem Droum Sah Shukraya Namah', count: '108x / Fridays' },
    saturn:  { stone: 'Blue Sapphire (Neelam)', sub: 'Amethyst / Iolite (Neeli)', ratti: '4.25–5.25 ratti (only with care)', metal: 'Panchdhatu / Silver', finger: 'Right Middle Finger', day: 'Saturday evening', mantra: 'Om Pram Preem Proum Sah Shanaischaraya Namah', count: '108x / Saturdays' },
    rahu:    { stone: 'Hessonite (Gomed)', sub: 'Pacify via Mantra/Daan first', ratti: 'Optional only after expert check', metal: 'Silver / Panchdhatu', finger: 'Right Middle Finger', day: 'Saturday', mantra: 'Om Bhram Bhreem Bhroum Sah Rahave Namah', count: '108x / Saturdays' },
    ketu:    { stone: "Cat's Eye (Lehsuniya)", sub: 'Pacify via Mantra/Daan first', ratti: 'Optional only after expert check', metal: 'Silver / Panchdhatu', finger: 'Right Little or Middle Finger', day: 'Tuesday / Thursday', mantra: 'Om Sram Sreem Sroum Sah Ketave Namah', count: '108x / Tuesdays' }
  };

  // Safe, zero-harm, eco-friendly classical Lal Kitab remedies by planet placement
  function safeLalKitabFor(planetKey, h) {
    if (planetKey === 'saturn') {
      if (h === 1 || h === 8 || h === 12) return 'Saturn H' + h + ': Light a mustard-oil lamp under a peepal tree on Saturdays and keep promises strictly; avoid late-night clutter near bed.';
      return 'Saturn H' + h + ': Serve workers/elders kindly on Saturdays and donate black sesame or urad dal (no superstition or waste).';
    }
    if (planetKey === 'rahu') {
      if (h === 1 || h === 5 || h === 8 || h === 12) return 'Rahu H' + h + ': Keep a small square of silver safely with you, keep the stairs/electronics tidy, and eat meals calmly in the kitchen.';
      return 'Rahu H' + h + ': Respect in-laws/mentors, avoid sudden shortcuts, and feed birds grains in the morning.';
    }
    if (planetKey === 'ketu') {
      if (h === 4 || h === 8 || h === 12) return 'Ketu H' + h + ': Feed stray dogs kindly (safe food only), wear clean cotton, and meditate 5 min daily for inner calm.';
      return 'Ketu H' + h + ': Respect spiritual elders, keep ears/feet clean and warm, and donate a blanket/warm cloth in winter.';
    }
    if (planetKey === 'mars') {
      if (h === 4 || h === 7 || h === 8) return 'Mars H' + h + ': Keep anger cool, share sweet roti/jaggery on Tuesdays, and keep a small red cloth tidy in your workspace.';
      return 'Mars H' + h + ': Regular brisk walk/exercise channels energy positively; help siblings or young teammates.';
    }
    if (planetKey === 'moon') {
      if (h === 6 || h === 8 || h === 12) return 'Moon H' + h + ': Drink clean water from a silver/steel glass, respect mother/elder women, and keep a fixed sleep schedule.';
      return 'Moon H' + h + ': Donate white rice/milk to someone needy on Mondays when you feel stressed.';
    }
    if (planetKey === 'jupiter') {
      return 'Jupiter H' + h + ': Apply a light saffron/turmeric tilak on Thursdays, respect teachers, and donate yellow chana dal occasionally.';
    }
    if (planetKey === 'venus') {
      return 'Venus H' + h + ': Wear clean, well-ironed clothes, keep your bedroom clutter-free and fragrant, and treat your partner with gentle respect.';
    }
    return '';
  }

  function computeCompleteRemedyPack(kpChart, lalKitab, lang) {
    if (!kpChart || !kpChart.cusps || !kpChart.planets) return null;
    var isHg = lang === 'hg';
    var ga = kpChart.gemstoneAudit;
    var top = ga && ga.topPick ? ga.topPick : { planet: kpChart.cusps[0].signLord, stone: 'Consult astrologer', score: 0, verdict: 'Check carefully' };
    var pKey = top.planet || 'jupiter';
    var det = GEM_DETAILS[pKey] || GEM_DETAILS.jupiter;
    var avoidList = (ga && Array.isArray(ga.avoid) ? ga.avoid : []).map(function (a) {
      return {
        planet: CAP(a.planet),
        stone: a.stone,
        reason: a.kpPureDiffReason || (a.planet === 'rahu' || a.planet === 'ketu' ? 'Shadow node — pacify with mantra/daan instead of wearing stone.' : 'Activates 8th/12th friction in this chart.')
      };
    });

    // House-based safe Lal Kitab remedies (prioritize challenging placements + Rin)
    var ascSign = kpChart.cusps[0].rashi;
    var lkRemedies = [];
    ['saturn', 'rahu', 'ketu', 'mars', 'moon'].forEach(function (k) {
      var p = kpChart.planets.filter(function (x) { return x.key === k; })[0];
      if (!p) return;
      var h = houseFrom(p.rashi, ascSign);
      if ([1, 4, 5, 6, 7, 8, 12].indexOf(h) >= 0) {
        var r = safeLalKitabFor(k, h);
        if (r) lkRemedies.push(r);
      }
    });
    if (lalKitab && Array.isArray(lalKitab.karmicDebts)) {
      lalKitab.karmicDebts.forEach(function (debt) { lkRemedies.push('Karmic Debt — ' + debt); });
    }
    if (lalKitab && Array.isArray(lalKitab.sleepingPlanets) && lalKitab.sleepingPlanets.length) {
      lkRemedies.push('Dormant Planets (' + lalKitab.sleepingPlanets.join(', ') + '): Activate gently through daily habits, learning & honest effort rather than costly rituals.');
    }

    var dailyHabits = isHg
      ? ['Subah uthkar saaf paani + 5 min sunlight', det.mantra + ' — 108 Mala counter use karein', 'Har hafte 1 chhota free daan / elders ki seva']
      : ['Start the day with clean water & 5 min morning sunlight', 'Chant ' + det.mantra + ' calmly (use the 108 Mala)', 'Do 1 simple kindness / elder seva every week'];

    return {
      primaryGemstone: {
        planet: CAP(pKey),
        stone: det.stone,
        substitute: det.sub,
        ratti: det.ratti,
        metal: det.metal,
        finger: det.finger,
        day: det.day,
        mantra: det.mantra,
        count: det.count,
        hybridScore: top.score,
        kpPureScore: top.kpPureScore,
        kpPureAdvice: top.kpPureAdvice || '',
        verdict: top.verdict || ''
      },
      avoidGemstones: avoidList.slice(0, 4),
      lalKitabRemedies: lkRemedies.slice(0, 6),
      dailyHabits: dailyHabits,
      note: isHg
        ? 'Traditional cultural guidance only — koi mehenga ratna kharidne se pehle comfortable budget & trial dekhein. Lal Kitab upay 100% safe, eco-friendly & free/low-cost rakhe gaye hain.'
        : 'Traditional cultural guidance only — choose safe, affordable practices first; never treat gemstones or remedies as medical/financial guarantees.'
    };
  }

  return {
    computeCuspalInterlinks: computeCuspalInterlinks,
    computeTransitTriggers: computeTransitTriggers,
    computeCompleteRemedyPack: computeCompleteRemedyPack
  };
});
