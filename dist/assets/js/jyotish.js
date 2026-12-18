/*
 * jyotish.js – पंचांग, अष्टकूट गुण मिलान (36 अंक), साढ़े साती
 * Astro (astro.js) पर आधारित; ब्राउज़र व Node दोनों में चलता है।
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./astro.js'));
  else root.Jyotish = factory(root.Astro);
})(typeof self !== 'undefined' ? self : this, function (A) {
  'use strict';
  var RAD = Math.PI / 180;
  var norm360 = A.norm360;

  /* ================= पंचांग ================= */
  var YOGA_NAMES = ['Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma', 'Dhriti', 'Shula', 'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra', 'Siddhi', 'Vyatipata', 'Variyana', 'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti'];
  var KARANA_NAMES = ['Kimstughna', 'Bava', 'Balava', 'Kaulava', 'Taitila', 'Gara', 'Vanija', 'Vishti', 'Shakuni', 'Chatushpada', 'Naga'];
  var CHOGHADIYA_KEYS = ['Udveg', 'Chal', 'Labh', 'Amrit', 'Kaal', 'Shubh', 'Rog'];
  var CHOG_START = [0, 3, 6, 2, 5, 1, 4]; // रवि..शनि – दिन का पहला चौघड़िया
  var RAHU_PART = [7, 1, 6, 4, 5, 3, 2];   // रवि..शनि (0-based, दिन के 8 भाग)
  var YAMA_PART = [4, 3, 2, 1, 0, 6, 5];
  var GULIK_PART = [6, 5, 4, 3, 2, 1, 0];

  // NOAA सूर्योदय/सूर्यास्त (स्थानीय दशमलव घंटे)
  function sunTimes(y, m, d, lat, lon, tz) {
    var date = new Date(Date.UTC(y, m - 1, d));
    var start = Date.UTC(y, m - 1, 1);
    var doy = Math.round((date.getTime() - start) / 86400000) + 1;
    var gamma = 2 * Math.PI / 365 * (doy - 1 + 0.5);
    var eqtime = 229.18 * (0.000075 + 0.001868 * Math.cos(gamma) - 0.032077 * Math.sin(gamma) - 0.014615 * Math.cos(2 * gamma) - 0.040849 * Math.sin(2 * gamma));
    var decl = 0.006918 - 0.399912 * Math.cos(gamma) + 0.070257 * Math.sin(gamma) - 0.006758 * Math.cos(2 * gamma) + 0.000907 * Math.sin(2 * gamma) - 0.002697 * Math.cos(3 * gamma) + 0.00148 * Math.sin(3 * gamma);
    var cosha = Math.cos(90.833 * RAD) / (Math.cos(lat * RAD) * Math.cos(decl)) - Math.tan(lat * RAD) * Math.tan(decl);
    cosha = Math.max(-1, Math.min(1, cosha));
    var ha = Math.acos(cosha) / RAD;
    return {
      sunrise: (720 - 4 * (lon + ha) - eqtime) / 60 + tz,
      sunset: (720 - 4 * (lon - ha) - eqtime) / 60 + tz,
      noon: (720 - 4 * lon - eqtime) / 60 + tz
    };
  }
  function fmtHM(h) {
    h = ((h % 24) + 24) % 24;
    var hh = Math.floor(h), mm = Math.round((h - hh) * 60);
    if (mm === 60) { hh++; mm = 0; }
    return (hh < 10 ? '0' : '') + (hh % 24) + ':' + (mm < 10 ? '0' : '') + mm;
  }
  function part(start, end, idx, of) {
    var len = (end - start) / of;
    return { start: start + idx * len, end: start + (idx + 1) * len, startLabel: fmtHM(start + idx * len), endLabel: fmtHM(start + (idx + 1) * len) };
  }

  function karanaOf(elong) {
    var k = Math.floor(norm360(elong) / 6) % 60;
    var idx;
    if (k === 0) idx = 0;
    else if (k >= 57) idx = 8 + (k - 57);
    else idx = 1 + (k - 1) % 7;
    return { index: k, nameIdx: idx, key: KARANA_NAMES[idx] };
  }

  // सूर्योदय के बाद चल रहे तत्व की समाप्ति (अगली सीमा तक) — बाइनरी सर्च
  function findBoundary(jdStart, valueFn, period, startValue) {
    var target = period - (startValue % period);
    if (target < 1e-7) target = period;
    function rel(jd) { return norm360(valueFn(jd) - startValue); }
    var lo = jdStart, hi = jdStart + 0.25, guard = 0;
    while (rel(hi) < target && guard++ < 60) hi += 0.25;
    for (var i = 0; i < 32; i++) {
      var mid = (lo + hi) / 2;
      if (rel(mid) < target) lo = mid; else hi = mid;
    }
    return hi;
  }
  function endInfo(endJd, y, m, d, tz) {
    var dayStart = Date.UTC(y, m - 1, d);
    var localMs = (endJd - 2440587.5) * 86400000 + tz * 3600000;
    var totalMin = Math.round((localMs - dayStart) / 60000);
    var plus = Math.floor(totalMin / 1440);
    if (plus < 0) plus = 0;
    var mod = ((totalMin % 1440) + 1440) % 1440;
    var hh = Math.floor(mod / 60), mm = mod % 60;
    return { endLabel: (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm, endNext: plus > 0, endMin: totalMin };
  }

  function panchang(input) {
    var y = input.year, m = input.month, d = input.day, tz = input.tzOffset, lat = input.lat, lon = input.lon;
    var st = sunTimes(y, m, d, lat, lon, tz);
    // पंचांग सूर्योदय के समय
    var utcMs = Date.UTC(y, m - 1, d) + (st.sunrise - tz) * 3600000;
    var jd = A.toJulian(new Date(utcMs));
    var ayan = A.ayanamsa(jd);
    var sun = norm360(A.sunTropical(jd) - ayan);
    var moon = norm360(A.moonTropical(jd) - ayan);
    var elong = norm360(moon - sun);
    var tIdx = Math.floor(elong / 12);
    var wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    var abhijit = { start: st.noon - 0.4, end: st.noon + 0.4 };
    var chog = [];
    for (var i = 0; i < 8; i++) {
      var p = part(st.sunrise, st.sunset, i, 8);
      var key = CHOGHADIYA_KEYS[(CHOG_START[wd] + i) % 7];
      chog.push({ key: key, good: key === 'Labh' || key === 'Amrit' || key === 'Shubh', start: fmtHM(p.start), end: fmtHM(p.end) });
    }
    function elongAt(jd) { return norm360(A.moonTropical(jd) - A.sunTropical(jd)); }
    function moonSidAt(jd) { return norm360(A.moonTropical(jd) - A.ayanamsa(jd)); }
    function yogaAt(jd) { return norm360(A.sunTropical(jd) + A.moonTropical(jd) - 2 * A.ayanamsa(jd)); }
    var nakPeriod = 360 / 27;
    var tEnd = endInfo(findBoundary(jd, elongAt, 12, elong), y, m, d, tz);
    var nEnd = endInfo(findBoundary(jd, moonSidAt, nakPeriod, moon), y, m, d, tz);
    var yVal = yogaAt(jd);
    var yEnd = endInfo(findBoundary(jd, yogaAt, nakPeriod, yVal), y, m, d, tz);
    var kEnd = endInfo(findBoundary(jd, elongAt, 6, elong), y, m, d, tz);
    var yIdx = Math.floor(yVal / nakPeriod) % 27;
    var kar = karanaOf(elong);
    kar.endLabel = kEnd.endLabel; kar.endNext = kEnd.endNext;
    return {
      sunrise: fmtHM(st.sunrise), sunset: fmtHM(st.sunset), noon: fmtHM(st.noon),
      sunriseDec: st.sunrise, sunsetDec: st.sunset,
      weekday: wd, moonRashi: Math.floor(moon / 30), sunRashi: Math.floor(sun / 30),
      tithi: { index: tIdx, number: (tIdx % 15) + 1, paksha: tIdx < 15 ? 0 : 1, nameIdx: tIdx % 15, endLabel: tEnd.endLabel, endNext: tEnd.endNext },
      nakshatra: { index: A.nakshatraIndex(moon), pada: A.pada(moon), endLabel: nEnd.endLabel, endNext: nEnd.endNext },
      yoga: { index: yIdx, key: YOGA_NAMES[yIdx], endLabel: yEnd.endLabel, endNext: yEnd.endNext },
      karana: kar,
      rahu: part(st.sunrise, st.sunset, RAHU_PART[wd], 8),
      yama: part(st.sunrise, st.sunset, YAMA_PART[wd], 8),
      gulik: part(st.sunrise, st.sunset, GULIK_PART[wd], 8),
      abhijit: { startLabel: fmtHM(abhijit.start), endLabel: fmtHM(abhijit.end) },
      choghadiya: chog
    };
  }

  /* ================= अष्टकूट गुण मिलान ================= */
  var VARNA = [3, 2, 1, 4, 3, 2, 1, 4, 3, 2, 1, 4]; // 1 शूद्र, 2 वैश्य, 3 क्षत्रिय, 4 ब्राह्मण
  var VARNA_KEYS = ['', 'Shudra', 'Vaishya', 'Kshatriya', 'Brahmin'];
  // वश्य: 0 चतुष्पद, 1 मानव, 2 जलचर, 3 वनचर, 4 कीट
  var VASHYA_KEYS = ['Chatushpada', 'Manava', 'Jalachara', 'Vanachara', 'Keeta'];
  function vashyaGroup(rashi, deg) {
    if (rashi === 0 || rashi === 1) return 0;
    if (rashi === 8) return deg < 15 ? 1 : 0; // धनु: पूर्वार्ध मानव, उत्तरार्ध चतुष्पद
    if (rashi === 9) return deg < 15 ? 0 : 2; // मकर: पूर्वार्ध चतुष्पद, उत्तरार्ध जलचर
    if (rashi === 3 || rashi === 11) return 2;
    if (rashi === 4) return 3;
    if (rashi === 7) return 4;
    return 1; // मिथुन, कन्या, तुला, कुम्भ
  }
  // पंक्ति = वधू (bride), स्तम्भ = वर (groom)
  var VASHYA_PTS = [
    [2, 1, 1, 1.5, 1],
    [1, 2, 1.5, 0, 1],
    [1, 1.5, 2, 1, 1],
    [0, 0, 0, 2, 0],
    [1, 1, 1, 0, 2]
  ];
  // नक्षत्र → योनि (0 अश्व,1 गज,2 मेष,3 सर्प,4 श्वान,5 मार्जार,6 मूषक,7 गौ,8 महिष,9 व्याघ्र,10 मृग,11 वानर,12 नकुल,13 सिंह)
  var YONI_KEYS = ['Ashwa', 'Gaja', 'Mesha', 'Sarpa', 'Shwan', 'Marjara', 'Mushak', 'Gau', 'Mahisha', 'Vyaghra', 'Mriga', 'Vanara', 'Nakula', 'Simha'];
  var NAK_YONI = [0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9, 8, 9, 10, 10, 4, 11, 12, 11, 13, 0, 13, 7, 1];
  // पंक्ति = वर (groom), स्तम्भ = वधू (bride) — पारंपरिक 14×14 योनि तालिका
  var YONI_PTS = [
    [4, 2, 3, 2, 2, 3, 3, 2, 0, 1, 3, 2, 2, 1], // अश्व
    [2, 4, 3, 2, 2, 3, 2, 3, 3, 1, 3, 2, 2, 0], // गज
    [3, 3, 4, 2, 2, 3, 2, 3, 3, 1, 3, 0, 2, 1], // मेष
    [2, 2, 2, 4, 2, 1, 1, 2, 2, 2, 2, 1, 0, 2], // सर्प
    [2, 2, 2, 2, 4, 1, 1, 2, 2, 2, 0, 2, 2, 2], // श्वान
    [3, 3, 3, 1, 1, 4, 0, 3, 3, 2, 3, 2, 2, 2], // मार्जार
    [3, 2, 2, 1, 1, 0, 4, 3, 3, 2, 3, 2, 1, 2], // मूषक
    [2, 3, 3, 2, 2, 3, 3, 4, 3, 0, 3, 2, 2, 1], // गौ
    [0, 3, 3, 2, 2, 3, 3, 3, 4, 1, 3, 2, 2, 1], // महिष
    [1, 1, 1, 2, 2, 2, 2, 0, 1, 4, 1, 2, 2, 3], // व्याघ्र
    [3, 3, 3, 2, 0, 3, 3, 3, 3, 1, 4, 2, 2, 1], // मृग
    [2, 2, 0, 1, 2, 2, 2, 2, 2, 2, 2, 4, 2, 2], // वानर
    [2, 2, 2, 0, 2, 2, 1, 2, 2, 2, 2, 2, 4, 2], // नकुल
    [1, 0, 1, 2, 2, 2, 2, 1, 1, 3, 1, 2, 2, 4]  // सिंह
  ];
  // गण: 0 देव, 1 मानुष्य, 2 राक्षस
  var GANA_KEYS = ['Deva', 'Manushya', 'Rakshasa'];
  var NAK_GANA = [0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0];
  // पंक्ति = वर (groom), स्तम्भ = वधू (bride)
  var GANA_PTS = [
    [6, 6, 0],
    [5, 6, 0],
    [1, 0, 6]
  ];
  // नाड़ी: 0 आदि (वात), 1 मध्य (पित्त), 2 अन्त्य (कफ)
  var NADI_KEYS = ['Adi', 'Madhya', 'Antya'];
  var NAK_NADI = [0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2];
  // राशि स्वामी (0 सूर्य,1 चन्द्र,2 मंगल,3 बुध,4 गुरु,5 शुक्र,6 शनि)
  var RASHI_LORD = [2, 5, 3, 1, 0, 3, 5, 2, 4, 6, 6, 4];
  var LORD_KEYS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
  // ग्रह मैत्री: 7×7 तालिका (सूर्य, चन्द्र, मंगल, बुध, गुरु, शुक्र, शनि) — 5/4/3/2/1/0.5/0
  var MAITRI_PTS = [
    [5, 5, 5, 4, 5, 0, 0],
    [5, 5, 4, 1, 4, 0.5, 0.5],
    [5, 4, 5, 0.5, 5, 3, 0.5],
    [4, 1, 0.5, 5, 0.5, 5, 4],
    [5, 4, 5, 0.5, 5, 0.5, 3],
    [0, 0.5, 3, 5, 0.5, 5, 5],
    [0, 0.5, 0.5, 4, 3, 5, 5]
  ];

  function moonInfo(chart) {
    var lon = chart.moonLon, rashi = chart.moonRashi, nak = chart.moonNakshatra;
    return { lon: lon, rashi: rashi, deg: lon - rashi * 30, nak: nak };
  }

  // boy/girl: { moonLon, moonRashi, moonNakshatra }
  function ashtakoot(boy, girl) {
    var b = moonInfo(boy), g = moonInfo(girl);

    // 1. वर्ण (1)
    var bV = VARNA[b.rashi], gV = VARNA[g.rashi];
    var varnaPts = bV >= gV ? 1 : 0;

    // 2. वश्य (2) – वधू की पंक्ति, वर का स्तम्भ
    var bVash = vashyaGroup(b.rashi, b.deg), gVash = vashyaGroup(g.rashi, g.deg);
    var vashPts = VASHYA_PTS[gVash][bVash];

    // 3. तारा (3) — 0-आधारित अंतर; शुभ: 0,1,3,5,7,8 (जन्म, सम्पत्, क्षेम, साधक, मित्र, अतिमित्र)
    // अशुभ: 2,4,6 (विपत्, प्रत्यरि, वध)
    function tara(fromNak, toNak) {
      var rem = ((toNak - fromNak + 27) % 27) % 9; // 0=जन्म, 1=सम्पत् ... 8=अतिमित्र
      return { count: rem + 1, rem: rem, good: rem === 0 || rem === 1 || rem === 3 || rem === 5 || rem === 7 || rem === 8 };
    }
    var tBoy = tara(g.nak, b.nak), tGirl = tara(b.nak, g.nak); // वधू से वर, वर से वधू
    var taraPts = (tBoy.good && tGirl.good) ? 3 : ((tBoy.good || tGirl.good) ? 1.5 : 0);

    // 4. योनि (4) — पंक्ति वर, स्तम्भ वधू
    var bY = NAK_YONI[b.nak], gY = NAK_YONI[g.nak];
    var yoniPts = YONI_PTS[bY][gY];

    // 5. ग्रह मैत्री (5) — चन्द्र राशि स्वामियों की तालिका
    var bL = RASHI_LORD[b.rashi], gL = RASHI_LORD[g.rashi];
    var maitriPts = MAITRI_PTS[bL][gL];
    var maitriKind = maitriPts >= 5 ? 'friends' : maitriPts >= 4 ? 'friendNeutral' : maitriPts >= 3 ? 'neutral' : maitriPts >= 1 ? 'mixed' : maitriPts > 0 ? 'neutralEnemy' : 'enemies';

    // 6. गण (6)
    var bG = NAK_GANA[b.nak], gG = NAK_GANA[g.nak];
    var ganaPts = GANA_PTS[bG][gG];

    // 7. भकूट (7)
    var bRel = ((g.rashi - b.rashi + 12) % 12) + 1;
    var gRel = ((b.rashi - g.rashi + 12) % 12) + 1;
    var bhakDosha = null;
    if (bRel === 2 || bRel === 12 || gRel === 2 || gRel === 12) bhakDosha = '2-12';
    else if (bRel === 5 || bRel === 9 || gRel === 5 || gRel === 9) bhakDosha = '5-9';
    else if (bRel === 6 || bRel === 8 || gRel === 6 || gRel === 8) bhakDosha = '6-8';
    var bhakPts = bhakDosha ? 0 : 7;

    // 8. नाड़ी (8)
    var bN = NAK_NADI[b.nak], gN = NAK_NADI[g.nak];
    var nadiPts = bN === gN ? 0 : 8;

    var kootas = [
      { key: 'varna', points: varnaPts, max: 1, boy: VARNA_KEYS[bV], girl: VARNA_KEYS[gV] },
      { key: 'vashya', points: vashPts, max: 2, boy: VASHYA_KEYS[bVash], girl: VASHYA_KEYS[gVash] },
      { key: 'tara', points: taraPts, max: 3, boy: tBoy.count, girl: tGirl.count, boyGood: tBoy.good, girlGood: tGirl.good },
      { key: 'yoni', points: yoniPts, max: 4, boy: YONI_KEYS[bY], girl: YONI_KEYS[gY] },
      { key: 'maitri', points: maitriPts, max: 5, boy: LORD_KEYS[bL], girl: LORD_KEYS[gL], kind: maitriKind },
      { key: 'gana', points: ganaPts, max: 6, boy: GANA_KEYS[bG], girl: GANA_KEYS[gG] },
      { key: 'bhakoot', points: bhakPts, max: 7, boy: b.rashi, girl: g.rashi, dosha: bhakDosha },
      { key: 'nadi', points: nadiPts, max: 8, boy: NADI_KEYS[bN], girl: NADI_KEYS[gN], dosha: bN === gN }
    ];
    var total = 0;
    kootas.forEach(function (k) { total += k.points; });
    total = Math.round(total * 2) / 2;
    return {
      total: total, max: 36,
      percent: Math.round(total / 36 * 100),
      verdict: total >= 32 ? 'excellent' : total >= 25 ? 'good' : total >= 18 ? 'average' : 'poor',
      kootas: kootas
    };
  }

  /* ================= साढ़े साती / ढैया ================= */
  function sadeSati(moonRashi, jd) {
    var sat = A.planetSidereal('saturn', jd);
    if (sat === null) return null;
    var satRashi = Math.floor(sat / 30);
    var rel = ((satRashi - moonRashi + 12) % 12) + 1;
    var phase = 'none';
    if (rel === 12) phase = 'rising';
    else if (rel === 1) phase = 'peak';
    else if (rel === 2) phase = 'setting';
    else if (rel === 4) phase = 'dhaiya1';
    else if (rel === 8) phase = 'dhaiya2';
    return { saturnRashi: satRashi, rel: rel, phase: phase, saturnLon: sat };
  }

  function jdToDate(jd) { return new Date((jd - 2440587.5) * 86400000); }

  // शनि का राशि-परिवर्तन (गोचर) कालक्रम — 5 दिन के स्टेप + सटीक सीमा
  function saturnIngresses(fromYear, toYear) {
    var startJd = 2440587.5 + Date.UTC(fromYear, 0, 1) / 86400000;
    var endJd = 2440587.5 + Date.UTC(toYear, 0, 1) / 86400000;
    var step = 5;
    var prev = A.planetSidereal('saturn', startJd);
    var prevR = Math.floor(prev / 30);
    var out = [{ jd: startJd, rashi: prevR, date: jdToDate(startJd) }];
    for (var t = startJd + step; t <= endJd + step; t += step) {
      var r = Math.floor(A.planetSidereal('saturn', t) / 30);
      if (r !== prevR) {
        var lo = t - step, hi = t;
        for (var k = 0; k < 24; k++) {
          var mid = (lo + hi) / 2;
          if (Math.floor(A.planetSidereal('saturn', mid) / 30) === prevR) lo = mid; else hi = mid;
        }
        prevR = Math.floor(A.planetSidereal('saturn', hi) / 30);
        out.push({ jd: hi, rashi: prevR, date: jdToDate(hi) });
      }
    }
    return out;
  }

  // किसी चन्द्र राशि के लिए साढ़े साती व ढैया की साफ़ अवधियाँ
  // (शनि के वक्री होकर पिछली राशि में लौटने से बने छोटे अंतराल जोड़ दिए जाते हैं)
  function sadeSatiPlan(moonRashi, timeline) {
    var rising = (moonRashi + 11) % 12, peak = moonRashi, setting = (moonRashi + 1) % 12;
    var d1 = (moonRashi + 3) % 12, d2 = (moonRashi + 7) % 12;
    var segs = [];
    for (var i = 0; i < timeline.length - 1; i++) {
      var ev = timeline[i], nextJd = timeline[i + 1].jd;
      var cat = null, phase = null;
      if (ev.rashi === rising) { cat = 'ss'; phase = 'rising'; }
      else if (ev.rashi === peak) { cat = 'ss'; phase = 'peak'; }
      else if (ev.rashi === setting) { cat = 'ss'; phase = 'setting'; }
      else if (ev.rashi === d1) { cat = 'dhaiya1'; phase = 'dhaiya1'; }
      else if (ev.rashi === d2) { cat = 'dhaiya2'; phase = 'dhaiya2'; }
      if (cat) segs.push({ cat: cat, phase: phase, startJd: ev.jd, endJd: nextJd });
    }
    var GAP = 400; // दिन – इससे छोटा व्यवधान वक्री-वापसी मानकर जोड़ा जाता है
    var ss = [], dhaiyas = [];
    segs.forEach(function (s) {
      if (s.cat === 'ss') {
        var cur = ss[ss.length - 1];
        if (cur && (s.startJd - cur.endJd) <= GAP) {
          cur.endJd = s.endJd;
          if (s.phase === 'peak' && cur.peakJd === null) cur.peakJd = s.startJd;
          if (s.phase === 'setting' && cur.settingJd === null) cur.settingJd = s.startJd;
        } else {
          ss.push({
            startJd: s.startJd, endJd: s.endJd,
            peakJd: s.phase === 'peak' ? s.startJd : null,
            settingJd: s.phase === 'setting' ? s.startJd : null
          });
        }
      } else {
        var last = dhaiyas[dhaiyas.length - 1];
        if (last && last.phase === s.cat && (s.startJd - last.endJd) <= GAP) {
          last.endJd = s.endJd;
        } else {
          dhaiyas.push({ phase: s.cat, startJd: s.startJd, endJd: s.endJd });
        }
      }
    });
    function finish(o) {
      var out = { startJd: o.startJd, endJd: o.endJd, start: jdToDate(o.startJd), end: jdToDate(o.endJd) };
      if (o.phase) out.phase = o.phase;
      if (o.peakJd === undefined) return out;
      out.peakJd = o.peakJd !== null ? o.peakJd : o.startJd;
      out.settingJd = o.settingJd !== null ? o.settingJd : null;
      out.peakStart = jdToDate(out.peakJd);
      out.settingStart = out.settingJd !== null ? jdToDate(out.settingJd) : null;
      return out;
    }
    return { moonRashi: moonRashi, sadeSati: ss.map(finish), dhaiyas: dhaiyas.map(finish) };
  }

  /* ================= अंक ज्योतिष ================= */
  function digitalRoot(n) {
    n = Math.abs(Math.trunc(Number(n) || 0));
    return n === 0 ? 0 : 1 + (n - 1) % 9;
  }
  function numerology(input) {
    var y = +input.year, m = +input.month, d = +input.day;
    var mulank = digitalRoot(d);
    var bhagyank = digitalRoot(d + m + y);
    var counts = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    (String(d) + String(m) + String(y)).split('').forEach(function (ch) { counts[+ch]++; });
    var letters = String(input.name || '').toUpperCase().match(/[A-Z]/g) || [];
    var namank = null, nameSum = 0;
    if (letters.length) {
      letters.forEach(function (ch) { nameSum += ((ch.charCodeAt(0) - 65) % 9) + 1; });
      namank = digitalRoot(nameSum);
    }
    return { mulank: mulank, bhagyank: bhagyank, namank: namank, nameSum: nameSum, counts: counts };
  }

  return {
    YOGA_NAMES: YOGA_NAMES,
    KARANA_NAMES: KARANA_NAMES,
    CHOGHADIYA_KEYS: CHOGHADIYA_KEYS,
    VARNA_KEYS: VARNA_KEYS,
    VASHYA_KEYS: VASHYA_KEYS,
    YONI_KEYS: YONI_KEYS,
    GANA_KEYS: GANA_KEYS,
    NADI_KEYS: NADI_KEYS,
    LORD_KEYS: LORD_KEYS,
    YONI_PTS: YONI_PTS,
    GANA_PTS: GANA_PTS,
    sunTimes: sunTimes,
    fmtHM: fmtHM,
    panchang: panchang,
    ashtakoot: ashtakoot,
    sadeSati: sadeSati,
    saturnIngresses: saturnIngresses,
    sadeSatiPlan: sadeSatiPlan,
    numerology: numerology,
    digitalRoot: digitalRoot
  };
});
