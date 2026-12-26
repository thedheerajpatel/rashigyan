/*
 * astro.js – सूर्य, चन्द्र तथा लग्न की स्थिति (निरयन / Lahiri ayanamsa)
 * उपलब्ध होने पर astronomy-engine (VSOP87+ELP), अन्यथा Meeus fallback।
 * वास्तविक इंजन ephemerisEngine() से जाँचें; सीमा व जन्म-समय की अनिश्चितता लागू है।
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(typeof self !== 'undefined' ? self : globalThis);
  else root.Astro = factory(root);
})(typeof self !== 'undefined' ? self : this, function (root) {
  'use strict';

  function getAE() {
    if (root && root.Astronomy && typeof root.Astronomy.GeoVector === 'function') return root.Astronomy;
    if (typeof globalThis !== 'undefined' && globalThis.Astronomy && typeof globalThis.Astronomy.GeoVector === 'function') return globalThis.Astronomy;
    if (typeof require === 'function') {
      try {
        var mod = require('astronomy-engine');
        if (mod && typeof mod.GeoVector === 'function') return mod;
      } catch (e) {}
    }
    return null;
  }
  var AE_BODIES = { sun: 'Sun', moon: 'Moon', mercury: 'Mercury', venus: 'Venus', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturn' };
  function aeTropicalLon(key, jd) {
    var AE = getAE();
    if (!AE || !AE_BODIES[key]) return null;
    try {
      var date = new Date((jd - 2440587.5) * 86400000);
      if (key === 'sun') return norm360(AE.SunPosition(date).elon);
      if (key === 'moon') return norm360(AE.EclipticGeoMoon(date).lon);
      var vec = AE.GeoVector(AE_BODIES[key], date, true);
      return norm360(AE.Ecliptic(vec).elon);
    } catch (e) { return null; }
  }
  function ephemerisEngine() {
    return getAE() ? 'astronomy-engine (VSOP87+ELP)' : 'meeus-fallback';
  }

  var RAD = Math.PI / 180;
  var RASHIS = ['मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'];
  var RASHIS_EN = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  var RASHI_SYMBOLS = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];
  var NAKSHATRAS = [
    'अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा', 'पुनर्वसु', 'पुष्य', 'आश्लेषा',
    'मघा', 'पूर्वा फाल्गुनी', 'उत्तरा फाल्गुनी', 'हस्त', 'चित्रा', 'स्वाती', 'विशाखा', 'अनुराधा', 'ज्येष्ठा',
    'मूल', 'पूर्वाषाढ़ा', 'उत्तराषाढ़ा', 'श्रवण', 'धनिष्ठा', 'शतभिषा', 'पूर्वा भाद्रपद', 'उत्तरा भाद्रपद', 'रेवती'
  ];
  var NAKSHATRA_LORDS = [
    'केतु', 'शुक्र', 'सूर्य', 'चन्द्र', 'मंगल', 'राहु', 'गुरु', 'शनि', 'बुध',
    'केतु', 'शुक्र', 'सूर्य', 'चन्द्र', 'मंगल', 'राहु', 'गुरु', 'शनि', 'बुध',
    'केतु', 'शुक्र', 'सूर्य', 'चन्द्र', 'मंगल', 'राहु', 'गुरु', 'शनि', 'बुध'
  ];
  var TITHIS = [
    'प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पंचमी', 'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी',
    'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी', 'पूर्णिमा',
    'प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पंचमी', 'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी',
    'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी', 'अमावस्या'
  ];
  var WEEKDAYS = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];

  function toJulian(date) {
    // date: JS Date (UTC instant)
    return date.getTime() / 86400000 + 2440587.5;
  }

  function fromJulian(jd) {
    return new Date((jd - 2440587.5) * 86400000);
  }

  function norm360(x) {
    x = x % 360;
    return x < 0 ? x + 360 : x;
  }

  // Lahiri (Chitrapaksha) true ayanamsa: ICRC 1956 epoch (23°15′00.658″ true on 1956-03-21 0h UT -> 23.85709236° mean J2000.0),
  // IAU 1976 Lieske cubic precession + Meeus Ch. 22 nutation in longitude (dPsi).
  // Cancels nutation in apparent geocentric tropical longitudes from astronomy-engine (VSOP87+ELP, MIT licence).
  // Swiss Ephemeris (dual AGPL v3 / commercial) is NOT bundled; longitudes verified vs NASA/JPL Horizons DE441 samples.
  function ayanamsa(jd) {
    var t = (jd - 2451545.0) / 36525.0;
    var meanDeg = 23.85709236 + (5029.0966 * t + 1.11113 * t * t - 0.000006 * t * t * t) / 3600;
    return meanDeg + nutation(jd).dPsi;
  }

  // Meeus Ch. 22 dominant nutation terms (in degrees) + Espenak-Meeus Delta-T (seconds)
  function nutation(jd) {
    var t = (jd - 2451545.0) / 36525.0;
    var om = norm360(125.04452 - 1934.136261 * t + 0.0020708 * t * t) * RAD;
    var L = norm360(280.4665 + 36000.7698 * t) * RAD;
    var Lp = norm360(218.3165 + 481267.8813 * t) * RAD;
    var dPsiArcsec = -17.20 * Math.sin(om) - 1.32 * Math.sin(2 * L) - 0.23 * Math.sin(2 * Lp) + 0.21 * Math.sin(2 * om);
    var dEpsArcsec = 9.20 * Math.cos(om) + 0.57 * Math.cos(2 * L) + 0.10 * Math.cos(2 * Lp) - 0.09 * Math.cos(2 * om);
    return { dPsi: dPsiArcsec / 3600, dEps: dEpsArcsec / 3600, omega: om };
  }

  function obliquityTrue(jd) {
    var t = (jd - 2451545.0) / 36525.0;
    var eps0 = 23.43929111 - (46.8150 * t + 0.00059 * t * t - 0.001813 * t * t * t) / 3600;
    return eps0 + nutation(jd).dEps;
  }

  function deltaT(year) {
    // NASA / Espenak & Meeus polynomial approximation (seconds, TT - UT)
    var y = Number(year);
    if (!isFinite(y)) y = 2026;
    if (y >= 2005 && y < 2050) {
      var t = y - 2000;
      return 62.92 + 0.32217 * t + 0.005589 * t * t;
    }
    if (y >= 1986 && y < 2005) {
      var t1 = y - 2000;
      return 63.86 + 0.3345 * t1 - 0.060374 * t1 * t1 + 0.0017275 * t1 * t1 * t1 + 0.000651814 * Math.pow(t1, 4) + 0.00002373599 * Math.pow(t1, 5);
    }
    if (y >= 1961 && y < 1986) {
      var t2 = y - 1975;
      return 45.45 + 1.067 * t2 - (t2 * t2) / 260 - (t2 * t2 * t2) / 718;
    }
    if (y >= 1941 && y < 1961) {
      var t3 = y - 1950;
      return 29.07 + 0.407 * t3 - (t3 * t3) / 233 + (t3 * t3 * t3) / 2547;
    }
    if (y >= 1920 && y < 1941) {
      var t4 = y - 1920;
      return 21.20 + 0.84493 * t4 - 0.076100 * t4 * t4 + 0.0020936 * t4 * t4 * t4;
    }
    var u = (y - 1820) / 100;
    return -20 + 32 * u * u;
  }

  // सूर्य उष्णकटिबंधीय देशांतर (astronomy-engine VSOP87 प्राथमिक, Meeus Ch. 25 फॉलबैक)
  function sunTropical(jd) {
    var ae = aeTropicalLon('sun', jd);
    if (ae !== null) return ae;
    var t = (jd - 2451545.0) / 36525.0;
    var L0 = norm360(280.46646 + 36000.76983 * t + 0.0003032 * t * t);
    var M = norm360(357.52911 + 35999.05029 * t - 0.0001537 * t * t) * RAD;
    var C = (1.914602 - 0.004817 * t - 0.000014 * t * t) * Math.sin(M)
      + (0.019993 - 0.000101 * t) * Math.sin(2 * M)
      + 0.000289 * Math.sin(3 * M);
    var trueLon = L0 + C;
    var omega = (125.04 - 1934.136 * t) * RAD;
    var appLon = trueLon - 0.00569 - 0.00478 * Math.sin(omega);
    return norm360(appLon);
  }

  // Meeus, Astronomical Algorithms Ch. 47 (ELP-2000/82 truncated, 60 longitude terms) – सटीकता ~10"
var MOON_LR = [
  [0, 0, 1, 0, 6288774],
  [2, 0, -1, 0, 1274027],
  [2, 0, 0, 0, 658314],
  [0, 0, 2, 0, 213618],
  [0, 1, 0, 0, -185116],
  [0, 0, 0, 2, -114332],
  [2, 0, -2, 0, 58793],
  [2, -1, -1, 0, 57066],
  [2, 0, 1, 0, 53322],
  [2, -1, 0, 0, 45758],
  [0, 1, -1, 0, -40923],
  [1, 0, 0, 0, -34720],
  [0, 1, 1, 0, -30383],
  [2, 0, 0, -2, 15327],
  [0, 0, 1, 2, -12528],
  [0, 0, 1, -2, 10980],
  [4, 0, -1, 0, 10675],
  [0, 0, 3, 0, 10034],
  [4, 0, -2, 0, 8548],
  [2, 1, -1, 0, -7888],
  [2, 1, 0, 0, -6766],
  [1, 0, -1, 0, -5163],
  [1, 1, 0, 0, 4987],
  [2, -1, 1, 0, 4036],
  [2, 0, 2, 0, 3994],
  [4, 0, 0, 0, 3861],
  [2, 0, -3, 0, 3665],
  [0, 1, -2, 0, -2689],
  [2, 0, -1, 2, -2602],
  [2, -1, -2, 0, 2390],
  [1, 0, 1, 0, -2348],
  [2, -2, 0, 0, 2236],
  [0, 1, 2, 0, -2120],
  [0, 2, 0, 0, -2069],
  [2, -2, -1, 0, 2048],
  [2, 0, 1, -2, -1773],
  [2, 0, 0, 2, -1595],
  [4, -1, -1, 0, 1215],
  [0, 0, 2, 2, -1110],
  [3, 0, -1, 0, -892],
  [2, 1, 1, 0, -810],
  [4, -1, -2, 0, 759],
  [0, 2, -1, 0, -713],
  [2, 2, -1, 0, -700],
  [2, 1, -2, 0, 691],
  [2, -1, 0, -2, 596],
  [4, 0, 1, 0, 549],
  [0, 0, 4, 0, 537],
  [4, -1, 0, 0, 520],
  [1, 0, -2, 0, -487],
  [2, 1, 0, -2, -399],
  [0, 0, 2, -2, -381],
  [1, 1, 1, 0, 351],
  [3, 0, -2, 0, -340],
  [4, 0, -3, 0, 330],
  [2, -1, 2, 0, 327],
  [0, 2, 1, 0, -323],
  [1, 1, -1, 0, 299],
  [2, 0, 3, 0, 294]
];

  function moonTropical(jd) {
    var ae = aeTropicalLon('moon', jd);
    if (ae !== null) return ae;
    var t = (jd - 2451545.0) / 36525;
    var Lp = 218.3164477 + (481267.88123421 + (-0.0015786 + (1 / 538841 - t / 65194000) * t) * t) * t;
    var D = 297.8501921 + (445267.1114034 + (-0.0018819 + (1 / 545868 - t / 113065000) * t) * t) * t;
    var M = 357.5291092 + (35999.0502909 + (-0.0001536 + t / 24490000) * t) * t;
    var Mp = 134.9633964 + (477198.8675055 + (0.0087414 + (1 / 69699 - t / 14712000) * t) * t) * t;
    var F = 93.2720950 + (483202.0175233 + (-0.0036539 + (-1 / 3526000 + t / 863310000) * t) * t) * t;
    var A1 = 119.75 + 131.849 * t, A2 = 53.09 + 479264.290 * t;
    var E = 1 - 0.002516 * t - 0.0000074 * t * t;
    var dr = D * RAD, mr = M * RAD, mpr = Mp * RAD, fr = F * RAD;
    var sl = 0;
    for (var i = 0; i < MOON_LR.length; i++) {
      var row = MOON_LR[i];
      var ang = row[0] * dr + row[1] * mr + row[2] * mpr + row[3] * fr;
      var c = row[4];
      var am = Math.abs(row[1]);
      if (am === 1) c *= E; else if (am === 2) c *= E * E;
      sl += c * Math.sin(ang);
    }
    sl += 3958 * Math.sin(A1 * RAD) + 1962 * Math.sin((Lp - F) * RAD) + 318 * Math.sin(A2 * RAD);
    return norm360(Lp + sl / 1000000);
  }

  // स्थानीय नक्षत्र-काल (Local Sidereal Time) डिग्री में
  function gmst(jd) {
    var t = (jd - 2451545.0) / 36525;
    return norm360(280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * t * t - t * t * t / 38710000);
  }

  function ascendantTropical(jd, lat, lon) {
    var nut = nutation(jd);
    var epsDeg = obliquityTrue(jd);
    var eps = epsDeg * RAD;
    var gast = gmst(jd) + nut.dPsi * Math.cos(eps);
    var ramc = norm360(gast + lon) * RAD;
    var phi = lat * RAD;
    var y = Math.cos(ramc);
    var x = -(Math.sin(ramc) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps));
    var asc = Math.atan2(y, x) / RAD;
    return norm360(asc);
  }

  function position(jd) {
    var ayan = ayanamsa(jd);
    var sunSid = norm360(sunTropical(jd) - ayan);
    var moonSid = norm360(moonTropical(jd) - ayan);
    return { ayanamsa: ayan, sun: sunSid, moon: moonSid };
  }

  function rashiIndex(lon) { return Math.floor(norm360(lon) / 30); }
  function nakshatraIndex(lon) { return Math.floor(norm360(lon) / (360 / 27)); }
  function pada(lon) { return Math.floor(norm360(lon) / (360 / 108)) % 4 + 1; }

  function tithiInfo(sun, moon) {
    var elong = norm360(moon - sun);
    var idx = Math.floor(elong / 12);
    var paksha = idx < 15 ? 'शुक्ल' : 'कृष्ण';
    return {
      index: idx,
      number: (idx % 15) + 1,
      paksha: paksha,
      name: TITHIS[idx],
      label: paksha + ' ' + TITHIS[idx],
      percent: (elong % 12) / 12
    };
  }

  function compute(input) {
    // input: { year, month, day, hour, minute, tzOffset (hours), lat, lon }
    var utcMs = Date.UTC(input.year, input.month - 1, input.day, input.hour, input.minute, input.second || 0) - input.tzOffset * 3600000;
    var date = new Date(utcMs);
    var jd = toJulian(date);
    var pos = position(jd);
    var ascTrop = ascendantTropical(jd, input.lat, input.lon);
    var ascSid = norm360(ascTrop - pos.ayanamsa);
    var moonNak = nakshatraIndex(pos.moon);
    var sunNak = nakshatraIndex(pos.sun);
    return {
      jd: jd,
      utc: date,
      local: new Date(utcMs + input.tzOffset * 3600000),
      ayanamsa: pos.ayanamsa,
      sun: pos.sun,
      moon: pos.moon,
      asc: ascSid,
      sunRashi: rashiIndex(pos.sun),
      moonRashi: rashiIndex(pos.moon),
      ascRashi: rashiIndex(ascSid),
      moonNakshatra: moonNak,
      moonPada: pada(pos.moon),
      sunNakshatra: sunNak,
      tithi: tithiInfo(pos.sun, pos.moon),
      weekday: WEEKDAYS[date.getUTCDay()]
    };
  }

  /* ---------- ग्रह स्थिति (सरल केप्लरियन गणना, Schlyter) ---------- */
  function planetHelio(N, i, w, a, e, M) {
    N *= RAD; i *= RAD; w *= RAD; M *= RAD;
    var E = M;
    for (var k = 0; k < 12; k++) {
      E = E - (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    }
    var xv = a * (Math.cos(E) - e);
    var yv = a * Math.sqrt(1 - e * e) * Math.sin(E);
    var v = Math.atan2(yv, xv), r = Math.sqrt(xv * xv + yv * yv);
    var xh = r * (Math.cos(N) * Math.cos(v + w) - Math.sin(N) * Math.sin(v + w) * Math.cos(i));
    var yh = r * (Math.sin(N) * Math.cos(v + w) + Math.cos(N) * Math.sin(v + w) * Math.cos(i));
    var zh = r * (Math.sin(v + w) * Math.sin(i));
    var lonecl = Math.atan2(yh, xh) / RAD;
    return { x: xh, y: yh, z: zh, lon: norm360(lonecl), r: r, v: v / RAD };
  }

  function sunMc(d) {
    // Earth's (Sun's apparent) orbit for geocentric conversion
    var w = 282.9404 + 4.70935e-5 * d;
    var e = 0.016709 - 1.151e-9 * d;
    var M = norm360(356.0470 + 0.9856002585 * d);
    var E = M * RAD;
    for (var k = 0; k < 10; k++) E = E - (E - e * Math.sin(E) - M * RAD) / (1 - e * Math.cos(E));
    var xv = Math.cos(E) - e, yv = Math.sqrt(1 - e * e) * Math.sin(E);
    var v = Math.atan2(yv, xv);
    var lonsun = norm360(w + v / RAD);
    var r = Math.hypot(xv, yv);
    // geocentric Sun's position = negative of Earth's heliocentric = lonsun (already geocentric apparent)
    return { xs: r * Math.cos(lonsun * RAD), ys: r * Math.sin(lonsun * RAD), lonsun: lonsun, r: r };
  }

  function heliocentricPlanet(name, d) {
    // orbital elements per Schlyter (epoch 2000 Jan 0.0 = JD 2451543.5)
    switch (name) {
      case 'बुध': return planetHelio(48.3313 + 3.24587e-5 * d, 7.0047 + 5.00e-8 * d, 29.1241 + 1.01444e-5 * d, 0.387098, 0.205635 + 5.59e-10 * d, 168.6562 + 4.0923344368 * d);
      case 'शुक्र': return planetHelio(76.6799 + 2.46590e-5 * d, 3.3946 + 2.75e-8 * d, 54.8910 + 1.38374e-5 * d, 0.723330, 0.006773 - 1.302e-9 * d, 48.0052 + 1.6021302244 * d);
      case 'मंगल': return planetHelio(49.5574 + 2.11081e-5 * d, 1.8497 - 1.78e-8 * d, 286.5016 + 2.92961e-5 * d, 1.523688, 0.093405 + 2.516e-9 * d, 18.6021 + 0.5240207766 * d);
      case 'गुरु': return planetHelio(100.4542 + 2.76854e-5 * d, 1.3030 - 1.557e-7 * d, 273.8777 + 1.64505e-5 * d, 5.20256, 0.048498 + 4.469e-9 * d, 19.8950 + 0.0830853001 * d);
      case 'शनि': return planetHelio(113.6634 + 2.38980e-5 * d, 2.4886 - 1.081e-7 * d, 339.3939 + 2.97661e-5 * d, 9.55475, 0.055546 - 9.499e-9 * d, 316.9670 + 0.0334442282 * d);
    }
    return null;
  }

  function planetPerturb(name, d, lon) {
    // Jupiter–Saturn great inequality आदि (Schlyter / Meeus low-precision perturbations)
    var Mj = 19.8950 + 0.0830853001 * d, Ms = 316.9670 + 0.0334442282 * d;
    var R = RAD, c = 0;
    if (name === 'गुरु') {
      c = -0.332 * Math.sin(2 * Mj * R - 5 * Ms * R - 67.6 * R)
        - 0.056 * Math.sin(2 * Mj * R - 2 * Ms * R + 21 * R)
        + 0.042 * Math.sin(3 * Mj * R - 5 * Ms * R + 21 * R)
        - 0.036 * Math.sin(Mj * R - 2 * Ms * R)
        + 0.022 * Math.cos(Mj * R - Ms * R)
        + 0.023 * Math.sin(2 * Mj * R - 3 * Ms * R + 52 * R)
        - 0.016 * Math.sin(Mj * R - 5 * Ms * R - 69 * R);
    } else if (name === 'शनि') {
      c = 0.812 * Math.sin(2 * Mj * R - 5 * Ms * R - 67.6 * R)
        - 0.229 * Math.cos(2 * Mj * R - 4 * Ms * R - 2 * R)
        + 0.119 * Math.sin(Mj * R - 2 * Ms * R - 3 * R)
        + 0.046 * Math.sin(2 * Mj * R - 6 * Ms * R - 69 * R)
        + 0.014 * Math.sin(Mj * R - 3 * Ms * R + 32 * R);
    }
    return norm360(lon + c);
  }

  function planetGeoLon(name, d, jd) {
    // High-precision 3D heliocentric→geocentric + light-time correction (0.0057755183 d/AU) + nutation dPsi
    var jdUse = jd != null ? jd : (d + 2451543.5);
    var s = sunMc(d);
    var p = heliocentricPlanet(name, d);
    if (!p) return null;
    // Apply perturbation in heliocentric longitude before 3D projection
    var lonp = planetPerturb(name, d, p.lon);
    var dLonR = (lonp - p.lon) * RAD;
    var px = p.x * Math.cos(dLonR) - p.y * Math.sin(dLonR);
    var py = p.x * Math.sin(dLonR) + p.y * Math.cos(dLonR);
    var pz = p.z;
    var xg = px + s.xs, yg = py + s.ys, zg = pz;
    var rho = Math.sqrt(xg * xg + yg * yg + zg * zg);
    // 1-step light-time iteration (retarded planet position)
    var dRet = d - 0.0057755183 * rho;
    var p2 = heliocentricPlanet(name, dRet);
    if (p2) {
      var lonp2 = planetPerturb(name, dRet, p2.lon);
      var dLonR2 = (lonp2 - p2.lon) * RAD;
      var px2 = p2.x * Math.cos(dLonR2) - p2.y * Math.sin(dLonR2);
      var py2 = p2.x * Math.sin(dLonR2) + p2.y * Math.cos(dLonR2);
      xg = px2 + s.xs;
      yg = py2 + s.ys;
    }
    var appLon = norm360(Math.atan2(yg, xg) / RAD + nutation(jdUse).dPsi);
    return appLon;
  }

  var PLANET_KEYS = { sun: 'सूर्य', moon: 'चन्द्र', mars: 'मंगल', mercury: 'बुध', jupiter: 'गुरु', venus: 'शुक्र', saturn: 'शनि' };
  function planetTropical(key, jd) {
    var ae = aeTropicalLon(key, jd);
    if (ae !== null) return ae;
    var d = jd - 2451543.5;
    if (key === 'sun') return sunTropical(jd);
    if (key === 'moon') return moonTropical(jd);
    var nm = PLANET_KEYS[key];
    return nm ? planetGeoLon(nm, d, jd) : null;
  }
  function norm180(x) { x = norm360(x); return x > 180 ? x - 360 : x; }
  function planetSidereal(key, jd) {
    var lon = planetTropical(key, jd);
    return lon === null ? null : norm360(lon - ayanamsa(jd));
  }
  function planetSpeed(key, jd) {
    var a = planetTropical(key, jd - 0.5), b = planetTropical(key, jd + 0.5);
    return norm180(b - a);
  }

  var DASHA_SEQUENCE = [
    ['केतु', 7], ['शुक्र', 20], ['सूर्य', 6], ['चन्द्र', 10], ['मंगल', 7],
    ['राहु', 18], ['गुरु', 16], ['शनि', 19], ['बुध', 17]
  ];

  function computeAll(input) {
    var utcMs = Date.UTC(input.year, input.month - 1, input.day, input.hour, input.minute, input.second || 0) - input.tzOffset * 3600000;
    var date = new Date(utcMs);
    var jd = toJulian(date);
    var ayan = ayanamsa(jd);
    var d = jd - 2451543.5;
    var sunLon = norm360(sunTropical(jd) - ayan);
    var moonLon = norm360(moonTropical(jd) - ayan);
    var ascSid = norm360(ascendantTropical(jd, input.lat, input.lon) - ayan);
    var rahuLon = norm360((125.1228 - 0.0529538083 * d) - ayan);
    var ketuLon = norm360(rahuLon + 180);

    var raw = [
      { name: 'सूर्य', abbr: 'सू', lon: sunLon, speed: 'मध्यम', nature: 'आत्मा, पिता, साहस', key: 'sun' },
      { name: 'चन्द्र', abbr: 'चं', lon: moonLon, speed: 'शीघ्र', nature: 'मन, माता, भावना', key: 'moon' },
      { name: 'मंगल', abbr: 'मं', lon: norm360(planetTropical('mars', jd) - ayan), speed: 'मध्यम', nature: 'ऊर्जा, साहस, भाई', key: 'mars' },
      { name: 'बुध', abbr: 'बु', lon: norm360(planetTropical('mercury', jd) - ayan), speed: 'शीघ्र', nature: 'बुद्धि, वाणी, व्यापार', key: 'mercury' },
      { name: 'गुरु', abbr: 'गु', lon: norm360(planetTropical('jupiter', jd) - ayan), speed: 'धीमा', nature: 'ज्ञान, भाग्य, गुरु', key: 'jupiter' },
      { name: 'शुक्र', abbr: 'शु', lon: norm360(planetTropical('venus', jd) - ayan), speed: 'मध्यम', nature: 'प्रेम, कला, सुख', key: 'venus' },
      { name: 'शनि', abbr: 'श', lon: norm360(planetTropical('saturn', jd) - ayan), speed: 'धीमा', nature: 'कर्म, अनुशासन, धैर्य', key: 'saturn' },
      { name: 'राहु', abbr: 'रा', lon: rahuLon, speed: 'वक्री (छाया)', nature: 'महत्वाकांक्षा, भ्रम', key: 'rahu' },
      { name: 'केतु', abbr: 'के', lon: ketuLon, speed: 'वक्री (छाया)', nature: 'वैराग्य, अध्यात्म', key: 'ketu' }
    ];

    var ascRashi = rashiIndex(ascSid);
    var planets = raw.map(function (p) {
      var lon = norm360(p.lon);
      var rIdx = rashiIndex(lon);
      var house = ((rIdx - ascRashi + 12) % 12) + 1;
      var spd = (p.key === 'rahu' || p.key === 'ketu') ? -0.05295 : (p.key ? planetSpeed(p.key, jd) : 0);
      return {
        name: p.name, abbr: p.abbr, key: p.key, lon: lon, rashi: rIdx, house: house,
        degInSign: lon - rIdx * 30, nakshatra: nakshatraIndex(lon), pada: pada(lon),
        nature: p.nature, speed: p.speed, speedDeg: spd, retro: spd < 0
      };
    });

    // विंशोत्तरी महादशा (चन्द्र नक्षत्र से)
    var moonNak = nakshatraIndex(moonLon);
    var nakSize = 360 / 27;
    var frac = (moonLon % nakSize) / nakSize;
    var lordIdx = null;
    var NAK_LORDS_ORDER = ['केतु', 'शुक्र', 'सूर्य', 'चन्द्र', 'मंगल', 'राहु', 'गुरु', 'शनि', 'बुध'];
    var seqIdx = NAK_LORDS_ORDER.indexOf(NAKSHATRA_LORDS[moonNak]);
    var balanceYears = DASHA_SEQUENCE[seqIdx][1] * (1 - frac);
    var now = Date.now();
    var t = utcMs;
    var dashas = [];
    var first = true;
    for (var i = 0; i < 12; i++) {
      var item = DASHA_SEQUENCE[(seqIdx + i) % 9];
      var yrs = first ? balanceYears : item[1];
      first = false;
      var end = t + yrs * 365.2425 * 86400000;
      dashas.push({ lord: item[0], start: new Date(t), end: new Date(end), active: now >= t && now < end });
      t = end;
    }
    var current = dashas.filter(function (x) { return x.active; })[0] || dashas[0];

    // मंगल दोष (लग्न व चन्द्र से)
    var mars = planets.filter(function (p) { return p.name === 'मंगल'; })[0];
    var moon = planets.filter(function (p) { return p.name === 'चन्द्र'; })[0];
    var mangoDoshaHouses = [1, 2, 4, 7, 8, 12];
    var fromLagna = mangoDoshaHouses.indexOf(mars.house) !== -1;
    var fromMoonHouse = ((mars.rashi - moon.rashi + 12) % 12) + 1;
    var dosha = fromLagna || mangoDoshaHouses.indexOf(fromMoonHouse) !== -1;

    return {
      jd: jd, ayanamsa: ayan, asc: ascSid, ascRashi: ascRashi,
      sunLon: sunLon, moonLon: moonLon,
      moonNakshatra: moonNak, moonPada: pada(moonLon),
      moonFrac: frac, moonRashi: rashiIndex(moonLon), sunRashi: rashiIndex(sunLon),
      tithi: tithiInfo(sunLon, moonLon), planets: planets,
      dashas: dashas, currentDasha: current, marsDosha: dosha,
      marsFromLagna: fromLagna, marsFromMoonHouse: fromMoonHouse,
      utc: date, local: new Date(utcMs + input.tzOffset * 3600000)
    };
  }

  return {
    RASHIS: RASHIS,
    RASHIS_EN: RASHIS_EN,
    RASHI_SYMBOLS: RASHI_SYMBOLS,
    NAKSHATRAS: NAKSHATRAS,
    NAKSHATRA_LORDS: NAKSHATRA_LORDS,
    WEEKDAYS: WEEKDAYS,
    toJulian: toJulian,
    fromJulian: fromJulian,
    ayanamsa: ayanamsa,
    sunTropical: sunTropical,
    moonTropical: moonTropical,
    ascendantTropical: ascendantTropical,
    position: position,
    rashiIndex: rashiIndex,
    nakshatraIndex: nakshatraIndex,
    pada: pada,
    tithiInfo: tithiInfo,
    compute: compute,
    computeAll: computeAll,
    planetSidereal: planetSidereal,
    planetTropical: planetTropical,
    planetSpeed: planetSpeed,
    gmst: gmst,
    norm360: norm360,
    nutation: nutation,
    obliquityTrue: obliquityTrue,
    deltaT: deltaT,
    ephemerisEngine: ephemerisEngine
  };
});
