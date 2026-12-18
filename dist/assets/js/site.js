// साझा क्लाइंट स्क्रिप्ट: नेविगेशन + दैनिक राशिफल की तारीख़-आधारित ताज़गी
(function () {
  'use strict';

  // मोबाइल नेविगेशन
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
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
      var chips = document.querySelector('[data-rf-chips]');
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
})();
