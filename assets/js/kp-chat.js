// KP AI Chat: ब्राउज़र में KP चार्ट/होररी + DBA गणना → ग्राउंडेड Gemini KP विश्लेषण
(function () {
  'use strict';
  var J = window.Jyotish, U = window.ToolsUI, C = window.KP_CHAT_I18N;
  var birthForm = document.getElementById('kpc-birth-form');
  var horaryForm = document.getElementById('kpc-horary-form');
  var chatForm = document.getElementById('kpc-chat-form');
  if (!J || !U || !C || !birthForm || !chatForm) return;

  var lang = U.lang || 'hi';
  var L = C[lang] || C.en || C.hi;
  var I = U.I || {};
  var K = U.K || {};
  var regional = window.REGIONAL_LANGUAGES && window.REGIONAL_LANGUAGES[lang];
  var qualityText = {
    hi: 'जन्म समय अज्ञात: दोपहर का संदर्भ मात्र। चंद्र राशि, नक्षत्र और दशा निश्चित नहीं हैं।',
    en: 'Birth time unknown: noon reference only. Moon sign, nakshatra and dasha are uncertain.',
    hg: 'Birth time unknown: sirf noon reference. Moon sign, nakshatra aur dasha uncertain hain.',
    or: 'ଜନ୍ମ ସମୟ ଅଜଣା: କେବଳ ମଧ୍ୟାହ୍ନର ସନ୍ଦର୍ଭ। ଚନ୍ଦ୍ର ରାଶି, ନକ୍ଷତ୍ର ଓ ଦଶା ନିଶ୍ଚିତ ନୁହେଁ।',
    mr: 'जन्मवेळ अज्ञात: दुपारची वेळ केवळ संदर्भासाठी. चंद्रराशी, नक्षत्र आणि दशा निश्चित नाहीत.',
    gu: 'જન્મ સમય અજ્ઞાત: બપોરનો સમય માત્ર સંદર્ભ માટે. ચંદ્ર રાશિ, નક્ષત્ર અને દશા નિશ્ચિત નથી.',
    bn: 'জন্মসময় অজানা: দুপুরের সময় শুধু উদাহরণ। চন্দ্ররাশি, নক্ষত্র ও দশা নিশ্চিত নয়।'
  };
  var sensitivityText = {
    hi: '±15 मिनट परीक्षण: कुछ कस्प, भाव या दशा बदलती हैं। यह जन्म-समय सुधार या भविष्यवाणी की गारंटी नहीं है।',
    en: '±15 min test: some cusps, houses or periods change. This is not birth-time rectification or a prediction guarantee.',
    hg: '±15 min test: kuch cusps, houses ya dasha badalti hain. Yeh birth-time correction ya prediction guarantee nahi hai.',
    or: '±15 ମିନିଟ୍ ପରୀକ୍ଷାରେ କିଛି ଭାବ ବା ଦଶା ବଦଳୁଛି। ଏହା ଜନ୍ମ ସମୟ ସଂଶୋଧନ କିମ୍ବା ନିଶ୍ଚିତ ଭବିଷ୍ୟବାଣୀ ନୁହେଁ।',
    mr: '±15 मिनिटांच्या चाचणीत काही भाव किंवा दशा बदलतात. ही जन्मवेळ दुरुस्ती किंवा भाकिताची हमी नाही.',
    gu: '±15 મિનિટની કસોટીમાં કેટલાક ભાવ કે દશા બદલાય છે. આ જન્મ સમય સુધારણા કે આગાહીની ખાતરી નથી.',
    bn: '±15 মিনিটের পরীক্ষায় কিছু ভাব বা দশা বদলায়। এটি জন্মসময় সংশোধন বা ভবিষ্যদ্বাণীর নিশ্চয়তা নয়।'
  };

  var EN_RASHIS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  var SIGN_LORDS = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
  var EN_NAKS = [
    'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha',
    'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
    'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'
  ];

  var tabBirth = document.getElementById('kpc-tab-birth');
  var tabHorary = document.getElementById('kpc-tab-horary');
  var panelBirth = document.getElementById('kpc-panel-birth');
  var panelHorary = document.getElementById('kpc-panel-horary');

  var bNameEl = document.getElementById('kpc-name');
  var bDateEl = document.getElementById('kpc-date');
  var bTimeEl = document.getElementById('kpc-time');
  var bCityEl = document.getElementById('kpc-city');
  var bNoTimeEl = document.getElementById('kpc-no-time');
  if (bNoTimeEl && bTimeEl) {
    bNoTimeEl.addEventListener('change', function () {
      bTimeEl.disabled = bNoTimeEl.checked;
      bTimeEl.style.opacity = bNoTimeEl.checked ? '0.45' : '1';
    });
  }
  var ayanEl = document.getElementById('kpc-ayanamsa');
  var nodeEl = document.getElementById('kpc-node-mode');
  var btrEl = document.getElementById('kpc-btr-toggle');
  var btrEvTypeEl = document.getElementById('kpc-btr-event-type');
  var btrEvDateEl = document.getElementById('kpc-btr-event-date');

  var hNumEl = document.getElementById('kpc-h-num');
  var hDateEl = document.getElementById('kpc-h-date');
  var hTimeEl = document.getElementById('kpc-h-time');
  var hCityEl = document.getElementById('kpc-h-city');

  var workspace = document.getElementById('kpc-workspace');
  var statusEl = document.getElementById('kpc-chart-status');
  var dashEl = document.getElementById('kpc-dashboard');
  var chartDrawerEl = document.getElementById('kpc-chart-drawer');
  var chipsEl = document.getElementById('kpc-summary-chips');
  var cuspsTableEl = document.getElementById('kpc-cusps-table');
  var planetsTableEl = document.getElementById('kpc-planets-table');
  var chartSvgEl = document.getElementById('kpc-chart-svg');
  var savedEl = document.getElementById('kpc-saved');
  var E = window.KpExtra;
  var shareBtn = document.getElementById('kpc-share');
  var auditEl = document.getElementById('kpc-calculation-audit');
  var exportBtn = document.getElementById('kpc-export-chart');
  var exportStatusEl = document.getElementById('kpc-export-status');
  var reportBtn = document.getElementById('kpc-report');
  var reportAutoRequested = U.param('report') === '1';
  var reportCopy = window.KpReport && (window.KpReport.copy[lang] || window.KpReport.copy.en);
  var auditCopy = window.CHART_AUDIT_I18N && (window.CHART_AUDIT_I18N[lang] || window.CHART_AUDIT_I18N.en);
  var copiedEl = document.getElementById('kpc-copied');
  var newChatBtn = document.getElementById('kpc-new-chat');

  var messagesEl = document.getElementById('kpc-messages');
  var restoreBarEl = document.getElementById('kpc-restore-bar');
  var emptyEl = document.getElementById('kpc-empty');
  var promptBtns = document.querySelectorAll('[data-kp-prompt]');
  var inputEl = document.getElementById('kpc-input');
  var origPlaceholder = inputEl ? inputEl.placeholder : '';
  var micBtn = document.getElementById('kpc-mic');
  var sendBtn = document.getElementById('kpc-send');
  var errEl = document.getElementById('kpc-error');
  var voiceState = { rec: null, listening: false, activeSpeakBtn: null };

  var consentEl = document.getElementById('kpc-consent');
  var consentWrap = document.getElementById('kpc-consent-wrap');
  var CONSENT_KEY = 'dag_ai_consent_v1';
  function hasAiConsent() {
    if (consentEl && consentEl.checked) return true;
    try { return !!(window.localStorage && window.localStorage.getItem(CONSENT_KEY) === '1'); } catch (e) { return false; }
  }
  if (consentEl) {
    try {
      if (window.localStorage && window.localStorage.getItem(CONSENT_KEY) === '1') {
        consentEl.checked = true;
      }
    } catch (e) {}
    if (consentEl.addEventListener) {
      consentEl.addEventListener('change', function () {
        try {
          if (consentEl.checked) {
            window.localStorage && window.localStorage.setItem(CONSENT_KEY, '1');
            if (consentWrap && consentWrap.classList) consentWrap.classList.remove('is-needed');
            setError('');
          } else {
            window.localStorage && window.localStorage.removeItem(CONSENT_KEY);
          }
        } catch (e) {}
      });
    }
  }

  var state = {
    mode: 'birth',
    chartPayload: null,
    reportSource: null,
    reportHandle: null,
    urlParams: {},
    interactionId: null,
    history: [],
    busy: false,
    requestId: 0,
    chartLoadId: 0,
    requestController: null,
    progressTimer: null,
    userScrolledUp: false
  };
  function clearReport() {
    if (state.reportHandle) state.reportHandle.close();
    state.reportHandle = null;
    state.reportSource = null;
  }
  function openReport() {
    if (!state.chartPayload || !state.reportSource) { setError(L.loadFirst); return; }
    try {
      if (!window.KpReport) throw new Error('Report unavailable');
      if (state.reportHandle) state.reportHandle.close();
      state.reportHandle = window.KpReport.open(state.reportSource, lang);
    } catch (error) { setError(reportCopy ? reportCopy.error : L.errCalc); }
  }
  function prepareReport(res, dasha, referenceUtcMs) {
    state.reportSource = { chart: state.chartPayload, result: res, dasha: dasha, referenceUtcMs: referenceUtcMs };
    if (reportAutoRequested) { reportAutoRequested = false; openReport(); }
  }
  function invalidateChart() {
    clearReport();
    state.chartLoadId++;
    state.chartPayload = null;
    resetConversation(true);
    if (workspace) workspace.hidden = true;
    if (auditEl) auditEl.innerHTML = '';
    if (exportStatusEl) { exportStatusEl.hidden = true; exportStatusEl.textContent = ''; }
  }
  [birthForm, horaryForm, ayanEl, nodeEl].forEach(function (control) {
    if (control && control.addEventListener) {
      control.addEventListener('change', invalidateChart);
      control.addEventListener('input', invalidateChart);
    }
  });
  if (messagesEl && messagesEl.addEventListener) {
    messagesEl.addEventListener('scroll', function () {
      var gap = (messagesEl.scrollHeight || 0) - (messagesEl.scrollTop || 0) - (messagesEl.clientHeight || 0);
      state.userScrolledUp = gap > 90;
    });
  }
  function scrollChatToBottom() {
    if (!messagesEl || !messagesEl.scrollHeight) return;
    if (typeof messagesEl.scrollTo === 'function') {
      messagesEl.scrollTo({ top: messagesEl.scrollHeight, behavior: chatScrollBehavior() });
    } else {
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }
  }
  function chatScrollBehavior() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  }

  function renderCalculationAudit() {
    if (!auditEl || !auditCopy || !state.chartPayload) return;
    var chart = state.chartPayload, quality = chart.dataQuality, settings = chart.settings;
    var values = [quality.utc, quality.timezone + ' / UTC' + (quality.tzOffset >= 0 ? '+' : '') + quality.tzOffset,
      quality.lat + ', ' + quality.lon, chart.meta.ephemeris,
      settings.ayanamsaMode + ' / ' + settings.nodeMode + ' / ' + chart.meta.ayanamsaDegrees.toFixed(8) + '°',
      chart.meta.houseSystem, chart.dasha.yearLengthDays + ' / ' + chart.dasha.displayTimezone, settings.calculationRevision];
    auditEl.innerHTML = values.map(function (value, index) {
      return '<div><dt>' + U.esc(auditCopy.labels[index]) + '</dt><dd>' + U.esc(value) + '</dd></div>';
    }).join('');
    if (exportStatusEl) { exportStatusEl.hidden = true; exportStatusEl.textContent = ''; }
  }

  function exportChart() {
    if (!state.chartPayload) { setError(L.loadFirst); return; }
    var objectUrl = null, anchor = null;
    try {
      if (!window.URL || !window.URL.createObjectURL || !window.Blob || !document.body.appendChild) throw new Error('Download unavailable');
      var snapshot = {
        schema: 'dheeraj-chart-audit-v1', exportedAtUtc: new Date().toISOString(),
        validation: 'Client computed, not independently server-verified. Not evidence of predictive accuracy.',
        privacy: 'Contains birth data; keep private. Excludes conversation, API keys and share URL.', chart: state.chartPayload
      };
      objectUrl = window.URL.createObjectURL(new window.Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' }));
      anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = 'dheeraj-chart-audit.json';
      anchor.hidden = true;
      document.body.appendChild(anchor);
      anchor.click();
    } catch (error) {
      if (exportStatusEl) { exportStatusEl.textContent = auditCopy ? auditCopy.error : L.errCalc; exportStatusEl.hidden = false; }
    } finally {
      if (anchor && anchor.remove) anchor.remove();
      if (objectUrl) setTimeout(function () { window.URL.revokeObjectURL(objectUrl); }, 1000);
    }
  }
  function scrollToMessageTop(el) {
    if (!messagesEl || !el || state.userScrolledUp) return;
    var target = Math.max(0, messagesEl.scrollTop + el.getBoundingClientRect().top - messagesEl.getBoundingClientRect().top - 10);
    if (typeof messagesEl.scrollTo === 'function') {
      messagesEl.scrollTo({ top: target, behavior: chatScrollBehavior() });
    } else {
      messagesEl.scrollTop = target;
    }
  }

  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : '—'; }
  function lordDisplay(key) {
    if (!key) return '—';
    var c = cap(key);
    return (I.vals && I.vals.lord && I.vals.lord[c]) || c;
  }
  function rashiDisplay(idx) { return (K.rashis && K.rashis[idx]) || EN_RASHIS[idx] || String(idx + 1); }
  function nakDisplay(idx) { return (K.nakshatras && K.nakshatras[idx]) || EN_NAKS[idx] || String(idx + 1); }

  function dms(lon, inSign) {
    var d = ((lon % 360) + 360) % 360;
    if (inSign) d = d % 30;
    var total = Math.floor(d * 3600 + 1e-7);
    var deg = Math.floor(total / 3600);
    var min = Math.floor((total - deg * 3600) / 60);
    var sec = total - deg * 3600 - min * 60;
    return deg + '°' + U.pad(min) + '′' + U.pad(sec) + '″';
  }

  function nowHm() {
    var n = new Date();
    return U.pad(n.getHours()) + ':' + U.pad(n.getMinutes()) + ':' + U.pad(n.getSeconds());
  }

  function setError(msg, retryQ) {
    if (!errEl) return;
    errEl.textContent = msg || '';
    errEl.hidden = !msg;
    if (msg && retryQ && typeof document.createElement === 'function' && typeof errEl.appendChild === 'function') {
      var rb = document.createElement('button');
      rb.type = 'button';
      rb.className = 'dag-retry-btn kpc-retry-btn';
      rb.textContent = lang === 'hi' ? 'पुनः प्रयास करें' : (lang === 'hg' ? 'Retry Karein' : (lang === 'or' ? 'ପୁଣି ଚେଷ୍ଟା' : 'Retry'));
      if (rb.addEventListener) rb.addEventListener('click', function () { askQuestion(retryQ); });
      errEl.appendChild(rb);
    }
  }

  function setMode(mode) {
    if (state.mode !== mode) invalidateChart();
    state.mode = mode === 'horary' ? 'horary' : 'birth';
    var isHorary = state.mode === 'horary';
    if (tabBirth) {
      tabBirth.classList.toggle('is-active', !isHorary);
      tabBirth.setAttribute('aria-selected', !isHorary ? 'true' : 'false');
    }
    if (tabHorary) {
      tabHorary.classList.toggle('is-active', isHorary);
      tabHorary.setAttribute('aria-selected', isHorary ? 'true' : 'false');
    }
    if (panelBirth) panelBirth.hidden = isHorary;
    if (panelHorary) panelHorary.hidden = !isHorary;
    if (isHorary) {
      if (hDateEl && !hDateEl.value) hDateEl.value = U.todayIso();
      if (hTimeEl && !hTimeEl.value) hTimeEl.value = nowHm();
    }
  }

  function serializeChart(mode, meta, res, rp, dasha, btrWindows, liveTransit, btrEventWindows, multiSystem) {
    var byGoalSer = null;
    if (res.gemstoneAudit && res.gemstoneAudit.byGoal) {
      byGoalSer = {};
      Object.keys(res.gemstoneAudit.byGoal).forEach(function (gk) {
        var g = res.gemstoneAudit.byGoal[gk];
        byGoalSer[gk] = {
          topPick: g.topPick ? Object.assign({}, g.topPick, { planet: cap(g.topPick.planet) }) : null,
          avoid: (g.avoid || []).map(cap)
        };
      });
    }
    var pmSer = null;
    if (res.promiseMatrix) {
      pmSer = {};
      Object.keys(res.promiseMatrix).forEach(function (k) {
        var m = res.promiseMatrix[k];
        pmSer[k] = {
          cusp: m.cusp,
          subLord: cap(m.subLord),
          starLord: cap(m.starLord),
          tenancy: m.tenancy,
          retro: !!m.retro,
          supportHits: m.supportHits,
          opposeHits: m.opposeHits,
          score: m.score,
          verdict: m.verdict
        };
      });
    }
    var ltSer = null;
    if (liveTransit && Array.isArray(liveTransit.planets)) {
      ltSer = {
        asOf: liveTransit.asOf,
        planets: liveTransit.planets.map(function (p) {
          return {
            planet: cap(p.key),
            natalHouse: p.natalHouse,
            sign: EN_RASHIS[p.rashi],
            starLord: cap(p.starLord),
            subLord: cap(p.subLord),
            retro: !!p.retro
          };
        }),
        tripleLocks: (liveTransit.tripleLocks || []).map(function (t) {
          return { planet: cap(t.planet), natalHouse: t.natalHouse, match: t.match };
        })
      };
    }
    var yr = Number(String(meta.date || '').slice(0, 4)) || 2026;
    var out = {
      mode: mode,
      settings: J.kpSettings(res),
      meta: {
        name: meta.name || '',
        date: meta.date,
        time: meta.time,
        julianDay: res.jd,
        ayanamsaDegrees: res.ayanamsa,
        city: meta.city,
        ayanamsa: dms(res.ayanamsa, false),
        houseSystem: res.fallback ? 'Equal (polar fallback)' : 'Placidus',
        ephemeris: (window.Astro && window.Astro.ephemerisEngine) ? window.Astro.ephemerisEngine() : 'unavailable',
        deltaTSec: (window.Astro && window.Astro.deltaT) ? Number(window.Astro.deltaT(yr).toFixed(1)) : null
      },
      cusps: res.cusps.map(function (c) {
        return {
          house: c.house,
          deg: dms(c.lon, true),
          longitudeDegrees: c.lon,
          sign: EN_RASHIS[c.rashi],
          signLord: cap(c.signLord),
          nakshatra: EN_NAKS[c.nakshatra],
          starLord: cap(c.starLord),
          subLord: cap(c.subLord),
          subSubLord: cap(c.subSubLord)
        };
      }),
      planets: res.planets.map(function (p) {
        return {
          planet: cap(p.key),
          house: p.house,
          wsHouse: (typeof res.ascRashi === 'number' ? (((p.rashi - res.ascRashi + 12) % 12) + 1) : p.house),
          ownedHouses: p.ownedHouses || [],
          deg: dms(p.lon, true),
          longitudeDegrees: p.lon,
          sign: EN_RASHIS[p.rashi],
          signLord: cap(p.signLord),
          nakshatra: EN_NAKS[p.nakshatra],
          starLord: cap(p.starLord),
          subLord: cap(p.subLord),
          subSubLord: cap(p.subSubLord),
          tenancy: p.untenanted ? 'Untenanted' : 'Tenanted',
          tenantedBy: (p.tenantedBy || []).map(cap),
          retrograde: !!p.retro
        };
      }),
      planetScripts: (res.scripts || []).map(function (sc) {
        return {
          planet: cap(sc.key),
          status: sc.untenanted ? 'Untenanted (strong direct results)' : 'Tenanted by ' + sc.tenantedBy.map(cap).join(', '),
          retrograde: !!sc.retro,
          occupiedHouse: sc.house,
          ownedHouses: sc.owned,
          level1_planetGivesHouses: sc.planetHouses,
          level2_starLord: cap(sc.starLord) + (sc.starLordUntenanted ? ' [Untenanted]' : ' [Tenanted]'),
          level2_starLordGivesHouses: sc.starLordHouses,
          level3_subLord: cap(sc.subLord) + (sc.subLordUntenanted ? ' [Untenanted]' : ' [Tenanted]'),
          level3_subLordGivesHouses: sc.subLordHouses,
          subSubLord: cap(sc.subSubLord),
          combinedNetHouses: sc.netHouses,
          fourStep: sc.fourStep ? {
            step4Lord: cap(sc.fourStep.step4Lord || ''),
            step4Houses: sc.fourStep.step4,
            finalNet: sc.fourStep.finalNet,
            nodeAgency: sc.fourStep.nodeAgency
          } : undefined
        };
      }),
      significators: res.sig.map(function (s) {
        return {
          house: s.house,
          houseLord: cap(s.lord),
          levelA_starLordsOfOccupants: s.a.map(cap),
          levelB_occupants: s.b.map(cap),
          levelC_starLordOfHouseLord: s.c.map(cap),
          levelD_houseLord: s.d.map(cap)
        };
      }),
      gemstoneAudit: res.gemstoneAudit ? {
        method: res.gemstoneAudit.method,
        pillars: {
          lagnaLord: cap(res.gemstoneAudit.pillars.lagnaLord),
          panchamLord: cap(res.gemstoneAudit.pillars.panchamLord),
          bhagyaLord: cap(res.gemstoneAudit.pillars.bhagyaLord)
        },
        topPick: Object.assign({}, res.gemstoneAudit.topPick, { planet: cap(res.gemstoneAudit.topPick.planet) }),
        lagnaStone: Object.assign({}, res.gemstoneAudit.lagnaStone, { planet: cap(res.gemstoneAudit.lagnaStone.planet) }),
        safeAlternatives: res.gemstoneAudit.safeAlternatives.map(function (r) { return Object.assign({}, r, { planet: cap(r.planet) }); }),
        avoid: res.gemstoneAudit.avoid.map(function (r) { return Object.assign({}, r, { planet: cap(r.planet) }); }),
        byGoal: byGoalSer,
        rankings: res.gemstoneAudit.rankings.map(function (r) { return Object.assign({}, r, { planet: cap(r.planet) }); })
      } : null,
      fortuna: res.fortuna ? {
        house: res.fortuna.house,
        deg: dms(res.fortuna.lon, true),
        sign: EN_RASHIS[res.fortuna.rashi],
        signLord: cap(res.fortuna.signLord),
        starLord: cap(res.fortuna.starLord),
        subLord: cap(res.fortuna.subLord),
        subSubLord: cap(res.fortuna.subSubLord),
        isDayChart: !!res.fortuna.isDayChart
      } : null,
      aspects: (res.aspects || []).map(function (a) {
        return {
          from: cap(a.from),
          to: cap(a.to),
          aspect: a.name,
          angle: a.angle,
          orb: a.orb
        };
      }),
      nodeAgents: res.nodeAgents ? {
        rahu: res.nodeAgents.rahu ? {
          conjunct: (res.nodeAgents.rahu.conjunct || []).map(cap),
          aspectedBy: res.nodeAgents.rahu.aspectedBy || [],
          signLord: cap(res.nodeAgents.rahu.signLord),
          starLord: cap(res.nodeAgents.rahu.starLord)
        } : null,
        ketu: res.nodeAgents.ketu ? {
          conjunct: (res.nodeAgents.ketu.conjunct || []).map(cap),
          aspectedBy: res.nodeAgents.ketu.aspectedBy || [],
          signLord: cap(res.nodeAgents.ketu.signLord),
          starLord: cap(res.nodeAgents.ketu.starLord)
        } : null
      } : null,
      d9Navamsa: res.d9 ? {
        ascSign: EN_RASHIS[res.d9.ascSign],
        house1Lord: SIGN_LORDS[res.d9.ascSign],
        house7Lord: SIGN_LORDS[(res.d9.ascSign + 6) % 12],
        planets: res.d9.planets.map(function (p) {
          return { planet: cap(p.key), sign: EN_RASHIS[p.sign], signLord: cap(p.signLord), house: p.house };
        })
      } : null,
      d10Dasamsa: res.d10 ? {
        ascSign: EN_RASHIS[res.d10.ascSign],
        house1Lord: SIGN_LORDS[res.d10.ascSign],
        house6Lord: SIGN_LORDS[(res.d10.ascSign + 5) % 12],
        house10Lord: SIGN_LORDS[(res.d10.ascSign + 9) % 12],
        planets: res.d10.planets.map(function (p) {
          return { planet: cap(p.key), sign: EN_RASHIS[p.sign], signLord: cap(p.signLord), house: p.house };
        })
      } : null,
      nodes: res.nodes.map(function (n) {
        return {
          node: cap(n.key),
          house: n.house,
          signLord: cap(n.signLord),
          starLord: cap(n.starLord),
          subLord: cap(n.subLord),
          subSubLord: cap(n.subSubLord)
        };
      }),
      rulingPlanets: {
        strongestFirst: rp.list.map(function (x) { return { planet: cap(x.lord), count: x.count }; }),
        roles: rp.items.reduce(function (acc, it) { acc[it.role] = cap(it.lord); return acc; }, {})
      },
      dasha: {
        yearLengthDays: dasha.yearLengthDays,
        displayTimezone: dasha.displayTimezone,
        intervalConvention: 'start-inclusive, end-exclusive',
        activePeriods: ['currentMaha', 'currentBhukti', 'currentAntara', 'currentSookshma', 'currentPrana'].map(function (level) {
          var period = dasha[level];
          return period ? { level: level, lord: cap(period.lord), startUtc: new Date(period.startMs).toISOString(), endUtc: new Date(period.endMs).toISOString() } : null;
        }).filter(Boolean),
        birthStarLord: cap(dasha.birthStarLord),
        active: {
          mahadasha: cap(dasha.currentMaha.lord) + ' (' + dasha.currentMaha.start + ' to ' + dasha.currentMaha.end + ')',
          bhukti: cap(dasha.currentBhukti.lord) + ' (' + dasha.currentBhukti.start + ' to ' + dasha.currentBhukti.end + ')',
          antara: cap(dasha.currentAntara.lord) + ' (' + dasha.currentAntara.start + ' to ' + dasha.currentAntara.end + ')',
          sookshma: dasha.currentSookshma ? (cap(dasha.currentSookshma.lord) + ' (' + dasha.currentSookshma.start + ' to ' + dasha.currentSookshma.end + ' IST)') : null,
          prana: dasha.currentPrana ? (cap(dasha.currentPrana.lord) + ' (' + dasha.currentPrana.start + ' to ' + dasha.currentPrana.end + ' IST)') : null
        },
        upcomingBhuktis: dasha.bhuktis.map(function (b) {
          return cap(b.lord) + ': ' + b.start + ' to ' + b.end + (b.active ? ' [ACTIVE]' : '');
        }),
        mahadashas: dasha.mahas.map(function (m) {
          return cap(m.lord) + ': ' + m.start + ' to ' + m.end + (m.active ? ' [ACTIVE]' : '');
        })
      }
    };
    if (Array.isArray(dasha.bhuktis)) {
      out.pastDashas = dasha.bhuktis
        .filter(function (b) { return b.start <= '2026-12-31' && b.end >= '2020-01-01'; })
        .map(function (b) { return cap(dasha.currentMaha.lord) + '-' + cap(b.lord) + ': ' + b.start + ' to ' + b.end + (b.active ? ' [ACTIVE]' : ''); });
    }
    if (pmSer) out.promiseMatrix = pmSer;
    if (ltSer) out.liveTransit = ltSer;
    if (multiSystem) out.multiSystem = multiSystem;
    if (Array.isArray(btrEventWindows) && btrEventWindows.length) {
      out.btrEventWindows = btrEventWindows.map(function (w) {
        return {
          range: w.fromTime + '–' + w.toTime + ' IST',
          offsetMin: w.fromOffsetMin + ' to ' + w.toOffsetMin + ' min',
          ascSubLord: cap(w.ascSubLord),
          cuspSubLord: cap(w.cuspSubLord),
          eventDba: w.eventDba,
          rpMatches: w.rpMatches,
          score: w.score
        };
      });
    }
    if (Array.isArray(btrWindows) && btrWindows.length) {
      out.btrWindows = btrWindows.map(function (w) {
        return {
          range: w.fromTime + '–' + w.toTime + ' IST',
          offsetMin: w.fromOffsetMin + ' to ' + w.toOffsetMin + ' min',
          signLord: cap(w.signLord),
          starLord: cap(w.starLord),
          subLord: cap(w.subLord),
          rpMatches: w.rpMatches
        };
      });
    }
    if (res.horary) {
      out.horary = {
        number: res.horary.n,
        sign: EN_RASHIS[res.horary.sign],
        signLord: cap(res.horary.signLord),
        nakshatra: EN_NAKS[res.horary.star],
        starLord: cap(res.horary.starLord),
        subLord: cap(res.horary.subLord),
        subSubLord: cap(res.horary.subSubLord),
        range: dms(res.horary.start, true) + ' - ' + dms(res.horary.end, true)
      };
    }
    return out;
  }

  function renderSummary(mode, res, rp, dasha, liveTransit, multiSystem) {
    if (statusEl) {
      statusEl.textContent = mode === 'horary'
        ? L.chartLoadedHorary.replace('{n}', String(res.horary.n))
        : L.chartLoadedBirth;
    }
    var asc = res.cusps[0];
    var moon = res.planets.filter(function (p) { return p.key === 'moon'; })[0];
    var topRp = rp.list.slice(0, 4).map(function (x) {
      return lordDisplay(x.lord) + (x.count > 1 ? '×' + x.count : '');
    }).join(', ');
    var dbaText = lordDisplay(dasha.currentMaha.lord) + ' → ' +
      lordDisplay(dasha.currentBhukti.lord) + ' → ' +
      lordDisplay(dasha.currentAntara.lord);

    var items = [
      [L.lagna, rashiDisplay(asc.rashi) + ' (' + lordDisplay(asc.subLord) + ' Sub)'],
      [L.moonStar, nakDisplay(moon.nakshatra) + ' · ' + lordDisplay(moon.subLord)],
      [L.dba, dbaText],
      [L.rp, topRp]
    ];
    if (dasha.currentSookshma) {
      var spText = lordDisplay(dasha.currentSookshma.lord);
      if (dasha.currentPrana) spText += ' → ' + lordDisplay(dasha.currentPrana.lord);
      items.push([L.sookshma || 'Sookshma / Prana', spText]);
    }
    if (res.fortuna) {
      items.push([L.fortuna || 'Fortuna (Fo)', 'H' + res.fortuna.house + ' · ' + rashiDisplay(res.fortuna.rashi) + ' (' + lordDisplay(res.fortuna.subLord) + ')']);
    }
    if (liveTransit && Array.isArray(liveTransit.tripleLocks) && liveTransit.tripleLocks.length) {
      var tlTxt = liveTransit.tripleLocks.slice(0, 2).map(function (t) {
        return lordDisplay(t.planet) + ' H' + t.natalHouse;
      }).join(', ');
      items.push(['Gochar Lock', tlTxt]);
    }
    if (multiSystem && multiSystem.vedic && multiSystem.vedic.sadeSati && multiSystem.vedic.sadeSati.phase !== 'none') {
      items.push(['Sade Sati / Dhaiya', cap(multiSystem.vedic.sadeSati.phase)]);
    }
    if (multiSystem && multiSystem.jaimini && multiSystem.jaimini.karakas) {
      items.push(['Jaimini AK / DK', multiSystem.jaimini.karakas.AK + ' / ' + multiSystem.jaimini.karakas.DK]);
    }
    if (multiSystem && multiSystem.dashaSandhi && multiSystem.dashaSandhi.active) {
      items.push(['Sandhi Alert', 'Active (' + multiSystem.dashaSandhi.days + 'd)']);
    }
    if (multiSystem && Array.isArray(multiSystem.boundaryAlerts) && multiSystem.boundaryAlerts.length && !(state.chartPayload && state.chartPayload.timeUnknown)) {
      items.push(['BTR Alert', multiSystem.boundaryAlerts.length + ' border cusp(s)']);
    }
    if (state.chartPayload && state.chartPayload.timeUnknown) {
      var noTimeLimits = {
        en: 'Cannot be judged without birth time: Lagna/Ascendant, house cusps & placements, KP sub-lords, D9/D10 charts, birth-time rectification, and exact dasha/event timing windows.',
        hg: 'Birth time bina ye nahi dekha ja sakta: Lagna, house cusps/placements, KP sub-lords, D9/D10 charts, time rectification aur exact dasha/event timing.',
        hi: 'जन्म समय के बिना ये नहीं देखा जा सकता: लग्न, भाव कस्प व स्थिति, KP उप स्वामी, D9/D10 चार्ट, समय सुधार और सटीक दशा/घटना समय।',
        or: 'ଜନ୍ମ ସମୟ ବିନା ଏହା ଦେଖାଯାଇପାରିବ ନାହିଁ: ଲଗ୍ନ, ଭାବ କସ୍ପ ଓ ଅବସ୍ଥାନ, KP ଉପ ସ୍ୱାମୀ, D9/D10 ଚାର୍ଟ, ସମୟ ସଂଶୋଧନ ଏବଂ ସଠିକ୍ ଦଶା/ଘଟଣା ସମୟ।'
      };
      items = [
        ['', qualityText[lang] || qualityText.en],
        ['Limit', noTimeLimits[lang] || noTimeLimits.en]
      ];
    }
    var sensitivity = state.chartPayload && state.chartPayload.timeSensitivity;
    if (sensitivity && sensitivity.method &&
        [sensitivity.cuspChanges, sensitivity.planetHouseChanges, sensitivity.moonChanges, sensitivity.dashaLordChanges, sensitivity.divisionalChanges]
          .some(function (changes) { return changes && changes.length; })) {
      items.unshift(['', sensitivityText[lang] || sensitivityText.en]);
    }
    if (res.horary) {
      items.unshift([L.horarySeg, '#' + res.horary.n + ' · ' + rashiDisplay(res.horary.sign) + ' (' + lordDisplay(res.horary.subLord) + ')']);
    }
    if (chipsEl) {
      chipsEl.innerHTML = items.map(function (it) {
        return '<span class="chip chip--gold"><strong>' + U.esc(it[0]) + ':</strong> ' + U.esc(it[1]) + '</span>';
      }).join('');
    }
    if (cuspsTableEl) {
      var ch = L.cuspHead.map(function (h) { return '<th>' + U.esc(h) + '</th>'; }).join('');
      var cr = res.cusps.map(function (c) {
        return '<tr><td><strong>' + c.house + '</strong></td><td>' + U.esc(rashiDisplay(c.rashi)) + '</td><td>' +
          U.esc(lordDisplay(c.starLord)) + '</td><td><strong>' + U.esc(lordDisplay(c.subLord)) + '</strong></td><td>' +
          U.esc(lordDisplay(c.subSubLord)) + '</td></tr>';
      }).join('');
      cuspsTableEl.innerHTML = '<thead><tr>' + ch + '</tr></thead><tbody>' + cr + '</tbody>';
    }
    if (planetsTableEl) {
      var ph = L.planetHead.map(function (h) { return '<th>' + U.esc(h) + '</th>'; }).join('');
      var pr = res.planets.map(function (p) {
        return '<tr><td><strong>' + U.esc(lordDisplay(p.key)) + '</strong></td><td>' + p.house + '</td><td>' +
          U.esc(rashiDisplay(p.rashi)) + '</td><td>' + U.esc(lordDisplay(p.starLord)) + '</td><td><strong>' +
          U.esc(lordDisplay(p.subLord)) + '</strong></td><td>' + U.esc(p.retro ? L.retro : L.direct) + '</td></tr>';
      }).join('');
      planetsTableEl.innerHTML = '<thead><tr>' + ph + '</tr></thead><tbody>' + pr + '</tbody>';
    }
    if (chartSvgEl && E && E.renderChartSwitcher) {
      E.renderChartSwitcher(chartSvgEl, res, lang, { timeUnknown: !!(state.chartPayload && state.chartPayload.timeUnknown) });
    } else if (chartSvgEl && E && E.northChartSvg) {
      chartSvgEl.innerHTML = E.northChartSvg(res, lang);
    }
    if (state.chartPayload && state.chartPayload.timeUnknown) {
      if (cuspsTableEl) cuspsTableEl.innerHTML = '';
      if (planetsTableEl) planetsTableEl.innerHTML = '';
      if (chartSvgEl) chartSvgEl.textContent = qualityText[lang] || qualityText.en;
      if (dashEl) dashEl.innerHTML = '';
      return;
    }
    if (dashEl && multiSystem && multiSystem.consensus) {
      var cons = multiSystem.consensus;
      var keys = [
        ['business', L.business || (lang === 'hi' ? 'व्यापार' : 'Business')],
        ['job', L.job || (lang === 'hi' ? 'नौकरी' : 'Job')],
        ['marriage', L.marriage || (lang === 'hi' ? 'विवाह' : 'Marriage')],
        ['wealth', L.wealth || (lang === 'hi' ? 'धन' : 'Wealth')],
        ['health', L.health || (lang === 'hi' ? 'स्वास्थ्य' : 'Health')]
      ];
      var bars = keys.map(function (pair) {
        var c = cons[pair[0]];
        if (!c) return '';
        var num = parseInt(c.votes, 10) || 0;
        var pct = Math.max(12, Math.min(100, num * 25));
        var cls = num >= 4 ? 'is-hi' : (num === 3 ? 'is-good' : (num === 2 ? 'is-mid' : 'is-lo'));
        return '<div class="kpc-bar"><div class="kpc-bar__top"><span>' + U.esc(pair[1]) + '</span><strong>' + U.esc(c.votes) + '</strong></div><div class="kpc-bar__track"><i class="' + cls + '" style="width:' + pct + '%"></i></div></div>';
      }).join('');
      var mdStart = Date.parse(dasha.currentMaha.start + 'T00:00:00Z');
      var mdEnd = Date.parse(dasha.currentMaha.end + 'T00:00:00Z');
      var mdPct = (isFinite(mdStart) && isFinite(mdEnd) && mdEnd > mdStart)
        ? Math.max(2, Math.min(99, Math.round(((Date.now() - mdStart) / (mdEnd - mdStart)) * 100)))
        : 0;
      var gemTop = res.gemstoneAudit && res.gemstoneAudit.topPick;
      var gemBtn = gemTop
        ? '<button type="button" class="kpc-gem-pill" id="kpc-dash-gem">💎 <strong>' + U.esc(gemTop.stone) + '</strong> <span>(' + U.esc(lordDisplay(gemTop.planet)) + ' · Safe #1)</span></button>'
        : '';
      dashEl.innerHTML =
        '<div class="kpc-dash__grid">' + bars + '</div>' +
        '<div class="kpc-md-prog"><div class="kpc-md-prog__top"><span>' + U.esc(lordDisplay(dasha.currentMaha.lord)) + ' MD</span><span>' + U.esc(dasha.currentMaha.start.slice(0, 4)) + ' – ' + U.esc(dasha.currentMaha.end.slice(0, 4)) + ' · ' + mdPct + '%</span></div><div class="kpc-bar__track"><i class="is-gold" style="width:' + mdPct + '%"></i></div></div>' +
        gemBtn;
      dashEl.hidden = false;
      var gemBtnEl = document.getElementById('kpc-dash-gem');
      if (gemBtnEl && gemBtnEl.addEventListener) {
        gemBtnEl.addEventListener('click', function () {
          askQuestion(lang === 'hi'
            ? 'मेरे लिए सबसे सुरक्षित रत्न कौन सा है (कितने रत्ती, धातु, उंगली, दिन) और किस रत्न से बचना चाहिए?'
            : (lang === 'hg' ? 'Mere liye sabse safe gemstone kaunsa hai (ratti, dhatu, ungli, din) aur kaunse ratna se bachna chahiye?' : 'Which gemstone is safest for me (ratti, metal, finger, day) and which stones should I avoid?'));
        });
      }
    } else if (dashEl) {
      dashEl.hidden = true;
    }
    if (chartDrawerEl && window.innerWidth) {
      chartDrawerEl.open = window.innerWidth >= 960;
    }
  }

  function chatStoreKey() {
    var p = state.urlParams || {};
    if ((p.mode === 'horary' && p.h) || (p.dob && p.bt)) {
      return 'dag_chat_v2_' + JSON.stringify([lang, p.mode, p.h, p.dob, p.bt, p.date, p.time, String(p.city || '').toLowerCase().trim(), p.lat, p.lon, p.tz, p.noTime || '0', (state.chartPayload || {}).settings]);
    }
    return '';
  }

  var RESTORE_TXT = {
    en: { msg: 'Saved conversation on this device ({n} messages)', resume: 'Continue chat', fresh: 'Start fresh' },
    hg: { msg: 'Is device par pichli chat saved hai ({n} msgs)', resume: 'Continue karein', fresh: 'Fresh start' },
    hi: { msg: 'इस डिवाइस पर पिछली बातचीत सहेजी है ({n} संदेश)', resume: 'जारी रखें', fresh: 'नई शुरुआत' },
    or: { msg: 'ଏହି ଡିଭାଇସ୍‌ରେ ପୂର୍ବ ଚାଟ୍ ଅଛି ({n}ଟି ବାର୍ତ୍ତା)', resume: 'ଆଗକୁ ବଢ଼ାନ୍ତୁ', fresh: 'ନୂଆ ଚାଟ୍' },
    mr: { msg: 'या डिव्हाइसवर मागील चॅट जतन आहे ({n} संदेश)', resume: 'पुढे चालू ठेवा', fresh: 'नवीन सुरू करा' },
    gu: { msg: 'આ ઉપકરણ પર પાછલી ચેટ સાચવેલી છે ({n} સંદેશ)', resume: 'ચાલુ રાખો', fresh: 'નવી શરૂઆત' },
    bn: { msg: 'এই ডিভাইসে আগের চ্যাট সেভ আছে ({n}টি বার্তা)', resume: 'চালিয়ে যান', fresh: 'নতুন শুরু' }
  };

  function peekChatHistory() {
    var k = chatStoreKey();
    if (!k) return [];
    try {
      var raw = window.localStorage && window.localStorage.getItem(k);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.slice(-24) : [];
    } catch (e) { return []; }
  }

  function hideRestoreBar() {
    if (!restoreBarEl) return;
    restoreBarEl.hidden = true;
    restoreBarEl.innerHTML = '';
  }

  function updateRestoreBanner() {
    if (!restoreBarEl || !document.createElement) return;
    var saved = peekChatHistory();
    if (!saved.length || state.history.length > 0) { hideRestoreBar(); return; }
    var rt = RESTORE_TXT[lang] || RESTORE_TXT.en;
    restoreBarEl.innerHTML = '';
    var txt = document.createElement('span');
    txt.className = 'kpc-restore-bar__txt';
    txt.textContent = rt.msg.replace('{n}', String(saved.length));
    var acts = document.createElement('div');
    acts.className = 'kpc-restore-bar__acts';
    var resBtn = document.createElement('button');
    resBtn.type = 'button';
    resBtn.className = 'btn btn--gold btn--sm';
    resBtn.id = 'kpc-restore-btn';
    resBtn.textContent = rt.resume;
    if (resBtn.addEventListener) {
      resBtn.addEventListener('click', function () {
        restoreChatHistory();
        hideRestoreBar();
      });
    }
    var frBtn = document.createElement('button');
    frBtn.type = 'button';
    frBtn.className = 'btn btn--line btn--sm';
    frBtn.id = 'kpc-restore-clear';
    frBtn.textContent = rt.fresh;
    if (frBtn.addEventListener) {
      frBtn.addEventListener('click', function () {
        clearChatHistory();
        hideRestoreBar();
      });
    }
    acts.appendChild(resBtn);
    acts.appendChild(frBtn);
    restoreBarEl.appendChild(txt);
    restoreBarEl.appendChild(acts);
    restoreBarEl.hidden = false;
  }

  function saveChatHistory() {
    var k = chatStoreKey();
    if (!k) return;
    try {
      if (window.localStorage) window.localStorage.setItem(k, JSON.stringify(state.history.slice(-24)));
    } catch (e) {}
  }

  function restoreChatHistory() {
    var arr = peekChatHistory();
    if (!arr.length) return false;
    state.history = arr.slice(-24);
    state.history.forEach(function (m) {
      if (m && m.text) addMessage(m.role === 'user' ? 'user' : 'ai', m.text, false);
    });
    return true;
  }

  function clearChatHistory() {
    var k = chatStoreKey();
    if (!k) return;
    try { if (window.localStorage) window.localStorage.removeItem(k); } catch (e) {}
  }

  function stopWaitProgress() {
    if (state.progressTimer && typeof clearInterval === 'function') {
      clearInterval(state.progressTimer);
    }
    state.progressTimer = null;
  }

  function resetConversation(skipClear) {
    stopWaitProgress();
    state.requestId++;
    if (state.requestController) state.requestController.abort();
    state.requestController = null;
    state.busy = false;
    state.userScrolledUp = false;
    if (sendBtn) sendBtn.disabled = false;
    if (messagesEl && messagesEl.setAttribute) messagesEl.setAttribute('aria-busy', 'false');
    state.interactionId = null;
    state.history = [];
    if (!skipClear) clearChatHistory();
    hideRestoreBar();
    if (messagesEl) messagesEl.innerHTML = '';
    if (emptyEl) emptyEl.hidden = false;
    setError('');
  }

  function loadBirthChart(scroll) {
    clearReport();
    setError('');
    var loadId = ++state.chartLoadId;
    state.chartPayload = null;
    if (workspace) workspace.hidden = true;
    resetConversation(true);
    var noTime = Boolean(bNoTimeEl && bNoTimeEl.checked);
    var dateVal = bDateEl && bDateEl.value;
    var dt = U.parseIso(bDateEl && bDateEl.value);
    var tm = noTime ? [12, 0, 0] : U.parseTime(bTimeEl && bTimeEl.value);
    if (!dt || !tm) { alert(L.alertDateTime); return false; }
    var city = (bCityEl && bCityEl.value.trim()) || 'Delhi';
    var name = (bNameEl && bNameEl.value.trim()) || '';
    var timeStr = noTime ? '12:00' : bTimeEl.value;
    var opts = J.kpSettings({ ayanamsaMode: ayanEl && ayanEl.value, nodeMode: nodeEl && nodeEl.value });
    var btrOn = !noTime && !!(btrEl && btrEl.checked);
    var evDate = btrEvDateEl && btrEvDateEl.value;
    var evType = (btrEvTypeEl && btrEvTypeEl.value) || 'marriage';
    U.resolvePlace(bCityEl, dateVal, timeStr, function (place) {
      if (loadId !== state.chartLoadId || !place) return;
      try {
        var birthMs = Date.UTC(dt.y, dt.m - 1, dt.d, tm[0], tm[1], tm[2]) - place.tzOffset * 3600000;
        if (birthMs > Date.now()) { alert(L.alertDateTime); return; }
        var input = { year: dt.y, month: dt.m, day: dt.d, hour: tm[0], minute: tm[1], second: tm[2], tzOffset: place.tzOffset, lat: place.lat, lon: place.lon };
        var res = J.kpChart(input, opts);
        var rp = J.kpRuling(input, opts);
        var rpLords = rp.list.map(function (x) { return x.lord; });
        var btrWindows = (btrOn && J.kpBtrCheck)
          ? J.kpBtrCheck(input, 15, rpLords, opts)
          : null;
        var btrEventWindows = (btrOn && evDate && J.kpEventBtr)
          ? J.kpEventBtr(input, evDate, evType, 15, rpLords, opts)
          : null;
        var moon = res.planets.filter(function (p) { return p.key === 'moon'; })[0];
        var referenceUtcMs = Date.now();
        var dasha = J.kpDasha(moon.lon, birthMs, referenceUtcMs);
        if (!dasha.currentMaha || !dasha.currentMaha.active) { alert(L.errCalc); return; }
        var liveTransit = J.kpLiveTransit ? J.kpLiveTransit(res, Date.now(), dasha, opts) : null;
        var multiSystem = (window.MultiSystem && window.MultiSystem.analyze)
          ? window.MultiSystem.analyze({ kpChart: res, birthUtcMs: birthMs, nowMs: Date.now(), liveTransit: liveTransit, dasha: dasha, birthDateStr: dateVal, name: name })
          : null;

        state.chartPayload = serializeChart('birth', { name: name, date: dateVal, time: noTime ? 'Unknown (12:00 ref)' : timeStr, city: city + ' (' + place.tz + ')' }, res, rp, dasha, noTime ? null : btrWindows, liveTransit, noTime ? null : btrEventWindows, multiSystem);
        state.chartPayload.dataQuality = { source: 'client-computed, not independently server-verified', timezone: place.tz, tzOffset: place.tzOffset, utc: new Date(birthMs).toISOString(), lat: place.lat, lon: place.lon, timeAccuracy: noTime ? 'unknown; noon reference only; Moon, signs and dasha may change' : 'user supplied; not rectified', houseFallback: !!res.fallback };
        if (!noTime && window.ProEngine) {
          try {
            var PE = window.ProEngine;
            var vg = PE.computeVargas ? PE.computeVargas(res) : null;
            var sb = PE.computeShadbala ? PE.computeShadbala(res, input, J) : null;
            var am = PE.computeAspectMatrix ? PE.computeAspectMatrix(res) : null;
            var vr = PE.computeTajikaVarshaphal ? PE.computeTajikaVarshaphal(res, birthMs, referenceUtcMs, input, opts, J) : null;
            var cal = PE.computeEventCalendar ? PE.computeEventCalendar(res, birthMs, referenceUtcMs, input, opts, J) : null;
            var actMudda = vr && vr.muddaDasha ? vr.muddaDasha.filter(function (m) { return m.active; })[0] : null;
            state.chartPayload.pro = {
              shadbala: sb ? { strongest: cap(sb.strongest), weakest: cap(sb.weakest), ranks: sb.rows.map(function (r) { return cap(r.planet).slice(0, 2) + ':' + r.rupas + 'R(' + r.pctOfRequired + '%#' + r.rank + ')'; }) } : null,
              vargas: vg ? { vargottama: vg.vargottama, vimshopaka: vg.vimshopaka } : null,
              aspects: am && am.tightHits ? am.tightHits.slice(0, 6).map(function (h) { return h.a + '-' + h.b + ' ' + h.angle + '°(' + h.orb + '°)'; }) : [],
              varshaphal: vr ? { year: vr.runningYear, solarReturn: vr.solarReturnLocal, asc: vr.varshaAsc, muntha: vr.munthaSign + ' H' + vr.munthaHouse, varshesha: cap(vr.varshesha), activeMudda: actMudda ? (cap(actMudda.lord) + ' till ' + actMudda.end) : null, sahams: vr.sahams.slice(0, 4).map(function (s) { return s.name.split(' ')[0] + ':' + s.sign + '(H' + s.house + ')'; }) } : null,
              calendar6m: Array.isArray(cal) ? cal.slice(0, 6).map(function (m) { return m.label + ':' + m.topArea + ' ' + m.topScore + '%' + (m.caution ? '!' : ''); }) : []
            };
          } catch (proErr) {}
        }
        if (!noTime && window.KpAdvanced) {
          try {
            var KA = window.KpAdvanced;
            var pack = KA.computeCompleteRemedyPack ? KA.computeCompleteRemedyPack(res, multiSystem && multiSystem.lalKitab, lang) : null;
            var cil = KA.computeCuspalInterlinks ? KA.computeCuspalInterlinks(res) : null;
            var trgs = KA.computeTransitTriggers ? KA.computeTransitTriggers(res, dasha, referenceUtcMs, input, opts, J) : [];
            state.chartPayload.kpAdv = {
              remedy: pack ? {
                stone: pack.primaryGemstone.stone, planet: pack.primaryGemstone.planet, sub: pack.primaryGemstone.substitute,
                ratti: pack.primaryGemstone.ratti, metal: pack.primaryGemstone.metal, finger: pack.primaryGemstone.finger,
                day: pack.primaryGemstone.day, mantra: pack.primaryGemstone.mantra,
                hybridScore: pack.primaryGemstone.hybridScore, kpPureScore: pack.primaryGemstone.kpPureScore,
                avoid: pack.avoidGemstones.map(function (a) { return a.stone + '(' + a.planet + ')'; })
              } : null,
              lalKitab: pack ? pack.lalKitabRemedies : [],
              triggers: trgs.slice(0, 5).map(function (t) { return t.start + '–' + t.end + ': ' + t.planet + ' (' + t.area + ')'; }),
              exceptions: cil ? cil.exceptions.map(function (e) { return e.planet + ':' + e.kind; }) : [],
              cilKey: cil ? cil.links.filter(function (l) { return [1, 2, 6, 7, 10, 11].indexOf(l.house) >= 0; }).map(function (l) { return 'H' + l.house + ':' + l.verdict; }) : []
            };
          } catch (advErr) {}
        }
        if (!noTime && J.kpTimeSensitivity && birthMs + 15 * 60000 <= Date.now()) {
          try { state.chartPayload.timeSensitivity = J.kpTimeSensitivity(input, opts, Date.now()); }
          catch (error) { state.chartPayload.timeSensitivity = { status: 'unavailable' }; }
        }
        if (noTime) state.chartPayload.timeUnknown = true;
        prepareReport(res, dasha, referenceUtcMs);
        state.urlParams = { mode: 'birth', dob: dateVal, bt: timeStr, city: city, ayanamsa: opts.ayanamsaMode, nodeMode: opts.nodeMode };
        if (noTime) state.urlParams.noTime = '1';
        if (name) state.urlParams.name = name;
        if (isFinite(place.lat) && isFinite(place.lon)) { state.urlParams.lat = place.lat; state.urlParams.lon = place.lon; if (place.tz) state.urlParams.tz = place.tz; }

        renderCalculationAudit();
        renderSummary('birth', res, rp, dasha, liveTransit, multiSystem);
        resetConversation(true);
        updateRestoreBanner();
        if (workspace) workspace.hidden = false;
        if (window.dagTrack) window.dagTrack('chart_created');
        U.setUrl('/kp-chat/', state.urlParams);
        if (E && E.SavedCharts) {
          E.SavedCharts.save({
            name: name, dob: dateVal, bt: timeStr, noTime: noTime,
            city: city, lat: place.lat, lon: place.lon, tz: place.tz, ayanamsaMode: opts.ayanamsaMode, nodeMode: opts.nodeMode
          });
          E.SavedCharts.render(savedEl, loadSavedBirth, lang);
        }
      } catch (e) {
        alert(L.errCalc);
      }
    });
    return true;
  }

  function loadHoraryChart(scroll) {
    clearReport();
    setError('');
    var loadId = ++state.chartLoadId;
    state.chartPayload = null;
    if (workspace) workspace.hidden = true;
    resetConversation(true);
    var n = Number(hNumEl && hNumEl.value);
    if (!(n >= 1 && n <= 249 && n % 1 === 0)) { alert(L.alertHorary); return false; }
    var dateVal = (hDateEl && hDateEl.value) || U.todayIso();
    var timeVal = (hTimeEl && hTimeEl.value) || nowHm();
    if (hDateEl && !hDateEl.value) hDateEl.value = dateVal;
    if (hTimeEl && !hTimeEl.value) hTimeEl.value = timeVal;
    var dt = U.parseIso(dateVal);
    var tm = U.parseTime(timeVal);
    if (!dt || !tm) { alert(L.alertDateTime); return false; }
    var city = (hCityEl && hCityEl.value.trim()) || 'Delhi';
    var opts = J.kpSettings({ ayanamsaMode: ayanEl && ayanEl.value, nodeMode: nodeEl && nodeEl.value });
    U.resolvePlace(hCityEl, dateVal, timeVal, function (place) {
      if (loadId !== state.chartLoadId || !place) return;
      try {
        var input = { year: dt.y, month: dt.m, day: dt.d, hour: tm[0], minute: tm[1], second: tm[2], tzOffset: place.tzOffset, lat: place.lat, lon: place.lon };
        var res = J.kpHoraryChart(n, input, opts);
        if (!res) { alert(L.alertHorary); return; }
        var hTransit = J.kpLiveTransit ? J.kpLiveTransit(res, Date.now(), res.dasha, opts) : null;
        var hUtcMs = Date.UTC(dt.y, dt.m - 1, dt.d, tm[0], tm[1], tm[2]) - place.tzOffset * 3600000;
        var hMs = (window.MultiSystem && window.MultiSystem.analyze)
          ? window.MultiSystem.analyze({ kpChart: res, birthUtcMs: hUtcMs, nowMs: Date.now(), liveTransit: hTransit, dasha: res.dasha, birthDateStr: dateVal, name: '' })
          : null;
        state.chartPayload = serializeChart('horary', { name: '', date: dateVal, time: timeVal, city: city + ' (' + place.tz + ')' }, res, res.ruling, res.dasha, null, hTransit, null, hMs);
        state.chartPayload.dataQuality = { source: 'client-computed, not independently server-verified', timezone: place.tz, tzOffset: place.tzOffset, utc: new Date(hUtcMs).toISOString(), lat: place.lat, lon: place.lon, timeAccuracy: 'user supplied horary cast time; not a birth time', houseFallback: !!res.fallback };
        var qKeyParam = (U.param && U.param('qKey')) || 'job';
        if (J.KP_QUESTION_RULES && !J.KP_QUESTION_RULES[qKeyParam]) qKeyParam = 'job';
        if (J.kpJudgeQuestion) {
          state.chartPayload.kpVerdict = J.kpJudgeQuestion(res, res.ruling, qKeyParam, res.dasha);
        }
        prepareReport(res, res.dasha, hUtcMs);
        state.urlParams = { mode: 'horary', h: n, qKey: qKeyParam, city: city, date: dateVal, time: timeVal, ayanamsa: opts.ayanamsaMode, nodeMode: opts.nodeMode };
        if (isFinite(place.lat) && isFinite(place.lon)) { state.urlParams.lat = place.lat; state.urlParams.lon = place.lon; if (place.tz) state.urlParams.tz = place.tz; }

        renderCalculationAudit();
        renderSummary('horary', res, res.ruling, res.dasha, hTransit, hMs);
        resetConversation(true);
        updateRestoreBanner();
        if (workspace) workspace.hidden = false;
        if (window.dagTrack) window.dagTrack('chart_created');
        U.setUrl('/kp-chat/', state.urlParams);
      } catch (e) {
        alert(L.errCalc);
      }
    });
    return true;
  }

  // सुरक्षित Markdown-lite रेंडरर (कोई raw innerHTML XSS नहीं)
  function appendInlineText(parent, line) {
    var parts = String(line).split(/(\*\*[^*]+\*\*)/g);
    parts.forEach(function (part) {
      if (part.length > 4 && part.slice(0, 2) === '**' && part.slice(-2) === '**') {
        var st = document.createElement('strong');
        st.textContent = part.slice(2, -2);
        parent.appendChild(st);
      } else if (part) {
        parent.appendChild(document.createTextNode(part));
      }
    });
  }

  var EVID_SUMMARY = {
    en: 'Chart Evidence (Planet · House · Dasha)',
    hg: 'Chart Proof Dekhein (Grah · Bhav · Dasha)',
    hi: 'चार्ट प्रमाण देखें (ग्रह · भाव · दशा)',
    or: 'ଚାର୍ଟ ପ୍ରମାଣ ଦେଖନ୍ତୁ (ଗ୍ରହ · ଭାବ · ଦଶା)'
  };
  var WAIT_STEPS = {
    en: ['Reading your chart & active dasha…', 'Checking planets, houses & limits…', 'Drafting plain-language guidance…', 'Still waiting — almost ready…'],
    hg: ['Aapka chart aur dasha padh rahe hain…', 'Planets, houses aur limits check ho rahe hain…', 'Simple bhasha me jawab ban raha hai…', 'Bas thoda aur samay — taiyaar ho raha hai…'],
    hi: ['आपका चार्ट और दशा पढ़ रहे हैं…', 'ग्रह, भाव और सीमाएँ जाँच रहे हैं…', 'सरल भाषा में उत्तर तैयार हो रहा है…', 'थोड़ी प्रतीक्षा और — लगभग तैयार…'],
    or: ['ଆପଣଙ୍କ ଚାର୍ଟ ଓ ଦଶା ପଢ଼ାଯାଉଛି…', 'ଗ୍ରହ, ଭାବ ଓ ସୀମା ଯାଞ୍ଚ ହେଉଛି…', 'ସରଳ ଭାଷାରେ ଉତ୍ତର ତିଆରି ହେଉଛି…', 'ଆଉ ଟିକିଏ ଅପେକ୍ଷା — ପ୍ରାୟ ପ୍ରସ୍ତୁତ…']
  };

  function renderFormattedBody(container, text) {
    var lines = String(text || '').replace(/\r\n/g, '\n').split('\n');
    var target = container;
    var list = null;
    var inEvidence = false;
    var evHeadRe = /^(?:#{1,4}\s*)?(?:\*\*)?\s*2[.)]\s*(?:\*\*)?\s*(?:Chart\s*Evidence|Chart\s*Proof|Technical\s*(?:KP|Vedic|Proof|Evidence)|चार्ट\s*प्रमाण|ग्रह\s*प्रमाण|ଚାର୍ଟ\s*ପ୍ରମାଣ|ପ୍ରମାଣ)/i;
    var nextSecRe = /^(?:#{1,4}\s*)?(?:\*\*)?\s*[345][.)]\s*/;
    lines.forEach(function (raw) {
      var line = raw.trim();
      if (!line) { list = null; return; }
      if (!inEvidence && evHeadRe.test(line)) {
        list = null;
        inEvidence = true;
        var det = document.createElement('details');
        det.className = 'kpc-evidence';
        var sum = document.createElement('summary');
        sum.textContent = EVID_SUMMARY[getReplyLang()] || EVID_SUMMARY[lang] || EVID_SUMMARY.en;
        var evBody = document.createElement('div');
        evBody.className = 'kpc-evidence__body';
        det.appendChild(sum);
        det.appendChild(evBody);
        container.appendChild(det);
        target = evBody;
        return;
      }
      if (inEvidence && nextSecRe.test(line)) {
        inEvidence = false;
        list = null;
        target = container;
      }
      var bullet = /^[-*•]\s+(.*)$/.exec(line);
      if (bullet) {
        if (!list) {
          list = document.createElement('ul');
          target.appendChild(list);
        }
        var li = document.createElement('li');
        appendInlineText(li, bullet[1]);
        list.appendChild(li);
        return;
      }
      list = null;
      var hMatch = /^#{1,4}\s+(.*)$/.exec(line);
      if (hMatch) {
        var h4 = document.createElement('h4');
        appendInlineText(h4, hMatch[1]);
        target.appendChild(h4);
        return;
      }
      var p = document.createElement('p');
      appendInlineText(p, line);
      target.appendChild(p);
    });
  }

  function extractNextChips(raw) {
    var src = String(raw || '');
    var chips = [];
    var clean = src.replace(/\[\[\s*NEXT\s*:\s*([^\]]+)\]\]/gi, function (_, list) {
      String(list || '').split('|').forEach(function (item) {
        var t = item.replace(/^[-*•\d.)\s]+/, '').trim();
        if (t && t.length <= 64 && chips.length < 3) chips.push(t);
      });
      return '';
    }).trim();
    if (!chips.length) {
      chips = Array.isArray(L.nextDefaults) ? L.nextDefaults.slice(0, 3) : ['Give me easy remedies', 'When is the best timing?', 'How are career & finances?'];
    }
    return { cleanText: clean, chips: chips };
  }

  function timeNowStr() {
    try {
      var d = new Date();
      var h = d.getHours(), m = d.getMinutes();
      var ap = h >= 12 ? 'PM' : 'AM';
      h = h % 12 || 12;
      return h + ':' + (m < 10 ? '0' : '') + m + ' ' + ap;
    } catch (e) { return ''; }
  }

  function isSimpleGreeting(txt) {
    return /^(hi+|hey+|hello+|namaste|namaskar|pranam|radhe radhe|jai shri ram|good (morning|afternoon|evening)|kaise ho|how are you)[!.?🙏\s]*$/i.test(String(txt || '').trim());
  }

  function addMessage(role, text, pending, modelName, validation) {
    if (emptyEl) emptyEl.hidden = true;
    var parsed = (role !== 'user' && !pending) ? extractNextChips(text) : { cleanText: text, chips: [] };
    var displayText = parsed.cleanText;
    var wrap = document.createElement('article');
    wrap.className = 'kpc-msg kpc-msg--' + (role === 'user' ? 'user' : 'ai') + (pending ? ' is-pending' : '');
    var meta = document.createElement('div');
    meta.className = 'kpc-msg__role';
    var ts = timeNowStr();
    meta.textContent = (role === 'user' ? L.you : L.ai) + (ts ? ' · ' + ts : '');
    var body = document.createElement('div');
    body.className = 'kpc-msg__body';
    if (role === 'user' || pending) {
      if (pending) {
        var dots = document.createElement('span');
        dots.className = 'kpc-typing';
        dots.setAttribute('aria-hidden', 'true');
        dots.innerHTML = '<i></i><i></i><i></i>';
        body.appendChild(dots);
        var pTxt = document.createElement('span');
        pTxt.className = 'kpc-progress-step';
        pTxt.textContent = text;
        body.appendChild(pTxt);
      } else {
        body.textContent = displayText;
      }
    } else {
      renderFormattedBody(body, displayText);
    }
    wrap.appendChild(meta);
    wrap.appendChild(body);
    if (role !== 'user' && !pending && validation && typeof validation === 'object' && typeof wrap.appendChild === 'function') {
      var vBox = document.createElement('div');
      var chk = validation.checked || {};
      var hasWarn = Array.isArray(validation.warnings) && validation.warnings.length > 0;
      var hasMiss = Array.isArray(validation.mismatches) && validation.mismatches.length > 0;
      vBox.className = 'kpc-verify ' + (hasMiss ? 'is-warn' : (hasWarn ? 'is-note' : 'is-ok'));
      if (hasMiss) {
        var vHead = document.createElement('strong');
        vHead.textContent = lang === 'hi' ? '⚠ चार्ट से मिलान जाँचें: ' : (lang === 'hg' ? '⚠ Chart mismatch check karein: ' : '⚠ Verify against chart: ');
        vBox.appendChild(vHead);
        vBox.appendChild(document.createTextNode(validation.mismatches.join(' · ')));
      } else {
        var counts = (chk.planets || 0) + 'P · ' + (chk.houses || 0) + 'H · ' + (chk.dates || 0) + 'D';
        vBox.textContent = (hasWarn ? 'ℹ ' : '✓ ') + (lang === 'hi' ? 'चार्ट जाँचा गया (' + counts + ')' : (lang === 'hg' ? 'Chart checked (' + counts + ')' : 'Chart-checked (' + counts + ')')) + (hasWarn ? ' — ' + validation.warnings[0] : '');
      }
      wrap.appendChild(vBox);
    }
    if (role !== 'user' && !pending && typeof wrap.appendChild === 'function') {
      if (parsed.chips && parsed.chips.length) {
        var nextWrap = document.createElement('div');
        nextWrap.className = 'kpc-next-wrap';
        var nextLbl = document.createElement('span');
        nextLbl.className = 'kpc-next-lbl';
        nextLbl.textContent = L.nextPrompt || (lang === 'hi' ? 'आगे क्या पूछें?' : (lang === 'hg' ? 'Aage kya puchein?' : 'Continue chatting:'));
        var nextRow = document.createElement('div');
        nextRow.className = 'kpc-next-row';
        parsed.chips.forEach(function (chipLabel) {
          var nb = document.createElement('button');
          nb.type = 'button';
          nb.className = 'kpc-next-btn';
          nb.textContent = chipLabel + ' →';
          if (nb.addEventListener) {
            nb.addEventListener('click', function () {
              askQuestion(chipLabel);
            });
          }
          nextRow.appendChild(nb);
        });
        nextWrap.appendChild(nextLbl);
        nextWrap.appendChild(nextRow);
        wrap.appendChild(nextWrap);
      }
      var fb = document.createElement('div');
      fb.className = 'kpc-feedback at-actions';
      var up = document.createElement('button');
      up.type = 'button';
      up.className = 'kpc-fb-btn at-act';
      up.title = L.accurate || (lang === 'hi' ? 'सटीक लगा' : 'Accurate');
      up.setAttribute('aria-label', up.title);
      up.textContent = '👍';
      var dn = document.createElement('button');
      dn.type = 'button';
      dn.className = 'kpc-fb-btn at-act kpc-report-btn';
      var repLabel = lang === 'hi' ? 'गलत उत्तर रिपोर्ट' : (lang === 'hg' ? 'Report wrong answer' : (lang === 'or' ? 'ଭୁଲ ଉତ୍ତର ରିପୋର୍ଟ' : 'Report wrong answer'));
      dn.title = repLabel;
      dn.setAttribute('aria-label', repLabel);
      dn.textContent = '⚠ ' + repLabel;
      function detectClientTopic(txt) {
        var s = String(txt || '').toLowerCase();
        if (/verify|past|trust test|pichle|ateet|2020|2021|2022|2023|2024/.test(s)) return 'past_verify';
        if (/mobile|phone|watch|ghadi|vehicle|car number|house|vastu/.test(s)) return 'lifestyle';
        if (/love|breakup|ex\b|crush|pyar|relationship/.test(s)) return 'love';
        if (/shadi|shaadi|marriage|vivah|partner/.test(s)) return 'marriage';
        if (/job|career|business|vyapar/.test(s)) return 'career';
        if (/paisa|dhan|money|karz|debt|wealth/.test(s)) return 'wealth';
        if (/ratna|gem|stone|upay|remedy|pukhraj|moonga|neelam/.test(s)) return 'remedy';
        return 'general';
      }
      var REASON_OPTIONS = {
        en: [['inaccurate_timing', 'Timing off'], ['wrong_chart_data', 'Chart mismatch'], ['too_technical', 'Too technical'], ['wrong_language', 'Language issue'], ['unhelpful_remedy', 'Remedy unhelpful'], ['', 'Skip']],
        hg: [['inaccurate_timing', 'Timing galat'], ['wrong_chart_data', 'Chart mismatch'], ['too_technical', 'Bahut technical'], ['wrong_language', 'Bhasha issue'], ['unhelpful_remedy', 'Upay useful nahi'], ['', 'Skip']],
        hi: [['inaccurate_timing', 'समय सटीक नहीं'], ['wrong_chart_data', 'चार्ट मेल नहीं'], ['too_technical', 'बहुत तकनीकी'], ['wrong_language', 'भाषा समस्या'], ['unhelpful_remedy', 'उपाय उपयोगी नहीं'], ['', 'छोड़ें']],
        or: [['inaccurate_timing', 'ସମୟ ସଠିକ୍ ନୁହେଁ'], ['wrong_chart_data', 'ଚାର୍ଟ ମେଳ ନୁହେଁ'], ['too_technical', 'ଅଧିକ କଠିନ'], ['wrong_language', 'ଭାଷା ସମସ୍ୟା'], ['unhelpful_remedy', 'ଉପାୟ ଉପଯୋଗୀ ନୁହେଁ'], ['', 'ଛାଡ଼ନ୍ତୁ']],
        mr: [['inaccurate_timing', 'वेळ अचूक नाही'], ['wrong_chart_data', 'कुंडली जुळत नाही'], ['too_technical', 'अधिक तांत्रिक'], ['wrong_language', 'भाषा समस्या'], ['unhelpful_remedy', 'उपाय उपयुक्त नाही'], ['', 'वगळा']],
        gu: [['inaccurate_timing', 'સમય સચોટ નથી'], ['wrong_chart_data', 'કુંડળી મેળ નથી'], ['too_technical', 'ઘણું ટેકનિકલ'], ['wrong_language', 'ભાષા સમસ્યા'], ['unhelpful_remedy', 'ઉપાય ઉપયોગી નથી'], ['', 'છોડો']],
        bn: [['inaccurate_timing', 'সময় সঠিক নয়'], ['wrong_chart_data', 'কুণ্ডলী মিলছে না'], ['too_technical', 'খুবই জটিল'], ['wrong_language', 'ভাষার সমস্যা'], ['unhelpful_remedy', 'প্রতিকার কার্যকর নয়'], ['', 'বাদ দিন']]
      };
      function saveFb(vote, reason) {
        var payload = { vote: vote, mode: state.mode, lang: getReplyLang(), model: modelName || state.lastModel || 'unknown', topic: detectClientTopic(state.lastQuestion) };
        if (vote === 'down' && reason) payload.reason = reason;
        try {
          var key = 'dag_kp_feedback_v1';
          var arr = JSON.parse((window.localStorage && window.localStorage.getItem(key)) || '[]');
          arr.push(Object.assign({}, payload, { ts: Date.now() }));
          if (arr.length > 50) arr = arr.slice(-50);
          if (window.localStorage) window.localStorage.setItem(key, JSON.stringify(arr));
        } catch (e) {}
        try {
          if (typeof fetch === 'function') {
            fetch('/api/feedback', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload)
            }).catch(function () {});
          }
        } catch (e) {}
        fb.textContent = L.feedback || (lang === 'hi' ? '✓ फ़ीडबैक सहेजा गया' : '✓ Feedback saved');
      }
      function openDownReasons() {
        var existing = fb.querySelector ? fb.querySelector('.kpc-fb-reasons') : null;
        if (existing) return;
        var box = document.createElement('div');
        box.className = 'kpc-fb-reasons';
        box.setAttribute('role', 'group');
        var rLang = getReplyLang();
        var list = REASON_OPTIONS[rLang] || REASON_OPTIONS[lang] || REASON_OPTIONS.en;
        list.forEach(function (pair) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'kpc-fb-reason-btn';
          btn.setAttribute('data-fb-reason', pair[0]);
          btn.textContent = pair[1];
          if (btn.addEventListener) btn.addEventListener('click', function () { saveFb('down', pair[0]); });
          box.appendChild(btn);
        });
        fb.appendChild(box);
      }
      if (up.addEventListener) up.addEventListener('click', function () { saveFb('up', ''); });
      if (dn.addEventListener) dn.addEventListener('click', openDownReasons);
      var waBtn = document.createElement('button');
      waBtn.type = 'button';
      waBtn.className = 'kpc-fb-btn at-act';
      waBtn.title = 'WhatsApp';
      waBtn.setAttribute('aria-label', 'WhatsApp');
      waBtn.textContent = '📲';
      if (waBtn.addEventListener) {
        waBtn.addEventListener('click', function () {
          var chartMeta = state.chartPayload && state.chartPayload.meta ? state.chartPayload.meta : {};
          var incEl = document.getElementById('kpc-wa-inc');
          var inc = !!(incEl && incEl.checked);
          var head = 'Dheeraj Astro Guru';
          if (inc) {
            head += (chartMeta.name ? ' — ' + chartMeta.name : '') + (chartMeta.date ? ' (' + chartMeta.date + (chartMeta.city ? ', ' + String(chartMeta.city).split('(')[0].trim() : '') + ')' : '');
          }
          var plainBody = String(displayText || '').replace(/\*\*/g, '').replace(/^#{1,4}\s+/gm, '');
          if (!inc) {
            [chartMeta.name, chartMeta.date, chartMeta.city ? String(chartMeta.city).split('(')[0].trim() : ''].forEach(function (v) {
              var s = String(v || '').trim();
              if (s && s.length >= 2) plainBody = plainBody.split(s).join('');
            });
          }
          var waPageUrl = 'https://dheerajastroguru.pages.dev' + (U.PREFIX || '') + '/kp-chat/';
          var plain = head + '\n\n' + plainBody.slice(0, 1600) + '\n\n' + waPageUrl;
          var waUrl = 'https://wa.me/?text=' + encodeURIComponent(plain);
          if (window.open) window.open(waUrl, '_blank', 'noopener');
        });
      }
      var pdfBtn = document.createElement('button');
      pdfBtn.type = 'button';
      pdfBtn.className = 'kpc-fb-btn at-act';
      pdfBtn.title = 'PDF / Print';
      pdfBtn.setAttribute('aria-label', L.print || 'PDF / Print');
      pdfBtn.textContent = '🖨️';
      if (pdfBtn.addEventListener) {
        pdfBtn.addEventListener('click', function () {
          if (typeof window.print === 'function') window.print();
        });
      }
      var copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'kpc-fb-btn at-act';
      copyBtn.title = L.copy || 'Copy';
      copyBtn.setAttribute('aria-label', L.copy || 'Copy');
      copyBtn.textContent = '📋';
      if (copyBtn.addEventListener) {
        copyBtn.addEventListener('click', function () {
          var plain = String(displayText || '').replace(/\*\*/g, '').replace(/^#{1,4}\s+/gm, '');
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(plain).then(function () { copyBtn.textContent = '✓'; });
          } else {
            copyBtn.textContent = '✓';
          }
        });
      }
      var speakBtn = document.createElement('button');
      speakBtn.type = 'button';
      speakBtn.className = 'kpc-fb-btn kpc-speak-btn at-act';
      speakBtn.title = L.listen || 'Listen';
      speakBtn.setAttribute('aria-label', speakBtn.title);
      speakBtn.textContent = '🔊';
      if (speakBtn.addEventListener) {
        speakBtn.addEventListener('click', function () { toggleSpeak(displayText, speakBtn); });
      }
      fb.appendChild(up);
      fb.appendChild(dn);
      fb.appendChild(speakBtn);
      fb.appendChild(copyBtn);
      fb.appendChild(waBtn);
      fb.appendChild(pdfBtn);
      wrap.appendChild(fb);

      // Update top mini consult link if WhatsApp configured (clean header instead of spamming every bubble!)
      var topConsult = document.getElementById('kpc-consult-top');
      if (topConsult) {
        var waNum = String(window.DAG_CONSULT_WA || '').replace(/\D+/g, '');
        if (waNum) {
          topConsult.href = 'https://wa.me/' + waNum + '?text=' + encodeURIComponent('Namaste Dheeraj ji, mujhe personal consultation chahiye.');
          topConsult.target = '_blank';
          topConsult.rel = 'noopener';
        }
      }
    }
    messagesEl.appendChild(wrap);
    if (role === 'user' || pending) scrollChatToBottom();
    return wrap;
  }

  function apiEndpoint() {
    return (window.KP_CHAT_API) || (chatForm && chatForm.getAttribute('data-api')) || '/api/kp-chat';
  }

  async function askQuestion(question) {
    if (state.busy) return;
    if (!state.chartPayload) { setError(L.loadFirst); return; }
    var q = String(question || '').trim();
    if (!q) { setError(L.emptyQ); if (inputEl) inputEl.focus(); return; }

    setError('');
    if (isSimpleGreeting(q)) {
      if (inputEl) { inputEl.value = ''; if (inputEl.style) inputEl.style.height = ''; }
      addMessage('user', q, false);
      var greet = lang === 'hi'
        ? 'नमस्ते! मैं धीरज एस्ट्रो गुरु हूँ। आपका चार्ट तैयार है — आज किस विषय पर मार्गदर्शन चाहिए? नीचे दिए बटन पर टैप करें या अपना सवाल लिखें।\n[[NEXT: शादी कब होगी? | नौकरी या व्यापार? | पहले अतीत जाँचें]]'
        : (lang === 'hg'
          ? 'Namaste! Main Dheeraj Astro Guru hoon. Aapka chart ready hai — aaj kis cheez ke baare me baat karni hai? Neeche tap karein ya seedha sawal puchein!\n[[NEXT: Shaadi kab hogi? | Job ya business? | Pehle past verify karein]]'
          : 'Namaste! I am Dheeraj Astro Guru. Your chart is ready — what would you like guidance on today? Tap an option below or ask freely!\n[[NEXT: Marriage timing | Job vs business | Verify my past first]]');
      if (regional) greet = L.greeting + '\n[[NEXT: ' + regional.questions.slice(0, 3).join(' | ') + ']]';
      var gEl = addMessage('ai', greet, false, 'instant-greet');
      scrollToMessageTop(gEl);
      return;
    }
    if (!hasAiConsent()) {
      var cMsg = lang === 'hi'
        ? 'कृपया आगे बढ़ने से पहले नीचे AI डेटा सहमति बॉक्स पर टिक करें।'
        : (lang === 'hg'
          ? 'Kripya chat bhejne se pehle neeche AI Consent checkbox tick karein.'
          : 'Please tick the AI consent box below before sending your chart to the AI server.');
      setError(cMsg);
      if (consentWrap && consentWrap.classList) consentWrap.classList.add('is-needed');
      if (consentEl && consentEl.focus) consentEl.focus();
      return;
    }

    state.busy = true;
    var requestId = ++state.requestId;
    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    state.requestController = controller;
    var timedOut = false;
    var timeout = setTimeout(function () {
      timedOut = true;
      if (controller) controller.abort();
    }, 65000);
    state.lastQuestion = q;
    if (sendBtn) sendBtn.disabled = true;
    if (messagesEl && messagesEl.setAttribute) messagesEl.setAttribute('aria-busy', 'true');
    if (inputEl) { inputEl.value = ''; if (inputEl.style) inputEl.style.height = ''; }

    addMessage('user', q, false);
    var pLang = getReplyLang();
    var pSteps = WAIT_STEPS[pLang] || WAIT_STEPS[lang] || WAIT_STEPS.en;
    var pendingEl = addMessage('ai', pSteps[0] || L.sending, true);
    stopWaitProgress();
    if (typeof setInterval === 'function') {
      var startMs = Date.now();
      state.progressTimer = setInterval(function () {
        if (requestId !== state.requestId) { stopWaitProgress(); return; }
        var sec = (Date.now() - startMs) / 1000;
        var idx = sec >= 14 ? 3 : (sec >= 7 ? 2 : (sec >= 3 ? 1 : 0));
        var lbl = pendingEl.querySelector ? pendingEl.querySelector('.kpc-progress-step') : null;
        if (lbl) lbl.textContent = pSteps[idx];
      }, 1000);
    }
    if (window.dagTrack) window.dagTrack('question_asked');

    try {
      var headers = { 'Content-Type': 'application/json' };

      var savedCtx = null;
      try {
        var ctxKeyChat = 'dag_client_ctx_v2_' + [bDateEl && bDateEl.value || '', bTimeEl && bTimeEl.value || '', (bCityEl && bCityEl.value || '').trim().toLowerCase()].join('|');
        savedCtx = JSON.parse(localStorage.getItem(ctxKeyChat) || 'null');
      } catch (e) {}
      var detailMode = 'simple';
      try { detailMode = localStorage.getItem('dag_chat_detail') === 'pro' ? 'pro' : 'simple'; } catch (e) {}

      var res = await fetch(apiEndpoint(), {
        method: 'POST',
        signal: controller ? controller.signal : undefined,
        headers: headers,
        body: JSON.stringify({
          question: q,
          aiConsent: true,
          lang: getReplyLang(),
          detailMode: detailMode,
          clientContext: savedCtx || undefined,
          mode: state.chartPayload.mode,
          chart: state.chartPayload,
          previousInteractionId: state.interactionId,
          history: state.history
        })
      });
      if (requestId !== state.requestId) return;

      var ct = res.headers.get('content-type') || '';
      if (res.status === 404 || ct.indexOf('application/json') === -1) {
        throw new Error(L.errStaticApi);
      }

      var data = await res.json();
      if (requestId !== state.requestId) return;
      if (!res.ok || !data.ok) {
        if (data && data.code === 'MISSING_API_KEY') {
          throw new Error(L.errMissingKey);
        }
        throw new Error((data && data.error) || ('HTTP ' + res.status));
      }
      if (typeof data.answer !== 'string' || !data.answer.trim()) throw new Error(L.errEmptyResponse);

      pendingEl.remove();
      if (data.model) state.lastModel = data.model;
      var aiMsgEl = addMessage('ai', data.answer, false, data.model, data.validation);
      scrollToMessageTop(aiMsgEl);
      if (data.interactionId) state.interactionId = data.interactionId;
      hideRestoreBar();
      var cleanForHist = extractNextChips(data.answer).cleanText;
      state.history.push({ role: 'user', text: q }, { role: 'assistant', text: cleanForHist });
      if (state.history.length > 24) state.history = state.history.slice(-24);
      saveChatHistory();
    } catch (err) {
      if (requestId !== state.requestId) return;
      stopWaitProgress();
      pendingEl.remove();
      if (window.dagTrack) window.dagTrack('error');
      if (inputEl && !inputEl.value) inputEl.value = q;
      if (timedOut) { setError(L.errTimeout, q); return; }
      setError((err && err.message) ? (err.message.indexOf(L.errStaticApi) === 0 || err.message.indexOf(L.errMissingKey) === 0 ? err.message : L.errGeneric + err.message) : L.errGeneric, q);
    } finally {
      clearTimeout(timeout);
      if (requestId === state.requestId) {
        stopWaitProgress();
        state.requestController = null;
        state.busy = false;
        if (sendBtn) sendBtn.disabled = false;
        if (messagesEl && messagesEl.setAttribute) messagesEl.setAttribute('aria-busy', 'false');
      }
    }
  }

  if (tabBirth) tabBirth.addEventListener('click', function () { setMode('birth'); });
  if (tabHorary) tabHorary.addEventListener('click', function () { setMode('horary'); });

  birthForm.addEventListener('submit', function (e) {
    e.preventDefault();
    loadBirthChart(true);
  });

  if (horaryForm) {
    horaryForm.addEventListener('submit', function (e) {
      e.preventDefault();
      loadHoraryChart(true);
    });
  }

  chatForm.addEventListener('submit', function (e) {
    e.preventDefault();
    askQuestion(inputEl && inputEl.value);
  });

  // Auto-grow single-line chat input (AstroTalk / WhatsApp mobile feel)
  if (inputEl) {
    inputEl.addEventListener('input', function () {
      if (!inputEl.style) return;
      inputEl.style.height = 'auto';
      inputEl.style.height = Math.min(inputEl.scrollHeight || 42, 120) + 'px';
    });
    inputEl.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' && !event.shiftKey) {
        if (event.isComposing || event.keyCode === 229) return;
        event.preventDefault();
        if (typeof chatForm.requestSubmit === 'function') chatForm.requestSubmit();
        else chatForm.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
      }
    });
  }

  for (var i = 0; i < promptBtns.length; i++) {
    promptBtns[i].addEventListener('click', function () {
      var promptText = this.getAttribute('data-kp-prompt') || '';
      if (!state.chartPayload) {
        if (inputEl) inputEl.value = promptText;
        setError(L.loadFirst);
        return;
      }
      askQuestion(promptText);
    });
  }

  function stopSpeaking() {
    try {
      if (window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') {
        window.speechSynthesis.cancel();
      }
    } catch (e) {}
    if (voiceState.activeSpeakBtn) {
      voiceState.activeSpeakBtn.textContent = L.listen || '🔊 Listen';
      if (voiceState.activeSpeakBtn.classList) voiceState.activeSpeakBtn.classList.remove('is-speaking');
      voiceState.activeSpeakBtn = null;
    }
  }

  function cleanSpeechText(raw) {
    return String(raw || '')
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/\*\*|__/g, '')
      .replace(/^#{1,6}\s+/gm, '')
      .replace(/^[-*•]\s+/gm, '')
      .replace(/`/g, '')
      .replace(/[✦⚠️📲🖨️📋👍👎🔊⏹✓→]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function toggleSpeak(rawText, btn) {
    if (!window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== 'function') {
      setError(L.ttsUnsupported || 'Read-aloud is not supported in this browser.');
      return;
    }
    if (voiceState.activeSpeakBtn === btn) {
      stopSpeaking();
      return;
    }
    stopSpeaking();
    var spoken = cleanSpeechText(rawText);
    if (!spoken) return;
    try {
      var u = new window.SpeechSynthesisUtterance(spoken);
      var wantLang = REPLY_LOCALES[getReplyLang()] || 'en-IN';
      u.lang = wantLang;
      u.rate = lang === 'en' ? 0.98 : 0.95;
      u.pitch = 1;
      if (typeof window.speechSynthesis.getVoices === 'function') {
        var voices = window.speechSynthesis.getVoices() || [];
        var pick = voices.find(function (v) { return v.lang === wantLang; }) ||
          voices.find(function (v) { return v.lang && v.lang.indexOf(wantLang.split('-')[0]) === 0; });
        if (pick) u.voice = pick;
      }
      u.onend = stopSpeaking;
      u.onerror = stopSpeaking;
      voiceState.activeSpeakBtn = btn;
      btn.textContent = L.stopListen || '⏹ Stop';
      if (btn.classList) btn.classList.add('is-speaking');
      window.speechSynthesis.speak(u);
    } catch (e) {
      stopSpeaking();
    }
  }

  function stopMic() {
    if (voiceState.rec) {
      try { voiceState.rec.stop(); } catch (e) {}
    }
    voiceState.listening = false;
    if (inputEl && origPlaceholder) inputEl.placeholder = origPlaceholder;
    if (micBtn) {
      micBtn.setAttribute('aria-pressed', 'false');
      if (micBtn.classList) micBtn.classList.remove('is-listening');
      micBtn.title = L.micStart || 'Speak';
    }
  }

  if (micBtn) {
    var SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      micBtn.hidden = true;
    } else if (micBtn.addEventListener) {
      micBtn.addEventListener('click', function () {
        if (voiceState.listening) {
          stopMic();
          return;
        }
        setError('');
        stopSpeaking();
        try {
          var rec = new SpeechRec();
          rec.lang = REPLY_LOCALES[getReplyLang()] || 'en-IN';
          rec.interimResults = true;
          rec.continuous = false;
          rec.maxAlternatives = 1;
          var baseText = inputEl && inputEl.value ? inputEl.value.trim() + ' ' : '';
          rec.onstart = function () {
            voiceState.listening = true;
            micBtn.setAttribute('aria-pressed', 'true');
            if (micBtn.classList) micBtn.classList.add('is-listening');
            if (inputEl) inputEl.placeholder = L.micListening || 'Listening…';
          };
          rec.onresult = function (ev) {
            var transcript = '';
            for (var r = 0; r < ev.results.length; r++) {
              transcript += ev.results[r][0].transcript;
            }
            if (inputEl && transcript) inputEl.value = baseText + transcript.trim();
          };
          rec.onerror = function (ev) {
            if (ev && (ev.error === 'not-allowed' || ev.error === 'service-not-allowed')) {
              setError(L.micDenied || 'Microphone permission was blocked.');
            }
            stopMic();
          };
          rec.onend = function () {
            stopMic();
            if (inputEl) inputEl.focus();
          };
          voiceState.rec = rec;
          rec.start();
        } catch (e) {
          stopMic();
          setError(L.micUnsupported || 'Voice input is not supported in this browser.');
        }
      });
    }
  }

  if (window.addEventListener) {
    window.addEventListener('beforeunload', function () { stopSpeaking(); stopMic(); });
  }

  if (newChatBtn) {
    newChatBtn.addEventListener('click', function () {
      stopSpeaking();
      stopMic();
      resetConversation();
      setError('');
    });
  }

  if (shareBtn) {
    shareBtn.addEventListener('click', function () {
      U.share(shareBtn, copiedEl, '/kp-chat/', state.urlParams);
    });
  }
  if (exportBtn) exportBtn.addEventListener('click', exportChart);
  if (reportBtn) reportBtn.addEventListener('click', openReport);

  function loadSavedBirth(item) {
    if (!item) return;
    var settings = J.kpSettings(item);
    if (ayanEl) ayanEl.value = settings.ayanamsaMode;
    if (nodeEl) nodeEl.value = settings.nodeMode;
    setMode('birth');
    if (bNameEl) bNameEl.value = item.name || '';
    if (bDateEl) bDateEl.value = item.dob || '';
    if (bTimeEl) bTimeEl.value = item.bt || '10:00';
    if (bNoTimeEl) bNoTimeEl.checked = !!item.noTime;
    if (bTimeEl) { bTimeEl.disabled = !!item.noTime; bTimeEl.style.opacity = item.noTime ? '0.45' : '1'; }
    if (bCityEl) {
      bCityEl.value = item.city || 'Delhi';
      if (bCityEl.dataset) {
        delete bCityEl.dataset.placeLabel;
        delete bCityEl.dataset.lat;
        delete bCityEl.dataset.lon;
        delete bCityEl.dataset.tz;
      }
      if (item.lat != null && item.lon != null && isFinite(item.lat) && isFinite(item.lon) && bCityEl.dataset) {
        bCityEl.dataset.placeLabel = item.city;
        bCityEl.dataset.lat = String(item.lat);
        bCityEl.dataset.lon = String(item.lon);
        bCityEl.dataset.tz = item.tz || '';
      }
    }
    loadBirthChart(true);
  }

  if (E && E.SavedCharts && savedEl) E.SavedCharts.render(savedEl, loadSavedBirth, lang);

  if (window.PlacePicker) {
    if (bCityEl) window.PlacePicker.attach(bCityEl);
    if (hCityEl) window.PlacePicker.attach(hCityEl);
  }

  // URL क्वेरी पैरामीटर से ऑटो-लोड (?mode=birth&dob=...&bt=...&city=... या ?mode=horary&h=108&city=...)
  var qMode = U.param('mode'), qDob = U.param('dob'), qBt = U.param('bt'), qCity = U.param('city'), qName = U.param('name'), qH = U.param('h');
  var qLat = U.param('lat'), qLon = U.param('lon'), qTz = U.param('tz'), qNoTime = U.param('noTime');
  var querySettings = J.kpSettings({ ayanamsaMode: U.param('ayanamsa'), nodeMode: U.param('nodeMode') });
  if (ayanEl) ayanEl.value = querySettings.ayanamsaMode;
  if (nodeEl) nodeEl.value = querySettings.nodeMode;
  if (qNoTime === '1' && bNoTimeEl) {
    bNoTimeEl.checked = true;
    if (bTimeEl) { bTimeEl.disabled = true; bTimeEl.style.opacity = '0.45'; }
  }
  function prefillCoords(el) {
    if (el && qLat && qLon && el.dataset) {
      el.dataset.placeLabel = qCity || el.value;
      el.dataset.lat = qLat;
      el.dataset.lon = qLon;
      if (qTz) el.dataset.tz = qTz;
    }
  }
  if (qMode === 'horary' || (!qDob && qH)) {
    setMode('horary');
    if (qH && hNumEl) hNumEl.value = qH;
    if (hDateEl && U.parseIso(U.param('date'))) hDateEl.value = U.param('date');
    if (hTimeEl && U.parseTime(U.param('time'))) hTimeEl.value = U.param('time');
    if (qCity && hCityEl) hCityEl.value = qCity;
    prefillCoords(hCityEl);
    if (qH) loadHoraryChart(false);
  } else if (qDob && (qBt || qNoTime === '1')) {
    setMode('birth');
    if (bDobSet(qDob, qBt || '12:00', qCity, qName)) {
      prefillCoords(bCityEl);
      loadBirthChart(false);
    }
  } else if (window.SharedBirth && window.SharedBirth.load) {
    var remembered = window.SharedBirth.load();
    if (remembered && remembered.date && (remembered.noTime || remembered.time) &&
        ((typeof remembered.lat === 'number' && isFinite(remembered.lat) && typeof remembered.lon === 'number' && isFinite(remembered.lon)))) {
      setMode('birth');
      if (remembered.noTime && bNoTimeEl) {
        bNoTimeEl.checked = true;
        if (bTimeEl) { bTimeEl.disabled = true; bTimeEl.style.opacity = '0.45'; }
      }
      if (bDobSet(remembered.date, remembered.noTime ? '12:00' : remembered.time, remembered.city, remembered.name)) {
        if (bCityEl && bCityEl.dataset) {
          bCityEl.dataset.placeLabel = remembered.city || '';
          bCityEl.dataset.lat = String(remembered.lat);
          bCityEl.dataset.lon = String(remembered.lon);
          if (remembered.tz) bCityEl.dataset.tz = remembered.tz;
        }
        loadBirthChart(false);
      }
    }
  }

  var demoBtn = document.getElementById('kpc-demo');
  if (demoBtn) {
    demoBtn.addEventListener('click', function () {
      setMode('birth');
      if (bNoTimeEl) { bNoTimeEl.checked = false; if (bTimeEl) { bTimeEl.disabled = false; bTimeEl.style.opacity = '1'; } }
      bDobSet('1995-05-15', '10:30:15', 'Delhi', 'Demo Chart');
      if (bCityEl && bCityEl.dataset) {
        bCityEl.dataset.placeLabel = 'Delhi, India';
        bCityEl.dataset.lat = '28.6139';
        bCityEl.dataset.lon = '77.2090';
        bCityEl.dataset.tz = 'Asia/Kolkata';
      }
      loadBirthChart(true);
    });
  }

  var replyLangEl = document.getElementById('kpc-reply-lang');
  var detailBtns = document.querySelectorAll ? document.querySelectorAll('[data-chat-detail]') : [];
  if (detailBtns.length) {
    var initDet = 'simple';
    try { initDet = localStorage.getItem('dag_chat_detail') === 'pro' ? 'pro' : 'simple'; } catch (e) {}
    var applyDet = function (m) {
      for (var di = 0; di < detailBtns.length; di++) detailBtns[di].classList.toggle('is-on', detailBtns[di].getAttribute('data-chat-detail') === m);
      try { localStorage.setItem('dag_chat_detail', m); } catch (e) {}
    };
    applyDet(initDet);
    for (var db = 0; db < detailBtns.length; db++) {
      detailBtns[db].addEventListener('click', function () { applyDet(this.getAttribute('data-chat-detail') === 'pro' ? 'pro' : 'simple'); });
    }
  }
  var REPLY_LOCALES = { en: 'en-IN', hg: 'hi-IN', hi: 'hi-IN', or: 'or-IN', mr: 'mr-IN', gu: 'gu-IN', bn: 'bn-IN' };
  function getReplyLang() {
    var v = (replyLangEl && replyLangEl.value) || '';
    if (REPLY_LOCALES[v]) return v;
    return REPLY_LOCALES[lang] ? lang : 'en';
  }
  if (replyLangEl) {
    try {
      var qRL = U.param('replyLang');
      var savedRL = localStorage.getItem('dag_reply_lang');
      var initRL = REPLY_LOCALES[qRL] ? qRL : (REPLY_LOCALES[savedRL] ? savedRL : (REPLY_LOCALES[lang] ? lang : 'en'));
      replyLangEl.value = initRL;
      replyLangEl.addEventListener('change', function () {
        try { localStorage.setItem('dag_reply_lang', replyLangEl.value); } catch (e) {}
      });
    } catch (e) {}
  }

  var qText = U.param('q');
  if (qText && inputEl) {
    inputEl.value = qText;
  }

  function bDobSet(dob, bt, city, name) {
    if (bDateEl) bDateEl.value = dob;
    if (bTimeEl) bTimeEl.value = bt;
    if (city && bCityEl) bCityEl.value = city;
    if (name && bNameEl) bNameEl.value = name;
    return U.parseIso(dob) && U.parseTime(bt);
  }
})();
