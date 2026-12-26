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
    var start = Date.UTC(y, 0, 1);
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

  /* ================= KP पद्धति (कृष्णमूर्ति पद्धति) ================= */
  var KP_AYAN_DIFF = 5.8111 / 60;
  var KP_EPS = 23.4392911 * RAD;
  var KP_SEQ = ['ketu', 'venus', 'sun', 'moon', 'mars', 'rahu', 'jupiter', 'saturn', 'mercury'];
  var KP_YEARS = { ketu: 7, venus: 20, sun: 6, moon: 10, mars: 7, rahu: 18, jupiter: 16, saturn: 19, mercury: 17 };
  var KP_PLANETS = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu', 'ketu'];
  var KP_RASHI_LORD = ['mars', 'venus', 'mercury', 'moon', 'sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'saturn', 'jupiter'];
  var KP_DAY_LORD = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'];
  var KP_NAK_LEN = 360 / 27;

  function kpSettings(opts) {
    opts = opts || {};
    return {
      calculationRevision: 'kp-conventions-2026-12-23-r2',
      ayanamsaMode: opts.ayanamsaMode === 'old' || opts.ayanamsaMode === 'straight' ? opts.ayanamsaMode : 'newcomb',
      nodeMode: opts.nodeMode === 'true' ? 'true' : 'mean'
    };
  }

  function kpAyanamsa(jd, mode) {
    if (mode === 'straight') {
      // KP Straight Line (1900.0 epoch ~22°22′27″ + 50.2388475″/year)
      var yrs1900 = (jd - 2415020.0) / 365.2421988;
      return 22.3741667 + yrs1900 * (50.2388475 / 3600);
    }
    if (mode === 'old') return A.ayanamsa(jd) - KP_AYAN_DIFF - 0.0155;
    var yearsFromEpoch = (jd - 2451545.0) / 365.25;
    return 23.760544965978113 + yearsFromEpoch * (50.29474398021602 / 3600);
  }

  // True Lunar Node (Meeus osculating periodic correction over Mean Node)
  function kpTrueNodeTropical(jd) {
    var T = (jd - 2451545.0) / 36525.0;
    var mean = norm360(125.0445479 - 1934.1362891 * T + 0.0020754 * T * T);
    var D = norm360(297.8501921 + 445267.1114034 * T) * RAD;
    var M = norm360(357.5291092 + 35999.0502909 * T) * RAD;
    var Mp = norm360(134.9633964 + 477198.8675055 * T) * RAD;
    var F = norm360(93.2720950 + 483202.0175233 * T) * RAD;
    var corr = -1.4979 * Math.sin(2 * (D - F))
      - 0.1500 * Math.sin(M)
      - 0.1226 * Math.sin(2 * D)
      + 0.1176 * Math.sin(2 * F)
      - 0.0801 * Math.sin(2 * (Mp - F));
    return norm360(mean + corr);
  }

  // Major Western/KP Aspects (0°, 60°, 90°, 120°, 180°) with orb
  var KP_ASPECT_DEF = [
    { angle: 0, name: 'Conjunction', orb: 6 },
    { angle: 60, name: 'Sextile', orb: 4 },
    { angle: 90, name: 'Square', orb: 5 },
    { angle: 120, name: 'Trine', orb: 5 },
    { angle: 180, name: 'Opposition', orb: 6 }
  ];
  function kpAspectBetween(lonA, lonB) {
    var diff = Math.abs(norm360(lonA - lonB));
    if (diff > 180) diff = 360 - diff;
    for (var i = 0; i < KP_ASPECT_DEF.length; i++) {
      var def = KP_ASPECT_DEF[i];
      var orb = Math.abs(diff - def.angle);
      if (orb <= def.orb) return { angle: def.angle, name: def.name, orb: Number(orb.toFixed(2)) };
    }
    return null;
  }

  // Divisional charts: D9 Navamsa (Marriage) & D10 Dasamsa (Career)
  function kpNavamsaSign(lon) {
    var sign = Math.floor(norm360(lon) / 30);
    var part = Math.min(8, Math.floor((norm360(lon) % 30) / (30 / 9)));
    var elem = sign % 4; // 0 fire, 1 earth, 2 air, 3 water
    var start = [0, 9, 6, 3][elem];
    return (start + part) % 12;
  }
  function kpDasamsaSign(lon) {
    var sign = Math.floor(norm360(lon) / 30);
    var part = Math.min(9, Math.floor((norm360(lon) % 30) / 3));
    var isEven = (sign % 2) === 1;
    var start = isEven ? (sign + 8) % 12 : sign;
    return (start + part) % 12;
  }
  function kpBuildDivisional(planets, ascLon) {
    var d9Asc = kpNavamsaSign(ascLon), d10Asc = kpDasamsaSign(ascLon);
    return {
      d9: {
        ascSign: d9Asc,
        planets: planets.map(function (p) {
          var s = kpNavamsaSign(p.lon);
          return { key: p.key, sign: s, signLord: KP_RASHI_LORD[s], house: ((s - d9Asc + 12) % 12) + 1 };
        })
      },
      d10: {
        ascSign: d10Asc,
        planets: planets.map(function (p) {
          var s = kpDasamsaSign(p.lon);
          return { key: p.key, sign: s, signLord: KP_RASHI_LORD[s], house: ((s - d10Asc + 12) % 12) + 1 };
        })
      }
    };
  }

  // किसी निरयन (KP) देशांतर के लिए राशि, नक्षत्र, चरण, नक्षत्र स्वामी, उप स्वामी व उप-उप स्वामी
  function kpLords(lon) {
    lon = norm360(lon);
    var nak = Math.min(26, Math.floor(lon / KP_NAK_LEN));
    var pos = lon - nak * KP_NAK_LEN;
    var starIdx = nak % 9;
    var acc = 0, subK = 0, subStart = 0, subW = 0;
    for (var k = 0; k < 9; k++) {
      var l = KP_SEQ[(starIdx + k) % 9];
      var w = KP_NAK_LEN * KP_YEARS[l] / 120;
      if (pos < acc + w || k === 8) { subK = k; subStart = acc; subW = w; break; }
      acc += w;
    }
    var subIdx = (starIdx + subK) % 9;
    var subPos = pos - subStart;
    var sAcc = 0, ssK = 0;
    for (var s = 0; s < 9; s++) {
      var l2 = KP_SEQ[(subIdx + s) % 9];
      var w2 = subW * KP_YEARS[l2] / 120;
      if (subPos < sAcc + w2 || s === 8) { ssK = s; break; }
      sAcc += w2;
    }
    var rashi = Math.floor(lon / 30);
    return {
      rashi: rashi, degInSign: lon - rashi * 30,
      nakshatra: nak, pada: Math.floor(pos / (KP_NAK_LEN / 4)) + 1,
      starLord: KP_SEQ[starIdx], subLord: KP_SEQ[subIdx], subSubLord: KP_SEQ[(subIdx + ssK) % 9],
      subStart: nak * KP_NAK_LEN + subStart, subEnd: nak * KP_NAK_LEN + subStart + subW
    };
  }

  // RA (डिग्री) → क्रांतिवृत्त देशांतर (तropical)
  function kpRaToLon(raDeg) {
    var a = raDeg * RAD;
    return norm360(Math.atan2(Math.sin(a), Math.cos(a) * Math.cos(KP_EPS)) / RAD);
  }

  function kpAscFromRamc(ramcDeg, lat) {
    var r = ramcDeg * RAD, phi = lat * RAD;
    var y = Math.cos(r);
    var x = -(Math.sin(r) * Math.cos(KP_EPS) + Math.tan(phi) * Math.sin(KP_EPS));
    return norm360(Math.atan2(y, x) / RAD);
  }

  function kpRamcForAsc(ascTrop, lat) {
    function diff(r) {
      return ((kpAscFromRamc(r, lat) - ascTrop + 540) % 360) - 180;
    }
    var lo = 0, hi = 2;
    for (var deg = 0; deg < 360; deg += 2) {
      var d1 = diff(deg), d2 = diff(deg + 2);
      if (d1 <= 0 && d2 >= 0 && (d2 - d1) < 90) { lo = deg; hi = deg + 2; break; }
    }
    for (var i = 0; i < 30; i++) {
      var mid = (lo + hi) / 2;
      if (diff(mid) <= 0) lo = mid; else hi = mid;
    }
    return norm360((lo + hi) / 2);
  }

  function kpPlacidusFromRamc(ramc, lat, asc) {
    if (!isFinite(lat) || Math.abs(lat) > 62) return null;
    var mc = kpRaToLon(ramc);
    var tanPhi = Math.tan(lat * RAD), sinE = Math.sin(KP_EPS);
    var ok = true;
    function cuspAt(initOff, fn) {
      var ra = norm360(ramc + initOff);
      for (var i = 0; i < 40; i++) {
        var lam = kpRaToLon(ra);
        var d = Math.asin(Math.max(-1, Math.min(1, sinE * Math.sin(lam * RAD))));
        var v = tanPhi * Math.tan(d);
        if (!isFinite(v) || v > 0.995 || v < -0.995) { ok = false; return 0; }
        var x = Math.asin(v) / RAD;
        var nra = norm360(ramc + fn(x));
        var diff = Math.abs(norm360(nra - ra + 180) - 180);
        ra = nra;
        if (diff < 1e-8) break;
      }
      return kpRaToLon(ra);
    }
    var c11 = cuspAt(30, function (x) { return (90 + x) / 3; });
    var c12 = cuspAt(60, function (x) { return 2 * (90 + x) / 3; });
    var c2 = cuspAt(120, function (x) { return 120 + 2 * x / 3; });
    var c3 = cuspAt(150, function (x) { return 150 + x / 3; });
    if (!ok) return null;
    return [asc, c2, c3, norm360(mc + 180), norm360(c11 + 180), norm360(c12 + 180),
      norm360(asc + 180), norm360(c2 + 180), norm360(c3 + 180), mc, c11, c12];
  }

  // प्लैसिडस भाव कस्प (tropical, 12) – True Obliquity + Apparent Sidereal Time (GAST)
  function kpPlacidus(jd, lat, lon) {
    if (!isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 62) return null;
    var oldEps = KP_EPS;
    var gast = A.gmst(jd);
    if (A.obliquityTrue && A.nutation) {
      var epsDeg = A.obliquityTrue(jd);
      KP_EPS = epsDeg * RAD;
      gast += A.nutation(jd).dPsi * Math.cos(KP_EPS);
    }
    var ramc = norm360(gast + lon);
    var asc = A.ascendantTropical(jd, lat, lon);
    var cusps = kpPlacidusFromRamc(ramc, lat, asc);
    KP_EPS = oldEps;
    return cusps;
  }

  function kpUtcMs(input) {
    var tz = input.tzOffset == null ? 5.5 : input.tzOffset;
    return Date.UTC(input.year, input.month - 1, input.day, input.hour || 0, input.minute || 0, input.second || 0) - tz * 3600000;
  }

  // साझा KP कुंडली बिल्डर: दिए गए कस्प से ग्रह, भाव-सूचक, Fortuna, Aspects, D9/D10, Node Agents व Gemstone Audit
  function kpBuildChart(jd, ayan, tropCusps, fallback, opts) {
    opts = opts || {};
    var nodeMode = opts.nodeMode === 'true' ? 'true' : 'mean';
    var ayanamsaMode = opts.ayanamsaMode || 'newcomb';
    var d0 = jd - 2451543.5;
    var rahuT = nodeMode === 'true' ? kpTrueNodeTropical(jd) : norm360(125.1228 - 0.0529538083 * d0);
    var trop = {
      sun: A.sunTropical(jd), moon: A.moonTropical(jd),
      mars: A.planetTropical('mars', jd), mercury: A.planetTropical('mercury', jd), jupiter: A.planetTropical('jupiter', jd),
      venus: A.planetTropical('venus', jd), saturn: A.planetTropical('saturn', jd),
      rahu: rahuT, ketu: norm360(rahuT + 180)
    };
    var cusps = tropCusps.map(function (c, i) {
      var L = kpLords(norm360(c - ayan));
      L.house = i + 1; L.lon = norm360(c - ayan); L.signLord = KP_RASHI_LORD[L.rashi];
      return L;
    });
    function houseOf(lon) {
      for (var h = 0; h < 12; h++) {
        var a = cusps[h].lon, b = cusps[(h + 1) % 12].lon;
        var rel = norm360(lon - a), span = norm360(b - a);
        if (rel < span - 1e-9) return h + 1;
      }
      return 12;
    }
    var planets = KP_PLANETS.map(function (key) {
      var lon = norm360(trop[key] - ayan);
      var L = kpLords(lon);
      var spd = (key === 'rahu' || key === 'ketu') ? -0.0529538083 : A.planetSpeed(key, jd);
      L.key = key; L.lon = lon; L.speed = spd; L.retro = spd < 0;
      L.signLord = KP_RASHI_LORD[L.rashi]; L.house = houseOf(lon);
      return L;
    });
    var byKey = {};
    planets.forEach(function (p) { byKey[p.key] = p; });
    function starOf(key) { return byKey[key] ? byKey[key].starLord : null; }
    function uniq(list) { return list.filter(function (x, i) { return x && list.indexOf(x) === i; }); }
    function sortP(list) {
      return list.slice().sort(function (a, b) { return KP_PLANETS.indexOf(a) - KP_PLANETS.indexOf(b); });
    }
    // भाव-सूचक: A) भाव-निवासियों के नक्षत्र स्वामी B) भाव में स्थित ग्रह C) भावेश के नक्षत्र स्वामी D) भावेश
    var sig = cusps.map(function (c, h) {
      var occupants = sortP(planets.filter(function (p) { return p.house === h + 1; }).map(function (p) { return p.key; }));
      var lord = KP_RASHI_LORD[c.rashi];
      return {
        house: h + 1, rashi: c.rashi, lord: lord,
        a: sortP(uniq(occupants.map(starOf))), b: occupants,
        c: uniq([starOf(lord)]), d: [lord]
      };
    });
    function sortNum(list) {
      return uniq(list).sort(function (a, b) { return a - b; });
    }
    var ownedMap = {};
    KP_PLANETS.forEach(function (k) { ownedMap[k] = []; });
    cusps.forEach(function (c) {
      if (ownedMap[c.signLord]) ownedMap[c.signLord].push(c.house);
    });
    var tenantedMap = {};
    KP_PLANETS.forEach(function (k) { tenantedMap[k] = []; });
    planets.forEach(function (p) {
      if (tenantedMap[p.starLord]) tenantedMap[p.starLord].push(p.key);
    });
    // KP Aspects (planet <-> planet and planet -> node / house cusps)
    var aspects = [];
    for (var ai = 0; ai < planets.length; ai++) {
      for (var aj = ai + 1; aj < planets.length; aj++) {
        if ((planets[ai].key === 'rahu' && planets[aj].key === 'ketu') || (planets[ai].key === 'ketu' && planets[aj].key === 'rahu')) continue;
        var asp = kpAspectBetween(planets[ai].lon, planets[aj].lon);
        if (asp) aspects.push({ from: planets[ai].key, to: planets[aj].key, angle: asp.angle, name: asp.name, orb: asp.orb });
      }
    }
    aspects.sort(function (a, b) { return a.orb - b.orb; });
    var nodeAgents = {};
    ['rahu', 'ketu'].forEach(function (nk) {
      var np = byKey[nk];
      var conj = [], aspBy = [];
      planets.forEach(function (other) {
        if (other.key === 'rahu' || other.key === 'ketu') return;
        var diff = Math.abs(norm360(other.lon - np.lon));
        if (diff > 180) diff = 360 - diff;
        if (diff <= 6 && other.house === np.house) conj.push(other.key);
        else {
          var na = kpAspectBetween(other.lon, np.lon);
          if (na) aspBy.push(other.key + '(' + na.angle + '°)');
        }
      });
      nodeAgents[nk] = {
        conjunct: sortP(conj),
        aspectedBy: aspBy,
        signLord: np.signLord,
        starLord: np.starLord
      };
    });

    // Pars Fortuna (Fo): Day (Sun in 7-12) Asc+Moon-Sun | Night (Sun in 1-6) Asc+Sun-Moon
    var sunH = byKey.sun.house;
    var isDay = sunH >= 7 && sunH <= 12;
    var fLon = isDay
      ? norm360(cusps[0].lon + byKey.moon.lon - byKey.sun.lon)
      : norm360(cusps[0].lon + byKey.sun.lon - byKey.moon.lon);
    var fortuna = kpLords(fLon);
    fortuna.lon = fLon;
    fortuna.house = houseOf(fLon);
    fortuna.signLord = KP_RASHI_LORD[fortuna.rashi];
    fortuna.isDayChart = isDay;

    function directHousesOf(key) {
      var pl = byKey[key];
      if (!pl) return [];
      var list = [pl.house].concat(ownedMap[key] || []);
      // राहु/केतु: स्थित भाव + युति (<=6°) + दृष्टि (0/60/90/120/180°) + राशि स्वामी + नक्षत्र स्वामी के प्रतिनिधि भाव
      if (key === 'rahu' || key === 'ketu') {
        var sLord = byKey[pl.signLord];
        if (sLord) list = list.concat([sLord.house], ownedMap[sLord.key] || []);
        var stLord = byKey[pl.starLord];
        if (stLord) list = list.concat([stLord.house], ownedMap[stLord.key] || []);
        planets.forEach(function (other) {
          if (other.key !== key && other.key !== 'rahu' && other.key !== 'ketu') {
            var diff = Math.abs(norm360(other.lon - pl.lon));
            if (diff > 180) diff = 360 - diff;
            if ((diff <= 6 && other.house === pl.house) || kpAspectBetween(other.lon, pl.lon)) {
              list = list.concat([other.house], ownedMap[other.key] || []);
            }
          }
        });
      }
      return sortNum(list);
    }
    var scripts = planets.map(function (p) {
      var own = sortNum(ownedMap[p.key] || []);
      var tenBy = sortP(tenantedMap[p.key] || []);
      var pHouses = directHousesOf(p.key);
      var slHouses = directHousesOf(p.starLord);
      var subHouses = directHousesOf(p.subLord);
      var netHouses = sortNum(pHouses.concat(slHouses, subHouses));
      p.ownedHouses = own;
      p.tenantedBy = tenBy;
      p.tenanted = tenBy.length > 0;
      p.untenanted = !p.tenanted;
      p.script = { planet: pHouses, starLord: slHouses, subLord: subHouses, net: netHouses };
      var subObj = byKey[p.subLord];
      var step4Lord = subObj ? subObj.starLord : null;
      var step4Houses = step4Lord ? directHousesOf(step4Lord) : [];
      // 4-Step Theory (Sunil Gondhalekar) tight-orb (<= 3°20') Rahu/Ketu agency hierarchy
      var fourStepAgency = null;
      if (p.key === 'rahu' || p.key === 'ketu') {
        var conj3 = [], asp3 = [];
        planets.forEach(function (other) {
          if (other.key === 'rahu' || other.key === 'ketu') return;
          var dArc = Math.abs(norm360(other.lon - p.lon));
          if (dArc > 180) dArc = 360 - dArc;
          if (dArc <= 3.3334) conj3.push(other.key);
          else {
            var aspExact = kpAspectBetween(other.lon, p.lon);
            if (aspExact && aspExact.orb <= 3.3334) asp3.push(other.key);
          }
        });
        fourStepAgency = { conjunct: sortP(conj3), aspect: sortP(asp3), starLord: p.starLord, signLord: p.signLord };
      }
      return {
        key: p.key,
        house: p.house,
        owned: own,
        tenantedBy: tenBy,
        tenanted: p.tenanted,
        untenanted: p.untenanted,
        retro: !!p.retro,
        starLord: p.starLord,
        starLordUntenanted: (tenantedMap[p.starLord] || []).length === 0,
        subLord: p.subLord,
        subLordUntenanted: (tenantedMap[p.subLord] || []).length === 0,
        subSubLord: p.subSubLord,
        planetHouses: pHouses,
        starLordHouses: slHouses,
        subLordHouses: subHouses,
        netHouses: netHouses,
        fourStep: {
          step1: pHouses,
          step2: slHouses,
          step3: subHouses,
          step4Lord: step4Lord,
          step4: step4Houses,
          finalNet: sortNum(pHouses.concat(slHouses, subHouses, step4Houses)),
          nodeAgency: fourStepAgency
        }
      };
    });
    var nodes = ['rahu', 'ketu'].map(function (k) {
      var p = byKey[k];
      return { key: k, house: p.house, signLord: p.signLord, starLord: p.starLord, subLord: p.subLord, subSubLord: p.subSubLord };
    });
    var divisional = kpBuildDivisional(planets, cusps[0].lon);
    var gemstoneAudit = kpGemstoneAudit({ cusps: cusps, scripts: scripts });
    var promiseMatrix = kpPromiseMatrix(cusps, scripts);
    return {
      jd: jd, ayanamsa: ayan, ayanamsaMode: ayanamsaMode, nodeMode: nodeMode,
      ayanLahiri: A.ayanamsa(jd), fallback: fallback,
      cusps: cusps, planets: planets, sig: sig, scripts: scripts, nodes: nodes,
      nodeAgents: nodeAgents, fortuna: fortuna, aspects: aspects.slice(0, 18),
      d9: divisional.d9, d10: divisional.d10,
      gemstoneAudit: gemstoneAudit,
      promiseMatrix: promiseMatrix
    };
  }

  // KP + Lagna-Lord Hybrid Gemstone Audit (100% deterministic, zero AI guessing)
  var KP_GEMS = {
    sun:     { stone: 'Ruby (Manikya)', metal: 'Gold / Copper', finger: 'Right Ring Finger (Anamika)', day: 'Sunday' },
    moon:    { stone: 'Pearl (Moti)', metal: 'Silver', finger: 'Right Little Finger (Kanishtha)', day: 'Monday' },
    mars:    { stone: 'Red Coral (Moonga)', metal: 'Gold / Copper', finger: 'Right Ring Finger (Anamika)', day: 'Tuesday' },
    mercury: { stone: 'Emerald (Panna)', metal: 'Gold / Silver', finger: 'Right Little Finger (Kanishtha)', day: 'Wednesday' },
    jupiter: { stone: 'Yellow Sapphire (Pukhraj)', metal: 'Gold / Panchdhatu', finger: 'Right Index Finger (Tarjani)', day: 'Thursday' },
    venus:   { stone: 'Diamond / Opal / White Sapphire', metal: 'Silver / Platinum / Gold', finger: 'Right Ring or Middle Finger', day: 'Friday' },
    saturn:  { stone: 'Blue Sapphire (Neelam)', metal: 'Panchdhatu / Silver', finger: 'Right Middle Finger (Madhyama)', day: 'Saturday', trial: true },
    rahu:    { stone: 'Hessonite (Gomed)', metal: 'Silver / Panchdhatu', finger: 'Right Middle Finger (Madhyama)', day: 'Saturday', trial: true },
    ketu:    { stone: "Cat's Eye (Lehsuniya)", metal: 'Silver / Panchdhatu', finger: 'Right Little or Middle Finger', day: 'Tuesday / Thursday', trial: true }
  };
  function kpGemstoneAudit(chart) {
    var cusps = chart && chart.cusps || [];
    var scripts = chart && chart.scripts || [];
    if (cusps.length < 12 || !scripts.length) return null;
    var lagnaLord = cusps[0].signLord;
    var panchamLord = cusps[4].signLord;
    var bhagyaLord = cusps[8].signLord;
    var elevLord = cusps[10].signLord;
    var POS_SET = { 1: 1, 2: 1, 4: 1, 5: 1, 7: 1, 9: 1, 10: 1, 11: 1 };
    function scoreHouses(list, wPos, w8, w12, w6) {
      var pts = 0;
      (list || []).forEach(function (h) {
        if (POS_SET[h]) pts += (h === 11 ? wPos + 2 : wPos);
        if (h === 8) pts -= w8;
        else if (h === 12) pts -= w12;
        else if (h === 6) pts -= w6;
      });
      return pts;
    }
    var KP_PURE_FAV = { 2: 1, 5: 1, 6: 1, 9: 1, 10: 1, 11: 1 };
    var KP_PURE_MAL = { 8: 1, 12: 1 };
    function kpPureCalc(sc) {
      var seenFav = {}, seenMal = {};
      (sc.starLordHouses || []).concat(sc.subLordHouses || []).forEach(function (h) {
        if (KP_PURE_FAV[h]) seenFav[h] = 1;
        if (KP_PURE_MAL[h]) seenMal[h] = 1;
      });
      var fav = Object.keys(seenFav).map(Number).sort(function (a, b) { return a - b; });
      var mal = Object.keys(seenMal).map(Number).sort(function (a, b) { return a - b; });
      var score = fav.length - mal.length;
      var isNode = (sc.key === 'rahu' || sc.key === 'ketu');
      var advice = score < 0 ? 'Avoid' : (mal.length ? 'Judge carefully' : 'Recommend');
      var diffReason = '';
      if (isNode && score > 0) diffReason = 'KP Star/Sub count ignores shadow-node nature & planet-level H8/agent houses';
      else if (mal.length && score > 0) diffReason = 'Touches H' + mal.join('/') + ' at Star/Sub level (trial & caution needed)';
      else if (isNode) diffReason = 'Shadow planet (Rahu/Ketu) — pacify via mantra/daan rather than wearing stone';
      else if (sc.tenantedBy && sc.tenantedBy.length) diffReason = 'Tenanted planet — results shift toward tenant(s)';
      return { score: score, fav: fav, mal: mal, advice: advice, diffReason: diffReason };
    }
    var rankings = scripts.map(function (sc) {
      var k = sc.key;
      var kpPure = kpPureCalc(sc);
      var role = 'Other';
      var pillarBonus = 0;
      if (k === lagnaLord) { role = 'Lagna Lord (1st)'; pillarBonus += 40; }
      if (k === bhagyaLord) { role = role === 'Other' ? 'Bhagya Lord (9th)' : role + ' + 9th'; pillarBonus += 32; }
      if (k === panchamLord) { role = role === 'Other' ? 'Trikona Lord (5th)' : role + ' + 5th'; pillarBonus += 26; }
      if (k === elevLord && pillarBonus === 0) { role = 'Labh Lord (11th)'; pillarBonus += 12; }

      var pScore = scoreHouses(sc.planetHouses, sc.untenanted ? 4 : 2, sc.untenanted ? 8 : 5, 4, 1);
      var slScore = scoreHouses(sc.starLordHouses, 3, 9, 5, 1);
      var subScore = scoreHouses(sc.subLordHouses, 5, 12, 7, 1);
      var has8Sub = sc.subLordHouses.indexOf(8) !== -1;
      var has8Star = sc.starLordHouses.indexOf(8) !== -1;
      var has8Self = sc.planetHouses.indexOf(8) !== -1;
      var has12Sub = sc.subLordHouses.indexOf(12) !== -1;
      var untenBonus = (sc.untenanted && !has8Sub && !has12Sub) ? 8 : 0;
      var retroAdj = sc.retro ? -3 : 0;
      var isNode = (k === 'rahu' || k === 'ketu');
      var nodeAdj = isNode ? -25 : 0;
      var total = pillarBonus + pScore + slScore + subScore + untenBonus + retroAdj + nodeAdj;

      var isPillar = (k === lagnaLord || k === bhagyaLord || k === panchamLord);
      var hasHeavy8 = has8Sub || (has8Self && has8Star);
      var verdict;
      if (!isNode && isPillar && !hasHeavy8) verdict = 'Highly Recommended';
      else if (!isNode && isPillar && hasHeavy8) verdict = 'Recommended (With Caution — 3-Day Trial)';
      else if (!isNode && !has8Sub && !has8Star && total >= 16) verdict = 'Safe Alternative';
      else if (total >= 8 && !has8Sub) verdict = 'Neutral / Optional';
      else verdict = 'Avoid — Pacify Only';

      var g = KP_GEMS[k] || {};
      return {
        planet: k,
        stone: g.stone || '',
        metal: g.metal || '',
        finger: g.finger || '',
        day: g.day || '',
        trialRequired: Boolean(g.trial || hasHeavy8),
        role: role,
        score: total,
        tenancy: sc.untenanted ? 'Untenanted' : 'Tenanted by ' + sc.tenantedBy.join(', '),
        has8: { planet: has8Self, starLord: has8Star, subLord: has8Sub },
        verdict: verdict,
        kpPureScore: kpPure.score,
        kpPureFav: kpPure.fav,
        kpPureMal: kpPure.mal,
        kpPureAdvice: kpPure.advice,
        kpPureDiffReason: kpPure.diffReason,
        script: {
          planet: sc.planetHouses,
          starLord: sc.starLordHouses,
          subLord: sc.subLordHouses
        }
      };
    });
    rankings.sort(function (a, b) { return b.score - a.score; });
    var topPick = rankings.filter(function (r) { return r.planet !== 'rahu' && r.planet !== 'ketu'; })[0] || rankings[0];
    var lagnaStone = rankings.filter(function (r) { return r.planet === lagnaLord; })[0] || topPick;
    var safeList = rankings.filter(function (r) {
      return r.planet !== topPick.planet && (r.verdict === 'Highly Recommended' || r.verdict === 'Safe Alternative');
    }).slice(0, 2);
    var avoidList = rankings.filter(function (r) { return r.verdict === 'Avoid — Pacify Only'; });

    // Question-specific dynamic gemstone ranking (Career / Marriage / Wealth / Health)
    var GOAL_SETS = {
      career:   { good: { 2: 1, 6: 1, 10: 1, 11: 1 }, bad: { 5: 1, 8: 1, 9: 1, 12: 1 }, keyHouse: 10 },
      marriage: { good: { 2: 1, 7: 1, 11: 1 }, bad: { 1: 1, 6: 1, 10: 1, 12: 1 }, keyHouse: 7 },
      wealth:   { good: { 2: 1, 6: 1, 11: 1 }, bad: { 5: 1, 8: 1, 12: 1 }, keyHouse: 2 },
      health:   { good: { 1: 1, 5: 1, 11: 1 }, bad: { 6: 1, 8: 1, 12: 1 }, keyHouse: 1 }
    };
    var byGoal = {};
    Object.keys(GOAL_SETS).forEach(function (gk) {
      var gs = GOAL_SETS[gk];
      var csl = cusps[gs.keyHouse - 1] && cusps[gs.keyHouse - 1].subLord;
      var scored = scripts.filter(function (s) { return s.key !== 'rahu' && s.key !== 'ketu'; }).map(function (sc) {
        var pts = 0;
        if (sc.key === csl) pts += 18;
        if (sc.untenanted) pts += 6;
        function evalH(arr, wG, wB) {
          (arr || []).forEach(function (h) {
            if (gs.good[h]) pts += (h === 11 ? wG + 2 : wG);
            if (gs.bad[h]) pts -= wB;
          });
        }
        evalH(sc.planetHouses, sc.untenanted ? 5 : 3, sc.untenanted ? 5 : 3);
        evalH(sc.starLordHouses, 5, 4);
        evalH(sc.subLordHouses, 7, 6);
        if (sc.retro) pts -= 2;
        return { planet: sc.key, stone: (KP_GEMS[sc.key] || {}).stone || '', score: pts, tenancy: sc.untenanted ? 'Untenanted' : 'Tenanted' };
      }).sort(function (a, b) { return b.score - a.score; });
      byGoal[gk] = {
        topPick: scored[0],
        avoid: scored.filter(function (x) { return x.score < 0; }).map(function (x) { return x.planet; })
      };
    });

    return {
      method: 'KP + Lagna-Lord Hybrid (1st/5th/9th Pillar + 3-Level Script + Tenancy)',
      pillars: { lagnaLord: lagnaLord, panchamLord: panchamLord, bhagyaLord: bhagyaLord, elevLord: elevLord },
      topPick: topPick,
      lagnaStone: lagnaStone,
      safeAlternatives: safeList,
      avoid: avoidList,
      byGoal: byGoal,
      rankings: rankings
    };
  }

  // Deterministic Life-Area KP Promise Matrix (9 core domains)
  var KP_EVENT_RULES = {
    marriage:   { cusp: 7,  support: [2, 7, 11],     oppose: [1, 6, 10, 12] },
    job:        { cusp: 6,  support: [2, 6, 10, 11], oppose: [5, 8, 9, 12] },
    business:   { cusp: 7,  support: [2, 7, 10, 11], oppose: [5, 8, 12] },
    wealth:     { cusp: 2,  support: [2, 6, 11],     oppose: [5, 8, 12] },
    property:   { cusp: 4,  support: [4, 11, 12],    oppose: [3, 6, 8] },
    foreign:    { cusp: 12, support: [3, 9, 12],     oppose: [2, 4, 11] },
    children:   { cusp: 5,  support: [2, 5, 11],     oppose: [1, 4, 10] },
    health:     { cusp: 1,  support: [1, 5, 11],     oppose: [6, 8, 12] },
    litigation: { cusp: 6,  support: [6, 11],        oppose: [5, 8, 12] }
  };

  function kpPromiseMatrix(cusps, scripts) {
    var byP = {};
    (scripts || []).forEach(function (s) { byP[s.key] = s; });
    var out = {};
    Object.keys(KP_EVENT_RULES).forEach(function (area) {
      var rule = KP_EVENT_RULES[area];
      var cuspObj = cusps[rule.cusp - 1];
      if (!cuspObj) return;
      var sc = byP[cuspObj.subLord];
      var supSet = {}, oppSet = {};
      rule.support.forEach(function (h) { supSet[h] = 1; });
      rule.oppose.forEach(function (h) { oppSet[h] = 1; });
      var supHits = [], oppHits = [];
      function addH(arr, w) {
        var pts = 0;
        (arr || []).forEach(function (h) {
          if (supSet[h]) {
            pts += (h === 11 ? w + 2 : w);
            if (supHits.indexOf(h) === -1) supHits.push(h);
          }
          if (oppSet[h]) {
            pts -= (h === 12 ? w : Math.max(1, w - 1));
            if (oppHits.indexOf(h) === -1) oppHits.push(h);
          }
        });
        return pts;
      }
      var score = 0;
      if (sc) {
        score += addH(sc.planetHouses, sc.untenanted ? 6 : 4);
        score += addH(sc.starLordHouses, 6);
        score += addH(sc.subLordHouses, 8);
        if (sc.untenanted && supHits.length > oppHits.length) score += 4;
        if (sc.retro) score -= 3;
      }
      supHits.sort(function (a, b) { return a - b; });
      oppHits.sort(function (a, b) { return a - b; });
      var verdict = score >= 14 ? (sc && sc.retro ? 'Yes with Delay' : 'Strong Yes')
        : score >= 5 ? (sc && sc.retro ? 'Yes with Delay' : 'Moderate / Conditional')
        : score >= -4 ? 'Mixed / Conditional'
        : 'Weak / Challenging';
      out[area] = {
        cusp: rule.cusp,
        subLord: cuspObj.subLord,
        starLord: sc ? sc.starLord : cuspObj.starLord,
        tenancy: sc ? (sc.untenanted ? 'Untenanted' : 'Tenanted') : 'Unknown',
        retro: sc ? !!sc.retro : false,
        supportHits: supHits,
        opposeHits: oppHits,
        score: score,
        verdict: verdict
      };
    });
    return out;
  }

  // Real-time Gochar (Transit) mapped onto natal Placidus cusps + DBA × Transit Triple Lock
  function kpLiveTransit(natalChart, nowMs, dasha, opts) {
    opts = opts || {};
    var ts = nowMs == null ? Date.now() : nowMs;
    var nodeMode = opts.nodeMode === 'true' ? 'true' : (natalChart.nodeMode || 'mean');
    var ayanMode = opts.ayanamsaMode || natalChart.ayanamsaMode || 'newcomb';
    var jd = A.toJulian(new Date(ts));
    var ayan = kpAyanamsa(jd, ayanMode);
    var d0 = jd - 2451543.5;
    var rahuT = nodeMode === 'true' ? kpTrueNodeTropical(jd) : norm360(125.1228 - 0.0529538083 * d0);
    var cusps = natalChart.cusps;
    function houseOf(lon) {
      for (var h = 0; h < 12; h++) {
        var a = cusps[h].lon, b = cusps[(h + 1) % 12].lon;
        var span = norm360(b - a), off = norm360(lon - a);
        if (off < span) return h + 1;
      }
      return 1;
    }
    var dbaSet = {};
    if (dasha) {
      if (dasha.currentMaha) dbaSet[dasha.currentMaha.lord] = 'MD';
      if (dasha.currentBhukti) dbaSet[dasha.currentBhukti.lord] = dbaSet[dasha.currentBhukti.lord] ? dbaSet[dasha.currentBhukti.lord] + '+AD' : 'AD';
      if (dasha.currentAntara) dbaSet[dasha.currentAntara.lord] = dbaSet[dasha.currentAntara.lord] ? dbaSet[dasha.currentAntara.lord] + '+PD' : 'PD';
    }
    var planets = KP_PLANETS.map(function (key) {
      var trop = key === 'rahu' ? rahuT : (key === 'ketu' ? norm360(rahuT + 180) : A.planetTropical(key, jd));
      var lon = norm360(trop - ayan);
      var l = kpLords(lon);
      var spd = (key === 'rahu' || key === 'ketu') ? -0.05295 : A.planetSpeed(key, jd);
      return {
        key: key,
        lon: lon,
        rashi: l.rashi,
        signLord: KP_RASHI_LORD[l.rashi],
        starLord: l.starLord,
        subLord: l.subLord,
        subSubLord: l.subSubLord,
        natalHouse: houseOf(lon),
        retro: spd < 0
      };
    });
    var tripleLocks = [];
    planets.forEach(function (tp) {
      var tags = [];
      if (dbaSet[tp.signLord]) tags.push('signLord=' + tp.signLord + '[' + dbaSet[tp.signLord] + ']');
      if (dbaSet[tp.starLord]) tags.push('starLord=' + tp.starLord + '[' + dbaSet[tp.starLord] + ']');
      if (dbaSet[tp.subLord]) tags.push('subLord=' + tp.subLord + '[' + dbaSet[tp.subLord] + ']');
      if (tags.length >= 2) {
        tripleLocks.push({ planet: tp.key, natalHouse: tp.natalHouse, match: tags.join(', ') });
      }
    });
    return {
      asOf: kpIsoDateTime(ts) + ' IST',
      planets: planets,
      tripleLocks: tripleLocks
    };
  }

  // Event-Based BTR: scans ±rangeMin minutes using a real past life event date + type
  function kpEventBtr(input, eventDateStr, eventType, rangeMin, targetRpList, opts) {
    opts = opts || {};
    var rule = KP_EVENT_RULES[eventType];
    if (!rule || !eventDateStr) return [];
    var parts = String(eventDateStr).split('-');
    if (parts.length !== 3) return [];
    var eMs = Date.UTC(+parts[0], +parts[1] - 1, +parts[2], 6, 30); // midday IST
    if (!isFinite(eMs)) return [];
    var span = Math.max(2, Math.min(20, Math.floor(rangeMin || 15)));
    var baseMs = kpUtcMs(input);
    var rpSet = {};
    (targetRpList || []).forEach(function (k) { rpSet[String(k).toLowerCase()] = true; });
    var supSet = {}, oppSet = {};
    rule.support.forEach(function (h) { supSet[h] = 1; });
    rule.oppose.forEach(function (h) { oppSet[h] = 1; });

    function scoreHouses(arr) {
      var s = 0;
      (arr || []).forEach(function (h) {
        if (supSet[h]) s += (h === 11 ? 3 : 2);
        if (oppSet[h]) s -= 1;
      });
      return s;
    }

    var windows = [];
    for (var m = -span; m <= span; m++) {
      var ms = baseMs + m * 60000;
      var d = new Date(ms);
      var tz = input.tzOffset == null ? 5.5 : input.tzOffset;
      var loc = new Date(ms + tz * 3600000);
      var shifted = {
        year: loc.getUTCFullYear(), month: loc.getUTCMonth() + 1, day: loc.getUTCDate(),
        hour: loc.getUTCHours(), minute: loc.getUTCMinutes(), second: loc.getUTCSeconds(),
        tzOffset: tz, lat: input.lat, lon: input.lon
      };
      var ch = kpChart(shifted, opts);
      var cusp = ch.cusps[rule.cusp - 1];
      var byP = {};
      ch.scripts.forEach(function (s) { byP[s.key] = s; });
      var moon = ch.planets.filter(function (p) { return p.key === 'moon'; })[0];
      var eDasha = kpDasha(moon.lon, ms, eMs);
      var cslSc = byP[cusp.subLord];
      var mdSc = byP[eDasha.currentMaha.lord];
      var bhSc = byP[eDasha.currentBhukti.lord];
      var anSc = byP[eDasha.currentAntara.lord];
      var ascSignL = KP_RASHI_LORD[ch.cusps[0].rashi];
      var rpMatches = (rpSet[ascSignL] ? 1 : 0) + (rpSet[ch.cusps[0].starLord] ? 1 : 0) + (rpSet[ch.cusps[0].subLord] ? 1 : 0);

      var eventScore = rpMatches * 2
        + (cslSc ? scoreHouses(cslSc.netHouses) : 0)
        + (mdSc ? Math.round(scoreHouses(mdSc.netHouses) * 0.5) : 0)
        + (bhSc ? scoreHouses(bhSc.netHouses) : 0)
        + (anSc ? scoreHouses(anSc.netHouses) : 0);
      var sig = [ch.cusps[0].subLord, cusp.subLord, eDasha.currentMaha.lord, eDasha.currentBhukti.lord, eDasha.currentAntara.lord].join('|');
      var prev = windows[windows.length - 1];
      if (prev && prev._sig === sig) {
        prev.toOffsetMin = m;
        prev.toTime = kpIsoDateTime(ms).slice(11);
        if (eventScore > prev.score) prev.score = eventScore;
      } else {
        windows.push({
          _sig: sig,
          fromOffsetMin: m,
          toOffsetMin: m,
          fromTime: kpIsoDateTime(ms).slice(11),
          toTime: kpIsoDateTime(ms).slice(11),
          ascSubLord: ch.cusps[0].subLord,
          cuspSubLord: cusp.subLord,
          eventDba: eDasha.currentMaha.lord + '/' + eDasha.currentBhukti.lord + '/' + eDasha.currentAntara.lord,
          rpMatches: rpMatches,
          score: eventScore
        });
      }
    }
    return windows
      .sort(function (a, b) { return b.score - a.score; })
      .slice(0, 5)
      .map(function (w) { delete w._sig; return w; });
  }

  // पूरी KP कुंडली: ग्रह, भाव कस्प (प्लैसिडस), भाव-सूचक, नोड प्रतिनिधित्व, Fortuna, Aspects, D9/D10
  function kpChart(input, opts) {
    opts = kpSettings(opts);
    var jd = A.toJulian(new Date(kpUtcMs(input)));
    var ayan = kpAyanamsa(jd, opts.ayanamsaMode);
    var tropCusps = kpPlacidus(jd, input.lat, input.lon);
    var fallback = false;
    if (!tropCusps) {
      fallback = true;
      var ascT = A.ascendantTropical(jd, input.lat, input.lon);
      tropCusps = [];
      for (var q = 0; q < 12; q++) tropCusps.push(norm360(ascT + q * 30));
    }
    return kpBuildChart(jd, ayan, tropCusps, fallback, opts);
  }

  function kpTimeSensitivity(input, opts, targetMs) {
    var birthMs = kpUtcMs(input);
    if (!isFinite(birthMs) || typeof input.lat !== 'number' || typeof input.lon !== 'number' ||
        !isFinite(input.lat) || !isFinite(input.lon) || Math.abs(input.lat) > 90 || Math.abs(input.lon) > 180) {
      throw new Error('Valid birth instant and coordinates required');
    }
    var now = targetMs == null ? Date.now() : targetMs;
    if (!isFinite(now) || now < birthMs + 15 * 60000) throw new Error('Sensitivity samples must precede target time');
    var offsets = [-15, -10, -5, 0, 5, 10, 15];
    var samples = offsets.map(function (offset) {
      var utcMs = birthMs + offset * 60000;
      var date = new Date(utcMs);
      var chart = kpChart({ year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate(),
        hour: date.getUTCHours(), minute: date.getUTCMinutes(), second: date.getUTCSeconds(),
        tzOffset: 0, lat: input.lat, lon: input.lon }, opts);
      var moon = chart.planets.filter(function (planet) { return planet.key === 'moon'; })[0];
      var dasha = kpDasha(moon.lon, utcMs, now);
      if (!dasha.currentMaha.active) throw new Error('Target outside computed dasha coverage');
      return { chart: chart, moon: moon, dasha: dasha };
    });
    var base = samples[3];
    var fields = ['rashi', 'starLord', 'subLord', 'subSubLord'];
    var cusps = base.chart.cusps.map(function (cusp, index) {
      return { house: cusp.house, changed: fields.filter(function (field) {
        return samples.some(function (sample) { return sample.chart.cusps[index][field] !== cusp[field]; });
      }) };
    }).filter(function (cusp) { return cusp.changed.length; });
    var planetHouses = base.chart.planets.filter(function (planet, index) {
      return samples.some(function (sample) { return sample.chart.planets[index].house !== planet.house; });
    }).map(function (planet) { return planet.key; });
    var moonChanges = fields.filter(function (field) {
      return samples.some(function (sample) { return sample.moon[field] !== base.moon[field]; });
    });
    var dashaChanges = ['currentMaha', 'currentBhukti', 'currentAntara', 'currentSookshma', 'currentPrana'].filter(function (level) {
      return samples.some(function (sample) { return sample.dasha[level].lord !== base.dasha[level].lord; });
    });
    var divisionalChanges = ['d9', 'd10'].filter(function (key) {
      return samples.some(function (sample) { return JSON.stringify(sample.chart[key]) !== JSON.stringify(base.chart[key]); });
    });
    var ranges = ['currentMaha', 'currentBhukti', 'currentAntara'].map(function (level) {
      var periods = samples.map(function (sample) { return sample.dasha[level]; });
      var lords = periods.map(function (period) { return period.lord; });
      return { level: level, lords: lords.filter(function (lord, index) { return lords.indexOf(lord) === index; }),
        earliestStartUtc: new Date(Math.floor(Math.min.apply(null, periods.map(function (period) { return period.startMs; })))).toISOString(),
        latestStartUtc: new Date(Math.ceil(Math.max.apply(null, periods.map(function (period) { return period.startMs; })))).toISOString(),
        earliestEndUtc: new Date(Math.floor(Math.min.apply(null, periods.map(function (period) { return period.endMs; })))).toISOString(),
        latestEndUtc: new Date(Math.ceil(Math.max.apply(null, periods.map(function (period) { return period.endMs; })))).toISOString() };
    });
    return { method: 'sampled-utc-perturbation-v1', scope: 'Sensitivity experiment, not user-reported uncertainty, birth-time rectification or prediction confidence. Unchanged samples do not prove stability between samples.',
      radiusMinutes: 15, sampleOffsetsMinutes: offsets, evaluatedAtUtc: new Date(now).toISOString(),
      settings: { ayanamsaMode: base.chart.ayanamsaMode, nodeMode: base.chart.nodeMode },
      cuspChanges: cusps, planetHouseChanges: planetHouses, moonChanges: moonChanges, dashaLordChanges: dashaChanges,
      divisionalChanges: divisionalChanges, periodBoundaryRanges: ranges,
      houseFallback: samples.some(function (sample) { return sample.chart.fallback; }) };
  }

  // रूलिंग प्लैनेट्स (RP): लग्न + चन्द्र के राशि/नक्षत्र/उप स्वामी, सूर्योदय आधारित वार स्वामी व राहु/केतु सहभागिता
  function kpRuling(input, opts) {
    var utcMs = kpUtcMs(input);
    var jd = A.toJulian(new Date(utcMs));
    var settings = kpSettings(opts);
    var ayan = kpAyanamsa(jd, settings.ayanamsaMode);
    var asc = kpLords(norm360(A.ascendantTropical(jd, input.lat, input.lon) - ayan));
    var moon = kpLords(norm360(A.moonTropical(jd) - ayan));
    var wd = new Date(Date.UTC(input.year, input.month - 1, input.day)).getUTCDay();
    var tz = (input.tzOffset != null && isFinite(input.tzOffset)) ? Number(input.tzOffset) : 0;
    var localHourDec = (Number(input.hour) || 0) + (Number(input.minute) || 0) / 60 + (Number(input.second) || 0) / 3600;
    var sunriseLocal = null, beforeSunrise = false, weekdayBasis = 'midnight-fallback';
    if (isFinite(input.lat) && isFinite(input.lon) && Math.abs(input.lat) < 66) {
      try {
        var st = sunTimes(input.year, input.month, input.day, input.lat, input.lon, tz);
        if (st && isFinite(st.sunrise)) {
          sunriseLocal = fmtHM(st.sunrise);
          weekdayBasis = 'sunrise';
          if (localHourDec < st.sunrise) {
            wd = (wd + 6) % 7;
            beforeSunrise = true;
          }
        }
      } catch (e) {}
    }
    var items = [
      { role: 'ascStar', lord: asc.starLord }, { role: 'ascSub', lord: asc.subLord }, { role: 'ascSign', lord: KP_RASHI_LORD[asc.rashi] },
      { role: 'moonStar', lord: moon.starLord }, { role: 'moonSub', lord: moon.subLord }, { role: 'moonSign', lord: KP_RASHI_LORD[moon.rashi] },
      { role: 'day', lord: KP_DAY_LORD[wd] }
    ];
    var count = {};
    items.forEach(function (it) { count[it.lord] = (count[it.lord] || 0) + 1; });

    // Classical KP node joining: Rahu/Ketu join RPs if their sign lord OR a planet sharing their sign is in core RPs
    var joiningNodes = [];
    try {
      var d0 = jd - 2451545.0;
      var rahuT = settings.nodeMode === 'true' ? kpTrueNodeTropical(jd) : norm360(125.1228 - 0.0529538083 * d0);
      var signOf = { rahu: Math.floor(norm360(rahuT - ayan) / 30), ketu: Math.floor(norm360(rahuT + 180 - ayan) / 30) };
      ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'].forEach(function (pk) {
        var tp = A.planetTropical(pk, jd);
        if (typeof tp === 'number' && isFinite(tp)) signOf[pk] = Math.floor(norm360(tp - ayan) / 30);
      });
      ['rahu', 'ketu'].forEach(function (nk) {
        var nSign = signOf[nk];
        var sLord = KP_RASHI_LORD[nSign];
        var via = [];
        if (count[sLord]) via.push('signLord:' + sLord);
        ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'].forEach(function (pk) {
          if (signOf[pk] === nSign && count[pk]) via.push('conjunct:' + pk);
        });
        if (via.length) joiningNodes.push({ lord: nk, via: via });
      });
    } catch (e) {}

    var list = KP_PLANETS.filter(function (k) { return count[k]; }).map(function (k) { return { lord: k, count: count[k] }; });
    list.sort(function (a, b) { return b.count - a.count || KP_PLANETS.indexOf(a.lord) - KP_PLANETS.indexOf(b.lord); });
    joiningNodes.forEach(function (jn) {
      if (!count[jn.lord]) list.push({ lord: jn.lord, count: 1, agent: true, via: jn.via });
    });
    return {
      items: items, list: list, joiningNodes: joiningNodes,
      weekday: wd, weekdayBasis: weekdayBasis, beforeSunrise: beforeSunrise, sunriseLocal: sunriseLocal,
      asc: asc, moon: moon
    };
  }

  // Classical KP 5-step question rules (original structured table, zero copyrighted prose)
  var KP_QUESTION_RULES = {
    marriage:          { cusp: 7,  fav: [2, 7, 11],    neg: [1, 6, 10],    label: 'Marriage (general / proposal)', note: 'Check family, education, compatibility and health normally regardless of chart outcome.' },
    love_marriage:     { cusp: 7,  fav: [2, 5, 7, 11], neg: [1, 6, 10],    label: 'Love marriage', note: 'If only house 5 shows, romance may feel strong while marriage needs family communication and effort.' },
    reunite:           { cusp: 7,  fav: [2, 7, 11],    neg: [1, 6, 10],    label: 'Reconciliation after separation', note: 'Safety always comes first. If there is violence or threat, seek elders/legal help immediately (India: 112 / women helpline 181).' },
    job:               { cusp: 10, fav: [2, 6, 10, 11], neg: [1, 5, 9],    label: 'Getting a job', note: 'Keep applying and preparing — a chart reflects one attempt, never your lifelong capability.' },
    interview:         { cusp: 10, fav: [2, 6, 10, 11], neg: [1, 5, 9],    label: 'Interview selection', note: 'Judge each specific interview separately; prepare thoroughly even if the tendency looks mixed.' },
    promotion:         { cusp: 10, fav: [2, 6, 10, 11], neg: [1, 5, 9],    label: 'Promotion / salary rise', note: 'Document deliverables and review timing alongside any traditional reading.' },
    business:          { cusp: 10, fav: [2, 7, 10, 11], neg: [5, 8, 12],   label: 'Own business profit', note: 'Not financial advice — validate market demand, cash flow, costs and licenses with a CA.' },
    partnership:       { cusp: 7,  fav: [2, 7, 11],    neg: [1, 6, 10],    label: 'Business partnership', note: 'Always execute a written partnership deed reviewed by a lawyer or CA.' },
    loan:              { cusp: 6,  fav: [2, 6, 11],    neg: [5, 8, 12],    label: 'Loan approval', note: 'Approval differs from repayment capacity — verify EMI affordability and written bank terms.' },
    money_lent:        { cusp: 11, fav: [2, 6, 11],    neg: [5, 8, 12],    label: 'Recovering money lent', note: 'Keep written records/witnesses, communicate calmly, or consult a lawyer for large sums.' },
    buy_property:      { cusp: 4,  fav: [4, 11, 12],   neg: [3, 10],       label: 'Buying a house / plot', note: 'Verify title chain, encumbrance certificate, mutation, approved plan and RERA with a lawyer.' },
    sell_property:     { cusp: 4,  fav: [3, 10, 11],   neg: [4, 12],       label: 'Selling a property', note: 'House 4 flips from favourable (buying) to negating (selling). Confirm valuation and papers legally.' },
    vehicle:           { cusp: 4,  fav: [4, 11],       neg: [3, 10],       label: 'Buying a vehicle', note: 'Compare budget, insurance and financing terms before committing.' },
    child:             { cusp: 5,  fav: [2, 5, 11],    neg: [1, 4, 10],    label: 'Parenthood / child', note: 'Always consult qualified doctors for both partners. Unborn sex determination is strictly illegal (PCPNDT Act).' },
    exam:              { cusp: 9,  fav: [4, 9, 11],    neg: [3, 8, 10],    label: 'Higher studies / exam', note: 'Study and mock practice drive results; never discourage effort or pressure students over a chart.' },
    abroad:            { cusp: 12, fav: [3, 9, 12],    neg: [4],           label: 'Going abroad / travel', note: 'Use only official visa channels and registered agents (e.g. eMigrate for overseas employment).' },
    court_case:        { cusp: 6,  fav: [1, 6, 11],    neg: [5, 7, 12],    label: 'Court / legal dispute', note: 'Not legal advice — follow your lawyer, attend every hearing, and keep documents complete.' },
    lost_item:         { cusp: 11, fav: [2, 6, 11],    neg: [5, 8, 12],    label: 'Finding a lost item', note: 'File a police report promptly; block lost phones via Sanchar Saathi (CEIR) and block bank cards.' },
    wellness_recovery: { cusp: 6,  fav: [1, 5, 11],    neg: [6, 8, 12],    label: 'Recovery progress (after doctor visit)', note: 'Not medical advice — keep following your doctor, never stop medicines, seek a second opinion if unsure.' }
  };

  var SUN_SIGN_WINDOWS = [
    ['mars', 'Aries', 'Mid-Apr to Mid-May'], ['venus', 'Taurus', 'Mid-May to Mid-Jun'],
    ['mercury', 'Gemini', 'Mid-Jun to Mid-Jul'], ['moon', 'Cancer', 'Mid-Jul to Mid-Aug'],
    ['sun', 'Leo', 'Mid-Aug to Mid-Sep'], ['mercury', 'Virgo', 'Mid-Sep to Mid-Oct'],
    ['venus', 'Libra', 'Mid-Oct to Mid-Nov'], ['mars', 'Scorpio', 'Mid-Nov to Mid-Dec'],
    ['jupiter', 'Sagittarius', 'Mid-Dec to Mid-Jan'], ['saturn', 'Capricorn', 'Mid-Jan to Mid-Feb'],
    ['saturn', 'Aquarius', 'Mid-Feb to Mid-Mar'], ['jupiter', 'Pisces', 'Mid-Mar to Mid-Apr']
  ];
  var PLANET_WEEKDAY = { sun: 'Sunday', moon: 'Monday', mars: 'Tuesday', mercury: 'Wednesday', jupiter: 'Thursday', venus: 'Friday', saturn: 'Saturday' };
  var NAK_EN_LIST = [
    'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha',
    'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
    'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'
  ];

  // Computes the houses a planet owns based on which cusp longitudes fall in its signs
  function kpOwnedHousesMap(cusps) {
    var owned = { sun: [], moon: [], mars: [], mercury: [], jupiter: [], venus: [], saturn: [], rahu: [], ketu: [] };
    (cusps || []).slice(0, 12).forEach(function (c, i) {
      var lord = KP_RASHI_LORD[c.rashi];
      if (owned[lord] && owned[lord].indexOf(i + 1) < 0) owned[lord].push(i + 1);
    });
    return owned;
  }

  // Classical KP 5-step horary/question verdict + RP cross-check + timing (never produces timing on NO)
  function kpJudgeQuestion(chart, rp, questionKey, dasha) {
    var rule = KP_QUESTION_RULES[questionKey] || KP_QUESTION_RULES.job;
    if (!chart || !Array.isArray(chart.cusps) || !Array.isArray(chart.planets) || chart.cusps.length < 12) return null;
    var byKey = {};
    chart.planets.forEach(function (p) { byKey[p.key] = p; });
    var owned = kpOwnedHousesMap(chart.cusps);
    var sortedUniq = function (arr) {
      var out = [];
      arr.forEach(function (h) { if (h >= 1 && h <= 12 && out.indexOf(h) < 0) out.push(h); });
      return out.sort(function (a, b) { return a - b; });
    };

    // Step 4 house delivery map per planet: occupied + owned by its STAR LORD (nodes also add sign lord's owned houses)
    var nodeDelivery = function (k) {
      var p = byKey[k];
      if (!p) return [];
      var hs = [p.house];
      if (k === 'rahu' || k === 'ketu') {
        hs = hs.concat(owned[KP_RASHI_LORD[p.rashi]] || []);
      } else {
        hs = hs.concat(owned[k] || []);
      }
      return sortedUniq(hs);
    };
    var resultHousesOf = {};
    KP_PLANETS.forEach(function (pk) {
      var p = byKey[pk];
      resultHousesOf[pk] = p ? nodeDelivery(p.starLord) : [];
    });

    var cuspObj = chart.cusps[rule.cusp - 1];
    var subLord = cuspObj.subLord;
    var starOfSub = (byKey[subLord] && byKey[subLord].starLord) || cuspObj.starLord;
    var resultHouses = resultHousesOf[subLord] || [];
    var favHits = resultHouses.filter(function (h) { return rule.fav.indexOf(h) >= 0; });
    var negHits = resultHouses.filter(function (h) { return rule.neg.indexOf(h) >= 0; });
    var verdict = (favHits.length && !negHits.length) ? 'YES' : (favHits.length && negHits.length ? 'DELAY' : 'NO');

    // Note alternative teacher view when the sub lord itself sits in a negating house
    var subHouse = byKey[subLord] ? byKey[subLord].house : null;
    var altViewNote = (verdict === 'YES' && subHouse && rule.neg.indexOf(subHouse) >= 0)
      ? 'Note: Under the star-lord route this reads YES; teachers who also weigh where the sub lord itself sits (house ' + subHouse + ') would treat it as DELAY.'
      : '';

    // Empty house reminder (C & D still speak)
    var hasOccupants = chart.planets.some(function (p) { return p.house === rule.cusp; });
    var emptyNote = !hasOccupants ? ('House ' + rule.cusp + ' has no occupant — it works fully through its sign lord and planets in its stars.') : '';

    // RP cross-check (never overturns verdict)
    var rpSet = {};
    if (rp && Array.isArray(rp.list)) rp.list.forEach(function (x) { rpSet[x.lord] = true; });
    var subInRp = !!rpSet[subLord];
    var starInRp = !!rpSet[starOfSub];
    var rpFit = (subInRp && starInRp) ? 'both' : ((subInRp || starInRp) ? 'one' : 'none');

    // Sort all 9 planets into favourable / mixed / negating / unrelated
    var groups = { favourable: [], mixed: [], negating: [], unrelated: [] };
    KP_PLANETS.forEach(function (pk) {
      var hs = resultHousesOf[pk] || [];
      var hasF = hs.some(function (h) { return rule.fav.indexOf(h) >= 0; });
      var hasN = hs.some(function (h) { return rule.neg.indexOf(h) >= 0; });
      var rec = { planet: pk, houses: hs, isRp: !!rpSet[pk] };
      if (hasF && !hasN) groups.favourable.push(rec);
      else if (hasF && hasN) groups.mixed.push(rec);
      else if (!hasF && hasN) groups.negating.push(rec);
      else groups.unrelated.push(rec);
    });

    // Timing is strictly withheld on NO
    var timing = null;
    if (verdict === 'YES' || verdict === 'DELAY') {
      var timingPlanets = groups.favourable.filter(function (r) { return r.isRp; }).map(function (r) { return r.planet; });
      var activeForTransit = timingPlanets.length ? timingPlanets : groups.favourable.map(function (r) { return r.planet; });
      var transitHints = activeForTransit.slice(0, 4).map(function (pk) {
        var stars = [];
        for (var ni = 0; ni < 27; ni++) if (KP_SEQ[ni % 9] === pk) stars.push(NAK_EN_LIST[ni]);
        var sunWins = SUN_SIGN_WINDOWS.filter(function (w) { return w[0] === pk; }).map(function (w) { return w[1] + ' (' + w[2] + ')'; });
        return {
          planet: pk,
          isTimingRp: timingPlanets.indexOf(pk) >= 0,
          stars: stars,
          sunSigns: sunWins,
          weekday: PLANET_WEEKDAY[pk] || null
        };
      });
      var upcomingBhuktis = [];
      if (dasha && Array.isArray(dasha.bhuktis)) {
        dasha.bhuktis.forEach(function (b) {
          if (activeForTransit.indexOf(b.lord) >= 0) upcomingBhuktis.push({ lord: b.lord, start: b.start, end: b.end, active: !!b.active });
        });
      }
      timing = {
        timingPlanets: timingPlanets,
        fallbackUsed: timingPlanets.length === 0,
        transitHints: transitHints,
        favorableBhuktis: upcomingBhuktis.slice(0, 4),
        note: 'Traditional period guide only — never a guaranteed date.'
      };
    }

    var gentleMessage = verdict === 'YES'
      ? 'This question shows favourable KP support without negating houses on the star-lord route. Continue normal effort and verification.'
      : (verdict === 'DELAY'
        ? 'Both supportive and obstructing houses appear — classically read as achievable after delay, obstacles, or a second attempt. Do not treat DELAY as NO.'
        : 'For this specific question and current situation, favourable houses do not appear on the star-lord route. This is NOT "never" — consider other openings and only ask afresh after conditions genuinely change.');

    return {
      questionKey: questionKey,
      questionLabel: rule.label,
      cusp: rule.cusp,
      fav: rule.fav,
      neg: rule.neg,
      subLord: subLord,
      starOfSub: starOfSub,
      resultHouses: resultHouses,
      favHits: favHits,
      negHits: negHits,
      verdict: verdict,
      gentleMessage: gentleMessage,
      altViewNote: altViewNote,
      emptyNote: emptyNote,
      rpCheck: { subInRp: subInRp, starInRp: starInRp, fit: rpFit, weekdayBasis: rp && rp.weekdayBasis, beforeSunrise: !!(rp && rp.beforeSunrise), sunriseLocal: (rp && rp.sunriseLocal) || null, joiningNodes: (rp && rp.joiningNodes) || [] },
      planetGroups: groups,
      timing: timing,
      practicalNote: rule.note
    };
  }

  // KP होररी टेबल 1–249: राशि-सीमाओं पर विभाजित (राशि + नक्षत्र + उप) खंड
  var _kpHorary = null;
  function kpHoraryTable() {
    if (_kpHorary) return _kpHorary;
    var list = [];
    for (var n = 0; n < 27; n++) {
      var starStart = n * KP_NAK_LEN, acc = 0, starIdx = n % 9;
      for (var k = 0; k < 9; k++) {
        var subL = KP_SEQ[(starIdx + k) % 9];
        var w = KP_NAK_LEN * KP_YEARS[subL] / 120;
        var a = starStart + acc, b = a + w;
        var sA = Math.floor((a + 1e-9) / 30), sB = Math.floor((b - 1e-9) / 30);
        var pieces = sA === sB ? [[a, b]] : [[a, (sA + 1) * 30], [(sA + 1) * 30, b]];
        for (var pi = 0; pi < pieces.length; pi++) {
          var pc = pieces[pi], mid = (pc[0] + pc[1]) / 2;
          var L = kpLords(mid);
          list.push({
            n: list.length + 1, sign: Math.floor(mid / 30), signLord: KP_RASHI_LORD[Math.floor(mid / 30)],
            star: n, starLord: L.starLord, subLord: L.subLord, subSubLord: L.subSubLord,
            start: pc[0], end: pc[1]
          });
        }
        acc += w;
      }
    }
    _kpHorary = list;
    return list;
  }
  function kpHorary(num) {
    num = Math.floor(Number(num));
    if (!(num >= 1 && num <= 249)) return null;
    return kpHoraryTable()[num - 1];
  }

  function kpIsoDateTime(ms) {
    var d = new Date(ms + 5.5 * 3600000);
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getUTCFullYear() + '-' + p(d.getUTCMonth() + 1) + '-' + p(d.getUTCDate()) + ' ' + p(d.getUTCHours()) + ':' + p(d.getUTCMinutes());
  }

  // Birth Time Rectification (BTR) Helper: scans ±rangeMin minutes around birth time
  function kpBtrCheck(input, rangeMin, targetRpList, opts) {
    opts = opts || {};
    var span = Math.max(1, Math.min(30, Math.floor(rangeMin || 10)));
    var baseMs = kpUtcMs(input);
    var rpSet = {};
    (targetRpList || []).forEach(function (k) { rpSet[String(k).toLowerCase()] = true; });
    var windows = [];
    for (var m = -span; m <= span; m++) {
      var ms = baseMs + m * 60000;
      var jd = A.toJulian(new Date(ms));
      var ayan = kpAyanamsa(jd, opts.ayanamsaMode);
      var ascL = kpLords(norm360(A.ascendantTropical(jd, input.lat, input.lon) - ayan));
      var ascSignL = KP_RASHI_LORD[ascL.rashi];
      var matches = (rpSet[ascSignL] ? 1 : 0) + (rpSet[ascL.starLord] ? 1 : 0) + (rpSet[ascL.subLord] ? 1 : 0);
      var prev = windows[windows.length - 1];
      if (prev && prev._sig === (ascSignL + '|' + ascL.starLord + '|' + ascL.subLord)) {
        prev.toOffsetMin = m;
        prev.toTime = kpIsoDateTime(ms).slice(11);
      } else {
        windows.push({
          _sig: ascSignL + '|' + ascL.starLord + '|' + ascL.subLord,
          fromOffsetMin: m,
          toOffsetMin: m,
          fromTime: kpIsoDateTime(ms).slice(11),
          toTime: kpIsoDateTime(ms).slice(11),
          signLord: ascSignL,
          starLord: ascL.starLord,
          subLord: ascL.subLord,
          rpMatches: matches
        });
      }
    }
    return windows.map(function (w) { delete w._sig; return w; });
  }

  function kpIsoDay(ms) {
    var d = new Date(ms + 5.5 * 3600000);
    var m = d.getUTCMonth() + 1, day = d.getUTCDate();
    return d.getUTCFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  }

  // Helper: expand any Dasha period into its 9 proportional sub-periods (for interactive D-B-A-S-P tree)
  function kpSubPeriods(parentLord, fullStartMs, endMs, birthUtcMs, nowMs, withTime) {
    var idx = KP_SEQ.indexOf(parentLord);
    if (idx < 0 || !isFinite(fullStartMs) || !isFinite(endMs) || endMs <= fullStartMs) return [];
    var fullDur = endMs - fullStartMs;
    var cur = fullStartMs;
    var fmt = withTime ? kpIsoDateTime : kpIsoDay;
    var out = [];
    for (var i = 0; i < 9; i++) {
      var lord = KP_SEQ[(idx + i) % 9];
      var dur = fullDur * KP_YEARS[lord] / 120;
      var pEnd = cur + dur;
      if (birthUtcMs == null || pEnd > birthUtcMs) {
        var sEff = birthUtcMs == null ? cur : Math.max(cur, birthUtcMs);
        out.push({
          lord: lord,
          fullStartMs: cur,
          startMs: sEff,
          endMs: pEnd,
          start: fmt(sEff),
          end: fmt(pEnd),
          active: nowMs != null && nowMs >= sEff && nowMs < pEnd
        });
      }
      cur = pEnd;
    }
    return out;
  }

  function kpPctElapsed(period, nowMs) {
    if (!period || !isFinite(period.startMs) || !isFinite(period.endMs) || period.endMs <= period.startMs) return 0;
    var pct = ((nowMs - period.startMs) / (period.endMs - period.startMs)) * 100;
    return Math.max(0, Math.min(100, Math.round(pct * 10) / 10));
  }

  // KP विंशोत्तरी दशा-भुक्ति-अंतरा (चन्द्र के KP देशांतर से; optional yearLengthDays = 365.2425 or 365.25)
  function kpDasha(moonLon, birthUtcMs, targetMs, yearLengthDays) {
    var yrDays = (yearLengthDays === 365.25 || yearLengthDays === 360) ? yearLengthDays : 365.2425;
    var YEAR_MS = yrDays * 86400000;
    var lon = norm360(moonLon);
    var nak = Math.min(26, Math.floor(lon / KP_NAK_LEN));
    var fracElapsed = (lon - nak * KP_NAK_LEN) / KP_NAK_LEN;
    var startIdx = nak % 9;
    var birthLord = KP_SEQ[startIdx];
    var fullFirstMs = KP_YEARS[birthLord] * YEAR_MS;
    var balanceYears = KP_YEARS[birthLord] * (1 - fracElapsed);
    var now = targetMs == null ? Date.now() : targetMs;
    var cur = birthUtcMs - fracElapsed * fullFirstMs;
    var mahas = [];
    for (var i = 0; i < 18; i++) {
      var lord = KP_SEQ[(startIdx + i) % 9];
      var dur = KP_YEARS[lord] * YEAR_MS;
      var startMs = i === 0 ? birthUtcMs : cur;
      var endMs = cur + dur;
      if (endMs > birthUtcMs) {
        mahas.push({
          lord: lord,
          fullStartMs: cur,
          startMs: startMs,
          endMs: endMs,
          start: kpIsoDay(startMs),
          end: kpIsoDay(endMs),
          active: now >= startMs && now < endMs
        });
      }
      cur = endMs;
      if (mahas.length >= 9 && cur > now + 5 * YEAR_MS) break;
    }
    var currentMaha = mahas.filter(function (m) { return m.active; })[0] || mahas[0];
    var mIdx = KP_SEQ.indexOf(currentMaha.lord);
    var mDur = KP_YEARS[currentMaha.lord] * YEAR_MS;
    var bCur = currentMaha.fullStartMs;
    var bhuktis = [];
    for (var b = 0; b < 9; b++) {
      var bLord = KP_SEQ[(mIdx + b) % 9];
      var bDur = mDur * KP_YEARS[bLord] / 120;
      var bEnd = bCur + bDur;
      if (bEnd > birthUtcMs) {
        var bStartEff = Math.max(bCur, birthUtcMs);
        bhuktis.push({
          lord: bLord,
          fullStartMs: bCur,
          startMs: bStartEff,
          endMs: bEnd,
          start: kpIsoDay(bStartEff),
          end: kpIsoDay(bEnd),
          active: now >= bStartEff && now < bEnd
        });
      }
      bCur = bEnd;
    }
    var currentBhukti = bhuktis.filter(function (x) { return x.active; })[0] || bhuktis[0];
    var aIdx = KP_SEQ.indexOf(currentBhukti.lord);
    var bFullDur = (currentBhukti.endMs - currentBhukti.fullStartMs);
    var aCur = currentBhukti.fullStartMs;
    var antaras = [];
    for (var a = 0; a < 9; a++) {
      var aLord = KP_SEQ[(aIdx + a) % 9];
      var aDur = bFullDur * KP_YEARS[aLord] / 120;
      var aEnd = aCur + aDur;
      if (aEnd > birthUtcMs) {
        var aStartEff = Math.max(aCur, birthUtcMs);
        antaras.push({
          lord: aLord,
          fullStartMs: aCur,
          startMs: aStartEff,
          endMs: aEnd,
          start: kpIsoDay(aStartEff),
          end: kpIsoDay(aEnd),
          active: now >= aStartEff && now < aEnd
        });
      }
      aCur = aEnd;
    }
    var currentAntara = antaras.filter(function (x) { return x.active; })[0] || antaras[0];

    // 4th Level: Sookshma Dasha
    var sIdx = KP_SEQ.indexOf(currentAntara.lord);
    var aFullDur = currentAntara.endMs - currentAntara.fullStartMs;
    var sCur = currentAntara.fullStartMs;
    var sookshmas = [];
    for (var s = 0; s < 9; s++) {
      var sLord = KP_SEQ[(sIdx + s) % 9];
      var sDur = aFullDur * KP_YEARS[sLord] / 120;
      var sEnd = sCur + sDur;
      if (sEnd > birthUtcMs) {
        var sStartEff = Math.max(sCur, birthUtcMs);
        sookshmas.push({
          lord: sLord,
          fullStartMs: sCur,
          startMs: sStartEff,
          endMs: sEnd,
          start: kpIsoDateTime(sStartEff),
          end: kpIsoDateTime(sEnd),
          active: now >= sStartEff && now < sEnd
        });
      }
      sCur = sEnd;
    }
    var currentSookshma = sookshmas.filter(function (x) { return x.active; })[0] || sookshmas[0];

    // 5th Level: Prana Dasha
    var pIdx = KP_SEQ.indexOf(currentSookshma.lord);
    var sFullDur = currentSookshma.endMs - currentSookshma.fullStartMs;
    var pCur = currentSookshma.fullStartMs;
    var pranas = [];
    for (var pr = 0; pr < 9; pr++) {
      var pLord = KP_SEQ[(pIdx + pr) % 9];
      var pDur = sFullDur * KP_YEARS[pLord] / 120;
      var pEnd = pCur + pDur;
      if (pEnd > birthUtcMs) {
        var pStartEff = Math.max(pCur, birthUtcMs);
        pranas.push({
          lord: pLord,
          startMs: pStartEff,
          endMs: pEnd,
          start: kpIsoDateTime(pStartEff),
          end: kpIsoDateTime(pEnd),
          active: now >= pStartEff && now < pEnd
        });
      }
      pCur = pEnd;
    }
    var currentPrana = pranas.filter(function (x) { return x.active; })[0] || pranas[0];

    return {
      birthStarLord: birthLord,
      yearLengthDays: yrDays,
      displayTimezone: 'Asia/Kolkata',
      balanceYears: balanceYears,
      elapsedPct: {
        maha: kpPctElapsed(currentMaha, now),
        bhukti: kpPctElapsed(currentBhukti, now),
        antara: kpPctElapsed(currentAntara, now)
      },
      currentMaha: currentMaha,
      currentBhukti: currentBhukti,
      currentAntara: currentAntara,
      currentSookshma: currentSookshma,
      currentPrana: currentPrana,
      mahas: mahas.slice(0, 9),
      bhuktis: bhuktis,
      antaras: antaras,
      sookshmas: sookshmas,
      pranas: pranas
    };
  }

  var NAK_SYMBOLS = [
    'Horse head', 'Yoni / vessel', 'Razor / flame', 'Chariot / cart', 'Deer head', 'Teardrop / diamond',
    'Bow & quiver', 'Cow udder / lotus', 'Coiled serpent', 'Royal throne', 'Front legs of cot', 'Back legs of cot',
    'Open hand / palm', 'Bright jewel / pearl', 'Coral / young shoot', 'Triumphal arch', 'Lotus flower', 'Earring / umbrella',
    'Tied roots', 'Elephant tusk / fan', 'Elephant tusk', 'Ear / three footprints', 'Mridanga / drum', 'Empty circle',
    'Sword / front cot legs', 'Twin / back cot legs', 'Fish / drum'
  ];
  var NAK_NAMES_EN = [
    'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha',
    'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
    'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'
  ];
  var PAAYA_BY_HOUSE = { 1: 'Gold (Swarna)', 6: 'Gold (Swarna)', 11: 'Gold (Swarna)', 2: 'Silver (Chandi)', 5: 'Silver (Chandi)', 9: 'Silver (Chandi)', 3: 'Copper (Tamba)', 7: 'Copper (Tamba)', 10: 'Copper (Tamba)', 4: 'Iron (Loha)', 8: 'Iron (Loha)', 12: 'Iron (Loha)' };

  function kpBasicData(chart, input) {
    if (!chart || !chart.cusps || !chart.planets || !input) return null;
    var moon = chart.planets.filter(function (p) { return p.key === 'moon'; })[0];
    var ascRashi = chart.cusps[0].rashi;
    var moonHouseFromLagna = ((moon.rashi - ascRashi + 12) % 12) + 1;
    var lstDeg = norm360(A.gmst(chart.jd) + (input.lon || 0));
    var lstSec = Math.floor((lstDeg / 15) * 3600 + 0.5);
    var lh = Math.floor(lstSec / 3600) % 24, lm = Math.floor((lstSec % 3600) / 60), ls = lstSec % 60;
    var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
    var atiMitraIdx = (moon.nakshatra + 8) % 27;
    var utcIso = new Date(kpUtcMs(input)).toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
    var sunT = null;
    try { sunT = sunTimes(input.year, input.month, input.day, input.lat, input.lon, input.tzOffset == null ? 5.5 : input.tzOffset); } catch (e) {}
    return {
      siderealTime: pad2(lh) + ':' + pad2(lm) + ':' + pad2(ls),
      paaya: PAAYA_BY_HOUSE[moonHouseFromLagna] || '—',
      moonHouseFromLagna: moonHouseFromLagna,
      janmaNakshatra: NAK_NAMES_EN[moon.nakshatra] + ' - ' + moon.pada,
      janmaSymbol: NAK_SYMBOLS[moon.nakshatra] || '—',
      atiMitra: NAK_NAMES_EN[atiMitraIdx] + ' · ' + (NAK_SYMBOLS[atiMitraIdx] || ''),
      sunrise: sunT && isFinite(sunT.sunrise) ? fmtHM(sunT.sunrise) : '—',
      sunset: sunT && isFinite(sunT.sunset) ? fmtHM(sunT.sunset) : '—',
      utcIso: utcIso
    };
  }

  // KP होररी 1–249 पूर्ण कुंडली: होररी संख्या से लग्न + वर्तमान समय के ग्रह/RP/दशा
  function kpHoraryChart(num, input, opts) {
    opts = kpSettings(opts);
    var seg = kpHorary(num);
    if (!seg) return null;
    var utcMs = kpUtcMs(input);
    var jd = A.toJulian(new Date(utcMs));
    var ayan = kpAyanamsa(jd, opts.ayanamsaMode);
    var ascTrop = norm360(seg.start + ayan);
    var tropCusps = null, fallback = false;
    if (isFinite(input.lat) && Math.abs(input.lat) <= 62) {
      var hRamc = kpRamcForAsc(ascTrop, input.lat);
      tropCusps = kpPlacidusFromRamc(hRamc, input.lat, ascTrop);
    }
    if (!tropCusps) {
      fallback = true;
      tropCusps = [];
      for (var q = 0; q < 12; q++) tropCusps.push(norm360(ascTrop + q * 30));
    }
    var base = kpBuildChart(jd, ayan, tropCusps, fallback, opts);
    var moon = base.planets.filter(function (p) { return p.key === 'moon'; })[0];
    base.horary = seg;
    base.ruling = kpRuling(input, opts);
    base.dasha = kpDasha(moon.lon, utcMs, utcMs);
    return base;
  }

  // Boundary proximity warnings: flags planets, Moon, Lagna & cusps near sign, nakshatra, or KP sub-lord boundaries
  function kpBoundaryWarnings(chart) {
    if (!chart || !Array.isArray(chart.planets) || !Array.isArray(chart.cusps)) return [];
    var warnings = [];
    var subTable = kpHoraryTable();
    function checkLon(point, lon, checkSignNak) {
      var x = norm360(lon);
      if (checkSignNak) {
        var inSign = x % 30;
        var signDist = Math.min(inSign, 30 - inSign);
        if (signDist <= 0.25) {
          warnings.push({ point: point, kind: 'sign', distArcmin: Number((signDist * 60).toFixed(1)), lon: x });
        }
        var inNak = x % KP_NAK_LEN;
        var nakDist = Math.min(inNak, KP_NAK_LEN - inNak);
        if (nakDist <= 0.20) {
          warnings.push({ point: point, kind: 'nakshatra', distArcmin: Number((nakDist * 60).toFixed(1)), lon: x });
        }
      }
      var minSub = 999;
      for (var i = 0; i < subTable.length; i++) {
        var s = subTable[i];
        if (x >= s.start && x <= s.end) {
          minSub = Math.min(x - s.start, s.end - x);
          break;
        }
      }
      if (minSub <= (5 / 60)) {
        warnings.push({ point: point, kind: 'subLord', distArcmin: Number((minSub * 60).toFixed(1)), lon: x });
      }
    }
    chart.planets.forEach(function (p) { checkLon(p.key, p.lon, true); });
    chart.cusps.forEach(function (c, idx) {
      checkLon('cusp' + (idx + 1), c.lon, idx === 0 || idx === 6);
    });
    return warnings;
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
    digitalRoot: digitalRoot,
    KP_SEQ: KP_SEQ,
    KP_YEARS: KP_YEARS,
    KP_PLANETS: KP_PLANETS,
    KP_RASHI_LORD: KP_RASHI_LORD,
    kpAyanamsa: kpAyanamsa,
    kpSettings: kpSettings,
    kpLords: kpLords,
    kpPlacidus: kpPlacidus,
    kpChart: kpChart,
    kpTimeSensitivity: kpTimeSensitivity,
    kpRuling: kpRuling,
    kpDasha: kpDasha,
    kpSubPeriods: kpSubPeriods,
    kpBasicData: kpBasicData,
    kpHoraryTable: kpHoraryTable,
    kpHorary: kpHorary,
    kpHoraryChart: kpHoraryChart,
    KP_QUESTION_RULES: KP_QUESTION_RULES,
    kpJudgeQuestion: kpJudgeQuestion,
    kpBoundaryWarnings: kpBoundaryWarnings,
    kpGemstoneAudit: kpGemstoneAudit,
    kpPromiseMatrix: kpPromiseMatrix,
    kpLiveTransit: kpLiveTransit,
    kpBtrCheck: kpBtrCheck,
    kpEventBtr: kpEventBtr,
    kpTrueNodeTropical: kpTrueNodeTropical
  };
});
