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
  try {
    var savedL = localStorage.getItem('dag_lang');
    var modalEl = document.getElementById('dag-lang-modal');
    if (!savedL && modalEl && typeof modalEl.showModal === 'function') {
      modalEl.showModal();
    }
  } catch (e) {}

  // होम पेज: लाइव KP आकाश कार्ड
  var liveEl = document.getElementById('live-kp-sky');
  if (liveEl && window.KpExtra && window.KpExtra.startLiveSky) {
    window.KpExtra.startLiveSky(liveEl, bodyLang);
  }
})();
