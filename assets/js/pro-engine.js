// Dheeraj Astro Guru — Pro Astrology Engine (BPHS Shodashvarga, Shadbala, KP Aspect Matrix, Tajika Solar Return Varshaphal, 12M Event Calendar, Dual Chart Compare)
// Pure deterministic calculations (zero DOM, zero external API calls). Works in Browser & Node.
(function (root, factory) {
  var engine = factory();
  if (typeof module === 'object' && module.exports) module.exports = engine;
  if (root) root.ProEngine = engine;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  var SIGN_NAMES = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  var SIGN_LORD = ['mars', 'venus', 'mercury', 'moon', 'sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'saturn', 'jupiter'];
  var PLANETS7 = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'];
  var PLANETS9 = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu', 'ketu'];
  var CAP = function (s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : '—'; };

  function norm360(x) {
    x = x % 360;
    return x < 0 ? x + 360 : x;
  }
  function angDiff(a, b) {
    var d = Math.abs(norm360(a - b));
    return d > 180 ? 360 - d : d;
  }
  function houseFrom(sign, baseSign) {
    return ((sign - baseSign + 12) % 12) + 1;
  }
  function dms(lon) {
    var d = norm360(lon) % 30;
    var deg = Math.floor(d);
    var min = Math.floor((d - deg) * 60);
    var sec = Math.floor(((d - deg) * 60 - min) * 60 + 0.5);
    if (sec === 60) { sec = 0; min++; }
    if (min === 60) { min = 0; deg++; }
    return (deg < 10 ? '0' : '') + deg + '°' + (min < 10 ? '0' : '') + min + '′' + (sec < 10 ? '0' : '') + sec + '″';
  }
  function isoDate(ms, tzOffset) {
    var off = tzOffset == null ? 5.5 : tzOffset;
    var d = new Date(ms + off * 3600000);
    return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
  }
  function isoDateTime(ms, tzOffset) {
    var off = tzOffset == null ? 5.5 : tzOffset;
    var d = new Date(ms + off * 3600000);
    return isoDate(ms, off) + ' ' + String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0') + ':' + String(d.getUTCSeconds()).padStart(2, '0');
  }

  /* ================= 1. SHODASHVARGA (BPHS Classical Divisional Charts) ================= */
  var SHASTIAMSA_NAMES = [
    'Ghora', 'Rakshasa', 'Deva', 'Kubera', 'Yaksha', 'Kinnara', 'Bhrashta', 'Kulaghna', 'Garala', 'Vahni',
    'Maya', 'Purishaka', 'Apampati', 'Marut', 'Kala', 'Sarpa', 'Amrita', 'Indu', 'Mridu', 'Komala',
    'Heramba', 'Brahma', 'Vishnu', 'Maheswara', 'Deva', 'Ardra', 'Kalinasa', 'Kshitisa', 'Kamalakara', 'Gulika',
    'Mrityu', 'Kala', 'Davagni', 'Ghora', 'Yama', 'Kantaka', 'Sudha', 'Amrita', 'Purnachandra', 'Vishadagdha',
    'Kulanasa', 'Vamsakshaya', 'Utpata', 'Kala', 'Saumya', 'Komala', 'Shitala', 'Karaladamshtra', 'Chandramukhi', 'Pravina',
    'Kalapavaka', 'Dandayudha', 'Nirmala', 'Saumya', 'Krura', 'Atishitala', 'Amrita', 'Payodhi', 'Bhramana', 'Indurekha'
  ];
  var SHASTIAMSA_BENEFIC = new Set([2, 3, 4, 5, 12, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 27, 28, 36, 37, 38, 44, 45, 46, 48, 49, 52, 53, 55, 56, 57, 59]);

  // BPHS classical divisional sign calculation (0=Aries .. 11=Pisces)
  function vargaSign(lon, div) {
    var l = norm360(lon);
    var sign = Math.floor(l / 30);
    var deg = l % 30;
    var isOdd = (sign % 2) === 0; // Aries(0), Gemini(2), etc. are odd signs in 1-indexed Jyotish
    switch (div) {
      case 1: return sign;
      case 2: // Parashari Hora: Odd 0-15 Sun(Leo=4), 15-30 Moon(Cancer=3); Even inverted
        return isOdd ? (deg < 15 ? 4 : 3) : (deg < 15 ? 3 : 4);
      case 3: // Drekkana: 1st, 5th, 9th
        return (sign + Math.min(2, Math.floor(deg / 10)) * 4) % 12;
      case 4: // Chaturthamsa: 1st, 4th, 7th, 10th
        return (sign + Math.min(3, Math.floor(deg / 7.5)) * 3) % 12;
      case 7: { // Saptamsa: Odd from sign; Even from 7th
        var p7 = Math.min(6, Math.floor(deg / (30 / 7)));
        return (isOdd ? sign + p7 : sign + 6 + p7) % 12;
      }
      case 9: { // Navamsa: Fiery->Ar, Earthy->Cp, Airy->Li, Watery->Cn
        var p9 = Math.min(8, Math.floor(deg / (30 / 9)));
        return ([0, 9, 6, 3][sign % 4] + p9) % 12;
      }
      case 10: { // Dasamsa: Odd from sign; Even from 9th
        var p10 = Math.min(9, Math.floor(deg / 3));
        return (isOdd ? sign + p10 : sign + 8 + p10) % 12;
      }
      case 12: { // Dwadasamsa: from sign
        var p12 = Math.min(11, Math.floor(deg / 2.5));
        return (sign + p12) % 12;
      }
      case 16: { // Shodasamsa: Movable->Ar, Fixed->Le, Dual->Sg
        var p16 = Math.min(15, Math.floor(deg / (30 / 16)));
        return ([0, 4, 8][sign % 3] + p16) % 12;
      }
      case 24: { // Siddhamsa / Chaturvimsamsa: Odd->Leo, Even->Cancer
        var p24 = Math.min(23, Math.floor(deg / 1.25));
        return ((isOdd ? 4 : 3) + p24) % 12;
      }
      case 30: // Trimsamsa: classical unequal Parashari segments
        if (isOdd) {
          if (deg < 5) return 0;   // Mars -> Aries
          if (deg < 10) return 10; // Saturn -> Aquarius
          if (deg < 18) return 8;  // Jupiter -> Sagittarius
          if (deg < 25) return 2;  // Mercury -> Gemini
          return 6;                // Venus -> Libra
        } else {
          if (deg < 5) return 1;   // Venus -> Taurus
          if (deg < 12) return 5;  // Mercury -> Virgo
          if (deg < 20) return 11; // Jupiter -> Pisces
          if (deg < 25) return 9;  // Saturn -> Capricorn
          return 7;                // Mars -> Scorpio
        }
      case 60: { // Shastiamsa: BPHS (sign + part) % 12
        var p60 = Math.min(59, Math.floor(deg * 2));
        return (sign + p60) % 12;
      }
      default: return sign;
    }
  }

  function shastiamsaInfo(lon) {
    var l = norm360(lon);
    var sign = Math.floor(l / 30);
    var deg = l % 30;
    var p = Math.min(59, Math.floor(deg * 2));
    var idx = (sign % 2 === 0) ? p : (59 - p);
    return { index: p + 1, name: SHASTIAMSA_NAMES[idx] || 'Deva', nature: SHASTIAMSA_BENEFIC.has(idx) ? 'Benefic' : 'Malefic' };
  }

  var VARGA_META = [
    { id: 'D1', div: 1, title: 'D1 Rashi', focus: 'Overall life & body' },
    { id: 'D2', div: 2, title: 'D2 Hora', focus: 'Wealth & sustenance' },
    { id: 'D3', div: 3, title: 'D3 Drekkana', focus: 'Siblings, courage & effort' },
    { id: 'D4', div: 4, title: 'D4 Chaturthamsa', focus: 'Property, home & fortune' },
    { id: 'D7', div: 7, title: 'D7 Saptamsa', focus: 'Children & legacy' },
    { id: 'D9', div: 9, title: 'D9 Navamsa', focus: 'Marriage, dharma & inner strength' },
    { id: 'D10', div: 10, title: 'D10 Dasamsa', focus: 'Career, status & authority' },
    { id: 'D12', div: 12, title: 'D12 Dwadasamsa', focus: 'Parents & ancestry' },
    { id: 'D24', div: 24, title: 'D24 Siddhamsa', focus: 'Education & higher learning' },
    { id: 'D30', div: 30, title: 'D30 Trimsamsa', focus: 'Vulnerabilities & resilience' },
    { id: 'D60', div: 60, title: 'D60 Shastiamsa', focus: 'Subtle past karma & fine timing' }
  ];

  // Planetary friendship tables (Naisargika / natural) for Saptavargaja & Vimshopaka
  var FRIENDS = {
    sun: { f: ['moon', 'mars', 'jupiter'], n: ['mercury'], e: ['venus', 'saturn'] },
    moon: { f: ['sun', 'mercury'], n: ['mars', 'jupiter', 'venus', 'saturn'], e: [] },
    mars: { f: ['sun', 'moon', 'jupiter'], n: ['venus', 'saturn'], e: ['mercury'] },
    mercury: { f: ['sun', 'venus'], n: ['mars', 'jupiter', 'saturn'], e: ['moon'] },
    jupiter: { f: ['sun', 'moon', 'mars'], n: ['saturn'], e: ['mercury', 'venus'] },
    venus: { f: ['mercury', 'saturn'], n: ['mars', 'jupiter'], e: ['sun', 'moon'] },
    saturn: { f: ['mercury', 'venus'], n: ['jupiter'], e: ['sun', 'moon', 'mars'] }
  };
  var EXALT_SIGN = { sun: 0, moon: 1, mars: 9, mercury: 5, jupiter: 3, venus: 11, saturn: 6 };
  var EXALT_DEG = { sun: 10, moon: 33, mars: 298, mercury: 165, jupiter: 95, venus: 357, saturn: 200 }; // Deep exaltation longitude
  var DEBIL_DEG = { sun: 190, moon: 213, mars: 118, mercury: 345, jupiter: 275, venus: 177, saturn: 20 };
  var MOOL_SIGN = { sun: 4, moon: 1, mars: 0, mercury: 5, jupiter: 8, venus: 6, saturn: 10 };
  var OWN_SIGNS = {
    sun: [4], moon: [3], mars: [0, 7], mercury: [2, 5],
    jupiter: [8, 11], venus: [1, 6], saturn: [9, 10]
  };
  var SHADVARGA_W = { 1: 6, 2: 2, 3: 4, 9: 5, 12: 2, 30: 1 }; // Classical Shadvarga Vimshopaka (Total = 20)

  function dignityCode(pKey, sign) {
    if (!FRIENDS[pKey]) return { label: 'Node', saptPts: 15, vimPct: 0.5 };
    var lord = SIGN_LORD[sign];
    if (EXALT_SIGN[pKey] === sign) return { label: 'Exalted', saptPts: 30, vimPct: 1.0 };
    if (sign === MOOL_SIGN[pKey]) return { label: 'Moolatrikona', saptPts: 45, vimPct: 0.9 };
    if (OWN_SIGNS[pKey].indexOf(sign) >= 0) return { label: 'Own Sign', saptPts: 30, vimPct: 0.85 };
    if (lord === pKey) return { label: 'Own Sign', saptPts: 30, vimPct: 0.85 };
    var rel = FRIENDS[pKey];
    if (rel.f.indexOf(lord) >= 0) return { label: 'Friend', saptPts: 22.5, vimPct: 0.75 };
    if (rel.n.indexOf(lord) >= 0) return { label: 'Neutral', saptPts: 15, vimPct: 0.5 };
    return { label: 'Enemy', saptPts: 7.5, vimPct: 0.25 };
  }

  function computeVargas(kpChart) {
    if (!kpChart || !kpChart.cusps || !kpChart.planets) return null;
    var ascLon = kpChart.cusps[0].lon;
    var charts = {};
    VARGA_META.forEach(function (meta) {
      var ascSign = vargaSign(ascLon, meta.div);
      charts[meta.id] = {
        id: meta.id, div: meta.div, title: meta.title, focus: meta.focus,
        ascSign: ascSign, ascSignName: SIGN_NAMES[ascSign],
        planets: kpChart.planets.map(function (p) {
          var s = vargaSign(p.lon, meta.div);
          var row = {
            key: p.key, lon: p.lon, sign: s, rashi: s, signName: SIGN_NAMES[s],
            signLord: SIGN_LORD[s], house: houseFrom(s, ascSign), retro: !!p.retro
          };
          if (meta.div === 60) row.shastiamsa = shastiamsaInfo(p.lon);
          return row;
        })
      };
    });

    // Shadvarga Vimshopaka (max 20) & Vargottama list
    var d1Map = {};
    charts.D1.planets.forEach(function (p) { d1Map[p.key] = p.sign; });
    var vargottama = [];
    var vimshopaka = {};
    PLANETS7.forEach(function (k) {
      var pts = 0;
      Object.keys(SHADVARGA_W).forEach(function (div) {
        var c = charts['D' + div];
        var pl = c.planets.filter(function (x) { return x.key === k; })[0];
        if (pl) pts += SHADVARGA_W[div] * dignityCode(k, pl.sign).vimPct;
      });
      vimshopaka[k] = Number(pts.toFixed(1));
      var d9Pl = charts.D9.planets.filter(function (x) { return x.key === k; })[0];
      if (d9Pl && d9Pl.sign === d1Map[k]) vargottama.push(CAP(k));
    });

    return { meta: VARGA_META, charts: charts, vimshopaka: vimshopaka, vargottama: vargottama };
  }

  /* ================= 2. CLASSICAL SHADBALA (BPHS Ch.27, in Shashtiamsas & Rupas) ================= */
  var NAISARGIKA = { sun: 60.0, moon: 51.43, venus: 42.86, jupiter: 34.29, mercury: 25.71, mars: 17.14, saturn: 8.57 };
  var REQ_RUPAS = { sun: 6.5, moon: 6.0, mars: 5.0, mercury: 7.0, jupiter: 6.5, venus: 5.5, saturn: 5.0 };
  var DIG_BEST_HOUSE = { jupiter: 1, mercury: 1, moon: 4, venus: 4, saturn: 7, sun: 10, mars: 10 };
  var VARA_LORDS = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'];
  var MALE_SIGNS = new Set([0, 2, 4, 6, 8, 10]);

  function computeShadbala(kpChart, input, J) {
    if (!kpChart || !kpChart.cusps || !kpChart.planets) return null;
    var byKey = {};
    kpChart.planets.forEach(function (p) { byKey[p.key] = p; });
    var ascLon = kpChart.cusps[0].lon;
    var ascSign = Math.floor(norm360(ascLon) / 30);
    var sunLon = byKey.sun.lon, moonLon = byKey.moon.lon;

    // Astronomical local sunrise/sunset & Jyotish sunrise-to-sunrise weekday (fallback 6/18 if no J/coords)
    var hr = input ? (input.hour + (input.minute || 0) / 60 + (input.second || 0) / 3600) : 12;
    var srHr = 6, ssHr = 18;
    if (input && J && J.sunTimes && input.lat != null && input.lon != null) {
      var st = J.sunTimes(input.year, input.month, input.day, input.lat, input.lon, input.tzOffset == null ? 5.5 : input.tzOffset);
      if (st && isFinite(st.sunrise) && isFinite(st.sunset) && st.sunset > st.sunrise) {
        srHr = st.sunrise; ssHr = st.sunset;
      }
    }
    var isDay = hr >= srHr && hr < ssHr;
    var dow = input ? new Date(Date.UTC(input.year, input.month - 1, input.day)).getUTCDay() : 0;
    if (hr < srHr) dow = (dow + 6) % 7; // Jyotish day begins at sunrise, NOT midnight!
    var varaLord = VARA_LORDS[dow];
    var horaSeq = ['sun', 'venus', 'mercury', 'moon', 'saturn', 'jupiter', 'mars'];
    var startIdx = horaSeq.indexOf(varaLord);
    var hrFromRise = Math.floor(((hr - srHr) + 24) % 24);
    var horaLord = horaSeq[(startIdx + hrFromRise) % 7];
    var dayLen = Math.max(4, ssHr - srHr);
    var ngtLen = 24 - dayLen;
    var dayThird = isDay ? Math.min(2, Math.floor((hr - srHr) / (dayLen / 3))) : -1;
    var ngtElapsed = !isDay ? ((hr >= ssHr ? hr - ssHr : hr + 24 - ssHr)) : 0;
    var ngtThird = !isDay ? Math.min(2, Math.floor(ngtElapsed / (ngtLen / 3))) : -1;
    var solarNoon = (srHr + ssHr) / 2;
    var ayanDeg = typeof kpChart.ayanamsa === 'number' ? kpChart.ayanamsa : 24;
    var sunTropRad = norm360(sunLon + ayanDeg) * Math.PI / 180;
    var sunDecl = Math.asin(Math.sin(sunTropRad) * Math.sin(23.4393 * Math.PI / 180)) * 180 / Math.PI;

    // Moon elongation for Paksha Bala
    var elong = norm360(moonLon - sunLon);
    var shuklaDist = elong <= 180 ? elong : (360 - elong); // 0=New, 180=Full
    var naturalBenefics = new Set(['jupiter', 'venus', 'mercury', 'moon']);

    var rows = PLANETS7.map(function (k) {
      var p = byKey[k];
      var s = p.rashi;
      var degInSign = norm360(p.lon) % 30;
      var hWs = houseFrom(s, ascSign);

      // A) STHANA BALA = Uchcha + Saptavargaja + Ojayugma + Kendradi + Drekkana
      var distFromDebil = angDiff(p.lon, DEBIL_DEG[k]);
      var uchcha = distFromDebil / 3; // 0..60 shashtiamsas
      var sapt = 0;
      [1, 2, 3, 7, 9, 12, 30].forEach(function (dv) {
        sapt += dignityCode(k, vargaSign(p.lon, dv)).saptPts;
      });
      var d9s = vargaSign(p.lon, 9);
      var ojayugma = 0;
      var wantsEven = (k === 'moon' || k === 'venus');
      if (wantsEven === !MALE_SIGNS.has(s)) ojayugma += 15;
      if (wantsEven === !MALE_SIGNS.has(d9s)) ojayugma += 15;
      var kendradi = [1, 4, 7, 10].indexOf(hWs) >= 0 ? 60 : ([2, 5, 8, 11].indexOf(hWs) >= 0 ? 30 : 15);
      var decan = Math.floor(degInSign / 10);
      var drekkanaBala = ((k === 'sun' || k === 'mars' || k === 'jupiter') && decan === 0) ||
        ((k === 'mercury' || k === 'saturn') && decan === 1) ||
        ((k === 'moon' || k === 'venus') && decan === 2) ? 15 : 0;
      var sthana = uchcha + sapt + ojayugma + kendradi + drekkanaBala;

      // B) DIG BALA (0..60 based on angular distance from weakest house cusp)
      var bestH = DIG_BEST_HOUSE[k];
      var bestCuspLon = kpChart.cusps[bestH - 1].lon;
      var distFromBest = angDiff(p.lon, bestCuspLon);
      var dig = Math.max(0, 60 - distFromBest / 3);

      // C) KALA BALA = Nathonnatha (from real solar noon) + Paksha + Tribhaga (real sunrise/sunset thirds) + Vara (sunrise-based) + Hora
      var noonDist = Math.abs(hr - solarNoon);
      if (noonDist > 12) noonDist = 24 - noonDist;
      var nathBase = Math.max(0, 60 - noonDist * 5);
      var nath = (k === 'mercury') ? 60 : ((k === 'sun' || k === 'jupiter' || k === 'venus') ? nathBase : (60 - nathBase));
      var paksha = (k === 'jupiter' || k === 'venus' || k === 'mercury') ? (shuklaDist / 3)
        : (k === 'moon' ? ((shuklaDist / 3) * 2) : (60 - shuklaDist / 3));
      var tribhaga = (k === 'jupiter') ? 60
        : (dayThird === 0 && k === 'mercury') || (dayThird === 1 && k === 'sun') || (dayThird === 2 && k === 'saturn')
        || (ngtThird === 0 && k === 'moon') || (ngtThird === 1 && k === 'venus') || (ngtThird === 2 && k === 'mars') ? 60 : 0;
      var kala = nath + Math.max(0, Math.min(60, paksha)) + tribhaga + (k === varaLord ? 45 : 0) + (k === horaLord ? 60 : 0);

      // D) CHESTA / AYANA BALA (true BPHS tropical declination for Sun, Paksha for Moon, retro/elongation for Mars–Saturn)
      var chesta = 30;
      if (k === 'sun') {
        chesta = Math.max(0, Math.min(60, ((23.44 + sunDecl) / 46.88) * 60));
      } else if (k === 'moon') {
        chesta = shuklaDist / 3;
      } else {
        var elSun = angDiff(p.lon, sunLon);
        chesta = p.retro ? 55 : Math.min(50, Math.max(10, elSun / 3.6));
      }

      // E) NAISARGIKA BALA
      var naisargika = NAISARGIKA[k];

      // F) DRIK BALA (net aspect strength from the other 6 planets)
      var drik = 0;
      PLANETS7.forEach(function (ok) {
        if (ok === k) return;
        var o = byKey[ok];
        var sep = norm360(p.lon - o.lon);
        var val = 0;
        if (sep >= 150 && sep <= 210) val = 60 - Math.abs(sep - 180) * 2;
        else if (sep >= 60 && sep < 150) val = (sep - 60) / 3;
        else if (sep > 210 && sep <= 300) val = (300 - sep) / 3;
        if (ok === 'mars' && ((sep >= 90 && sep <= 120) || (sep >= 210 && sep <= 240))) val += 15;
        if (ok === 'jupiter' && ((sep >= 120 && sep <= 150) || (sep >= 240 && sep <= 270))) val += 15;
        if (ok === 'saturn' && ((sep >= 60 && sep <= 90) || (sep >= 270 && sep <= 300))) val += 15;
        var asp = val / 4;
        drik += naturalBenefics.has(ok) ? asp : -asp;
      });

      var totalShash = sthana + dig + kala + chesta + naisargika + drik;
      var rupas = totalShash / 60;
      var req = REQ_RUPAS[k];
      var pct = (rupas / req) * 100;
      return {
        planet: k,
        sthana: Number(sthana.toFixed(1)),
        dig: Number(dig.toFixed(1)),
        kala: Number(kala.toFixed(1)),
        chesta: Number(chesta.toFixed(1)),
        naisargika: Number(naisargika.toFixed(2)),
        drik: Number(drik.toFixed(1)),
        totalShashtiamsas: Number(totalShash.toFixed(1)),
        rupas: Number(rupas.toFixed(2)),
        requiredRupas: req,
        pctOfRequired: Math.round(pct),
        strong: rupas >= req
      };
    });

    var sorted = rows.slice().sort(function (a, b) { return b.pctOfRequired - a.pctOfRequired; });
    sorted.forEach(function (r, idx) { r.rank = idx + 1; });
    return {
      rows: rows,
      strongest: sorted[0].planet,
      weakest: sorted[sorted.length - 1].planet,
      note: 'BPHS Shadbala (exact Sthana, Dig, Naisargika, Drik, true Sun Ayana declination & astronomical sunrise/sunset Kala; retro/elongation Chesta for Tara planets).'
    };
  }

  /* ================= 3. KP ASPECT MATRIX (9×9 Planets + Asc / MC) ================= */
  var ASP_DEFS = [
    { angle: 0, code: 'Cnj', name: 'Conjunction', orb: 6, tone: 'neutral' },
    { angle: 60, code: 'Sxt', name: 'Sextile', orb: 4, tone: 'good' },
    { angle: 90, code: 'Sqr', name: 'Square', orb: 5, tone: 'hard' },
    { angle: 120, code: 'Tri', name: 'Trine', orb: 5, tone: 'good' },
    { angle: 180, code: 'Opp', name: 'Opposition', orb: 6, tone: 'hard' }
  ];
  function checkAspect(lonA, lonB) {
    var d = angDiff(lonA, lonB);
    for (var i = 0; i < ASP_DEFS.length; i++) {
      var a = ASP_DEFS[i];
      var orb = Math.abs(d - a.angle);
      if (orb <= a.orb) return { angle: a.angle, code: a.code, name: a.name, orb: Number(orb.toFixed(2)), tone: a.tone };
    }
    return null;
  }
  function computeAspectMatrix(kpChart) {
    if (!kpChart || !kpChart.cusps || !kpChart.planets) return null;
    var byKey = {};
    kpChart.planets.forEach(function (p) { byKey[p.key] = p; });
    var points = PLANETS9.map(function (k) { return { key: k, label: CAP(k), lon: byKey[k].lon }; });
    points.push({ key: 'asc', label: 'ASC', lon: kpChart.cusps[0].lon });
    points.push({ key: 'mc', label: 'MC', lon: kpChart.cusps[9].lon });

    var matrix = {};
    var hits = [];
    for (var i = 0; i < points.length; i++) {
      matrix[points[i].key] = {};
      for (var j = 0; j < points.length; j++) {
        if (i === j) { matrix[points[i].key][points[j].key] = null; continue; }
        var asp = checkAspect(points[i].lon, points[j].lon);
        matrix[points[i].key][points[j].key] = asp;
        if (j > i && asp) {
          hits.push({ a: points[i].label, b: points[j].label, name: asp.name, angle: asp.angle, orb: asp.orb, tone: asp.tone });
        }
      }
    }
    hits.sort(function (x, y) { return x.orb - y.orb; });
    return { points: points.map(function (p) { return { key: p.key, label: p.label }; }), matrix: matrix, tightHits: hits.slice(0, 14) };
  }

  /* ================= 4. REAL TAJIKA VARSHAPHAL (Exact Solar Return Chart) ================= */
  var DASHA_ORDER = ['ketu', 'venus', 'sun', 'moon', 'mars', 'rahu', 'jupiter', 'saturn', 'mercury'];
  var DASHA_YEARS = { ketu: 7, venus: 20, sun: 6, moon: 10, mars: 7, rahu: 18, jupiter: 16, saturn: 19, mercury: 17 };

  function computeMuddaDasha(moonLon, startUtcMs) {
    var yearMs = 365.2425 * 86400000;
    var span = 360 / 27;
    var pos = norm360(moonLon) / span;
    var nakIdx = Math.floor(pos);
    var fracRem = 1 - (pos - nakIdx);
    var firstLord = DASHA_ORDER[nakIdx % 9];
    var startIdx = DASHA_ORDER.indexOf(firstLord);
    var rows = [];
    var cur = startUtcMs;
    var count = fracRem < 0.999 ? 10 : 9;
    for (var i = 0; i < count; i++) {
      var lord = DASHA_ORDER[(startIdx + i) % 9];
      var mult = i === 0 ? fracRem : (i === 9 ? (1 - fracRem) : 1);
      var durDays = (DASHA_YEARS[lord] / 120) * 365.2425 * mult;
      var end = cur + durDays * 86400000;
      rows.push({ lord: lord, days: Number(durDays.toFixed(1)), startMs: cur, endMs: end });
      cur = end;
    }
    return rows;
  }

  function findSolarReturnUtc(natalSunLon, birthUtcMs, nowMs, input, opts, J) {
    var yearMs = 365.25636 * 86400000; // sidereal year
    var age = Math.max(0, Math.floor((nowMs - birthUtcMs) / (365.2425 * 86400000)));
    var tz = input.tzOffset == null ? 5.5 : input.tzOffset;
    var approxMs = birthUtcMs + age * yearMs;

    function sunDiff(utcMs) {
      var loc = new Date(utcMs + tz * 3600000);
      var ch = J.kpChart({
        year: loc.getUTCFullYear(), month: loc.getUTCMonth() + 1, day: loc.getUTCDate(),
        hour: loc.getUTCHours(), minute: loc.getUTCMinutes(), second: loc.getUTCSeconds(),
        tzOffset: tz, lat: input.lat, lon: input.lon
      }, opts);
      var sLon = ch.planets.filter(function (p) { return p.key === 'sun'; })[0].lon;
      var diff = norm360(sLon - natalSunLon);
      if (diff > 180) diff -= 360;
      return diff;
    }

    // Secant/bisection refinement to < 1 second
    var t = approxMs;
    for (var iter = 0; iter < 8; iter++) {
      var df = sunDiff(t);
      if (Math.abs(df) < 0.00005) break;
      t -= (df / 0.9856) * 86400000;
    }
    // Make sure we return the most recent Solar Return <= nowMs (unless age === 0)
    if (age > 0 && t > nowMs + 86400000) {
      age--;
      t -= yearMs;
      for (var j = 0; j < 6; j++) {
        var d2 = sunDiff(t);
        if (Math.abs(d2) < 0.00005) break;
        t -= (d2 / 0.9856) * 86400000;
      }
    }
    return { utcMs: t, age: age };
  }

  function computeSaham(a, b, c, isDay, revNight) {
    var lon = isDay ? norm360(a - b + c) : (revNight ? norm360(b - a + c) : norm360(a - b + c));
    return lon;
  }

  function computeTajikaVarshaphal(kpChart, birthUtcMs, nowMs, input, opts, J) {
    if (!kpChart || !input || !J || !J.kpChart) return null;
    var tz = input.tzOffset == null ? 5.5 : input.tzOffset;
    var natalSun = kpChart.planets.filter(function (p) { return p.key === 'sun'; })[0];
    var sr = findSolarReturnUtc(natalSun.lon, birthUtcMs, nowMs, input, opts, J);
    var loc = new Date(sr.utcMs + tz * 3600000);
    var srInput = {
      year: loc.getUTCFullYear(), month: loc.getUTCMonth() + 1, day: loc.getUTCDate(),
      hour: loc.getUTCHours(), minute: loc.getUTCMinutes(), second: loc.getUTCSeconds(),
      tzOffset: tz, lat: input.lat, lon: input.lon
    };
    var varshaChart = J.kpChart(srInput, opts);
    var byKey = {};
    varshaChart.planets.forEach(function (p) { byKey[p.key] = p; });

    var vAscLon = varshaChart.cusps[0].lon;
    var vAscSign = Math.floor(norm360(vAscLon) / 30);
    var nAscSign = Math.floor(norm360(kpChart.cusps[0].lon) / 30);
    var munthaSign = (nAscSign + sr.age) % 12;
    var munthaHouse = houseFrom(munthaSign, vAscSign);
    var munthaLord = SIGN_LORD[munthaSign];
    var janmaLord = SIGN_LORD[nAscSign];
    var varshaLord = SIGN_LORD[vAscSign];

    var srHrDec = srInput.hour + srInput.minute / 60 + srInput.second / 3600;
    var isDay = srHrDec >= 6 && srHrDec < 18;
    if (J.sunTimes && input.lat != null && input.lon != null) {
      var srSt = J.sunTimes(srInput.year, srInput.month, srInput.day, input.lat, input.lon, tz);
      if (srSt && isFinite(srSt.sunrise) && isFinite(srSt.sunset) && srSt.sunset > srSt.sunrise) {
        isDay = srHrDec >= srSt.sunrise && srHrDec < srSt.sunset;
      }
    }
    var dinaRatriPati = isDay ? 'sun' : 'moon';
    // Classical Tri-Rashi Pati (day vs night by Varsha Lagna sign)
    var TRI_DAY = ['sun', 'venus', 'saturn', 'venus', 'jupiter', 'moon', 'mercury', 'mars', 'saturn', 'mars', 'jupiter', 'moon'];
    var TRI_NGT = ['jupiter', 'moon', 'mercury', 'mars', 'sun', 'venus', 'saturn', 'venus', 'jupiter', 'moon', 'mercury', 'mars'];
    var triRashiPati = isDay ? TRI_DAY[vAscSign] : TRI_NGT[vAscSign];

    // Varshesha: highest-frequency / aspecting candidate among Panchadhikari
    var office = [munthaLord, varshaLord, janmaLord, triRashiPati, dinaRatriPati];
    var counts = {};
    office.forEach(function (k) { counts[k] = (counts[k] || 0) + 1; });
    var varshesha = office.slice().sort(function (a, b) {
      var ca = counts[a], cb = counts[b];
      if (cb !== ca) return cb - ca;
      var ha = byKey[a] ? byKey[a].house : 12;
      var hb = byKey[b] ? byKey[b].house : 12;
      var ka = [1, 4, 7, 10].indexOf(ha) >= 0 ? 1 : 0;
      var kb = [1, 4, 7, 10].indexOf(hb) >= 0 ? 1 : 0;
      return kb - ka;
    })[0];

    // Mudda Dasha across the Solar Return year
    var mudda = computeMuddaDasha(byKey.moon.lon, sr.utcMs).map(function (m) {
      return {
        lord: m.lord, days: m.days,
        start: isoDate(m.startMs, tz), end: isoDate(m.endMs, tz),
        active: nowMs >= m.startMs && nowMs < m.endMs
      };
    });

    // 6 Key Tajika Sahams (Tajika Neelakanthi)
    var su = byKey.sun.lon, mo = byKey.moon.lon, ju = byKey.jupiter.lon, ve = byKey.venus.lon, sa = byKey.saturn.lon, ma = byKey.mars.lon, me = byKey.mercury.lon;
    var h7 = varshaChart.cusps[6].lon, h2 = varshaChart.cusps[1].lon, h10 = varshaChart.cusps[9].lon, h9 = varshaChart.cusps[8].lon;
    var rawSahams = [
      { name: 'Punya (Fortune)', lon: computeSaham(mo, su, vAscLon, isDay, true) },
      { name: 'Vidya (Education)', lon: computeSaham(su, mo, vAscLon, isDay, true) },
      { name: 'Yashas (Fame)', lon: computeSaham(ju, norm360(mo - su + vAscLon), vAscLon, isDay, true) },
      { name: 'Dhan / Artha (Wealth)', lon: computeSaham(h2, SIGN_LORD[Math.floor(norm360(h2) / 30)] ? byKey[SIGN_LORD[Math.floor(norm360(h2) / 30)]].lon : ju, vAscLon, isDay, false) },
      { name: 'Karma (Career)', lon: computeSaham(ma, me, vAscLon, isDay, true) },
      { name: 'Vivaha (Marriage)', lon: computeSaham(ve, sa, vAscLon, isDay, true) }
    ];
    // Prevent unused var warnings
    void h7; void h10; void h9;
    var sahams = rawSahams.map(function (s) {
      var sg = Math.floor(norm360(s.lon) / 30);
      return { name: s.name, sign: SIGN_NAMES[sg], dms: dms(s.lon), house: houseFrom(sg, vAscSign) };
    });

    return {
      age: sr.age,
      runningYear: sr.age + 1,
      solarReturnUtc: new Date(sr.utcMs).toISOString(),
      solarReturnLocal: isoDateTime(sr.utcMs, tz),
      isDayReturn: isDay,
      varshaAsc: SIGN_NAMES[vAscSign],
      munthaSign: SIGN_NAMES[munthaSign],
      munthaHouse: munthaHouse,
      panchadhikari: {
        munthaLord: munthaLord, janmaLord: janmaLord, varshaLord: varshaLord,
        triRashiPati: triRashiPati, dinaRatriPati: dinaRatriPati
      },
      varshesha: varshesha,
      muddaDasha: mudda,
      sahams: sahams,
      varshaChart: varshaChart
    };
  }

  /* ================= 5. 12-MONTH TRANSIT & DASHA EVENT CALENDAR ================= */
  var GOAL_HOUSES = {
    career: { pos: [2, 6, 10, 11], neg: [8, 12] },
    wealth: { pos: [2, 6, 11], neg: [8, 12] },
    marriage: { pos: [2, 7, 11], neg: [1, 6, 10, 12] },
    property: { pos: [4, 11, 12], neg: [3, 6] },
    health: { pos: [1, 5, 11], neg: [6, 8, 12] }
  };
  var MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function computeEventCalendar(kpChart, birthUtcMs, nowMs, input, opts, J) {
    if (!kpChart || !J || !J.kpChart || !J.kpDasha) return [];
    var moon = kpChart.planets.filter(function (p) { return p.key === 'moon'; })[0];
    var tz = input && input.tzOffset != null ? input.tzOffset : 5.5;
    var lat = input && input.lat != null ? input.lat : 28.6139;
    var lon = input && input.lon != null ? input.lon : 77.2090;

    // Build planet -> signified houses lookup
    var sigMap = {};
    (kpChart.scripts || []).forEach(function (sc) {
      var hs = [];
      ['starLordHouses', 'planetHouses', 'subLordHouses'].forEach(function (f) {
        if (Array.isArray(sc[f])) sc[f].forEach(function (h) { if (hs.indexOf(h) < 0) hs.push(h); });
      });
      sigMap[sc.key] = hs.length ? hs : [];
    });
    if (!Object.keys(sigMap).length) {
      kpChart.planets.forEach(function (p) { sigMap[p.key] = [p.house]; });
    }
    function natalHouseOf(pLon) {
      for (var h = 0; h < 12; h++) {
        var a = kpChart.cusps[h].lon, b = kpChart.cusps[(h + 1) % 12].lon;
        if (norm360(pLon - a) < norm360(b - a) - 1e-9) return h + 1;
      }
      return 12;
    }

    var startD = new Date(nowMs);
    var out = [];
    for (var m = 0; m < 12; m++) {
      var dt = new Date(Date.UTC(startD.getUTCFullYear(), startD.getUTCMonth() + m, 15, 6, 30, 0));
      var midMs = dt.getTime();
      var dba = J.kpDasha(moon.lon, birthUtcMs, midMs);
      var tr = J.kpChart({
        year: dt.getUTCFullYear(), month: dt.getUTCMonth() + 1, day: dt.getUTCDate(),
        hour: 12, minute: 0, second: 0, tzOffset: tz, lat: lat, lon: lon
      }, opts);
      var trBy = {};
      tr.planets.forEach(function (p) { trBy[p.key] = natalHouseOf(p.lon); });

      var mdH = sigMap[dba.currentMaha.lord] || [];
      var adH = sigMap[dba.currentBhukti.lord] || [];
      var pdH = sigMap[dba.currentAntara.lord] || [];
      var juH = trBy.jupiter, saH = trBy.saturn;

      var scores = {};
      Object.keys(GOAL_HOUSES).forEach(function (g) {
        var def = GOAL_HOUSES[g];
        var sc = 50;
        mdH.forEach(function (h) { if (def.pos.indexOf(h) >= 0) sc += 5; if (def.neg.indexOf(h) >= 0) sc -= 3; });
        adH.forEach(function (h) { if (def.pos.indexOf(h) >= 0) sc += 7; if (def.neg.indexOf(h) >= 0) sc -= 4; });
        pdH.forEach(function (h) { if (def.pos.indexOf(h) >= 0) sc += 8; if (def.neg.indexOf(h) >= 0) sc -= 5; });
        if (def.pos.indexOf(juH) >= 0) sc += 10;
        if (def.pos.indexOf(saH) >= 0) sc += 5;
        if (def.neg.indexOf(saH) >= 0) sc -= 6;
        scores[g] = Math.max(15, Math.min(95, Math.round(sc)));
      });
      var topArea = Object.keys(scores).filter(function (k) { return k !== 'health'; }).sort(function (a, b) { return scores[b] - scores[a]; })[0];
      out.push({
        label: MONTHS_SHORT[dt.getUTCMonth()] + ' ' + dt.getUTCFullYear(),
        md: CAP(dba.currentMaha.lord), ad: CAP(dba.currentBhukti.lord), pd: CAP(dba.currentAntara.lord),
        jupiterH: juH, saturnH: saH,
        scores: scores,
        topArea: CAP(topArea),
        topScore: scores[topArea],
        caution: scores.health < 45 ? 'Health / Rest' : ''
      });
    }
    return out;
  }

  /* ================= 6. SIDE-BY-SIDE DUAL CHART COMPARE (SYNASTRY) ================= */
  function compareCharts(chartA, nameA, chartB, nameB) {
    if (!chartA || !chartB || !chartA.planets || !chartB.planets) return null;
    var aBy = {}, bBy = {};
    chartA.planets.forEach(function (p) { aBy[p.key] = p; });
    chartB.planets.forEach(function (p) { bBy[p.key] = p; });

    var pairs = [['sun', 'sun'], ['moon', 'moon'], ['venus', 'mars'], ['mars', 'venus'], ['jupiter', 'moon'], ['venus', 'venus'], ['saturn', 'moon']];
    var hits = [];
    var score = 55;
    pairs.forEach(function (pair) {
      var pa = aBy[pair[0]], pb = bBy[pair[1]];
      if (!pa || !pb) return;
      var asp = checkAspect(pa.lon, pb.lon);
      if (asp) {
        var good = (asp.angle === 120 || asp.angle === 60 || (asp.angle === 0 && (pair[0] === 'jupiter' || pair[0] === 'venus')));
        var hard = (asp.angle === 90 || asp.angle === 180) && (pair[0] === 'saturn' || pair[0] === 'mars');
        score += good ? 8 : (hard ? -6 : 2);
        hits.push({
          a: (nameA || 'Chart A') + ' ' + CAP(pair[0]),
          b: (nameB || 'Chart B') + ' ' + CAP(pair[1]),
          aspect: asp.name + ' (' + asp.orb + '°)',
          tone: good ? 'good' : (hard ? 'hard' : 'neutral')
        });
      }
    });

    // Moon sign harmony (Navapanchama / Kendras / 6-8)
    var moonDiff = houseFrom(bBy.moon.rashi, aBy.moon.rashi);
    var moonNote = [1, 5, 9].indexOf(moonDiff) >= 0 ? 'Trine (1-5-9) — Emotional harmony'
      : ([3, 11].indexOf(moonDiff) >= 0 ? 'Sextile (3-11) — Friendly communication'
        : ([4, 10].indexOf(moonDiff) >= 0 ? 'Kendra (4-10) — Balanced partnership'
          : ([6, 8].indexOf(moonDiff) >= 0 ? 'Shadashtaka (6-8) — Needs patience & adjustment'
            : ([2, 12].indexOf(moonDiff) >= 0 ? 'Dwirdwadasha (2-12) — Different spending/routine habits' : 'Sama-Saptama (7) — Strong pull & balance'))));
    if ([1, 5, 9, 3, 11, 7].indexOf(moonDiff) >= 0) score += 10;
    else if (moonDiff === 6 || moonDiff === 8) score -= 10;

    // B's planets placed in A's Placidus houses
    function houseIn(chart, pLon) {
      for (var h = 0; h < 12; h++) {
        var a = chart.cusps[h].lon, b = chart.cusps[(h + 1) % 12].lon;
        if (norm360(pLon - a) < norm360(b - a) - 1e-9) return h + 1;
      }
      return 12;
    }
    var overlay = ['sun', 'moon', 'venus', 'mars', 'jupiter', 'saturn'].map(function (k) {
      return { planet: CAP(k), inA: houseIn(chartA, bBy[k].lon), inB: houseIn(chartB, aBy[k].lon) };
    });

    score = Math.max(20, Math.min(96, Math.round(score)));
    return {
      nameA: nameA || 'Chart A',
      nameB: nameB || 'Chart B',
      lagnaA: SIGN_NAMES[chartA.cusps[0].rashi],
      lagnaB: SIGN_NAMES[chartB.cusps[0].rashi],
      moonA: SIGN_NAMES[aBy.moon.rashi],
      moonB: SIGN_NAMES[bBy.moon.rashi],
      moonRelation: moonDiff + ' / ' + (((14 - moonDiff) % 12) || 12) + ' — ' + moonNote,
      score: score,
      hits: hits,
      overlay: overlay
    };
  }

  return {
    SIGN_NAMES: SIGN_NAMES,
    VARGA_META: VARGA_META,
    vargaSign: vargaSign,
    shastiamsaInfo: shastiamsaInfo,
    computeVargas: computeVargas,
    computeShadbala: computeShadbala,
    computeAspectMatrix: computeAspectMatrix,
    computeTajikaVarshaphal: computeTajikaVarshaphal,
    computeEventCalendar: computeEventCalendar,
    compareCharts: compareCharts
  };
});
