// Interactive 8-Direction Vastu Home & Office Checker (zero bloat, practical non-demolition remedies, hi/en/hg)
(function (root) {
  'use strict';

  var DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  // Ideal / Good / Caution direction rules per room
  var RULES = {
    entrance: {
      best: ['N', 'NE', 'E'], good: ['NW', 'W'], bad: ['S', 'SW', 'SE'],
      fix: {
        hi: 'मुख्य द्वार पर साफ़ रोशनी रखें, पीतल का स्वास्तिक लगाएँ और दहलीज़ साफ़ रखें।',
        en: 'Keep entry well-lit and clutter-free; place a small brass Swastik or clean wooden mat.',
        hg: 'Main door par bright light, saaf threshold aur chhota brass Swastik lagayein.'
      }
    },
    kitchen: {
      best: ['SE'], good: ['NW', 'E'], bad: ['NE', 'SW', 'N'],
      fix: {
        hi: 'चूल्हा पूर्व की ओर रखकर पकाएँ; किचन में हरा/क्रीम रंग और सिंक-चूल्हे में दूरी रखें।',
        en: 'Face East while cooking; keep sink & stove separated with warm cream or soft green accents.',
        hg: 'Cooking ke waqt East face karein; sink aur gas stove me doori rakhein aur cream/green tones use karein.'
      }
    },
    bedroom: {
      best: ['SW'], good: ['S', 'W', 'NW'], bad: ['NE', 'SE'],
      fix: {
        hi: 'सोते समय सिर दक्षिण (South) की ओर रखें; बिस्तर के सामने सीधा शीशा न रखें।',
        en: 'Sleep with head toward South; avoid mirrors directly facing the bed & keep under-bed clear.',
        hg: 'Sote waqt sir South ki taraf rakhein; bed ke seedhe saamne mirror avoid karein.'
      }
    },
    pooja: {
      best: ['NE'], good: ['N', 'E'], bad: ['S', 'SW', 'SE'],
      fix: {
        hi: 'पूजा स्थान उत्तर-पूर्व (ईशान) में शांत व ऊँचे स्थान पर रखें; रोज़ हल्की धूप/दीया जलाएँ।',
        en: 'Keep altar clean, elevated & facing East/North-East; light a gentle diya daily.',
        hg: 'Pooja sthan NE corner me clean & elevated rakhein; daily halka diya jalayein.'
      }
    },
    locker: {
      best: ['N', 'SW'], good: ['W'], bad: ['SE', 'S', 'NE'],
      fix: {
        hi: 'तिजोरी का मुँह उत्तर (कुबेर दिशा) की ओर खुले — पीले कपड़े में 1 साफ़ चाँदी का सिक्का रखें।',
        en: 'Let cash locker open toward North (Kubera zone); keep a clean silver coin inside.',
        hg: 'Cash locker / almirah ka door North ki taraf khule; andar ek silver coin rakhein.'
      }
    },
    desk: {
      best: ['N', 'E', 'NE'], good: ['W'], bad: ['SW', 'SE'],
      fix: {
        hi: 'काम करते समय चेहरा उत्तर या पूर्व की ओर रखें; मेज़ को अव्यवस्था से मुक्त रखें।',
        en: 'Face North or East while working/studying; keep desk clutter-free with warm light.',
        hg: 'Kaam/padhai ke waqt North ya East face karein; desk clean aur well-lit rakhein.'
      }
    },
    toilet: {
      best: ['NW', 'W'], good: ['S'], bad: ['NE', 'SW', 'E', 'SE'],
      fix: {
        hi: 'टॉयलेट का दरवाज़ा हमेशा बंद रखें; कोने में कटोरी में समुद्री नमक रखें और हर 15 दिन में बदलें।',
        en: 'Keep door & lid closed always; place a small bowl of sea salt inside (refresh every 15 days).',
        hg: 'Door hamesha band rakhein; ek chhoti katori me sea salt rakhkar har 15 din me badlein.'
      }
    }
  };

  function evaluate(inputs) {
    var score = 100;
    var items = [];
    Object.keys(RULES).forEach(function (k) {
      var dir = inputs && inputs[k];
      if (!dir) return;
      var r = RULES[k];
      var status = r.best.indexOf(dir) >= 0 ? 'best' : (r.good.indexOf(dir) >= 0 ? 'good' : (r.bad.indexOf(dir) >= 0 ? 'bad' : 'mid'));
      if (status === 'bad') score -= 14;
      else if (status === 'mid') score -= 6;
      else if (status === 'good') score -= 2;
      items.push({ room: k, dir: dir, status: status, fix: r.fix });
    });
    score = Math.max(25, Math.min(100, score));
    var tier = score >= 82 ? 'best' : (score >= 66 ? 'good' : (score >= 50 ? 'mixed' : 'avoid'));
    return { score: score, tier: tier, items: items };
  }

  var api = { DIRS: DIRS, RULES: RULES, evaluate: evaluate };
  root.VastuEngine = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;

  if (typeof document === 'undefined') return;

  function boot() {
    var form = document.getElementById('vastu-form');
    var out = document.getElementById('vastu-out');
    var grid = document.getElementById('vastu-compass');
    var shareBtn = document.getElementById('vastu-share-btn');
    if (!form || !out) return;
    var lang = (root.ToolsUI && root.ToolsUI.lang) || document.body.getAttribute('data-lang') || 'hi';
    var chatPrefix = lang === 'en' ? '/en/kp-chat/' : (lang === 'hg' ? '/hinglish/kp-chat/' : '/kp-chat/');
    var last = null;

    var ROOM_LABELS = {
      entrance: lang === 'hi' ? 'मुख्य द्वार' : 'Main Door',
      kitchen: lang === 'hi' ? 'रसोई (Kitchen)' : 'Kitchen',
      bedroom: lang === 'hi' ? 'मास्टर बेडरूम' : 'Master Bedroom',
      pooja: lang === 'hi' ? 'पूजा स्थान' : 'Pooja Room',
      locker: lang === 'hi' ? 'तिजोरी / धन' : 'Cash / Locker',
      desk: lang === 'hi' ? 'वर्क / स्टडी डेस्क' : 'Work / Study Desk',
      toilet: lang === 'hi' ? 'टॉयलेट / बाथरूम' : 'Toilet / Bath'
    };

    var COMPASS = ['NW', 'N', 'NE', 'W', 'CENTER', 'E', 'SW', 'S', 'SE'];

    function run() {
      var vals = {};
      Object.keys(RULES).forEach(function (k) {
        var el = document.getElementById('vs-' + k);
        if (el && el.value) vals[k] = el.value;
      });
      var res = evaluate(vals);
      last = { vals: vals, res: res };

      if (grid) {
        grid.innerHTML = COMPASS.map(function (zone) {
          if (zone === 'CENTER') return '<div class="v-cell v-center"><b>BRAHMA</b><small>' + (lang === 'hi' ? 'खाली व हल्का' : 'Keep open') + '</small></div>';
          var hits = res.items.filter(function (it) { return it.dir === zone; });
          var cls = hits.some(function (h) { return h.status === 'bad'; }) ? 'is-bad' : (hits.length ? 'is-ok' : '');
          return '<div class="v-cell ' + cls + '"><b>' + zone + '</b>' +
            (hits.length ? hits.map(function (h) { return '<span>' + ROOM_LABELS[h.room] + '</span>'; }).join('') : '<small>—</small>') + '</div>';
        }).join('');
      }

      var statusLbl = {
        best: lang === 'hi' ? 'उत्तम ✓' : 'Best ✓',
        good: lang === 'hi' ? 'शुभ' : 'Good',
        mid: lang === 'hi' ? 'मिश्रित' : 'Mixed',
        bad: lang === 'hi' ? 'सुधार करें' : 'Fix Needed'
      };
      var tierTxt = {
        best: lang === 'hi' ? 'उत्तम वास्तु संतुलन ✓' : 'Excellent Vastu Flow ✓',
        good: lang === 'hi' ? 'अच्छा व सहयोगी वास्तु ✓' : 'Balanced Vastu ✓',
        mixed: lang === 'hi' ? 'मिश्रित — आसान सुधार करें' : 'Mixed — Simple Fixes Help',
        avoid: lang === 'hi' ? 'असंतुलित — तुरंत बिना तोड़-फोड़ उपाय करें' : 'Needs Balance — Non-Demolition Fixes'
      }[res.tier];
      var rows = res.items.map(function (it) {
        return '<div class="v-row is-' + it.status + '"><div><strong>' + ROOM_LABELS[it.room] + ' (' + it.dir + ')</strong><span class="v-tag">' + statusLbl[it.status] + '</span></div>' +
          '<p>' + (it.fix[lang] || it.fix.en) + '</p></div>';
      }).join('');
      var q = encodeURIComponent('Mere ghar/office ka Vastu score ' + res.score + '/100 aaya hai. Kripya meri kundli aur Vastu dono ke hisab se simple bina tod-phod upay batayein.');
      out.innerHTML = '<div class="np-score-box is-' + res.tier + '"><span class="np-badge">VASTU AUDIT</span><h3>' + res.score + ' / 100 · ' + tierTxt + '</h3></div>' +
        '<div class="v-list">' + rows + '</div>' +
        '<a class="btn btn--gold" style="margin-top:12px" href="' + chatPrefix + '?q=' + q + '">' + (lang === 'hi' ? '✦ गुरु जी से Vastu उपाय पूछें →' : '✦ Ask Guru Ji for Vastu Tips →') + '</a>';
      out.hidden = false;
      if (shareBtn) shareBtn.hidden = false;
    }

    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    if (shareBtn && shareBtn.addEventListener) {
      shareBtn.addEventListener('click', function () {
        if (!last || !root.ShareCard) return;
        var fixes = last.res.items.filter(function (i) { return i.status === 'bad'; }).slice(0, 3);
        root.ShareCard.share({
          fileName: 'vastu-score-' + last.res.score,
          eyebrow: '8-Direction Vastu Check',
          title: 'HOME / OFFICE VASTU',
          hero: last.res.score + ' / 100',
          verdict: last.res.score >= 70 ? 'Balanced Energy ✓' : 'Simple Fixes Suggested',
          bullets: (fixes.length ? fixes : last.res.items.slice(0, 3)).map(function (it) {
            return ROOM_LABELS[it.room] + ': ' + it.dir + ' (' + it.status.toUpperCase() + ')';
          })
        });
      });
    }
    run();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(typeof window !== 'undefined' ? window : globalThis);
