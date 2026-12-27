// साझा क्लाइंट स्क्रिप्ट: नेविगेशन + दैनिक राशिफल की तारीख़-आधारित ताज़गी
(function () {
  'use strict';

  // मोबाइल नेविगेशन
  var toggle = document.querySelector ? document.querySelector('.nav-toggle') : null;
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    var setNav = function (open) {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    toggle.addEventListener('click', function (e) {
      if (e) e.stopPropagation();
      setNav(!nav.classList.contains('is-open'));
    });
    nav.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('a')) setNav(false);
    });
    document.addEventListener('click', function (e) {
      if (nav.classList.contains('is-open') && !nav.contains(e.target) && !toggle.contains(e.target)) setNav(false);
    });
    document.addEventListener('keydown', function (e) {
      if ((e.key === 'Escape' || e.key === 'Esc') && nav.classList.contains('is-open')) {
        setNav(false);
        toggle.focus();
      }
    });
  }

  // शेयर बटन: लिंक कॉपी (Clipboard API + पुराना fallback)
  var copyBtns = document.querySelectorAll ? document.querySelectorAll('[data-copy-link]') : [];
  var copyText = function (text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      document.body.removeChild(ta);
      if (ok) resolve(); else reject(new Error('copy failed'));
    });
  };
  for (var i = 0; i < copyBtns.length; i++) {
    (function (btn) {
      btn.addEventListener('click', function () {
        var url = btn.getAttribute('data-copy-link') || location.href;
        var msg = btn.getAttribute('data-copied') || 'Copied';
        var status = btn.parentNode && btn.parentNode.querySelector ? btn.parentNode.querySelector('[data-copy-status]') : null;
        copyText(url).then(function () {
          if (status) { status.textContent = msg; status.classList.add('is-visible'); }
        }, function () {
          if (status) { status.textContent = url; status.classList.add('is-visible'); }
        });
      });
    })(copyBtns[i]);
  }

  // दैनिक राशिफल: यदि पेज पुरानी तारीख़ का बना है तो वास्तविक गोचर इंजन (RashifalTransit) से अपडेट करें
  var data = window.__RASHIFAL__;
  if (data && typeof data.rashi === 'number' && window.RashifalTransit && window.RashifalTransit.dailyForTransit) {
    var now = new Date();
    var today = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
    if (today !== data.date) {
      var rd = window.RashifalTransit.dailyForTransit(data.rashi, today, data.lang || document.body.getAttribute('data-lang') || 'en');
      var setTxt = function (id, val) {
        var el = document.getElementById(id);
        if (el) el.textContent = val;
      };
      setTxt('rf-overall', rd.overall);
      setTxt('rf-love', rd.love);
      setTxt('rf-career', rd.career);
      setTxt('rf-money', rd.money);
      setTxt('rf-health', rd.health);
      setTxt('rf-remedy', rd.remedy);
      setTxt('rf-color', rd.color);
      setTxt('rf-number', rd.luckyNumber);
      setTxt('rf-time', rd.luckyTime);
      var trEl = document.getElementById('rf-transit');
      if (trEl) trEl.textContent = 'Gochar (' + rd.date + ', 06:00 IST): ' + rd.transitSummary;
      var dateEl = document.getElementById('rf-date');
      if (dateEl && data.months) dateEl.textContent = now.getDate() + ' ' + data.months[now.getMonth()] + ' ' + now.getFullYear();
    }
  }

  // एक बार भाषा चयन (First-visit modal + localStorage persistence)
  var bodyLang = (document.body && document.body.getAttribute && document.body.getAttribute('data-lang')) || 'hi';
  function saveLangAndGo(el, langVal) {
    try { localStorage.setItem('dag_lang', langVal); } catch (e) {}
    var href = el && el.getAttribute && el.getAttribute('href');
    if (href && langVal !== bodyLang) {
      el.setAttribute('href', href + (location.search || '') + (location.hash || ''));
    }
  }
  var langLinks = document.querySelectorAll ? document.querySelectorAll('[data-lang-switch], [data-lang-pick]') : [];
  for (var li = 0; li < langLinks.length; li++) {
    (function (a) {
      a.addEventListener('click', function (e) {
        var lv = a.getAttribute('data-lang-switch') || a.getAttribute('data-lang-pick');
        if (!lv) return;
        saveLangAndGo(a, lv);
        var modal = document.getElementById('dag-lang-modal');
        if (lv === bodyLang && modal && modal.open && modal.close) {
          e.preventDefault();
          modal.close();
        }
      });
    })(langLinks[li]);
  }
  // 3-Theme v6 Studio Switcher (Warm Daylight default · Royal Evening · Midnight Gold)
  var THEME_META = { daylight: '#faf6f0', evening: '#120f24', obsidian: '#0b0e16' };
  function normTheme(t) {
    if (t === 'light' || t === 'ivory' || t === 'sapphire') return 'daylight';
    if (t === 'dark') return 'obsidian';
    return (t === 'daylight' || t === 'evening' || t === 'obsidian') ? t : 'daylight';
  }
  function applyTheme(t) {
    var mode = normTheme(t);
    document.documentElement.setAttribute('data-theme', mode);
    try { localStorage.setItem('dag_theme', mode); } catch (e) {}
    var meta = document.querySelector && document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', THEME_META[mode]);
    var sws = document.querySelectorAll ? document.querySelectorAll('[data-set-theme]') : [];
    for (var si = 0; si < sws.length; si++) {
      var active = sws[si].getAttribute('data-set-theme') === mode;
      sws[si].classList.toggle('is-active', active);
      sws[si].setAttribute('aria-pressed', active ? 'true' : 'false');
    }
  }
  var initTheme = 'daylight';
  try { initTheme = normTheme(document.documentElement.getAttribute('data-theme') || localStorage.getItem('dag_theme')); } catch (e) {}
  applyTheme(initTheme);
  var swBtns = document.querySelectorAll ? document.querySelectorAll('[data-set-theme]') : [];
  for (var sb = 0; sb < swBtns.length; sb++) {
    swBtns[sb].addEventListener('click', function () {
      applyTheme(this.getAttribute('data-set-theme'));
    });
  }

  // No intrusive blocking language popup on first visit — header dropdown handles language switching cleanly.

  // होम पेज: लाइव KP आकाश कार्ड
  var liveEl = document.getElementById('live-kp-sky');
  if (liveEl && window.KpExtra && window.KpExtra.startLiveSky) {
    window.KpExtra.startLiveSky(liveEl, bodyLang);
  }

  // होम पेज: AstroSage/AstroTalk स्टाइल Instant Action Quick Form (Birth + Horary 249)
  var hqBirthTab = document.getElementById('hq-tab-birth');
  var hqHoraryTab = document.getElementById('hq-tab-horary');
  var hqBirthPanel = document.getElementById('hq-panel-birth');
  var hqHoraryPanel = document.getElementById('hq-panel-horary');
  var hqBirthForm = document.getElementById('hq-birth-form');
  var hqHoraryForm = document.getElementById('hq-horary-form');
  var hqToChart = document.getElementById('hq-to-chart');
  var hqCity = document.getElementById('hq-city');
  var hqHCity = document.getElementById('hq-h-city');
  var hqNoTime = document.getElementById('hq-no-time');
  var hqTime = document.getElementById('hq-time');
  var hqPrefix = { en: '', hg: '/hinglish', hi: '/hi', or: '/or' }[bodyLang] || '';

  if (hqNoTime && hqTime) {
    hqNoTime.addEventListener('change', function () {
      hqTime.disabled = hqNoTime.checked;
      hqTime.style.opacity = hqNoTime.checked ? '0.45' : '1';
    });
  }

  if (window.PlacePicker) {
    if (hqCity) window.PlacePicker.attach(hqCity);
    if (hqHCity) window.PlacePicker.attach(hqHCity);
  }
  function setHqMode(mode) {
    var isH = mode === 'horary';
    if (hqBirthTab) { hqBirthTab.classList.toggle('is-active', !isH); hqBirthTab.setAttribute('aria-selected', isH ? 'false' : 'true'); }
    if (hqHoraryTab) { hqHoraryTab.classList.toggle('is-active', isH); hqHoraryTab.setAttribute('aria-selected', isH ? 'true' : 'false'); }
    if (hqBirthPanel) hqBirthPanel.hidden = isH;
    if (hqHoraryPanel) hqHoraryPanel.hidden = !isH;
  }
  if (hqBirthTab) hqBirthTab.addEventListener('click', function () { setHqMode('birth'); });
  if (hqHoraryTab) hqHoraryTab.addEventListener('click', function () { setHqMode('horary'); });

  function buildBirthParams() {
    var name = (document.getElementById('hq-name') || {}).value || '';
    var dob = (document.getElementById('hq-date') || {}).value || '';
    var noTime = Boolean(hqNoTime && hqNoTime.checked);
    var bt = noTime ? '12:00' : ((document.getElementById('hq-time') || {}).value || '');
    var city = (hqCity && hqCity.value) || '';
    if (!dob || (!noTime && !bt)) {
      alert(bodyLang === 'en' ? 'Please enter birth date (and time, or tick "Don\'t know birth time").' : (bodyLang === 'hg' ? 'Kripya birth date bharein (time na ho to checkbox tick karein).' : 'कृपया जन्म तिथि भरें (समय न हो तो चेकबॉक्स चुनें)।'));
      return null;
    }
    var params = new URLSearchParams();
    params.set('mode', 'birth');
    if (name.trim()) params.set('name', name.trim());
    params.set('dob', dob);
    params.set('bt', bt);
    if (noTime) params.set('noTime', '1');
    if (city.trim()) params.set('city', city.trim());
    if (hqCity && hqCity.dataset && hqCity.dataset.lat && hqCity.dataset.lon) {
      params.set('lat', hqCity.dataset.lat);
      params.set('lon', hqCity.dataset.lon);
      if (hqCity.dataset.tz) params.set('tz', hqCity.dataset.tz);
    }
    return params;
  }
  if (hqBirthForm) {
    hqBirthForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var p = buildBirthParams();
      if (p) location.href = hqPrefix + '/kp-chat/?' + p.toString();
    });
  }
  if (hqToChart) {
    hqToChart.addEventListener('click', function () {
      var p = buildBirthParams();
      if (p) {
        p.delete('mode');
        location.href = hqPrefix + '/kp/?' + p.toString();
      }
    });
  }
  if (hqHoraryForm) {
    hqHoraryForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var num = parseInt(((document.getElementById('hq-h-num') || {}).value || '').trim(), 10);
      if (!num || num < 1 || num > 249) {
        alert(bodyLang === 'en' ? 'Enter a valid Horary number (1–249).' : (bodyLang === 'hg' ? 'Sahi Horary number (1–249) daalein.' : 'कृपया 1 से 249 के बीच सही होररी संख्या भरें।'));
        return;
      }
      var params = new URLSearchParams();
      params.set('mode', 'horary');
      params.set('h', String(num));
      var city = (hqHCity && hqHCity.value) || '';
      if (city.trim()) params.set('city', city.trim());
      if (hqHCity && hqHCity.dataset && hqHCity.dataset.lat && hqHCity.dataset.lon) {
        params.set('lat', hqHCity.dataset.lat);
        params.set('lon', hqHCity.dataset.lon);
        if (hqHCity.dataset.tz) params.set('tz', hqHCity.dataset.tz);
      }
      location.href = hqPrefix + '/kp-chat/?' + params.toString();
    });
  }
  // v6 Active Family / Client Profile Switcher + Live Choghadiya + Quick Checks + 108 Jaap Mala
  var famModal = document.getElementById('dag-family-modal');
  var famList = document.getElementById('dag-fam-list');
  var activePill = document.getElementById('v6-active-profile');
  function getVaultList() {
    try { var a = JSON.parse(localStorage.getItem('dag_saved_charts_v1') || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
  }
  function refreshActivePill() {
    if (!activePill) return;
    var list = getVaultList();
    var shared = window.SharedBirth && window.SharedBirth.load ? window.SharedBirth.load() : null;
    var span = activePill.querySelector('span');
    var c = list.length ? list[0] : (shared && shared.date ? { name: shared.name || 'Saved', dob: shared.date } : null);
    if (c && span) {
      span.innerHTML = 'Active: <b>' + String(c.name || 'Saved').replace(/</g, '&lt;') + '</b> · ' + String(c.dob || '') + (c.tag ? ' · ' + String(c.tag).replace(/</g, '&lt;') : '');
    }
  }
  refreshActivePill();
  function openFam() {
    if (!famModal || !famList) return;
    var list = getVaultList();
    famList.innerHTML = list.length ? list.slice(0, 15).map(function (c, idx) {
      var qp = new URLSearchParams({ dob: c.dob || '', bt: c.bt || '', city: c.city || 'Delhi', name: c.name || '' });
      if (c.lat != null && c.lon != null) { qp.set('lat', c.lat); qp.set('lon', c.lon); }
      if (c.tz) qp.set('tz', c.tz);
      if (c.noTime) qp.set('noTime', '1');
      var qStr = qp.toString();
      return '<div class="fam-row" data-fam-idx="' + idx + '">' +
        '<div><strong>' + String(c.name || 'Chart').replace(/</g, '&lt;') + (c.tag ? ' · ' + String(c.tag).replace(/</g, '&lt;') : '') + '</strong><small>' + String(c.dob || '') + ' · ' + (c.noTime ? 'No time' : String(c.bt || '')) + ' · ' + String(c.city || '').split(',')[0].replace(/</g, '&lt;') + '</small></div>' +
        '<div class="fam-row-actions"><a href="' + hqPrefix + '/kp/?' + qStr + '" data-fam-pick="' + idx + '">Report</a><a href="' + hqPrefix + '/kp-chat/?mode=birth&amp;' + qStr + '" data-fam-pick="' + idx + '">AI Chat</a><button type="button" class="fam-del-btn" data-fam-del="' + String(c.id || '').replace(/"/g, '') + '" aria-label="Remove saved profile">×</button></div>' +
        '</div>';
    }).join('') : '<p class="muted" style="margin:0;font-size:.82rem">No saved charts yet. Enter details on Kundli, KP Report or AI Chat to save profiles.</p>';
    var picks = famList.querySelectorAll('[data-fam-pick]');
    for (var pi = 0; pi < picks.length; pi++) {
      picks[pi].addEventListener('click', function () {
        var c = list[parseInt(this.getAttribute('data-fam-pick'), 10)];
        if (c && window.SharedBirth && window.SharedBirth.save) {
          window.SharedBirth.save({ name: c.name || '', date: c.dob || '', time: c.bt || '', noTime: !!c.noTime, city: c.city || '', lat: c.lat, lon: c.lon, tz: c.tz || '' });
        }
      });
    }
    var dels = famList.querySelectorAll('[data-fam-del]');
    for (var di = 0; di < dels.length; di++) {
      dels[di].addEventListener('click', function () {
        var id = this.getAttribute('data-fam-del');
        if (!id) return;
        try {
          var next = getVaultList().filter(function (x) { return x.id !== id; });
          localStorage.setItem('dag_saved_charts_v1', JSON.stringify(next));
          refreshActivePill();
          if (window.SharedBirth && window.SharedBirth.renderFamilyBar) window.SharedBirth.renderFamilyBar(document);
          openFam();
        } catch (e) {}
      });
    }
    if (typeof famModal.showModal === 'function') { if (!famModal.open) famModal.showModal(); } else famModal.setAttribute('open', '');
  }
  var famOpens = document.querySelectorAll ? document.querySelectorAll('[data-fam-open]') : [];
  for (var fo = 0; fo < famOpens.length; fo++) famOpens[fo].addEventListener('click', openFam);
  var famCloses = document.querySelectorAll ? document.querySelectorAll('[data-fam-close]') : [];
  for (var fc = 0; fc < famCloses.length; fc++) famCloses[fc].addEventListener('click', function () { if (famModal && famModal.close) famModal.close(); });
  if (famModal) famModal.addEventListener('click', function (e) { if (e.target === famModal && famModal.close) famModal.close(); });

  // Live Choghadiya & Shubh Muhurat Countdown (100% offline via Jyotish)
  var muhEl = document.getElementById('v6-muhurat-live');
  var RASHI_LUCKY = [
    ['Red', 9], ['White', 6], ['Green', 5], ['Silver', 2], ['Gold', 1], ['Emerald', 5],
    ['Cream', 6], ['Maroon', 9], ['Yellow', 3], ['Navy', 8], ['Royal Blue', 8], ['Saffron', 3]
  ];
  var CHOG_GOOD = { Amrit: 1, Shubh: 1, Labh: 1, Chal: 0 };
  function updateLiveMuhurat() {
    if (!muhEl || !window.Jyotish || !window.Jyotish.panchang) return;
    try {
      var now = new Date();
      var ist = new Date(now.getTime() + 5.5 * 3600000);
      var vList = getVaultList();
      var mLat = 28.6139, mLon = 77.2090, mTz = 5.5;
      if (vList.length && isFinite(vList[0].lat) && isFinite(vList[0].lon) && (!vList[0].tz || vList[0].tz === 'Asia/Kolkata')) {
        mLat = Number(vList[0].lat); mLon = Number(vList[0].lon);
      }
      var p = window.Jyotish.panchang({ year: ist.getUTCFullYear(), month: ist.getUTCMonth() + 1, day: ist.getUTCDate(), tzOffset: mTz, lat: mLat, lon: mLon });
      var minsNow = ist.getUTCHours() * 60 + ist.getUTCMinutes();
      var toMin = function (hm) { var a = String(hm || '').split(':'); return a.length === 2 ? (Number(a[0]) * 60 + Number(a[1])) : -1; };
      var curSlot = null;
      if (Array.isArray(p.choghadiya)) {
        for (var i = 0; i < p.choghadiya.length; i++) {
          var s = p.choghadiya[i];
          var st = toMin(s.start), en = toMin(s.end);
          if (st >= 0 && en >= 0 && minsNow >= st && minsNow < en) {
            curSlot = { name: s.key, good: !!s.good, left: Math.max(1, en - minsNow), range: s.start + '–' + s.end };
            break;
          }
        }
      }
      var istDateStr = ist.getUTCFullYear() + '-' + String(ist.getUTCMonth() + 1).padStart(2, '0') + '-' + String(ist.getUTCDate()).padStart(2, '0');
      var rdHome = (window.RashifalTransit && window.RashifalTransit.dailyForTransit)
        ? window.RashifalTransit.dailyForTransit(p.moonRashi, istDateStr, bodyLang || 'en')
        : null;
      var lck = rdHome ? [rdHome.color, rdHome.luckyNumber] : (RASHI_LUCKY[p.moonRashi] || ['Saffron', 3]);
      var mNames = ['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
      var cName = curSlot ? curSlot.name : 'Shubh';
      var isGood = curSlot ? curSlot.good : (CHOG_GOOD[cName] === 1);
      var cSub = curSlot ? (curSlot.left + 'm left · ' + curSlot.range) : 'Night / IST';
      var cells = muhEl.querySelectorAll('.v6-muh-cell');
      if (cells[0]) { cells[0].className = 'v6-muh-cell ' + (isGood ? 'is-good' : 'is-warn'); cells[0].querySelector('strong').textContent = cName + ' Muhurat'; cells[0].querySelector('small').textContent = cSub; }
      if (cells[1]) { cells[1].querySelector('strong').textContent = mNames[p.moonRashi] || 'Moon'; }
      if (cells[2]) { cells[2].querySelector('strong').textContent = lck[0] + ' · ' + lck[1]; cells[2].querySelector('small').textContent = rdHome ? 'Matches Rashifal' : 'From Moon sign'; }
    } catch (e) {}
  }
  updateLiveMuhurat();

  // Inline Quick Checks on Home (Yes/No 1–249 + Mobile No. Lucky Score)
  var qTabs = document.querySelectorAll ? document.querySelectorAll('[data-qtab]') : [];
  for (var qt = 0; qt < qTabs.length; qt++) {
    qTabs[qt].addEventListener('click', function () {
      var target = this.getAttribute('data-qtab');
      for (var a = 0; a < qTabs.length; a++) qTabs[a].classList.toggle('is-on', qTabs[a] === this);
      var qPs = document.querySelectorAll('[data-qpanel]');
      for (var b = 0; b < qPs.length; b++) qPs[b].hidden = qPs[b].getAttribute('data-qpanel') !== target;
    });
  }
  var ynForm = document.getElementById('v6-yn-form');
  var ynOut = document.getElementById('v6-yn-out');
  if (ynForm && ynOut) {
    ynForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var num = parseInt((document.getElementById('v6-yn-num') || {}).value, 10);
      if (!(num >= 1 && num <= 249) || !window.Jyotish || !window.Jyotish.kpHorary) { ynOut.hidden = false; ynOut.textContent = 'Enter a number from 1 to 249.'; return; }
      var seg = window.Jyotish.kpHorary(num);
      var posLords = { jupiter: 1, venus: 1, mercury: 1, moon: 1, sun: 1 };
      var verdict = posLords[seg.subLord] ? '✓ Positive Signal (YES)' : (seg.subLord === 'saturn' ? '⏳ Delay — Patience Needed' : '⚠ Mixed — Check Carefully');
      ynOut.hidden = false;
      ynOut.innerHTML = '<strong>#' + num + ' → ' + verdict + '</strong><br><span class="muted">Sub-Lord: ' + seg.subLord.toUpperCase() + ' · Star: ' + seg.starLord.toUpperCase() + '</span> · <a href="' + hqPrefix + '/kp-chat/?mode=horary&h=' + num + '">Ask Guru Ji Why →</a>';
    });
  }
  var mobForm = document.getElementById('v6-mob-form');
  var mobOut = document.getElementById('v6-mob-out');
  if (mobForm && mobOut) {
    mobForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var digits = String((document.getElementById('v6-mob-num') || {}).value || '').replace(/\D+/g, '');
      if (digits.length < 7) { mobOut.hidden = false; mobOut.textContent = 'Enter a valid 10-digit mobile number.'; return; }
      var sum = 0; for (var i = 0; i < digits.length; i++) sum += Number(digits[i]);
      var root = sum; while (root > 9) { var s = 0; while (root > 0) { s += root % 10; root = Math.floor(root / 10); } root = s; }
      var rulers = { 1: 'Sun', 2: 'Moon', 3: 'Jupiter', 4: 'Rahu', 5: 'Mercury', 6: 'Venus', 7: 'Ketu', 8: 'Saturn', 9: 'Mars' };
      var vibe = [1, 3, 5, 6, 9].indexOf(root) >= 0 ? '✓ Strong / Lucky Vibration' : (root === 2 ? 'Balanced / Emotional' : 'Mixed — Mind Expenses & Delays');
      mobOut.hidden = false;
      mobOut.innerHTML = '<strong>Total ' + sum + ' (Root ' + root + ' · ' + rulers[root] + ')</strong> — ' + vibe + ' · <a href="' + hqPrefix + '/numerology/#num-pro-hub">Full Analysis →</a>';
    });
  }

  // 108 Digital Jaap Mala + Daily Remedy Checklist (offline localStorage)
  var malaBtn = document.getElementById('mala-tap');
  var malaCnt = document.getElementById('mala-count');
  var malaStreak = document.getElementById('mala-streak');
  var malaReset = document.getElementById('mala-reset');
  if (malaBtn && malaCnt) {
    var todayKey = new Date().toISOString().slice(0, 10);
    var mState = { date: todayKey, count: 0, rounds: 0, checks: [false, false, false] };
    try {
      var rawM = JSON.parse(localStorage.getItem('dag_mala_v1') || 'null');
      if (rawM && rawM.date === todayKey) mState = rawM;
    } catch (e) {}
    function saveM() { try { localStorage.setItem('dag_mala_v1', JSON.stringify(mState)); } catch (e) {} }
    function paintM() {
      malaCnt.textContent = String(mState.count);
      if (malaStreak) malaStreak.textContent = 'Rounds today: ' + mState.rounds;
      var chks = document.querySelectorAll('[data-remedy-chk]');
      for (var ci = 0; ci < chks.length; ci++) chks[ci].checked = !!mState.checks[ci];
    }
    paintM();
    malaBtn.addEventListener('click', function () {
      mState.count++;
      if (mState.count >= 108) { mState.count = 0; mState.rounds++; }
      try { if (navigator.vibrate) navigator.vibrate(14); } catch (e) {}
      saveM(); paintM();
    });
    if (malaReset) malaReset.addEventListener('click', function () { mState.count = 0; saveM(); paintM(); });
    var chks = document.querySelectorAll('[data-remedy-chk]');
    for (var ci = 0; ci < chks.length; ci++) {
      (function (idx, el) {
        el.addEventListener('change', function () { mState.checks[idx] = !!el.checked; saveM(); });
      })(ci, chks[ci]);
    }
  }

  // Quick Command Palette (Ctrl/Cmd+K or Search button) — jumps to modules, rashis, themes & saved clients
  var cmdModal = document.getElementById('dag-cmd-modal');
  var cmdInput = document.getElementById('dag-cmd-input');
  var cmdResults = document.getElementById('dag-cmd-results');
  function buildCmdIndex() {
    var px = hqPrefix || '';
    var items = [
      { t: 'AI Guru Chat (7 Reply Languages)', s: 'Marriage, Career, Health, Remedies', href: px + '/kp-chat/' },
      { t: 'KP Pro Studio (Vargas · Shadbala · Varshaphal)', s: 'D1–D60, North/South/East charts, 12M calendar', href: px + '/kp/' },
      { t: 'Vedic Birth Kundli', s: 'North Indian Lagna & Dasha', href: px + '/kundli/' },
      { t: 'Kundli Milan (36 Guna)', s: 'Ashtakoot marriage matching', href: px + '/milan/' },
      { t: 'Numerology Pro Hub', s: 'Mobile, Name, Lo Shu, Wristwatch', href: px + '/numerology/' },
      { t: 'Daily Panchang', s: 'Tithi, Nakshatra, Rahu Kaal, Choghadiya', href: px + '/panchang/' },
      { t: 'Shani Sade Sati', s: 'Dhaiya & Saturn ingress plan', href: px + '/sadesati/' },
      { t: 'Tarot (3-Card Reading)', s: '22 Major Arcana YES/NO', href: px + '/tarot/' },
      { t: 'Vastu Compass', s: '8-direction non-demolition fixes', href: px + '/vastu/' },
      { t: '12 Rashifal Hub', s: 'Daily horoscopes', href: px + '/rashifal/' },
      { t: '27 Nakshatra Library', s: 'Birth star guide', href: px + '/nakshatra/' },
      { t: 'Theme: Warm Daylight', s: 'AstroTalk clean ivory/saffron', theme: 'daylight' },
      { t: 'Theme: Royal Evening', s: 'Calm indigo dark theme', theme: 'evening' },
      { t: 'Theme: Midnight Gold', s: 'Classic dark gold studio', theme: 'obsidian' }
    ];
    try {
      var saved = JSON.parse(localStorage.getItem('dag_saved_charts_v1') || '[]');
      if (Array.isArray(saved)) {
        saved.slice(0, 12).forEach(function (c) {
          var qp = new URLSearchParams({ dob: c.dob || '', bt: c.bt || '', city: c.city || 'Delhi', name: c.name || '' });
          if (c.lat != null && c.lon != null) { qp.set('lat', c.lat); qp.set('lon', c.lon); }
          if (c.tz) qp.set('tz', c.tz);
          items.unshift({ t: 'Client: ' + (c.name || 'Saved'), s: (c.dob || '') + ' · ' + (c.city || '') + (c.tag ? ' · #' + c.tag : ''), href: px + '/kp/?' + qp.toString() });
        });
      }
    } catch (e) {}
    return items;
  }
  function renderCmd(q) {
    if (!cmdResults) return;
    var ql = String(q || '').toLowerCase().trim();
    var list = buildCmdIndex().filter(function (it) {
      return !ql || (it.t + ' ' + it.s).toLowerCase().indexOf(ql) >= 0;
    }).slice(0, 12);
    cmdResults.innerHTML = list.length ? list.map(function (it) {
      return it.theme
        ? '<button type="button" class="cmd-item" data-cmd-theme="' + it.theme + '"><strong>' + it.t + '</strong><small>' + it.s + '</small></button>'
        : '<a class="cmd-item" href="' + it.href.replace(/"/g, '&quot;') + '"><strong>' + it.t.replace(/</g, '&lt;') + '</strong><small>' + it.s.replace(/</g, '&lt;') + '</small></a>';
    }).join('') : '<p class="muted" style="padding:14px;margin:0">No matches found.</p>';
    var tBtns = cmdResults.querySelectorAll('[data-cmd-theme]');
    for (var ti = 0; ti < tBtns.length; ti++) {
      tBtns[ti].addEventListener('click', function () {
        applyTheme(this.getAttribute('data-cmd-theme'));
        closeCmd();
      });
    }
  }
  function openCmd() {
    if (!cmdModal) return;
    renderCmd('');
    if (typeof cmdModal.showModal === 'function') { if (!cmdModal.open) cmdModal.showModal(); }
    else cmdModal.setAttribute('open', '');
    if (cmdInput) { cmdInput.value = ''; cmdInput.focus(); }
  }
  function closeCmd() {
    if (!cmdModal) return;
    if (typeof cmdModal.close === 'function' && cmdModal.open) cmdModal.close();
    else cmdModal.removeAttribute('open');
  }
  var cmdOpeners = document.querySelectorAll ? document.querySelectorAll('[data-cmd-open]') : [];
  for (var co = 0; co < cmdOpeners.length; co++) cmdOpeners[co].addEventListener('click', openCmd);
  var cmdClosers = document.querySelectorAll ? document.querySelectorAll('[data-cmd-close]') : [];
  for (var cc = 0; cc < cmdClosers.length; cc++) cmdClosers[cc].addEventListener('click', closeCmd);
  if (cmdInput) cmdInput.addEventListener('input', function () { renderCmd(this.value); });
  if (cmdModal) cmdModal.addEventListener('click', function (e) { if (e.target === cmdModal) closeCmd(); });
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openCmd(); }
    else if (e.key === 'Escape' && cmdModal && cmdModal.open) closeCmd();
  });

  // PWA Install Prompt (Play Store / Standalone App ready)
  var pwaBtn = document.getElementById('dag-pwa-install');
  var deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    if (pwaBtn) pwaBtn.hidden = false;
  });
  if (pwaBtn) {
    pwaBtn.addEventListener('click', function () {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      deferredPrompt.userChoice.finally(function () {
        deferredPrompt = null;
        pwaBtn.hidden = true;
      });
    });
  }

  // Privacy-safe client error reporting (max 3/load, strips query strings so birth data never leaves device)
  var _errSent = 0;
  function _sendClientErr(kind, message, line) {
    if (_errSent >= 3 || typeof fetch !== 'function') return;
    _errSent++;
    try {
      var payload = JSON.stringify({
        kind: kind,
        route: (location && location.pathname) || '/',
        message: String(message || 'error').replace(/\?[^\s]*/g, '').slice(0, 140),
        line: Number(line) || 0
      });
      fetch('/api/client-error', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload, keepalive: true }).catch(function () {});
    } catch (e) {}
  }
  window.addEventListener('error', function (e) {
    if (e && e.message) _sendClientErr('error', e.message, e.lineno);
  });
  window.addEventListener('unhandledrejection', function (e) {
    var r = e && e.reason;
    _sendClientErr('unhandledrejection', (r && r.message) || r || 'rejection', 0);
  });

  // PWA Service Worker registration (Play Store / TWA app-ready)
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('/sw.js').catch(function () {});
  }
})();
