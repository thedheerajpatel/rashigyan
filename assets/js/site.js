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

  // दैनिक राशिफल: यदि पेज पुरानी तारीख़ का बना है तो ब्राउज़र में आज का फलादेश बदल दें
  var data = window.__RASHIFAL__;
  if (data && data.pools && typeof data.rashi === 'number') {
    var now = new Date();
    var today = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
    if (today !== data.date) {
      var h = function (str) {
        var x = 2166136261;
        for (var i = 0; i < str.length; i++) { x ^= str.charCodeAt(i); x = Math.imul(x, 16777619); }
        return x >>> 0;
      };
      var pick = function (arr, seed) { return arr[seed % arr.length]; };
      var base = today + '|' + data.rashi + '|rashigyan';
      var P = data.pools;
      var set = function (id, key, salt) {
        var el = document.getElementById(id);
        if (el) el.textContent = pick(P[key], h(base + '|' + salt));
      };
      set('rf-overall', 'overall', 'o');
      set('rf-love', 'love', 'l');
      set('rf-career', 'career', 'c');
      set('rf-money', 'money', 'm');
      set('rf-health', 'health', 'h');
      set('rf-remedy', 'remedy', 'r');
      var dateEl = document.getElementById('rf-date');
      if (dateEl) dateEl.textContent = now.getDate() + ' ' + data.months[now.getMonth()] + ' ' + now.getFullYear();
      var chips = document.querySelector ? document.querySelector('[data-rf-chips]') : null;
      if (chips) {
        var color = pick(data.colors, h(base + '|color'));
        var num = (h(base) % 9) + 1;
        var time = pick(data.times, h(base + '|time'));
        var c1 = document.getElementById('rf-color'); if (c1) c1.textContent = color;
        var c2 = document.getElementById('rf-number'); if (c2) c2.textContent = num;
        var c3 = document.getElementById('rf-time'); if (c3) c3.textContent = time;
      }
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
  // 3-Theme Studio Switcher (Astral Sapphire default · Midnight Gold · Ivory Daylight)
  var THEME_META = { sapphire: '#070d1a', obsidian: '#0b0e16', ivory: '#f6f2e8' };
  function normTheme(t) {
    if (t === 'light') return 'ivory';
    if (t === 'dark') return 'obsidian';
    return (t === 'sapphire' || t === 'obsidian' || t === 'ivory') ? t : 'sapphire';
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
  var initTheme = 'sapphire';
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
  var hqPrefix = { en: '', hg: '/hinglish' }[bodyLang] || '';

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
      { t: 'Theme: Astral Sapphire', s: 'Switch studio theme', theme: 'sapphire' },
      { t: 'Theme: Midnight Gold', s: 'Switch studio theme', theme: 'obsidian' },
      { t: 'Theme: Ivory Daylight', s: 'Switch studio theme', theme: 'ivory' }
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

  // PWA Service Worker registration (Play Store / TWA app-ready)
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('/sw.js').catch(function () {});
  }
})();
