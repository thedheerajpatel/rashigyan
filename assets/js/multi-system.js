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

  // 5. Lal Kitab Karmic Debts (Rin) + Sleeping Planets (Soye Grah) — tightened classical rules
  function computeLalKitab(kpChart, dignity) {
    var byKey = {};
    kpChart.planets.forEach(function (p) { byKey[p.key] = p; });
    var ascSign = kpChart.cusps[0].rashi;
    var hOf = function (k) { return houseFrom(byKey[k].rashi, ascSign); };
    var byHouse = {};
    for (var h = 1; h <= 12; h++) byHouse[h] = [];
    kpChart.planets.forEach(function (p) { byHouse[hOf(p.key)].push(p.key); });

    var rins = [];
    // Pitru Rin: Jupiter afflicted by Venus/Mercury/Rahu in 2, 5, 9, 12
    if ([2, 5, 9, 12].some(function (hn) { return byHouse[hn].indexOf('jupiter') !== -1 || (hn === 9 && byHouse[hn].indexOf('rahu') !== -1); }) &&
        byHouse[2].concat(byHouse[5], byHouse[9], byHouse[12]).some(function (k) { return k === 'venus' || k === 'mercury' || k === 'rahu'; })) {
      rins.push('Pitru Rin indicator (honour elders, peepal/water seva, keep temple harmony)');
    }
    // Matru Rin: Ketu in 4th or Moon in 4/8 afflicted with Rahu/Ketu/Saturn
    if (hOf('ketu') === 4 || ([4, 8].indexOf(hOf('moon')) !== -1 && (hOf('moon') === hOf('rahu') || hOf('moon') === hOf('ketu') || hOf('moon') === hOf('saturn')))) {
      rins.push('Matru Rin indicator (respect mother/elder women, silver & rice charity)');
    }
    // Stree Rin (fixed!): Sun/Moon/Rahu in 2/7 or debilitated Venus — dignified Venus in H7 is NOT Stree Rin
    var venDig = dignity && dignity.planets && dignity.planets.venus && dignity.planets.venus.status;
    if (byHouse[2].concat(byHouse[7]).some(function (k) { return k === 'sun' || k === 'rahu'; }) || venDig === 'Debilitated') {
      rins.push('Stree Rin indicator (treat spouse/women with respect, feed white cow)');
    }
    if (hOf('saturn') === 1 || hOf('rahu') === 1 || hOf('rahu') === 5 || hOf('ketu') === 5) {
      rins.push('Swayam Rin indicator (keep promises, avoid shortcuts, disciplined routine)');
    }

    // Sleeping Planets (Soye Grah): no planet in 1st (self conjunct), 7th (opp), or next (2nd) house
    var sleeping = [];
    kpChart.planets.forEach(function (p) {
      if (p.key === 'rahu' || p.key === 'ketu') return;
      var h = hOf(p.key);
      var opp = ((h + 5) % 12) + 1;
      var nxt = (h % 12) + 1;
      if (byHouse[h].length === 1 && !byHouse[opp].length && !byHouse[nxt].length) sleeping.push(CAP(p.key) + ' (H' + h + ')');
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

  // 7. Full 12-House Summary (1st..12th — zero confusion on house meanings, lords, occupants, SAV)
  var HOUSE_THEMES = [
    '1st Self/Body/Health', '2nd Wealth/Family/Speech', '3rd Courage/Effort/Travel',
    '4th Home/Mother/Property', '5th Children/Education/Love', '6th Job/Debt/Disease',
    '7th Marriage/Business/Partner', '8th Obstacles/Transform/Sudden', '9th Luck/Father/2nd-Marriage',
    '10th Career/Status/Karma', '11th Gains/Fulfillment/Network', '12th Loss/Foreign/Sleep'
  ];
  function computeBhavaOverview(kpChart, sav) {
    var byKey = {};
    kpChart.planets.forEach(function (p) { byKey[p.key] = p; });
    var occ = {};
    for (var h = 1; h <= 12; h++) occ[h] = [];
    kpChart.planets.forEach(function (p) { occ[p.house].push(CAP(p.key)); });
    return kpChart.cusps.map(function (c, i) {
      var lord = SIGN_LORD[c.rashi];
      var lordH = byKey[lord] ? byKey[lord].house : null;
      return {
        h: i + 1,
        theme: HOUSE_THEMES[i],
        sign: SIGN_NAMES[c.rashi],
        lord: CAP(lord),
        lordIn: lordH,
        sub: CAP(c.subLord),
        occ: occ[i + 1],
        sav: sav.byHouse[i]
      };
    });
  }

  // 8. Lagna Profile: Yogakaraka, Maraka, Badhaka (hidden obstacle lord!), Functional Benefic/Malefic
  function computeLagnaProfile(ascSign) {
    var hLord = function (h) { return SIGN_LORD[(ascSign + h - 1) % 12]; };
    var mod = ascSign % 3; // 0 Movable, 1 Fixed, 2 Dual
    var badhakaHouse = mod === 0 ? 11 : (mod === 1 ? 9 : 7);
    var badhakaLord = hLord(badhakaHouse);
    var kendra = [hLord(1), hLord(4), hLord(7), hLord(10)];
    var trikona = [hLord(5), hLord(9)];
    var yk = [];
    kendra.forEach(function (kl) {
      if (trikona.indexOf(kl) !== -1 && yk.indexOf(kl) === -1 && kl !== hLord(1)) yk.push(kl);
    });
    // Also mark if Lagna lord owns a trikona? No, classical Yogakaraka = owns both Kendra (4/7/10) + Trikona (5/9)
    var ykClassic = yk.filter(function (k) {
      var ownsK = [4, 7, 10].some(function (h) { return hLord(h) === k; });
      var ownsT = [5, 9].some(function (h) { return hLord(h) === k; });
      return ownsK && ownsT;
    });
    var uniq = function (arr) { return arr.filter(function (x, i) { return arr.indexOf(x) === i; }).map(CAP); };
    var lagnaLord = hLord(1);
    var beneficsRaw = [lagnaLord, hLord(5), hLord(9)];
    // Parashara Rule: Lagna Lord (1st house) is NEVER classified as a functional malefic!
    var maleficsRaw = [hLord(3), hLord(6), hLord(8), hLord(11)].filter(function (p) {
      return p !== lagnaLord && beneficsRaw.indexOf(p) === -1;
    });
    return {
      lagnaSign: SIGN_NAMES[ascSign],
      lagnaLord: CAP(lagnaLord),
      yogakaraka: ykClassic.length ? ykClassic.map(CAP) : ['None'],
      marakaLords: uniq([hLord(2), hLord(7)]),
      badhakaHouse: badhakaHouse,
      badhakaLord: CAP(badhakaLord),
      functionalBenefics: uniq(beneficsRaw),
      functionalMalefics: uniq(maleficsRaw),
      dusthanaLords: uniq([hLord(6), hLord(8), hLord(12)])
    };
  }

  // 9. Baladi Avastha + Gandanta + Pushkara Navamsa
  var PUSHKARA_NAV = {
    0: [7, 9], 1: [3, 5], 2: [6, 8], 3: [1, 3],
    4: [7, 9], 5: [3, 5], 6: [6, 8], 7: [1, 3],
    8: [7, 9], 9: [3, 5], 10: [6, 8], 11: [1, 3]
  };
  function computeStrengthExtras(kpChart) {
    var avastha = {};
    var gandanta = [];
    var pushkara = [];
    var NAMES_ODD = ['Bala(Infant,25%)', 'Kumara(50%)', 'Yuva(Youth,100%)', 'Vriddha(Old,25%)', 'Mrita(Dead,10%)'];
    var NAMES_EVEN = NAMES_ODD.slice().reverse();
    SEVEN.forEach(function (k) {
      var p = kpChart.planets.filter(function (x) { return x.key === k; })[0];
      if (!p) return;
      var deg = norm360(p.lon) % 30;
      var bucket = Math.min(4, Math.floor(deg / 6));
      var isEven = (p.rashi % 2) === 1;
      avastha[CAP(k)] = (isEven ? NAMES_EVEN : NAMES_ODD)[bucket];
      // Gandanta: within 3°20′ of Pisces-Aries (0°), Cancer-Leo (120°), Scorpio-Sagittarius (240°)
      var d360 = norm360(p.lon);
      if ([0, 120, 240].some(function (j) { return angDist(d360, j) <= 3.3334; })) {
        gandanta.push(CAP(k) + ' (' + SIGN_NAMES[p.rashi] + ' ' + deg.toFixed(1) + '°)');
      }
      var navPart = Math.min(8, Math.floor(deg / (30 / 9))) + 1;
      if (PUSHKARA_NAV[p.rashi] && PUSHKARA_NAV[p.rashi].indexOf(navPart) !== -1) {
        pushkara.push(CAP(k));
      }
    });
    return { avastha: avastha, gandanta: gandanta, pushkaraNavamsa: pushkara };
  }

  // 10. Full Nakshatra Nadi Coordination Engine (PL/NL/SL + Primary Cusp 50% + Active MD+AD+PD 50% + 15 Events)
  var NADI_EVENTS = {
    marriage_1st: { cusp: 7,  pos: [2, 7, 11],     neg: [1, 6, 10, 12] },
    marriage_2nd: { cusp: 9,  pos: [2, 9, 11],     neg: [1, 8, 10, 12], conditional: true },
    separation:   { cusp: 7,  pos: [1, 6, 10, 12], neg: [2, 7, 11] },
    child_1st:    { cusp: 5,  pos: [2, 5, 11],     neg: [1, 4, 10] },
    child_2nd:    { cusp: 7,  pos: [2, 7, 11],     neg: [1, 6, 10], conditional: true },
    job:          { cusp: 6,  pos: [2, 6, 10, 11], neg: [5, 8, 9, 12] },
    business:     { cusp: 7,  pos: [2, 7, 10, 11], neg: [5, 8, 12] },
    promotion:    { cusp: 10, pos: [2, 6, 10, 11], neg: [5, 8, 9, 12] },
    transfer:     { cusp: 3,  pos: [3, 9, 12],     neg: [2, 6, 11] },
    wealth:       { cusp: 2,  pos: [2, 6, 11],     neg: [5, 8, 12] },
    property:     { cusp: 4,  pos: [4, 11, 12],    neg: [3, 6, 8] },
    foreign:      { cusp: 12, pos: [3, 9, 12],     neg: [2, 4, 11] },
    education:    { cusp: 4,  pos: [4, 9, 11],     neg: [3, 6, 8, 12] },
    health_risk:  { cusp: 6,  pos: [6, 8, 12],     neg: [1, 5, 11] }, // FIXED: removed duplicate H1!
    litigation:   { cusp: 6,  pos: [6, 11],        neg: [5, 8, 12] }
  };

  function computeNadiCoordination(kpChart, dasha) {
    var bySc = {};
    var coords = {};
    (kpChart.scripts || []).forEach(function (sc) {
      bySc[sc.key] = sc;
      coords[CAP(sc.key)] = {
        pl: sc.planetHouses,
        nl: sc.starLordHouses,
        sl: sc.subLordHouses,
        star: CAP(sc.starLord),
        sub: CAP(sc.subLord),
        untenanted: !!sc.untenanted
      };
    });
    // Active MD + AD + PD weighted Nadi house power (SL=3, NL=2, PL=1)
    var mdKey = dasha && dasha.currentMaha ? dasha.currentMaha.lord : null;
    var adKey = dasha && dasha.currentBhukti ? dasha.currentBhukti.lord : null;
    var pdKey = dasha && dasha.currentAntara ? dasha.currentAntara.lord : null;
    var houseWt = {};
    for (var h = 1; h <= 12; h++) houseWt[h] = 0;
    function addDbaPlanet(pk, mult) {
      var sc = bySc[pk];
      if (!sc) return;
      (sc.planetHouses || []).forEach(function (x) { houseWt[x] += 1 * mult; });
      (sc.starLordHouses || []).forEach(function (x) { houseWt[x] += 2 * mult; });
      (sc.subLordHouses || []).forEach(function (x) { houseWt[x] += 3 * mult; });
    }
    addDbaPlanet(mdKey, 1.0);
    addDbaPlanet(adKey, 1.4);
    addDbaPlanet(pdKey, 1.2);

    function pctFor(wtMap, ev) {
      var posW = 0, negW = 0;
      ev.pos.forEach(function (x) { posW += wtMap[x] || 0; });
      ev.neg.forEach(function (x) { negW += wtMap[x] || 0; });
      var tot = posW + negW;
      return tot > 0 ? (posW / tot) * 100 : 50;
    }

    var events = {};
    Object.keys(NADI_EVENTS).forEach(function (ek) {
      var ev = NADI_EVENTS[ek];
      // Blend: 50% Primary Cusp Sub-Lord (Promise) + 50% Running MD+AD+PD (Timing)
      var cuspMap = {};
      var cslKey = kpChart.cusps[ev.cusp - 1] && kpChart.cusps[ev.cusp - 1].subLord;
      var csc = cslKey && bySc[cslKey];
      if (csc) {
        (csc.planetHouses || []).forEach(function (x) { cuspMap[x] = (cuspMap[x] || 0) + 1; });
        (csc.starLordHouses || []).forEach(function (x) { cuspMap[x] = (cuspMap[x] || 0) + 2; });
        (csc.subLordHouses || []).forEach(function (x) { cuspMap[x] = (cuspMap[x] || 0) + 3; });
      }
      var dashaPct = pctFor(houseWt, ev);
      var promisePct = csc ? pctFor(cuspMap, ev) : dashaPct;
      var posPct = Math.round(promisePct * 0.5 + dashaPct * 0.5);
      var negPct = 100 - posPct;
      var verdict = posPct >= 65 ? 'Strong Support' : posPct >= 52 ? 'Moderate / Mixed' : posPct >= 40 ? 'Mixed / Delay' : 'Negated / Weak';
      var obj = { posPct: posPct, negPct: negPct, promisePct: Math.round(promisePct), dashaPct: Math.round(dashaPct), verdict: verdict };
      if (ev.conditional) obj.conditional = true;
      events[ek] = obj;
    });
    if (events.marriage_2nd && events.marriage_1st && events.marriage_1st.posPct >= 55 && events.separation.posPct < 45) {
      events.marriage_2nd.note = 'Only relevant if 1st marriage ends — 1st marriage is supported';
    }

    // Nadi Cancellation Notes (what blocks what right now in MD+AD+PD)
    var cancels = [];
    if (houseWt[12] > houseWt[11] && houseWt[12] >= 6) cancels.push('12th > 11th (losses/foreign cut gains)');
    if (houseWt[8] > houseWt[7] && houseWt[8] >= 6) cancels.push('8th > 7th (sudden friction in partnership)');
    if ((houseWt[5] + houseWt[9]) > (houseWt[6] + houseWt[10]) + 4) cancels.push('5+9 > 6+10 (job change/instability pressure)');
    if ((houseWt[1] + houseWt[6] + houseWt[10]) > (houseWt[2] + houseWt[7] + houseWt[11]) + 4) cancels.push('1+6+10 > 2+7+11 (marriage delay/conflict)');

    return {
      activeDba: [mdKey, adKey, pdKey].filter(Boolean).map(CAP).join(' / '),
      housePower: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (x) { return Math.round(houseWt[x]); }),
      coordinates: coords,
      events: events,
      cancellations: cancels
    };
  }

  // 11. Nadi Hit Theory (Tight-orb Minor + Major degree hits: 0, 30, 45, 60, 90, 120, 135, 150, 180°)
  var HIT_ANGLES = [
    { a: 0, orb: 3, n: 'Conj', t: 'S' },
    { a: 30, orb: 1.5, n: 'SemiSext', t: 'S' },
    { a: 45, orb: 1.5, n: 'SemiSq', t: 'F' },
    { a: 60, orb: 3, n: 'Sextile', t: 'S' },
    { a: 90, orb: 3, n: 'Square', t: 'F' },
    { a: 120, orb: 3, n: 'Trine', t: 'S' },
    { a: 135, orb: 1.5, n: 'SesqSq', t: 'F' },
    { a: 150, orb: 1.5, n: 'Quincunx', t: 'F' },
    { a: 180, orb: 3, n: 'Opp', t: 'F' }
  ];
  var HIT_REMEDY = {
    sun: 'Surya Arghya (copper lota) + respect authority',
    moon: 'Silver / Shiva jal + emotional grounding',
    mars: 'Hanuman Chalisa + brisk workout / anger control',
    mercury: 'Green moong charity + clear written communication',
    jupiter: 'Chana dal/haldi on Thu + honour mentors',
    venus: 'White food/cow seva + relationship patience',
    saturn: 'Mustard oil lamp Sat + disciplined routine',
    rahu: 'Feed stray dogs + avoid shortcuts/illusions',
    ketu: 'Meditation + feed stray dogs / temple seva'
  };
  function computeHitTheory(kpChart) {
    var pls = kpChart.planets;
    var pHits = [];
    for (var i = 0; i < pls.length; i++) {
      for (var j = i + 1; j < pls.length; j++) {
        if ((pls[i].key === 'rahu' && pls[j].key === 'ketu') || (pls[i].key === 'ketu' && pls[j].key === 'rahu')) continue;
        var diff = angDist(pls[i].lon, pls[j].lon);
        for (var k = 0; k < HIT_ANGLES.length; k++) {
          var def = HIT_ANGLES[k];
          var orb = Math.abs(diff - def.a);
          if (orb <= def.orb) {
            pHits.push({
              pair: CAP(pls[i].key) + '–' + CAP(pls[j].key),
              angle: def.a,
              type: def.t === 'F' ? 'Friction' : 'Support',
              orb: Number(orb.toFixed(2))
            });
            break;
          }
        }
      }
    }
    var cHits = [];
    var keyCusps = [1, 2, 6, 7, 10, 11];
    keyCusps.forEach(function (ch) {
      var cLon = kpChart.cusps[ch - 1].lon;
      pls.forEach(function (pl) {
        var diff = angDist(pl.lon, cLon);
        for (var k = 0; k < HIT_ANGLES.length; k++) {
          var def = HIT_ANGLES[k];
          var orb = Math.abs(diff - def.a);
          if (orb <= Math.min(2.0, def.orb)) {
            cHits.push({
              hit: CAP(pl.key) + '→C' + ch,
              angle: def.a,
              type: def.t === 'F' ? 'Friction' : 'Support',
              orb: Number(orb.toFixed(2)),
              _pk: pl.key
            });
            break;
          }
        }
      });
    });
    pHits.sort(function (a, b) { return a.orb - b.orb; });
    cHits.sort(function (a, b) { return a.orb - b.orb; });
    var fric = cHits.filter(function (x) { return x.type === 'Friction'; }).slice(0, 3);
    var remedies = fric.map(function (x) { return x.hit + ' (' + x.angle + '°): ' + (HIT_REMEDY[x._pk] || 'Mantra & seva'); });
    return {
      planetHits: pHits.slice(0, 10),
      cuspHits: cHits.slice(0, 10).map(function (x) { return { hit: x.hit, angle: x.angle, type: x.type, orb: x.orb }; }),
      targetedNadiRemedies: remedies
    };
  }

  // 12. K.N. Rao Double Transit (Jupiter + Saturn simultaneously activating natal houses)
  function computeDoubleTransit(kpChart, liveTransit) {
    if (!liveTransit || !Array.isArray(liveTransit.planets)) return [];
    var ascSign = kpChart.cusps[0].rashi;
    var jup = liveTransit.planets.filter(function (p) { return p.key === 'jupiter'; })[0];
    var sat = liveTransit.planets.filter(function (p) { return p.key === 'saturn'; })[0];
    if (!jup || !sat) return [];
    var jSigns = [0, 4, 6, 8].map(function (o) { return (jup.rashi + o) % 12; });
    var sSigns = [0, 2, 6, 9].map(function (o) { return (sat.rashi + o) % 12; });
    var active = [];
    for (var h = 1; h <= 12; h++) {
      var sg = (ascSign + h - 1) % 12;
      if (jSigns.indexOf(sg) !== -1 && sSigns.indexOf(sg) !== -1) {
        active.push('H' + h + ' (' + SIGN_NAMES[sg] + ')');
      }
    }
    return active;
  }

  // A3: Bhava Chalit (Whole-Sign vs KP/Placidus Shift)
  function computeBhavaChalitShift(kpChart) {
    var ascSign = kpChart.cusps[0].rashi;
    var shifts = [];
    kpChart.planets.forEach(function (p) {
      var wsH = houseFrom(p.rashi, ascSign);
      if (wsH !== p.house) {
        shifts.push(CAP(p.key) + ': Rashi H' + wsH + ' → Bhava H' + p.house);
      }
    });
    return shifts;
  }

  // B1: Sub-Lord Boundary / Birth-Time Sensitivity Alert (±10 arc-min = 0.1667°)
  function computeBoundaryAlerts(kpChart) {
    var alerts = [];
    var LIMIT = 0.1667;
    function checkPoint(label, lon) {
      var l = J.kpLords(lon);
      var dist = Math.min(Math.abs(lon - l.subStart), Math.abs(l.subEnd - lon));
      if (dist <= LIMIT) {
        alerts.push(label + ' Sub-Lord (' + CAP(l.subLord) + ') is within ' + Math.round(dist * 60) + '′ of border — verify ±2 min BTR');
      }
    }
    [1, 2, 6, 7, 10, 11].forEach(function (hn) {
      var c = kpChart.cusps[hn - 1];
      if (c) checkPoint('C' + hn, c.lon);
    });
    var moon = kpChart.planets.filter(function (p) { return p.key === 'moon'; })[0];
    if (moon) checkPoint('Moon', moon.lon);
    return alerts;
  }

  // B2: Dasha Sandhi Alert (±180 days from Mahadasha transition)
  function computeDashaSandhi(dasha, nowMs) {
    if (!dasha || !dasha.currentMaha) return { active: false };
    var startMs = Date.parse(dasha.currentMaha.start + 'T00:00:00Z');
    var endMs = Date.parse(dasha.currentMaha.end + 'T00:00:00Z');
    var dStart = (nowMs - startMs) / 86400000;
    var dEnd = (endMs - nowMs) / 86400000;
    if (dStart >= 0 && dStart <= 180) {
      return { active: true, days: Math.round(dStart), note: 'Early ' + CAP(dasha.currentMaha.lord) + ' MD Sandhi (' + Math.round(dStart) + 'd into transition — avoid rushed big bets)' };
    }
    if (dEnd >= 0 && dEnd <= 180) {
      return { active: true, days: Math.round(dEnd), note: 'Ending ' + CAP(dasha.currentMaha.lord) + ' MD Sandhi (' + Math.round(dEnd) + 'd left — transition phase)' };
    }
    return { active: false, daysToEnd: Math.round(dEnd) };
  }

  // B3: Annual Varshphal / Tajik Muntha (current completed age year)
  function computeVarshphal(kpChart, birthDateStr, nowMs) {
    if (!birthDateStr) return null;
    var parts = String(birthDateStr).split('-');
    if (parts.length !== 3) return null;
    var by = +parts[0], bm = +parts[1], bd = +parts[2];
    var nowD = new Date(nowMs);
    var age = nowD.getUTCFullYear() - by;
    if ((nowD.getUTCMonth() + 1) < bm || ((nowD.getUTCMonth() + 1) === bm && nowD.getUTCDate() < bd)) age -= 1;
    if (age < 0) age = 0;
    var ascSign = kpChart.cusps[0].rashi;
    var munthaSign = (ascSign + age) % 12;
    var munthaHouse = houseFrom(munthaSign, ascSign);
    var yearLord = SIGN_LORD[munthaSign];
    var yPlanet = kpChart.planets.filter(function (p) { return p.key === yearLord; })[0];
    return {
      ageYear: age + 1,
      munthaSign: SIGN_NAMES[munthaSign],
      munthaHouse: munthaHouse,
      yearLord: CAP(yearLord),
      yearLordIn: yPlanet ? 'H' + yPlanet.house : null
    };
  }

  // 13. Multi-System Consensus Score (4 independent votes — fixed Health double-count!)
  function computeConsensus(kpChart, sav, dignity, yd, jaimini, bnn, nadi) {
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
                 ((a === 'job' || a === 'business') && (bnn.careerChain_Saturn.length >= 1 || !!jaimini.karakas.AmK)) ||
                 (a === 'wealth' && bnn.luckChain_Jupiter.length >= 1) ||
                 (a === 'health' && (!nadi || !nadi.events.health_risk || nadi.events.health_risk.posPct < 55));
      var transitOk = !ssBad || (bnn.liveTransitTriggers && bnn.liveTransitTriggers.length >= 1);
      var votes = (kpOk ? 1 : 0) + (vedicOk ? 1 : 0) + (jbOk ? 1 : 0) + (transitOk ? 1 : 0);
      var label = votes >= 4 ? 'High Agreement (4/4)' : votes === 3 ? 'Good Agreement (3/4)' : votes === 2 ? 'Mixed / Delay (2/4)' : 'Caution / Weak (≤1/4)';
      out[a] = { votes: votes + '/4', label: label, kp: kpOk, vedic: vedicOk, jb: !!jbOk, transit: transitOk };
    });
    return out;
  }

  // 14. Safe Remedy Decision Tree (Strengthen / Balance / Pacify Only)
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

  // 15. Next 24-Month Golden-Window Scanner (scans Bhukti/Antara + Nadi weights in 1-month steps)
  function computeFutureWindows(kpChart, birthUtcMs, nowMs) {
    var moon = kpChart.planets.filter(function (p) { return p.key === 'moon'; })[0];
    if (!moon || !J.kpDasha) return {};
    var bySc = {};
    (kpChart.scripts || []).forEach(function (sc) { bySc[sc.key] = sc; });
    var AREAS = {
      marriage: { pos: [2, 7, 11],     neg: [1, 6, 10, 12] },
      job:      { pos: [2, 6, 10, 11], neg: [5, 8, 9, 12] },
      business: { pos: [2, 7, 10, 11], neg: [5, 8, 12] },
      wealth:   { pos: [2, 6, 11],     neg: [5, 8, 12] },
      property: { pos: [4, 11, 12],    neg: [3, 6, 8] },
      foreign:  { pos: [3, 9, 12],     neg: [2, 4, 11] }
    };
    var MONTH_MS = 30.4375 * 86400000;
    var samples = [];
    for (var i = 0; i <= 24; i++) {
      var ts = nowMs + i * MONTH_MS;
      var d = J.kpDasha(moon.lon, birthUtcMs, ts);
      var md = d.currentMaha.lord, ad = d.currentBhukti.lord, pd = d.currentAntara.lord;
      var hw = {};
      for (var h = 1; h <= 12; h++) hw[h] = 0;
      function addP(pk, m) {
        var sc = bySc[pk];
        if (!sc) return;
        (sc.planetHouses || []).forEach(function (x) { hw[x] += 1 * m; });
        (sc.starLordHouses || []).forEach(function (x) { hw[x] += 2 * m; });
        (sc.subLordHouses || []).forEach(function (x) { hw[x] += 3 * m; });
      }
      addP(md, 0.8); addP(ad, 1.4); addP(pd, 1.5);
      var lbl = new Date(ts).toISOString().slice(0, 7);
      samples.push({ lbl: lbl, hw: hw, dba: CAP(md) + '/' + CAP(ad) + '/' + CAP(pd) });
    }
    var out = {};
    Object.keys(AREAS).forEach(function (ak) {
      var def = AREAS[ak];
      var scored = samples.map(function (s) {
        var pos = 0, neg = 0;
        def.pos.forEach(function (x) { pos += s.hw[x] || 0; });
        def.neg.forEach(function (x) { neg += s.hw[x] || 0; });
        var pct = (pos + neg) > 0 ? Math.round((pos / (pos + neg)) * 100) : 50;
        return { lbl: s.lbl, pct: pct, dba: s.dba };
      });
      var windows = [];
      scored.forEach(function (s) {
        var last = windows[windows.length - 1];
        if (last && last.dba === s.dba) {
          last.end = s.lbl;
          if (s.pct > last.score) last.score = s.pct;
        } else {
          windows.push({ start: s.lbl, end: s.lbl, score: s.pct, dba: s.dba });
        }
      });
      out[ak] = windows
        .sort(function (a, b) { return b.score - a.score; })
        .slice(0, 2)
        .map(function (w) { return w.start + (w.end !== w.start ? '→' + w.end : '') + ' (' + w.score + '%, ' + w.dba + ')'; });
    });
    return out;
  }

  // 16. Customer Nature & Behaviour Profile (Lagna + Moon + Sun + Mercury + Mars + Venus + Saturn)
  var ELEMENT_TRAITS = {
    0: { name: 'Fire', style: 'Bold, action-oriented, quick to decide, protective and energetic', watch: 'Impatience, bluntness, or flaring up quickly under pressure' },
    1: { name: 'Earth', style: 'Practical, steady, detail-focused, security-minded and reliable', watch: 'Stubbornness, over-caution, or holding onto routines too long' },
    2: { name: 'Air', style: 'Analytical, communicative, adaptable, social and idea-driven', watch: 'Overthinking, restlessness, or jumping between too many plans' },
    3: { name: 'Water', style: 'Empathetic, intuitive, deeply loyal, emotionally perceptive', watch: 'Mood swings, absorbing others’ stress, or indirect communication' }
  };
  var MODALITY_STYLE = {
    0: 'Movable (initiator — starts fast, prefers momentum)',
    1: 'Fixed (sustainer — determined, resists forced change)',
    2: 'Dual (flexible — multitasker, adapts between paths)'
  };
  var SIGN_MIND = [
    'independent and quick-reacting', 'calm yet persistent', 'curious and talkative', 'sensitive and family-bonded',
    'proud and warm-hearted', 'practical and observant', 'diplomatic and fairness-seeking', 'intense, private and resilient',
    'optimistic, blunt and principled', 'disciplined, cautious and duty-first', 'unconventional and broad-minded', 'compassionate, dreamy and intuitive'
  ];
  var PLANET_BEHAV = {
    sun: 'self-respect and desire for recognition',
    moon: 'emotional sensitivity and changing moods',
    mars: 'drive, courage and direct temper',
    mercury: 'sharp wit, logic and speech agility',
    jupiter: 'wisdom, generosity and moral outlook',
    venus: 'charm, comfort-seeking and affection',
    saturn: 'patience, endurance and serious tone',
    rahu: 'ambition, unconventional thinking and restlessness',
    ketu: 'detachment, introspection and sharp intuition'
  };
  function computePersonalityProfile(kpChart, dignity, lagnaProfile) {
    var byKey = {};
    kpChart.planets.forEach(function (p) { byKey[p.key] = p; });
    var ascSign = kpChart.cusps[0].rashi;
    var ascMod = ascSign % 3;
    var ascEl = ascSign % 4;
    var moon = byKey.moon, sun = byKey.sun, merc = byKey.mercury, mars = byKey.mars, ven = byKey.venus, sat = byKey.saturn;
    var h1Occ = kpChart.planets.filter(function (p) { return p.house === 1; }).map(function (p) { return p.key; });
    var h1Sub = kpChart.cusps[0].subLord;
    var h1Influence = h1Occ.slice();
    if (h1Sub && h1Influence.indexOf(h1Sub) === -1) h1Influence.push(h1Sub);

    var strengths = [
      ELEMENT_TRAITS[ascEl].style,
      moon ? ('Emotional core: ' + SIGN_MIND[moon.rashi] + ' (' + SIGN_NAMES[moon.rashi] + ' Moon)') : '',
      lagnaProfile ? ('Lagna lord ' + lagnaProfile.lagnaLord + ' anchors identity') : ''
    ].filter(Boolean);

    var watchOuts = [ELEMENT_TRAITS[ascEl].watch];
    if (mars && (mars.house === 1 || mars.house === 6 || mars.house === 8 || mars.house === 12 || (dignity.planets.mars && dignity.planets.mars.status === 'Debilitated'))) {
      watchOuts.push('Quick frustration or sharp reactions (Mars in H' + mars.house + ') — pause before arguing');
    }
    if (sat && (sat.house === 1 || sat.house === 8 || (moon && sat.rashi === moon.rashi))) {
      watchOuts.push('Carries silent responsibility & self-pressure (Saturn influence)');
    }
    if (merc && (merc.retro || (dignity.planets.mercury && dignity.planets.mercury.combust) || (dignity.planets.mercury && dignity.planets.mercury.status === 'Debilitated'))) {
      watchOuts.push('Replays conversations or hesitates in key choices (Mercury H' + merc.house + ')');
    }
    if (moon && (moon.house === 6 || moon.house === 8 || moon.house === 12)) {
      watchOuts.push('Private overthinking / emotional stress builds quietly (Moon in H' + moon.house + ')');
    }

    var traitsFromH1 = h1Influence.slice(0, 3).map(function (k) {
      return CAP(k) + ': ' + (PLANET_BEHAV[k] || 'distinct aura');
    });

    var commStyle = merc
      ? ('Mercury in ' + SIGN_NAMES[merc.rashi] + ' (H' + merc.house + (merc.retro ? ', R' : '') + '): ' + SIGN_MIND[merc.rashi] + ' communication style.')
      : 'Balanced communication style.';
    var relStyle = ven
      ? ('Venus in ' + SIGN_NAMES[ven.rashi] + ' (H' + ven.house + '): values ' + SIGN_MIND[ven.rashi] + ' bonds.')
      : 'Values loyalty and respect.';
    var workStyle = sun
      ? ('Sun in ' + SIGN_NAMES[sun.rashi] + ' (H' + sun.house + '): works best with clear authority, purpose and honest recognition.')
      : 'Structured goal-oriented work.';
    var dominantEnergy = ELEMENT_TRAITS[ascEl].name + ' · ' + MODALITY_STYLE[ascMod];
    var summary = SIGN_NAMES[ascSign] + ' Lagna' + (moon ? (' + ' + SIGN_NAMES[moon.rashi] + ' Moon') : '') + ' — ' + ELEMENT_TRAITS[ascEl].name.toLowerCase() + '-led nature: ' + (traitsFromH1[0] || ELEMENT_TRAITS[ascEl].style);

    return {
      summary: summary,
      dominantEnergy: dominantEnergy,
      lagnaSign: SIGN_NAMES[ascSign],
      moonSign: moon ? SIGN_NAMES[moon.rashi] : '—',
      h1Occupants: h1Occ.map(CAP),
      h1SubLord: CAP(h1Sub),
      traits: traitsFromH1,
      strengths: strengths,
      watchOuts: watchOuts.slice(0, 4),
      communication: commStyle,
      relationship: relStyle,
      workStyle: workStyle
    };
  }

  // 17. Health & Disease Tendency Profile (Ayurvedic Dosha + 1/6/8/12 Sign-Planet Body Map)
  var SIGN_DOSHA = ['Pitta', 'Kapha', 'Vata', 'Kapha', 'Pitta', 'Vata', 'Vata', 'Pitta', 'Pitta', 'Vata', 'Vata', 'Kapha'];
  var PLANET_DOSHA = { sun: 'Pitta', moon: 'Kapha', mars: 'Pitta', mercury: 'Vata', jupiter: 'Kapha', venus: 'Kapha', saturn: 'Vata', rahu: 'Vata', ketu: 'Pitta' };
  var SIGN_BODY = [
    { part: 'Head, brain & face', issues: 'Headaches, migraine, eye strain, heat/BP spikes' },
    { part: 'Throat, neck & thyroid', issues: 'Tonsils, thyroid shifts, neck stiffness, sugar/weight balance' },
    { part: 'Shoulders, arms & lungs', issues: 'Respiratory sensitivity, allergies, nervous tension, cervical ache' },
    { part: 'Chest, stomach & fluids', issues: 'Acidity, fluid retention, chest congestion, stress-linked digestion' },
    { part: 'Heart, upper back & vitality', issues: 'Blood pressure, cholesterol/heart load, eye strain, back stiffness' },
    { part: 'Intestines, digestion & nerves', issues: 'IBS/gas, gut sensitivity, skin rashes, anxiety-gut link' },
    { part: 'Lower back, kidneys & sugar', issues: 'Kidney/hydration load, lower-back ache, hormonal or urinary balance' },
    { part: 'Reproductive & excretory system', issues: 'Piles/fissure, UT/reproductive sensitivity, hidden infections' },
    { part: 'Hips, thighs & liver', issues: 'Liver/fatty-liver load, sciatica, weight gain, thigh/hip strain' },
    { part: 'Knees, bones & joints', issues: 'Joint stiffness, vitamin D/calcium deficit, dental or skin dryness' },
    { part: 'Calves, ankles & circulation', issues: 'Circulation issues, nerve cramps, sleep disturbance, fatigue' },
    { part: 'Feet, immunity & sleep', issues: 'Sleep cycle issues, ankle/foot pain, low immunity, lymph/allergy' }
  ];
  var PLANET_BODY = {
    sun: 'eyes, heart, blood pressure, vitamin D',
    moon: 'sleep, mood/stress, chest fluids, hormones',
    mars: 'blood/iron, inflammation, BP, minor injuries/cuts',
    mercury: 'nerves, skin, speech/throat, digestive rhythm',
    jupiter: 'liver, fat/sugar metabolism, ears, weight',
    venus: 'kidneys, hormonal/reproductive balance, throat, sugar',
    saturn: 'joints, bones, teeth, chronic fatigue, constipation',
    rahu: 'irregular sleep, sudden/hard-to-diagnose allergy or anxiety',
    ketu: 'nerve/skin sensitivity, low appetite, sudden inflammation'
  };
  var DOSHA_TIPS = {
    Vata: 'Warm cooked meals, fixed sleep schedule, oil massage/stretching, limit cold/skipped meals and late-night screens.',
    Pitta: 'Cooling hydration, avoid excess spicy/fried food & late anger, evening walks, eye breaks from screens.',
    Kapha: 'Daily brisk cardio/sweat, lighter dinners before 8 PM, reduce excess sugar/refined carbs, stay active early morning.'
  };
  function computeHealthProfile(kpChart, dignity, lagnaProfile, sav) {
    var doshaPts = { Vata: 0, Pitta: 0, Kapha: 0 };
    var ascSign = kpChart.cusps[0].rashi;
    doshaPts[SIGN_DOSHA[ascSign]] += 2;
    kpChart.planets.forEach(function (p) {
      var w = (p.key === 'moon' || p.key === 'sun') ? 2 : 0;
      if (p.house === 1 || p.house === 6 || p.house === 8) w += 1.5;
      if (w > 0 && PLANET_DOSHA[p.key]) doshaPts[PLANET_DOSHA[p.key]] += w;
      if (p.key === 'moon') doshaPts[SIGN_DOSHA[p.rashi]] += 1.5;
    });
    var doshaSorted = Object.keys(doshaPts).sort(function (a, b) { return doshaPts[b] - doshaPts[a]; });
    var primaryDosha = doshaSorted[0];
    var totalD = (doshaPts.Vata + doshaPts.Pitta + doshaPts.Kapha) || 1;
    var doshaPct = {
      Vata: Math.round((doshaPts.Vata / totalD) * 100),
      Pitta: Math.round((doshaPts.Pitta / totalD) * 100),
      Kapha: Math.round((doshaPts.Kapha / totalD) * 100)
    };

    var concerns = [];
    var riskScore = 0;
    [6, 8, 12].forEach(function (h) {
      var cusp = kpChart.cusps[h - 1];
      var occ = kpChart.planets.filter(function (p) { return p.house === h; });
      var savVal = (sav && sav.byHouse) ? sav.byHouse[h - 1] : 28;
      var roleLbl = h === 6 ? 'H6 (Acute / Routine)' : (h === 8 ? 'H8 (Chronic / Sudden)' : 'H12 (Sleep / Hospital / Recovery)');
      var sb = SIGN_BODY[cusp.rashi];
      var planetNotes = occ.map(function (p) {
        riskScore += (h === 8 ? 2 : 1);
        return CAP(p.key) + ' (' + (PLANET_BODY[p.key] || '') + ')';
      });
      if (savVal <= 24) riskScore += 2;
      if (occ.length || savVal <= 25 || h === 6) {
        concerns.push({
          house: h,
          role: roleLbl,
          sign: SIGN_NAMES[cusp.rashi],
          subLord: CAP(cusp.subLord),
          sav: savVal,
          bodyArea: sb.part,
          tendencies: sb.issues,
          planets: planetNotes
        });
      }
    });

    // Check Lagna Lord affliction (vitality)
    var llKey = SIGN_LORD[ascSign];
    var llObj = kpChart.planets.filter(function (p) { return p.key === llKey; })[0];
    var llDig = dignity.planets[llKey];
    var vitalityNote = 'Steady base vitality';
    if (llObj && (llObj.house === 6 || llObj.house === 8 || llObj.house === 12)) {
      riskScore += 2;
      vitalityNote = 'Lagna lord ' + CAP(llKey) + ' sits in H' + llObj.house + ' — protect stamina, rest & routine checkups.';
    } else if (llDig && (llDig.status === 'Debilitated' || llDig.combust)) {
      riskScore += 1;
      vitalityNote = 'Lagna lord ' + CAP(llKey) + ' is ' + (llDig.combust ? 'combust' : 'debilitated') + ' — pace energy and avoid burnout.';
    }
    var level = riskScore >= 6 ? 'Caution (Extra Care)' : (riskScore >= 3 ? 'Moderate' : 'Mild / Preventive');
    return {
      riskLevel: level,
      vitalityNote: vitalityNote,
      primaryDosha: primaryDosha,
      secondaryDosha: doshaSorted[1],
      doshaPct: doshaPct,
      preventiveTip: DOSHA_TIPS[primaryDosha],
      concerns: concerns,
      disclaimer: 'Traditional astrological body-tendency indicator only — NOT a medical diagnosis. For any symptom, pain, or condition, please consult a qualified doctor.'
    };
  }

  // 18. Classical Sensitive & Blessed Degrees (BPHS + Jataka Parijata Ch.1 v.57-61)
  // 22nd Drekkana (Khara), 64th Navamsa (Kharesh), Mrityu Bhaga (±1°), Pushkara Bhaga (±1°)
  var MRITYU_BHAGA = {
    sun:     [20, 9, 12, 6, 8, 24, 16, 17, 22, 2, 3, 23],
    moon:    [8, 25, 22, 22, 21, 1, 4, 23, 18, 20, 20, 10],
    mars:    [19, 28, 25, 23, 29, 28, 14, 21, 2, 15, 11, 6],
    mercury: [15, 14, 13, 12, 8, 18, 20, 10, 21, 22, 7, 5],
    jupiter: [19, 29, 12, 27, 6, 4, 13, 10, 17, 11, 15, 28],
    venus:   [28, 15, 11, 17, 10, 13, 4, 6, 27, 12, 29, 19],
    saturn:  [10, 4, 7, 9, 12, 16, 3, 18, 28, 14, 13, 15],
    rahu:    [14, 13, 12, 11, 24, 23, 22, 21, 10, 20, 18, 8],
    ketu:    [8, 18, 20, 10, 21, 22, 23, 24, 11, 12, 13, 14],
    lagna:   [1, 9, 22, 22, 25, 2, 4, 23, 18, 20, 24, 10]
  };
  var PUSHKARA_BHAGA = [21, 14, 21, 6, 19, 14, 24, 11, 19, 14, 24, 9];
  function d3SignOf(lon) {
    var d = norm360(lon);
    var s = Math.floor(d / 30);
    var part = Math.min(2, Math.floor((d % 30) / 10));
    return (s + part * 4) % 12;
  }
  function d9SignOf(lon) {
    var d = norm360(lon);
    var s = Math.floor(d / 30);
    var part = Math.min(8, Math.floor((d % 30) / (30 / 9)));
    var elem = s % 4;
    var start = elem === 0 ? 0 : (elem === 1 ? 9 : (elem === 2 ? 6 : 3));
    return (start + part) % 12;
  }
  function computeSensitivePoints(kpChart, strengthExtras) {
    var ascLon = kpChart.cusps[0].lon;
    var moonObj = kpChart.planets.filter(function (p) { return p.key === 'moon'; })[0];
    var moonLon = moonObj ? moonObj.lon : ascLon;
    // 22nd Drekkana = 8th sign from D3 Lagna/Moon; 64th Navamsa = 4th sign inclusively from D9 Lagna/Moon
    var d3Asc = d3SignOf(ascLon), d3Moon = d3SignOf(moonLon);
    var kharaLagnaSign = (d3Asc + 7) % 12;
    var kharaMoonSign = (d3Moon + 7) % 12;
    var d9Asc = d9SignOf(ascLon), d9Moon = d9SignOf(moonLon);
    var khareshLagnaSign = (d9Asc + 3) % 12;
    var khareshMoonSign = (d9Moon + 3) % 12;

    var mbHits = [];
    var pbHits = [];
    var pushkSet = {};
    if (strengthExtras && Array.isArray(strengthExtras.pushkaraNavamsa)) {
      strengthExtras.pushkaraNavamsa.forEach(function (lbl) { pushkSet[String(lbl).split(' ')[0].toLowerCase()] = true; });
    }
    var checkList = [{ key: 'lagna', lon: ascLon, rashi: kpChart.cusps[0].rashi }].concat(kpChart.planets);
    checkList.forEach(function (item) {
      var deg = norm360(item.lon) % 30;
      var mbTable = MRITYU_BHAGA[item.key];
      if (mbTable) {
        var mbDeg = mbTable[item.rashi];
        if (Math.abs(deg - mbDeg) <= 1.0) {
          mbHits.push({
            point: CAP(item.key),
            sign: SIGN_NAMES[item.rashi],
            deg: Number(deg.toFixed(2)),
            mbDeg: mbDeg,
            mitigated: !!pushkSet[item.key]
          });
        }
      }
      var pbDeg = PUSHKARA_BHAGA[item.rashi];
      if (Math.abs(deg - pbDeg) <= 1.0) {
        pbHits.push({
          point: CAP(item.key),
          sign: SIGN_NAMES[item.rashi],
          deg: Number(deg.toFixed(2)),
          pbDeg: pbDeg
        });
      }
    });

    return {
      source: 'BPHS & Jataka Parijata (Ch.1 v.57-61)',
      drekkana22_lagna: { sign: SIGN_NAMES[kharaLagnaSign], lord: CAP(SIGN_LORD[kharaLagnaSign]) },
      drekkana22_moon: { sign: SIGN_NAMES[kharaMoonSign], lord: CAP(SIGN_LORD[kharaMoonSign]) },
      navamsa64_lagna: { sign: SIGN_NAMES[khareshLagnaSign], lord: CAP(SIGN_LORD[khareshLagnaSign]) },
      navamsa64_moon: { sign: SIGN_NAMES[khareshMoonSign], lord: CAP(SIGN_LORD[khareshMoonSign]) },
      mrityuBhagaHits: mbHits,
      pushkaraBhagaHits: pbHits,
      note: 'MB/Khara/Kharesh mark sensitive stress checkpoints (note: node MB degrees vary slightly across editions); Pushkara Bhaga grants resilience.'
    };
  }

  // 19. Prastarashtakavarga Kaksha (3°45' Transit Micro-Timing)
  var KAKSHA_LORDS = ['saturn', 'jupiter', 'mars', 'sun', 'venus', 'mercury', 'moon', 'asc'];
  function computeKakshaTransit(kpChart, liveTransit) {
    if (!liveTransit || !Array.isArray(liveTransit.planets) || !liveTransit.planets.length) return [];
    var byKey = {};
    kpChart.planets.forEach(function (p) { byKey[p.key] = p; });
    var ascSign = kpChart.cusps[0].rashi;
    var out = [];
    liveTransit.planets.forEach(function (tp) {
      var rule = BAV_RULES[tp.key];
      if (!rule) return;
      var lon = typeof tp.lon === 'number' ? norm360(tp.lon) : null;
      if (lon == null) return;
      var tSign = Math.floor(lon / 30);
      var degInSign = lon % 30;
      var kIdx = Math.min(7, Math.floor(degInSign / 3.75));
      var kLord = KAKSHA_LORDS[kIdx];
      var base = kLord === 'asc' ? ascSign : (byKey[kLord] ? byKey[kLord].rashi : null);
      var hasBindu = 0;
      if (base != null && rule[kLord]) {
        var relH = ((tSign - base + 12) % 12) + 1;
        hasBindu = rule[kLord].indexOf(relH) !== -1 ? 1 : 0;
      }
      var signTot = 0;
      Object.keys(rule).forEach(function (src) {
        var b = src === 'asc' ? ascSign : (byKey[src] ? byKey[src].rashi : null);
        if (b != null) {
          var rh = ((tSign - b + 12) % 12) + 1;
          if (rule[src].indexOf(rh) !== -1) signTot += 1;
        }
      });
      var kStart = kIdx * 3.75, kEnd = (kIdx + 1) * 3.75;
      out.push({
        planet: CAP(tp.key),
        sign: SIGN_NAMES[tSign],
        deg: Number(degInSign.toFixed(2)),
        kakshaNum: kIdx + 1,
        kakshaLord: kLord === 'asc' ? 'Lagna' : CAP(kLord),
        span: kStart.toFixed(2) + '°–' + kEnd.toFixed(2) + '°',
        bindu: hasBindu,
        signBindus: signTot,
        verdict: hasBindu ? 'Favourable (1 Bindu)' : 'Weak / Delay (0 Bindu)'
      });
    });
    return out;
  }

  function analyze(opts) {
    var kpChart = opts.kpChart;
    var birthUtcMs = opts.birthUtcMs || Date.now();
    var nowMs = opts.nowMs || Date.now();
    var liveTransit = opts.liveTransit || null;
    var dasha = opts.dasha || null;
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
    var lalKitab = computeLalKitab(kpChart, dignity);
    var num = computeNumerology(name, birthDateStr, nowMs);
    var bhavaOverview = computeBhavaOverview(kpChart, sav);
    var bhavaShift = computeBhavaChalitShift(kpChart);
    var boundaryAlerts = computeBoundaryAlerts(kpChart);
    var dashaSandhi = computeDashaSandhi(dasha, nowMs);
    var varshphal = computeVarshphal(kpChart, birthDateStr, nowMs);
    var lagnaProfile = computeLagnaProfile(ascSign);
    var strengthExtras = computeStrengthExtras(kpChart);
    var sensitivePoints = computeSensitivePoints(kpChart, strengthExtras);
    var kakshaTransit = computeKakshaTransit(kpChart, liveTransit);
    var nadi = computeNadiCoordination(kpChart, dasha);
    var hitTheory = computeHitTheory(kpChart);
    var doubleTransit = computeDoubleTransit(kpChart, liveTransit);
    var consensus = computeConsensus(kpChart, sav, dignity, yd, jaimini, bnn, nadi);
    var remedyTree = computeRemedyTree(kpChart, dignity, yd);
    var next24m = computeFutureWindows(kpChart, birthUtcMs, nowMs);
    var personality = computePersonalityProfile(kpChart, dignity, lagnaProfile);
    var healthProfile = computeHealthProfile(kpChart, dignity, lagnaProfile, sav);
    if (sensitivePoints.mrityuBhagaHits.length) {
      healthProfile.sensitiveAlerts = sensitivePoints.mrityuBhagaHits.map(function (h) {
        return h.point + ' in Mrityu Bhaga (' + h.sign + ' ' + h.deg + '°, MB ' + h.mbDeg + '°' + (h.mitigated ? ' — mitigated by Pushkara' : '') + ')';
      });
    }
    healthProfile.kharaLord = sensitivePoints.drekkana22_lagna.lord;
    healthProfile.khareshLord = sensitivePoints.navamsa64_lagna.lord;

    return {
      vedic: {
        sav: sav,
        dignity: dignity,
        lagnaProfile: lagnaProfile,
        strengthExtras: strengthExtras,
        yogas: yd.yogas,
        doshas: yd.doshas,
        sadeSati: yd.sadeSati,
        doubleTransitHouses: doubleTransit
      },
      bhavaOverview: bhavaOverview,
      bhavaShift: bhavaShift,
      boundaryAlerts: boundaryAlerts,
      dashaSandhi: dashaSandhi,
      varshphal: varshphal,
      nadi: nadi,
      hitTheory: hitTheory,
      jaimini: jaimini,
      bnn: bnn,
      lalKitab: lalKitab,
      numerology: num,
      consensus: consensus,
      remedyTree: remedyTree,
      next24m: next24m,
      personality: personality,
      healthProfile: healthProfile,
      sensitivePoints: sensitivePoints,
      kakshaTransit: kakshaTransit,
      references: [
        'KP Readers I–VI (K.S. Krishnamurti)',
        'KP 4-Step Theory (Sunil Gondhalekar)',
        'Brihat Parashara Hora Shastra (BPHS)',
        'Jataka Parijata (Ch.1 v.57–61 Mrityu Bhaga)',
        'Phaladeepika (Prastarashtakavarga Kaksha 3°45′)',
        'Bhrigu Nandi Nadi (BNN)'
      ]
    };
  }

  return {
    analyze: analyze,
    computeSAV: computeSAV,
    computeLagnaProfile: computeLagnaProfile,
    computeNadiCoordination: computeNadiCoordination,
    computeHitTheory: computeHitTheory,
    computeBoundaryAlerts: computeBoundaryAlerts,
    computeDashaSandhi: computeDashaSandhi,
    computeVarshphal: computeVarshphal,
    computeFutureWindows: computeFutureWindows,
    computePersonalityProfile: computePersonalityProfile,
    computeHealthProfile: computeHealthProfile,
    computeSensitivePoints: computeSensitivePoints,
    computeKakshaTransit: computeKakshaTransit
  };
});
