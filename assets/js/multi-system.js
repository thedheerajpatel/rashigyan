// multi-system.js — Multi-System Consensus Astrology Engine
// Combines Vedic Parashara (Dignity, Yogas, Doshas, SAV 337 bindus), Jaimini (7 Karakas + Chara Dasha),
// Bhrigu Nandi Nadi (BNN elemental trines), Lal Kitab (Rin + Sleeping Planets), Numerology (Lo Shu + Personal Year),
// Live Sade Sati, Multi-System Consensus Meter (4/4 agreement), and Safe Remedy Decision Tree.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./astro.js'), require('./jyotish.js'));
  else root.MultiSystem = factory(root.Astro, root.Jyotish);
})(typeof self !== 'undefined' ? self : this, function (A, J) {
  'use strict';

  var SIGN_NAMES = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  var SIGN_LORD = ['mars', 'venus', 'mercury', 'moon', 'sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'saturn', 'jupiter'];
  var SEVEN = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'];
  var CAP = function (s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; };

  // Classical Exaltation / Debilitation / Own / Combustion orbs
  var EXALT_SIGN = { sun: 0, moon: 1, mars: 9, mercury: 5, jupiter: 3, venus: 11, saturn: 6 };
  var DEBIL_SIGN = { sun: 6, moon: 7, mars: 3, mercury: 11, jupiter: 9, venus: 5, saturn: 0 };
  var OWN_SIGNS = {
    sun: [4], moon: [3], mars: [0, 7], mercury: [2, 5],
    jupiter: [8, 11], venus: [1, 6], saturn: [9, 10]
  };
  var COMBUST_ORB = { moon: 12, mars: 17, mercury: 14, jupiter: 11, venus: 10, saturn: 15 };
  var COMBUST_ORB_RETRO = { mercury: 12, venus: 8 };
  var FRIENDS = {
    sun: { f: ['moon', 'mars', 'jupiter'], e: ['venus', 'saturn'] },
    moon: { f: ['sun', 'mercury'], e: [] },
    mars: { f: ['sun', 'moon', 'jupiter'], e: ['mercury'] },
    mercury: { f: ['sun', 'venus'], e: ['moon'] },
    jupiter: { f: ['sun', 'moon', 'mars'], e: ['mercury', 'venus'] },
    venus: { f: ['mercury', 'saturn'], e: ['sun', 'moon'] },
    saturn: { f: ['mercury', 'venus'], e: ['sun', 'moon', 'mars'] }
  };

  function norm360(x) { x = x % 360; return x < 0 ? x + 360 : x; }
  function angDist(a, b) { var d = Math.abs(norm360(a - b)); return d > 180 ? 360 - d : d; }
  function houseFrom(sign, baseSign) { return ((sign - baseSign + 12) % 12) + 1; }

  // Parashara BAV benefic offset tables (1-indexed houses from contributor sign)
  // Totals: Sun 48, Moon 49, Mars 39, Mercury 54, Jupiter 56, Venus 52, Saturn 39 => SAV = 337
  var BAV_RULES = {
    sun: {
      sun: [1, 2, 4, 7, 8, 9, 10, 11], moon: [3, 6, 10, 11], mars: [1, 2, 4, 7, 8, 9, 10, 11],
      mercury: [3, 5, 6, 9, 10, 11, 12], jupiter: [5, 6, 9, 11], venus: [6, 7, 12],
      saturn: [1, 2, 4, 7, 8, 9, 10, 11], asc: [3, 4, 6, 10, 11, 12]
    },
    moon: {
      sun: [3, 6, 7, 8, 10, 11], moon: [1, 3, 6, 7, 10, 11], mars: [2, 3, 5, 6, 9, 10, 11],
      mercury: [1, 3, 4, 5, 7, 8, 10, 11], jupiter: [1, 4, 7, 8, 10, 11, 12], venus: [3, 4, 5, 7, 9, 10, 11],
      saturn: [3, 5, 6, 11], asc: [3, 6, 10, 11]
    },
    mars: {
      sun: [3, 5, 6, 10, 11], moon: [3, 6, 11], mars: [1, 2, 4, 7, 8, 10, 11],
      mercury: [3, 5, 6, 11], jupiter: [6, 10, 11, 12], venus: [6, 8, 11, 12],
      saturn: [1, 4, 7, 8, 9, 10, 11], asc: [1, 3, 6, 10, 11]
    },
    mercury: {
      sun: [5, 6, 9, 11, 12], moon: [2, 4, 6, 8, 10, 11], mars: [1, 2, 4, 7, 8, 9, 10, 11],
      mercury: [1, 3, 5, 6, 9, 10, 11, 12], jupiter: [6, 8, 11, 12], venus: [1, 2, 3, 4, 5, 8, 9, 11],
      saturn: [1, 2, 4, 7, 8, 9, 10, 11], asc: [1, 2, 4, 6, 8, 10, 11]
    },
    jupiter: {
      sun: [1, 2, 3, 4, 7, 8, 9, 10, 11], moon: [2, 5, 7, 9, 11], mars: [1, 2, 4, 7, 8, 10, 11],
      mercury: [1, 2, 4, 5, 6, 9, 10, 11], jupiter: [1, 2, 3, 4, 7, 8, 10, 11], venus: [2, 5, 6, 9, 10, 11],
      saturn: [3, 5, 6, 12], asc: [1, 2, 4, 5, 6, 7, 9, 10, 11]
    },
    venus: {
      sun: [8, 11, 12], moon: [1, 2, 3, 4, 5, 8, 9, 11, 12], mars: [3, 5, 6, 9, 11, 12],
      mercury: [3, 5, 6, 9, 11], jupiter: [5, 8, 9, 10, 11], venus: [1, 2, 3, 4, 5, 8, 9, 10, 11],
      saturn: [3, 4, 5, 8, 9, 10, 11], asc: [1, 2, 3, 4, 5, 8, 9, 11]
    },
    saturn: {
      sun: [1, 2, 4, 7, 8, 10, 11], moon: [3, 6, 11], mars: [3, 5, 6, 10, 11, 12],
      mercury: [6, 8, 9, 10, 11, 12], jupiter: [5, 6, 11, 12], venus: [6, 11, 12],
      saturn: [3, 5, 6, 11], asc: [1, 3, 4, 6, 10, 11]
    }
  };

  function computeSAV(byKey, ascSign) {
    var savBySign = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    var bavTotals = {};
    SEVEN.forEach(function (target) {
      var rule = BAV_RULES[target];
      var tot = 0;
      Object.keys(rule).forEach(function (src) {
        var base = src === 'asc' ? ascSign : byKey[src].rashi;
        rule[src].forEach(function (off) {
          var s = (base + off - 1) % 12;
          savBySign[s] += 1;
          tot += 1;
        });
      });
      bavTotals[target] = tot;
    });
    var byHouse = [];
    var strong = [], weak = [];
    var total = 0;
    for (var h = 1; h <= 12; h++) {
      var sIdx = (ascSign + h - 1) % 12;
      var pts = savBySign[sIdx];
      total += pts;
      byHouse.push(pts);
      if (pts >= 30) strong.push(h);
      if (pts <= 24) weak.push(h);
    }
    return { total: total, byHouse: byHouse, strongHouses: strong, weakHouses: weak, bavTotals: bavTotals };
  }

  // 1. Vedic Parashara Dignity + Combustion + Vargottama + Planetary War
  function computeDignity(kpChart) {
    var byKey = {};
    kpChart.planets.forEach(function (p) { byKey[p.key] = p; });
    var d9Map = {};
    if (kpChart.d9 && Array.isArray(kpChart.d9.planets)) {
      kpChart.d9.planets.forEach(function (p) { d9Map[p.key] = p.sign; });
    }
    var sunLon = byKey.sun.lon;
    var dignity = {};
    SEVEN.forEach(function (k) {
      var p = byKey[k];
      var s = p.rashi;
      var lord = SIGN_LORD[s];
      var status = 'Neutral';
      if (EXALT_SIGN[k] === s) status = 'Exalted';
      else if (DEBIL_SIGN[k] === s) status = 'Debilitated';
      else if (OWN_SIGNS[k].indexOf(s) !== -1) status = 'Own';
      else if (FRIENDS[k].f.indexOf(lord) !== -1) status = 'Friend';
      else if (FRIENDS[k].e.indexOf(lord) !== -1) status = 'Enemy';

      var combust = false;
      if (k !== 'sun') {
        var orb = (p.retro && COMBUST_ORB_RETRO[k]) ? COMBUST_ORB_RETRO[k] : COMBUST_ORB[k];
        if (angDist(p.lon, sunLon) <= orb) combust = true;
      }
      var vargottama = d9Map[k] !== undefined && d9Map[k] === s;
      dignity[k] = {
        status: status,
        sign: SIGN_NAMES[s],
        combust: combust,
        retro: !!p.retro,
        vargottama: vargottama
      };
    });
    // Planetary War (Graha Yuddha) among Mars..Saturn within 1°
    var wars = [];
    var five = ['mars', 'mercury', 'jupiter', 'venus', 'saturn'];
    for (var i = 0; i < five.length; i++) {
      for (var j = i + 1; j < five.length; j++) {
        var a = five[i], b = five[j];
        if (angDist(byKey[a].lon, byKey[b].lon) <= 1.0) wars.push(CAP(a) + ' vs ' + CAP(b));
      }
    }
    return { planets: dignity, planetaryWars: wars };
  }

  // 2. Key Vedic Yogas & Doshas (with Manglik cancellations + Live Sade Sati)
  function computeYogasAndDoshas(kpChart, dignity, nowMs, birthYear) {
    var byKey = {};
    kpChart.planets.forEach(function (p) { byKey[p.key] = p; });
    var ascSign = kpChart.cusps[0].rashi;
    var hOf = function (k) { return houseFrom(byKey[k].rashi, ascSign); };
    var lordOfH = function (h) { return SIGN_LORD[(ascSign + h - 1) % 12]; };
    var yogas = [];
    var doshas = [];

    // Gajakesari Yoga
    var jupFromMoon = houseFrom(byKey.jupiter.rashi, byKey.moon.rashi);
    if ([1, 4, 7, 10].indexOf(jupFromMoon) !== -1) yogas.push('Gajakesari Yoga (Wisdom & Respect)');

    // Budhaditya Yoga
    if (byKey.sun.rashi === byKey.mercury.rashi) yogas.push('Budhaditya Yoga (Intellect & Strategy)');

    // Raj Yoga (Kendra lord + Trikona lord conjunct in same sign)
    var kLords = [1, 4, 7, 10].map(lordOfH);
    var tLords = [5, 9].map(lordOfH);
    var rajFound = false;
    kLords.forEach(function (kl) {
      tLords.forEach(function (tl) {
        if (kl !== tl && byKey[kl].rashi === byKey[tl].rashi) rajFound = true;
      });
    });
    if (rajFound) yogas.push('Kendra-Trikona Raj Yoga');

    // Dhana Yoga (2nd/11th lord conjunct 5th/9th/1st lord)
    var wLords = [2, 11].map(lordOfH), pLords = [1, 5, 9].map(lordOfH);
    var dhanaFound = false;
    wLords.forEach(function (wl) {
      pLords.forEach(function (pl) {
        if (wl !== pl && byKey[wl].rashi === byKey[pl].rashi) dhanaFound = true;
      });
    });
    if (dhanaFound) yogas.push('Dhana Yoga (Wealth Combination)');

    // Vipreet Raj Yoga (6/8/12 lord placed in 6/8/12)
    [6, 8, 12].forEach(function (h) {
      var l = lordOfH(h);
      if ([6, 8, 12].indexOf(hOf(l)) !== -1 && hOf(l) !== h) {
        if (yogas.indexOf('Vipreet Raj Yoga (Rise after Struggle)') === -1) yogas.push('Vipreet Raj Yoga (Rise after Struggle)');
      }
    });

    // Neecha Bhanga check
    SEVEN.forEach(function (k) {
      if (dignity.planets[k].status === 'Debilitated') {
        var disp = SIGN_LORD[byKey[k].rashi];
        if ([1, 4, 7, 10].indexOf(hOf(disp)) !== -1 || [1, 4, 7, 10].indexOf(houseFrom(byKey[disp].rashi, byKey.moon.rashi)) !== -1) {
          yogas.push('Neecha Bhanga (' + CAP(k) + ' — delayed rise)');
        }
      }
    });

    // Manglik Dosha + real cancellations
    var mHouses = [1, 2, 4, 7, 8, 12];
    var mLagna = hOf('mars'), mMoon = houseFrom(byKey.mars.rashi, byKey.moon.rashi);
    if (mHouses.indexOf(mLagna) !== -1 || mHouses.indexOf(mMoon) !== -1) {
      var cancels = [];
      if (dignity.planets.mars.status === 'Own' || dignity.planets.mars.status === 'Exalted') cancels.push('Mars in Own/Exalted sign');
      if (byKey.mars.rashi === byKey.jupiter.rashi || houseFrom(byKey.jupiter.rashi, byKey.mars.rashi) === 7) cancels.push('Jupiter conjunction/aspect');
      var age = (new Date(nowMs)).getUTCFullYear() - (birthYear || 2000);
      if (age >= 28) cancels.push('Age 28+ (effect mellowed)');
      doshas.push({
        name: 'Manglik (Kuja) Dosha',
        detail: 'Mars in H' + mLagna + ' (Lagna) / H' + mMoon + ' (Moon)',
        cancelled: cancels.length > 0,
        note: cancels.length ? 'Cancelled/Reduced: ' + cancels.join(', ') : 'Active — match charts & Hanuman/Mars remedy'
      });
    }

    // Kaal Sarp check (all 7 planets strictly inside Rahu→Ketu or Ketu→Rahu arc)
    var rLon = byKey.rahu.lon;
    var sideA = 0, sideB = 0;
    SEVEN.forEach(function (k) {
      var off = norm360(byKey[k].lon - rLon);
      if (off > 0 && off < 180) sideA++;
      else if (off > 180) sideB++;
    });
    if (sideA === 7 || sideB === 7) {
      doshas.push({ name: 'Kaal Sarp Yoga', detail: sideA === 7 ? 'Rahu→Ketu hemmed' : 'Ketu→Rahu hemmed', cancelled: false, note: 'Sudden ups/downs; Shiva/Rahu pacification helps' });
    }

    // Kemadruma Yoga
    var mSign = byKey.moon.rashi;
    var has2nd = false, has12th = false, kendraMoon = false;
    ['mars', 'mercury', 'jupiter', 'venus', 'saturn'].forEach(function (k) {
      var rel = houseFrom(byKey[k].rashi, mSign);
      if (rel === 2) has2nd = true;
      if (rel === 12) has12th = true;
      if ([1, 4, 7, 10].indexOf(rel) !== -1) kendraMoon = true;
    });
    if (!has2nd && !has12th) {
      doshas.push({
        name: 'Kemadruma Yoga',
        detail: 'No planet in 2nd/12th from Moon',
        cancelled: kendraMoon,
        note: kendraMoon ? 'Cancelled (planet in Kendra from Moon)' : 'Active — emotional highs/lows; Moon/Shiva remedy'
      });
    }

    // Grahan Dosha
    if (byKey.sun.rashi === byKey.rahu.rashi || byKey.sun.rashi === byKey.ketu.rashi) {
      doshas.push({ name: 'Surya Grahan Dosha', detail: 'Sun with Node', cancelled: false, note: 'Respect father/authority; Surya Arghya' });
    }
    if (byKey.moon.rashi === byKey.rahu.rashi || byKey.moon.rashi === byKey.ketu.rashi) {
      doshas.push({ name: 'Chandra Grahan Dosha', detail: 'Moon with Node', cancelled: false, note: 'Stress/overthinking; Shiva/silver remedy' });
    }

    // Guru Chandal
    if (byKey.jupiter.rashi === byKey.rahu.rashi || byKey.jupiter.rashi === byKey.ketu.rashi) {
      doshas.push({ name: 'Guru Chandal Yoga', detail: 'Jupiter with Node', cancelled: false, note: 'Verify mentors & financial deals carefully' });
    }

    // Pitra Dosha
    var h9Lord = lordOfH(9);
    if (byKey.sun.rashi === byKey.rahu.rashi || byKey.sun.rashi === byKey.ketu.rashi ||
        byKey[h9Lord].rashi === byKey.rahu.rashi || byKey[h9Lord].rashi === byKey.ketu.rashi ||
        hOf('rahu') === 9 || hOf('ketu') === 9) {
      doshas.push({ name: 'Pitra Dosha Indicator', detail: 'Sun/9th house/lord linked with Nodes', cancelled: false, note: 'Offer water to ancestors/Peepal; charity on Amavasya' });
    }

    // Live Sade Sati / Dhaiya (reuse J.sadeSati!)
    var nowJd = A.toJulian(new Date(nowMs));
    var ss = J.sadeSati ? J.sadeSati(byKey.moon.rashi, nowJd) : null;
    return { yogas: yogas, doshas: doshas, sadeSati: ss };
  }

  // 3. Jaimini Astrology: 7 Chara Karakas + Chara Dasha (Active MD + AD)
  function computeJaimini(kpChart, birthUtcMs, nowMs) {
    var byKey = {};
    kpChart.planets.forEach(function (p) { byKey[p.key] = p; });
    var sorted = SEVEN.map(function (k) {
      return { key: k, deg: norm360(byKey[k].lon) % 30 };
    }).sort(function (a, b) { return b.deg - a.deg; });
    var labels = ['AK', 'AmK', 'BK', 'MK', 'PK', 'GK', 'DK'];
    var karakas = {};
    labels.forEach(function (lbl, idx) { karakas[lbl] = CAP(sorted[idx].key); });

    // Chara Dasha direction by odd/even-footed Lagna sign (Aries=0)
    var ascSign = kpChart.cusps[0].rashi;
    var DIRECT_GROUP = [0, 1, 2, 6, 7, 8]; // Aries, Taurus, Gemini, Libra, Scorpio, Sagittarius
    var dir = DIRECT_GROUP.indexOf(ascSign) !== -1 ? 1 : -1;
    function strongLord(s) {
      if (s === 7) return 'mars'; // Scorpio (Mars vs Ketu simplified to Mars unless Ketu stronger)
      if (s === 10) return 'saturn';
      return SIGN_LORD[s];
    }
    var YEAR_MS = 365.2425 * 86400000;
    var t = birthUtcMs;
    var activeMd = null, activeAd = null;
    for (var i = 0; i < 12; i++) {
      var s = (ascSign + dir * i + 12) % 12;
      var lord = strongLord(s);
      var lSign = byKey[lord].rashi;
      var yrs = ((dir === 1 ? (lSign - s + 12) : (s - lSign + 12)) % 12);
      if (yrs === 0) yrs = 12;
      var end = t + yrs * YEAR_MS;
      if (nowMs >= t && nowMs < end && !activeMd) {
        activeMd = { sign: SIGN_NAMES[s], years: yrs, start: new Date(t).toISOString().slice(0, 10), end: new Date(end).toISOString().slice(0, 10) };
        var adDur = (end - t) / 12;
        for (var j = 0; j < 12; j++) {
          var as = (s + dir * j + 12) % 12;
          var aStart = t + j * adDur, aEnd = aStart + adDur;
          if (nowMs >= aStart && nowMs < aEnd) {
            activeAd = { sign: SIGN_NAMES[as], start: new Date(aStart).toISOString().slice(0, 10), end: new Date(aEnd).toISOString().slice(0, 10) };
            break;
          }
        }
      }
      t = end;
    }
    return {
      karakas: karakas,
      charaDasha: { mahadasha: activeMd, antardasha: activeAd }
    };
  }

  // 4. Bhrigu Nandi Nadi (BNN) Elemental Trines (Birth-Time Tolerant!)
  function computeBNN(kpChart, liveTransit) {
    var TRINE_NAMES = ['Fire (1-5-9)', 'Earth (2-6-10)', 'Air (3-7-11)', 'Water (4-8-12)'];
    var groups = [[], [], [], []];
    var pTrine = {};
    kpChart.planets.forEach(function (p) {
      var ti = p.rashi % 4;
      groups[ti].push(CAP(p.key));
      pTrine[p.key] = ti;
    });
    var jupChain = groups[pTrine.jupiter].filter(function (x) { return x !== 'Jupiter'; });
    var satChain = groups[pTrine.saturn].filter(function (x) { return x !== 'Saturn'; });
    var venChain = groups[pTrine.venus].filter(function (x) { return x !== 'Venus'; });
    var liveHits = [];
    if (liveTransit && Array.isArray(liveTransit.planets)) {
      ['jupiter', 'saturn'].forEach(function (gk) {
        var tp = liveTransit.planets.filter(function (x) { return x.key === gk; })[0];
        if (tp) {
          var ti = tp.rashi % 4;
          liveHits.push(CAP(gk) + ' transit in ' + TRINE_NAMES[ti] + ' → activates [' + groups[ti].join(', ') + ']');
        }
      });
    }
    return {
      trines: { Fire: groups[0], Earth: groups[1], Air: groups[2], Water: groups[3] },
      careerChain_Saturn: satChain,
      luckChain_Jupiter: jupChain,
      marriageChain_Venus: venChain,
      liveTransitTriggers: liveHits
    };
  }

  // 5. Lal Kitab Karmic Debts (Rin) + Sleeping Planets (Soye Grah)
  function computeLalKitab(kpChart) {
    var byKey = {};
    kpChart.planets.forEach(function (p) { byKey[p.key] = p; });
    var ascSign = kpChart.cusps[0].rashi;
    var hOf = function (k) { return houseFrom(byKey[k].rashi, ascSign); };
    var byHouse = {};
    for (var h = 1; h <= 12; h++) byHouse[h] = [];
    kpChart.planets.forEach(function (p) { byHouse[hOf(p.key)].push(p.key); });

    var rins = [];
    if (byHouse[2].concat(byHouse[5], byHouse[9], byHouse[12]).some(function (k) { return k === 'venus' || k === 'mercury' || k === 'rahu'; })) {
      rins.push('Pitru Rin indicator (honour elders, peepal/water seva, keep temple harmony)');
    }
    if (hOf('ketu') === 4 || [4, 8].indexOf(hOf('moon')) !== -1) {
      rins.push('Matru Rin indicator (respect mother/elder women, silver & rice charity)');
    }
    if (hOf('venus') === 2 || hOf('venus') === 7 || hOf('sun') === 7) {
      rins.push('Stree Rin indicator (treat spouse/women with respect, feed white cow)');
    }
    if (hOf('saturn') === 1 || hOf('rahu') === 1 || hOf('rahu') === 5 || hOf('ketu') === 5) {
      rins.push('Swayam Rin indicator (keep promises, avoid shortcuts, disciplined routine)');
    }

    // Simplified Sleeping Planets: house has a planet whose aspect target (opposite/7th) is completely empty
    var sleeping = [];
    kpChart.planets.forEach(function (p) {
      if (p.key === 'rahu' || p.key === 'ketu') return;
      var h = hOf(p.key);
      var opp = ((h + 5) % 12) + 1;
      if (!byHouse[opp].length) sleeping.push(CAP(p.key) + ' (H' + h + ')');
    });
    return { karmicDebts: rins.slice(0, 3), sleepingPlanets: sleeping.slice(0, 4) };
  }

  // 6. Numerology Cross-Check (reuse J.numerology + Personal Year + Lo Shu missing)
  function computeNumerology(name, birthDateStr, nowMs) {
    if (!birthDateStr || !J.numerology) return null;
    var parts = String(birthDateStr).split('-');
    if (parts.length !== 3) return null;
    var y = +parts[0], m = +parts[1], d = +parts[2];
    var base = J.numerology({ name: name || '', year: y, month: m, day: d });
    var curYr = (new Date(nowMs)).getUTCFullYear();
    var personalYear = J.digitalRoot(d + m + curYr);
    var missing = [];
    for (var n = 1; n <= 9; n++) if (!base.counts[n]) missing.push(n);
    return {
      mulank: base.mulank,
      bhagyank: base.bhagyank,
      namank: base.namank,
      personalYear: personalYear,
      missingLoShu: missing
    };
  }

  // 7. Multi-System Consensus Score (4 votes: KP + Vedic SAV/Dignity + Jaimini/BNN + Gochar/SadeSati)
  function computeConsensus(kpChart, sav, dignity, yd, jaimini, bnn) {
    var pm = kpChart.promiseMatrix || {};
    var ascSign = kpChart.cusps[0].rashi;
    var areas = { marriage: 7, job: 6, business: 7, wealth: 2, health: 1 };
    var ssBad = yd.sadeSati && (yd.sadeSati.phase === 'peak' || yd.sadeSati.phase === 'rising' || yd.sadeSati.phase === 'setting');
    var out = {};
    Object.keys(areas).forEach(function (a) {
      var h = areas[a];
      var lord = SIGN_LORD[(ascSign + h - 1) % 12];
      var kpOk = pm[a] && pm[a].score >= 5;
      var vedicOk = sav.byHouse[h - 1] >= 26 && dignity.planets[lord] && dignity.planets[lord].status !== 'Debilitated' && !dignity.planets[lord].combust;
      var jbOk = (a === 'marriage' && bnn.marriageChain_Venus.length >= 1) ||
                 ((a === 'job' || a === 'business') && (bnn.careerChain_Saturn.length >= 1 || jaimini.karakas.AmK)) ||
                 (a === 'wealth' && bnn.luckChain_Jupiter.length >= 1) ||
                 (a === 'health' && sav.byHouse[0] >= 26);
      var transitOk = !ssBad || (bnn.liveTransitTriggers && bnn.liveTransitTriggers.length >= 1);
      var votes = (kpOk ? 1 : 0) + (vedicOk ? 1 : 0) + (jbOk ? 1 : 0) + (transitOk ? 1 : 0);
      var label = votes >= 4 ? 'High Agreement (4/4)' : votes === 3 ? 'Good Agreement (3/4)' : votes === 2 ? 'Mixed / Delay (2/4)' : 'Caution / Weak (≤1/4)';
      out[a] = { votes: votes + '/4', label: label, kp: kpOk, vedic: vedicOk, jb: !!jbOk, transit: transitOk };
    });
    return out;
  }

  // 8. Safe Remedy Decision Tree (Strengthen / Balance / Pacify Only)
  function computeRemedyTree(kpChart, dignity, yd) {
    var ga = kpChart.gemstoneAudit;
    var avoidSet = {};
    if (ga && Array.isArray(ga.avoid)) ga.avoid.forEach(function (x) { avoidSet[x.planet] = true; });
    var actions = {};
    SEVEN.forEach(function (k) {
      var d = dignity.planets[k];
      if (avoidSet[k]) actions[CAP(k)] = 'Pacify Only (Daan/Mantra/Seva — NO stone)';
      else if (d.combust || d.status === 'Debilitated' || d.retro) actions[CAP(k)] = 'Balance (Mantra + Trial before stone)';
      else actions[CAP(k)] = 'Strengthen (Safe stone / Color / Mantra)';
    });
    return {
      topAction: ga && ga.topPick ? ('Strengthen ' + CAP(ga.topPick.planet) + ' (' + ga.topPick.stone + ')') : 'Daily Mantra & Seva',
      lowCostFocus: yd.sadeSati && yd.sadeSati.phase !== 'none' ? 'Shani seva / mustard oil lamp on Saturday (₹0–₹50)' : 'Daily Surya Arghya + Kesar tilak / focused habit',
      byPlanet: actions
    };
  }

  function analyze(opts) {
    var kpChart = opts.kpChart;
    var birthUtcMs = opts.birthUtcMs || Date.now();
    var nowMs = opts.nowMs || Date.now();
    var liveTransit = opts.liveTransit || null;
    var birthDateStr = opts.birthDateStr || '';
    var name = opts.name || '';
    var birthYear = birthDateStr ? Number(birthDateStr.slice(0, 4)) : new Date(birthUtcMs).getUTCFullYear();

    var byKey = {};
    kpChart.planets.forEach(function (p) { byKey[p.key] = p; });
    var ascSign = kpChart.cusps[0].rashi;

    var sav = computeSAV(byKey, ascSign);
    var dignity = computeDignity(kpChart);
    var yd = computeYogasAndDoshas(kpChart, dignity, nowMs, birthYear);
    var jaimini = computeJaimini(kpChart, birthUtcMs, nowMs);
    var bnn = computeBNN(kpChart, liveTransit);
    var lalKitab = computeLalKitab(kpChart);
    var num = computeNumerology(name, birthDateStr, nowMs);
    var consensus = computeConsensus(kpChart, sav, dignity, yd, jaimini, bnn);
    var remedyTree = computeRemedyTree(kpChart, dignity, yd);

    return {
      vedic: {
        sav: sav,
        dignity: dignity,
        yogas: yd.yogas,
        doshas: yd.doshas,
        sadeSati: yd.sadeSati
      },
      jaimini: jaimini,
      bnn: bnn,
      lalKitab: lalKitab,
      numerology: num,
      consensus: consensus,
      remedyTree: remedyTree
    };
  }

  return {
    analyze: analyze,
    computeSAV: computeSAV
  };
});
