// Numerology Pro Hub: Mobile Number Analyzer, Lucky Wrist Watch Advisor,
// Vehicle / House / Business Name Checker, Love Compatibility & Personal Year (hi / en / hg)
(function (root) {
  'use strict';

  var CHALDEAN = {
    A: 1, I: 1, J: 1, Q: 1, Y: 1,
    B: 2, K: 2, R: 2,
    C: 3, G: 3, L: 3, S: 3,
    D: 4, M: 4, T: 4,
    E: 5, H: 5, N: 5, X: 5,
    U: 6, V: 6, W: 6,
    O: 7, Z: 7,
    F: 8, P: 8
  };

  var RULER = { 1: 'Sun', 2: 'Moon', 3: 'Jupiter', 4: 'Rahu', 5: 'Mercury', 6: 'Venus', 7: 'Ketu', 8: 'Saturn', 9: 'Mars' };

  // Classical Numerology planetary friendship matrix
  var FRIENDS = {
    1: [1, 2, 3, 5, 9],
    2: [1, 2, 3, 5],
    3: [1, 2, 3, 5, 9],
    4: [1, 5, 6, 7],
    5: [1, 3, 5, 6],
    6: [4, 5, 6, 7, 8],
    7: [1, 3, 4, 5, 6],
    8: [4, 5, 6, 7],
    9: [1, 2, 3, 5, 9]
  };
  var ENEMIES = {
    1: [8],
    2: [4, 8, 9],
    3: [6],
    4: [2, 4, 8, 9],
    5: [2],
    6: [3],
    7: [2, 9],
    8: [1, 2, 4, 8, 9],
    9: [2, 4, 8]
  };

  // Notable 2-digit mobile / compound pairs (classical Vedic-Chaldean & Nadi Numerology)
  var PAIRS = {
    '15': ['good', 'Strong success, speech & business growth', 'तेज़ सफलता, वाणी और व्यापार में उन्नति', 'Strong success, speech & business growth'],
    '51': ['good', 'Authority + quick money & smart leadership', 'अधिकार, तेज़ लाभ और बुद्धिमान नेतृत्व', 'Authority + fast money & smart leadership'],
    '19': ['good', 'Victory, prestige & government/career rise', 'विजय, मान-सम्मान और करियर में ऊँचाई', 'Victory, fame & career rise'],
    '91': ['good', 'Bold action, recognition & strong momentum', 'साहस, पहचान और तेज़ प्रगति', 'Bold action, fame & strong momentum'],
    '35': ['good', 'Wisdom + income, great for finance & sales', 'ज्ञान और आमदनी का उत्तम मेल', 'Gyan + income, finance/sales ke liye best'],
    '53': ['good', 'Smart planning, communication & steady gain', 'समझदारी भरी योजना व स्थिर लाभ', 'Smart planning & steady gain'],
    '56': ['good', 'Luxury, business charm & strong cash flow', 'सुख-सुविधा, आकर्षण और अच्छा धन प्रवाह', 'Luxury, attraction & strong cash flow'],
    '65': ['good', 'Creative wealth, brand pull & comfort', 'रचनात्मक धन व ब्रांड आकर्षण', 'Creative wealth, brand pull & comfort'],
    '17': ['good', 'Intuition, sharp fame & sudden support', 'अंतर्ज्ञान, पहचान और अचानक सहयोग', 'Intuition, recognition & sudden support'],
    '71': ['good', 'Spiritual wisdom, research & respect', 'आध्यात्मिक ज्ञान, शोध और सम्मान', 'Wisdom, research & respect'],
    '25': ['good', 'Networking, travel & smooth deals', 'संपर्क, यात्रा और सुगम कार्य', 'Networking, travel & smooth deals'],
    '52': ['good', 'Flexible mind, client trust & progress', 'ग्राहक विश्वास और व्यापार प्रगति', 'Client trust & steady growth'],
    '28': ['bad', 'Emotional stress, delays or health swings', 'मानसिक तनाव, देरी या स्वास्थ्य उतार-चढ़ाव', 'Mental stress, delay ya health ups-downs'],
    '82': ['bad', 'Mood heaviness & slow financial returns', 'मन में भारीपन और धीमी आर्थिक गति', 'Mood heaviness & slow financial returns'],
    '48': ['bad', 'Sudden hurdles, litigation or extra struggle', 'अचानक बाधाएँ, विवाद या अधिक संघर्ष', 'Achanak rukawat, court/dispute ya struggle'],
    '84': ['bad', 'Heavy pressure & unexpected setbacks', 'अधिक दबाव और अप्रत्याशित रुकावटें', 'Heavy pressure & sudden setbacks'],
    '18': ['bad', 'Ego clashes, father/boss friction or delays', 'अहं टकराव, अधिकारी से मतभेद या देरी', 'Boss/father friction, ego clash ya delay'],
    '81': ['bad', 'Tough lessons & hard-won recognition', 'कठिन सबक और मेहनत के बाद पहचान', 'Hard struggle ke baad success'],
    '16': ['bad', 'Luxury expense, relationship ego friction', 'फिजूलखर्ची और रिश्तों में अहं टकराव', 'Luxury spend & relationship ego clash'],
    '61': ['bad', 'Over-spending & mismatched expectations', 'अधिक खर्च और उम्मीदों में टकराव', 'Extra expense & expectation clash'],
    '36': ['mid', 'Knowledge vs comfort tug-of-war (mixed)', 'ज्ञान और सुख-सुविधा के बीच खिंचाव (मिश्रित)', 'Knowledge vs comfort tug-of-war (mixed)'],
    '63': ['mid', 'Good charm, watch expenses & sweet-talk traps', 'आकर्षण अच्छा, पर खर्च व दिखावे से बचें', 'Charm achha, par extra kharche se bachein'],
    '44': ['bad', 'Restless mind & sudden plan shifts', 'अस्थिर मन और अचानक योजना बदलना', 'Restless mind & sudden plan changes'],
    '88': ['bad', 'Slow pace, heavy karma & fatigue', 'धीमी गति, भारी दबाव और थकान', 'Slow pace, heavy karma & fatigue'],
    '22': ['mid', 'Over-sensitivity; keep decisions practical', 'अति-भावुकता; फैसले व्यावहारिक रखें', 'Over-sensitivity; decisions practical rakhein'],
    '99': ['mid', 'High fire & energy — manage anger carefully', 'अधिक ऊर्जा — क्रोध पर नियंत्रण ज़रूरी', 'High energy — gussa control rakhein']
  };

  var COMPOUND_NOTES = {
    1: 'Leadership & fresh starts', 3: 'Expansion & respect', 5: 'Growth, trade & agility', 6: 'Luxury, love & harmony',
    9: 'Courage & completion', 10: 'Wheel of Fortune (rise after shifts)', 11: 'Master intuition (needs calm)',
    14: 'Movement, media & dynamic trade', 15: 'Magnetism, wealth & wise speech', 16: 'Careful of sudden ego shifts',
    18: 'Struggle & tests — caution', 19: 'Prince of Heaven — strong victory', 21: 'Crown of success after effort',
    23: 'Royal Star — great for career/brand', 24: 'Love, support & steady wealth', 26: 'Avoid careless partnerships',
    27: 'Intellect, courage & authority', 28: 'Mixed — watch legal/promise slips', 29: 'Emotional swings — keep clarity',
    32: 'Communication & public reach', 33: 'Blessed master guidance & warmth', 36: 'Creative effort, stay grounded',
    37: 'Friendship, love & strong luck', 41: 'Fame & bold progress', 42: 'Harmony & luxury support',
    45: 'Power & sharp mind', 46: 'High love/business blessing', 50: 'Fast network & wide reach', 51: 'Warrior luck & sharp gains'
  };

  // Lucky Wrist Watch specs by dominant planet / Mulank
  var WATCH_SPECS = {
    1: {
      hi: { dial: 'सुनहरा / शैंपेन / ऑफ़-व्हाइट', shape: 'गोल (Round)', strap: 'गोल्डन या टू-टोन मेटल', hand: 'दाहिना हाथ (अधिक आत्मविश्वास)', avoid: 'पूरी काली भारी डायल' },
      en: { dial: 'Gold / Champagne / Ivory White', shape: 'Round', strap: 'Gold or Two-Tone Metal', hand: 'Right wrist (confidence)', avoid: 'All-black heavy dials' },
      hg: { dial: 'Golden / Champagne / Ivory White', shape: 'Round (Gol)', strap: 'Gold ya Two-Tone Metal', hand: 'Right wrist (confidence ke liye)', avoid: 'Pure black heavy dial' }
    },
    2: {
      hi: { dial: 'मोती जैसा सफ़ेद / सिल्वर', shape: 'गोल या अंडाकार (Round/Oval)', strap: 'सिल्वर मेटल चेन', hand: 'बायाँ या दाहिना (सुविधानुसार)', avoid: 'चमकीला लाल या बहुत गहरा काला' },
      en: { dial: 'Pearl White / Silver', shape: 'Round or Oval', strap: 'Silver Metal Chain', hand: 'Left wrist (calmness)', avoid: 'Harsh neon red / heavy black' },
      hg: { dial: 'Pearl White / Silver', shape: 'Round ya Oval', strap: 'Silver Metal Chain', hand: 'Left wrist (calm mind ke liye)', avoid: 'Harsh red ya heavy black' }
    },
    3: {
      hi: { dial: 'पीला / गोल्ड / क्रीम', shape: 'गोल (Round)', strap: 'गोल्डन मेटल या हल्का ब्राउन लेदर', hand: 'दाहिना हाथ', avoid: 'बहुत गहरा काला / सिल्वर-ग्रे अकेले' },
      en: { dial: 'Warm Gold / Cream / Soft Yellow', shape: 'Round (classic)', strap: 'Gold Metal or Tan Leather', hand: 'Right wrist (authority)', avoid: 'Dark matte black / stark grey' },
      hg: { dial: 'Warm Gold / Cream / Soft Yellow', shape: 'Round (Classic)', strap: 'Gold Metal ya Tan Leather', hand: 'Right wrist (growth ke liye)', avoid: 'Matte black / dark grey' }
    },
    4: {
      hi: { dial: 'स्लेटी / हल्का नीला / मेटैलिक सिल्वर', shape: 'आयताकार या चौकोर (Square/Rect)', strap: 'मैट सिल्वर या डार्क ब्राउन लेदर', hand: 'बायाँ हाथ', avoid: 'गहरा लाल या बहुत चमकीला पीला' },
      en: { dial: 'Slate Grey / Ice Blue / Brushed Silver', shape: 'Square or Rectangular', strap: 'Brushed Steel or Brown Leather', hand: 'Left wrist', avoid: 'Bright red or loud yellow' },
      hg: { dial: 'Slate Grey / Light Blue / Brushed Silver', shape: 'Square ya Rectangular', strap: 'Brushed Steel ya Brown Leather', hand: 'Left wrist', avoid: 'Bright red ya loud yellow' }
    },
    5: {
      hi: { dial: 'एमराल्ड ग्रीन / सिल्वर-ग्रीन / सफ़ेद', shape: 'आयताकार या गोल (Rect/Round)', strap: 'सिल्वर, ब्राउन या ग्रीन लेदर', hand: 'दाहिना हाथ (व्यापार व संवाद)', avoid: 'भारी काला चौकोर' },
      en: { dial: 'Emerald Green / Silver / Crisp White', shape: 'Rectangular or Clean Round', strap: 'Steel, Brown or Green Leather', hand: 'Right wrist (sales & speech)', avoid: 'Chunky all-black dials' },
      hg: { dial: 'Emerald Green / Silver / White', shape: 'Rectangular ya Clean Round', strap: 'Steel, Brown ya Green Leather', hand: 'Right wrist (business & speech)', avoid: 'Heavy all-black dial' }
    },
    6: {
      hi: { dial: 'रोज़-गोल्ड / पर्ल व्हाइट / शैंपेन', shape: 'गोल या अंडाकार (Sleek Round)', strap: 'रोज़-गोल्ड मेटल या क्रीम लेदर', hand: 'बायाँ या दाहिना (आकर्षण)', avoid: 'बहुत पुरानी / टूटी या रफ़ काली घड़ी' },
      en: { dial: 'Rose Gold / Pearl White / Champagne', shape: 'Sleek Round or Oval', strap: 'Rose-Gold Metal or Cream Leather', hand: 'Either wrist (keep crystal spotless)', avoid: 'Scratched / oversized rugged black' },
      hg: { dial: 'Rose Gold / Pearl White / Champagne', shape: 'Sleek Round ya Oval', strap: 'Rose-Gold Metal ya Cream Leather', hand: 'Dono me se koi (glass clean rakhein)', avoid: 'Scratched ya rugged black watch' }
    },
    7: {
      hi: { dial: 'सिल्वर / हल्का ग्रे / शैंपेन', shape: 'गोल या मिनिमल ओवल', strap: 'हल्का ब्राउन / ग्रे लेदर या स्टील', hand: 'बायाँ हाथ', avoid: 'बहुत भारी चमकीला लाल' },
      en: { dial: 'Silver / Soft Grey / Champagne', shape: 'Minimal Round or Oval', strap: 'Grey/Tan Leather or Clean Steel', hand: 'Left wrist', avoid: 'Overly flashy neon / dark red' },
      hg: { dial: 'Silver / Soft Grey / Champagne', shape: 'Minimal Round ya Oval', strap: 'Grey/Tan Leather ya Clean Steel', hand: 'Left wrist', avoid: 'Flashy neon ya dark red' }
    },
    8: {
      hi: { dial: 'रॉयल ब्लू / डार्क ब्लू / सिल्वर-ग्रे', shape: 'गोल या चौकोर (Structured)', strap: 'स्टेनलेस स्टील या नेवी लेदर', hand: 'बायाँ हाथ (स्थिरता)', avoid: 'गहरा लाल या बहुत चमकीला ऑरेंज' },
      en: { dial: 'Royal Blue / Navy / Silver-Grey', shape: 'Structured Round or Square', strap: 'Stainless Steel or Navy Leather', hand: 'Left wrist (stability)', avoid: 'Bright red / harsh orange' },
      hg: { dial: 'Royal Blue / Navy / Silver-Grey', shape: 'Structured Round ya Square', strap: 'Stainless Steel ya Navy Leather', hand: 'Left wrist (stability ke liye)', avoid: 'Bright red ya harsh orange' }
    },
    9: {
      hi: { dial: 'गोल्ड / हल्का कॉपर / सफ़ेद-लाल एक्सेंट', shape: 'स्पोर्टी गोल (Round)', strap: 'टू-टोन गोल्ड-स्टील या डार्क ब्राउन लेदर', hand: 'दाहिना हाथ (ऊर्जा व एक्शन)', avoid: 'बहुत ढीली या बंद पड़ी घड़ी' },
      en: { dial: 'Gold / Subtle Copper / White w/ red accent', shape: 'Sporty Round', strap: 'Two-Tone Metal or Dark Brown Leather', hand: 'Right wrist (action & courage)', avoid: 'Broken/stopped or matte-black heavy' },
      hg: { dial: 'Gold / Soft Copper / White + subtle red', shape: 'Sporty Round', strap: 'Two-Tone Metal ya Dark Brown Leather', hand: 'Right wrist (energy & action)', avoid: 'Band padi ya too-heavy black watch' }
    }
  };

  var PERSONAL_YEAR = {
    1: ['New beginnings, fresh job/project, bold self-start.', 'नई शुरुआत, नया काम/प्रोजेक्ट और आत्मनिर्भर फैसले।', 'Nayi shuruat, naya project/job aur bold decisions.'],
    2: ['Patience, partnerships, emotional balance & love.', 'धैर्य, साझेदारी, भावनात्मक संतुलन और रिश्ते।', 'Patience, partnerships, emotional balance & love.'],
    3: ['Creativity, growth, learning, fame & social circle.', 'रचनात्मकता, विकास, पढ़ाई, पहचान और नए संपर्क।', 'Creativity, growth, recognition & social circle.'],
    4: ['Hard work, structure, discipline & long-term base.', 'मेहनत, अनुशासन, बचत और मजबूत नींव का साल।', 'Hard work, discipline aur strong base banane ka saal.'],
    5: ['Change, travel, career shifts & fresh opportunities.', 'बदलाव, यात्रा, करियर शिफ्ट और नए अवसर।', 'Change, travel, job switch aur naye opportunities.'],
    6: ['Marriage, family, home comfort, beauty & wealth.', 'विवाह, परिवार, घर-सुख, आकर्षण और धन।', 'Shaadi, family, home comfort & wealth.'],
    7: ['Inner clarity, research, spirituality & caution.', 'आत्ममंथन, शोध, अध्यात्म और सोच-समझकर निवेश।', 'Inner clarity, research & thoughtful decisions.'],
    8: ['Karma, big career tests, authority & financial payoff.', 'कर्म, करियर परीक्षा, अधिकार और बड़ा आर्थिक परिणाम।', 'Karma, career tests, authority & financial payoff.'],
    9: ['Closure of old chapters, healing & preparation.', 'पुराने चक्रों का अंत, शांति और नए दौर की तैयारी।', 'Purane chapters close karke naye phase ki tayari.']
  };

  function digitalRoot(n) {
    var s = Math.abs(Math.floor(Number(n) || 0));
    if (!s) return 0;
    while (s > 9) {
      var sum = 0;
      while (s > 0) { sum += s % 10; s = Math.floor(s / 10); }
      s = sum;
    }
    return s;
  }

  function relation(target, ref) {
    if (!target || !ref) return 'neutral';
    if ((FRIENDS[ref] || []).indexOf(target) >= 0) return 'friend';
    if ((ENEMIES[ref] || []).indexOf(target) >= 0) return 'enemy';
    return 'neutral';
  }

  function analyzeMobile(numStr, mulank, bhagyank, birthCounts) {
    var digits = String(numStr || '').replace(/\D+/g, '');
    if (digits.length < 7 || digits.length > 15) return null;
    var compound = 0;
    var mCounts = {};
    for (var i = 0; i < digits.length; i++) {
      var d = Number(digits[i]);
      compound += d;
      if (d >= 1 && d <= 9) mCounts[d] = (mCounts[d] || 0) + 1;
    }
    var root = digitalRoot(compound);
    var relM = relation(root, mulank);
    var relB = relation(root, bhagyank);
    var pairHits = [];
    var seen = {};
    for (var j = 0; j < digits.length - 1; j++) {
      var pr = digits.slice(j, j + 2);
      if (PAIRS[pr] && !seen[pr]) {
        seen[pr] = true;
        pairHits.push({ pair: pr, tone: PAIRS[pr][0], en: PAIRS[pr][1], hi: PAIRS[pr][2], hg: PAIRS[pr][3] });
      }
    }
    var last2 = digits.slice(-2);
    var last4Sum = 0;
    var last4 = digits.slice(-4);
    for (var k = 0; k < last4.length; k++) last4Sum += Number(last4[k]);
    var last4Root = digitalRoot(last4Sum);
    var zeroCount = (digits.match(/0/g) || []).length;
    var filledMissing = [];
    if (birthCounts) {
      for (var n = 1; n <= 9; n++) {
        if (!birthCounts[n] && mCounts[n]) filledMissing.push(n);
      }
    }
    var score = 55;
    if (relM === 'friend') score += 18; else if (relM === 'enemy') score -= 20;
    if (relB === 'friend') score += 15; else if (relB === 'enemy') score -= 18;
    pairHits.forEach(function (ph) {
      if (ph.tone === 'good') score += 6;
      else if (ph.tone === 'bad') score -= 9;
    });
    if (filledMissing.length) score += Math.min(10, filledMissing.length * 4);
    if (zeroCount >= 4) score -= 8;
    if (digits.endsWith('0')) score -= 6;
    if (last4Root && relation(last4Root, mulank) === 'friend') score += 6;
    score = Math.max(10, Math.min(99, score));
    var verdict = score >= 80 ? 'best' : (score >= 62 ? 'good' : (score >= 45 ? 'mixed' : 'avoid'));
    return {
      digits: digits,
      compound: compound,
      root: root,
      planet: RULER[root],
      relMulank: relM,
      relBhagyank: relB,
      last2: last2,
      last4Root: last4Root,
      zeroCount: zeroCount,
      filledMissing: filledMissing,
      pairHits: pairHits,
      score: score,
      verdict: verdict
    };
  }

  function analyzeEntity(text, mulank, bhagyank) {
    var clean = String(text || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!clean) return null;
    var sum = 0;
    for (var i = 0; i < clean.length; i++) {
      var ch = clean[i];
      if (CHALDEAN[ch]) sum += CHALDEAN[ch];
      else if (ch >= '0' && ch <= '9') sum += Number(ch);
    }
    if (!sum) return null;
    var root = digitalRoot(sum);
    var relM = relation(root, mulank);
    var relB = relation(root, bhagyank);
    var score = 56;
    if (relM === 'friend') score += 20; else if (relM === 'enemy') score -= 22;
    if (relB === 'friend') score += 18; else if (relB === 'enemy') score -= 18;
    if ([15, 19, 21, 23, 24, 32, 33, 37, 41, 42, 45, 46, 51].indexOf(sum) >= 0) score += 8;
    if ([16, 18, 26, 28, 29].indexOf(sum) >= 0) score -= 10;
    score = Math.max(10, Math.min(99, score));
    var verdict = score >= 78 ? 'best' : (score >= 60 ? 'good' : (score >= 45 ? 'mixed' : 'avoid'));
    return {
      raw: text,
      compound: sum,
      root: root,
      planet: RULER[root],
      relMulank: relM,
      relBhagyank: relB,
      meaning: COMPOUND_NOTES[sum] || '',
      score: score,
      verdict: verdict
    };
  }

  function watchAdvice(mulank, bhagyank, counts, lang) {
    var useLang = lang === 'hi' ? 'hi' : (lang === 'hg' ? 'hg' : 'en');
    // Prefer missing key pillar (5/6/3) if friendly, otherwise Bhagyank/Mulank
    var pick = mulank;
    if (counts && !counts[5] && relation(5, mulank) !== 'enemy') pick = 5;
    else if (counts && !counts[6] && relation(6, mulank) !== 'enemy') pick = 6;
    else if (bhagyank && relation(bhagyank, mulank) !== 'enemy') pick = bhagyank;
    var spec = (WATCH_SPECS[pick] || WATCH_SPECS[5])[useLang];
    return Object.assign({ planetNum: pick, planet: RULER[pick] }, spec);
  }

  function loveMatch(m1, b1, m2, b2) {
    var rMM = relation(m1, m2);
    var rBB = relation(b1, b2);
    var rMB = relation(m1, b2);
    var rBM = relation(m2, b1);
    var score = 56;
    [rMM, rBB].forEach(function (r) { if (r === 'friend') score += 14; else if (r === 'enemy') score -= 14; });
    [rMB, rBM].forEach(function (r) { if (r === 'friend') score += 8; else if (r === 'enemy') score -= 8; });
    if (m1 === m2) score += 4;
    if (b1 === b2) score += 4;
    score = Math.max(20, Math.min(98, score));
    return { score: score, rMM: rMM, rBB: rBB, tier: score >= 78 ? 'best' : (score >= 60 ? 'good' : (score >= 46 ? 'mixed' : 'avoid')) };
  }

  function personalYear(day, month, targetYear) {
    var yr = targetYear || new Date().getFullYear();
    var py = digitalRoot(digitalRoot(day) + digitalRoot(month) + digitalRoot(yr));
    return { year: yr, number: py || 1, planet: RULER[py || 1], meaning: PERSONAL_YEAR[py || 1] };
  }

  var api = {
    CHALDEAN: CHALDEAN,
    RULER: RULER,
    digitalRoot: digitalRoot,
    relation: relation,
    analyzeMobile: analyzeMobile,
    analyzeEntity: analyzeEntity,
    watchAdvice: watchAdvice,
    loveMatch: loveMatch,
    personalYear: personalYear
  };

  root.NumerologyPro = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;

  /* ---------- Browser UI Wiring on /numerology/ ---------- */
  if (typeof document === 'undefined') return;

  function bootUI() {
    var U = root.ToolsUI;
    var J = root.Jyotish;
    var hub = document.getElementById('num-pro-hub');
    if (!hub || !U || !J) return;
    var lang = U.lang || 'hi';
    var dateEl = document.getElementById('nm-date');
    var nameEl = document.getElementById('nm-name');
    var mainForm = document.getElementById('num-form');
    var chatPrefix = lang === 'en' ? '/en/kp-chat/' : (lang === 'hg' ? '/hinglish/kp-chat/' : '/kp-chat/');
    var milanLink = lang === 'en' ? '/en/milan/' : (lang === 'hg' ? '/hinglish/milan/' : '/milan/');

    var L = {
      hi: {
        verdict: { best: 'अत्यंत शुभ ✓', good: 'शुभ व सहयोगी ✓', mixed: 'मिश्रित (सुधार संभव)', avoid: 'बदलना/सावधानी बेहतर ⚠️' },
        rel: { friend: 'मित्र', neutral: 'सम', enemy: 'शत्रु' },
        total: 'योग (Compound)', root: 'मूलांक', planet: 'स्वामी ग्रह', last4: 'अंतिम 4 अंक',
        fills: 'लापता Lo Shu अंक भरता है', pairs: 'मुख्य अंक जोड़ी प्रभाव', zeroes: 'शून्य (0) की संख्या',
        watchDial: 'डायल रंग', watchShape: 'डायल आकार', watchStrap: 'पट्टा / बेल्ट', watchHand: 'पहनने का हाथ', watchAvoid: 'इनसे बचें',
        mobAsk: 'इस मोबाइल नंबर पर गुरु जी से पूछें →',
        pyTitle: 'पर्सनल ईयर',
        loveMilan: '36 गुण कुंडली मिलान करें →',
        loveAsk: 'लव / शादी पर गुरु जी से पूछें →',
        loveTier: { best: 'गहरा व शुभ तालमेल', good: 'अच्छा आपसी समझ-बूझ वाला रिश्ता', mixed: 'समझदारी व संवाद ज़रूरी', avoid: 'अहं/मतभेद से सावधानी रखें' },
        mobErr: 'कृपया 7 से 15 अंकों का मोबाइल नंबर लिखें।',
        entErr: 'कृपया वाहन, मकान या बिज़नेस का नाम/नंबर लिखें।',
        loveErr: 'कृपया पहले अपनी जन्म तिथि और पार्टनर की जन्म तिथि भरें।'
      },
      en: {
        verdict: { best: 'Highly Lucky ✓', good: 'Good & Supportive ✓', mixed: 'Mixed (Needs Care)', avoid: 'Change / Caution Advised ⚠️' },
        rel: { friend: 'Friendly', neutral: 'Neutral', enemy: 'Enemy' },
        total: 'Compound Total', root: 'Single Root', planet: 'Ruling Planet', last4: 'Last 4 Digits',
        fills: 'Fills Missing Lo Shu', pairs: 'Active Digit Pair Vibrations', zeroes: 'Zero (0) Count',
        watchDial: 'Dial Colour', watchShape: 'Dial Shape', watchStrap: 'Strap / Band', watchHand: 'Best Wrist', watchAvoid: 'Avoid',
        mobAsk: 'Ask Guru Ji About This Number →',
        pyTitle: 'Personal Year',
        loveMilan: 'Check 36-Guna Milan →',
        loveAsk: 'Ask Guru Ji About Love / Marriage →',
        loveTier: { best: 'Strong & harmonious match', good: 'Balanced & caring connection', mixed: 'Needs patience & clear talk', avoid: 'Watch ego/communication clashes' },
        mobErr: 'Please enter a valid 7–15 digit mobile number.',
        entErr: 'Please enter a vehicle, house, or business name/number.',
        loveErr: 'Please enter both your DOB and partner DOB.'
      },
      hg: {
        verdict: { best: 'Super Lucky ✓', good: 'Achha & Supportive ✓', mixed: 'Mixed (Dhyan Rakhein)', avoid: 'Badalna / Caution Behtar ⚠️' },
        rel: { friend: 'Friendly', neutral: 'Neutral', enemy: 'Enemy' },
        total: 'Compound Total', root: 'Root Number', planet: 'Ruling Planet', last4: 'Last 4 Digits',
        fills: 'Missing Lo Shu Bharta Hai', pairs: 'Active Digit Pairs', zeroes: 'Zero (0) Count',
        watchDial: 'Dial Color', watchShape: 'Dial Shape', watchStrap: 'Strap / Belt', watchHand: 'Best Haath', watchAvoid: 'Avoid Karein',
        mobAsk: 'Is Mobile Number par Guru Ji se Puchein →',
        pyTitle: 'Personal Year',
        loveMilan: '36-Guna Kundli Milan Karein →',
        loveAsk: 'Love / Shaadi par Guru Ji se Puchein →',
        loveTier: { best: 'Superb & loving tuning', good: 'Achhi understanding wala rishta', mixed: 'Patience aur open baat zaroori', avoid: 'Ego / misunderstandings se bachein' },
        mobErr: 'Kripya 7 se 15 digit ka mobile number bharein.',
        entErr: 'Kripya vehicle, house ya business naam/number bharein.',
        loveErr: 'Kripya apni aur partner dono ki birth date bharein.'
      }
    }[lang] || {};

    function esc(s) {
      return String(s || '').replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    }

    function getUserBase() {
      var dt = U.parseIso(dateEl && dateEl.value);
      if (!dt) return { mulank: 5, bhagyank: 6, counts: null, dt: null };
      var r = J.numerology({ name: (nameEl && nameEl.value.trim()) || '', year: dt.y, month: dt.m, day: dt.d });
      return { mulank: r.mulank, bhagyank: r.bhagyank, counts: r.counts, dt: dt };
    }

    function renderAutoCards() {
      var b = getUserBase();
      var watchEl = document.getElementById('np-watch-out');
      var pyEl = document.getElementById('np-py-out');
      if (watchEl) {
        var wa = watchAdvice(b.mulank, b.bhagyank, b.counts, lang);
        watchEl.innerHTML =
          '<div class="np-watch-grid">' +
          '<div><span>' + L.watchDial + '</span><strong>' + esc(wa.dial) + '</strong></div>' +
          '<div><span>' + L.watchShape + '</span><strong>' + esc(wa.shape) + '</strong></div>' +
          '<div><span>' + L.watchStrap + '</span><strong>' + esc(wa.strap) + '</strong></div>' +
          '<div><span>' + L.watchHand + '</span><strong>' + esc(wa.hand) + '</strong></div>' +
          '<div class="is-avoid"><span>' + L.watchAvoid + '</span><strong>' + esc(wa.avoid) + '</strong></div>' +
          '<div><span>' + L.planet + '</span><strong>' + esc(wa.planet) + ' (' + wa.planetNum + ')</strong></div>' +
          '</div>' +
          '<button class="btn btn--line btn--sm" type="button" id="np-watch-card" style="margin-top:10px">🖼️ Share Watch Card</button>';
        var wc = document.getElementById('np-watch-card');
        if (wc && root.ShareCard) {
          wc.addEventListener('click', function () {
            root.ShareCard.share({
              fileName: 'lucky-watch-mulank-' + b.mulank,
              eyebrow: 'Lucky Wrist Watch Guide',
              title: 'Mulank ' + b.mulank + ' · ' + wa.planet,
              hero: wa.planet,
              verdict: wa.dial,
              bullets: ['Shape: ' + wa.shape, 'Strap: ' + wa.strap, 'Best Wrist: ' + wa.hand, 'Avoid: ' + wa.avoid]
            });
          });
        }
      }
      if (pyEl && b.dt) {
        var nowY = new Date().getFullYear();
        var py = personalYear(b.dt.d, b.dt.m, nowY);
        var pyNext = personalYear(b.dt.d, b.dt.m, nowY + 1);
        var idx = lang === 'en' ? 0 : (lang === 'hi' ? 1 : 2);
        pyEl.innerHTML =
          '<div class="np-py-row">' +
          '<div class="np-py-card"><span class="eyebrow">' + L.pyTitle + ' ' + py.year + '</span><strong>' + py.number + ' · ' + esc(py.planet) + '</strong><p>' + esc(py.meaning[idx]) + '</p></div>' +
          '<div class="np-py-card"><span class="eyebrow">' + L.pyTitle + ' ' + pyNext.year + '</span><strong>' + pyNext.number + ' · ' + esc(pyNext.planet) + '</strong><p>' + esc(pyNext.meaning[idx]) + '</p></div>' +
          '</div>';
      }
    }

    if (mainForm) mainForm.addEventListener('submit', function () { setTimeout(renderAutoCards, 10); });
    renderAutoCards();

    var mobForm = document.getElementById('np-mob-form');
    if (mobForm) {
      mobForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var out = document.getElementById('np-mob-out');
        var val = (document.getElementById('np-mob-input') || {}).value || '';
        var b = getUserBase();
        var res = analyzeMobile(val, b.mulank, b.bhagyank, b.counts);
        if (!res) { out.innerHTML = '<p class="kpc-error">' + esc(L.mobErr) + '</p>'; return; }
        var pairsHtml = res.pairHits.length
          ? '<div class="np-pairs"><strong>' + L.pairs + ':</strong> ' + res.pairHits.map(function (p) {
              return '<span class="np-pair np-pair--' + p.tone + '"><b>' + p.pair + '</b> ' + esc(p[lang === 'hi' ? 'hi' : (lang === 'hg' ? 'hg' : 'en')]) + '</span>';
            }).join('') + '</div>'
          : '';
        var q = encodeURIComponent('Mera mobile number ' + res.digits + ' (total ' + res.compound + '/' + res.root + ') aur DOB mulank ' + b.mulank + ' hai — kya ye number mere career aur paisa ke liye lucky hai ya change karna chahiye?');
        out.innerHTML =
          '<div class="np-score-box is-' + res.verdict + '">' +
          '<div><span class="np-badge">' + L.verdict[res.verdict] + '</span><h3>' + res.score + '% Lucky Match</h3></div>' +
          '<div class="np-mini-stats">' +
          '<span>' + L.total + ': <b>' + res.compound + '</b></span>' +
          '<span>' + L.root + ': <b>' + res.root + ' (' + esc(res.planet) + ')</b></span>' +
          '<span>' + L.last4 + ': <b>' + res.last4Root + '</b></span>' +
          '<span>' + L.zeroes + ': <b>' + res.zeroCount + '</b></span>' +
          (res.filledMissing.length ? '<span>' + L.fills + ': <b>' + res.filledMissing.join(', ') + '</b></span>' : '') +
          '</div>' + pairsHtml +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px">' +
          '<button class="btn btn--gold btn--sm" type="button" id="np-mob-card">🖼️ Share Card</button>' +
          '<a class="btn btn--line btn--sm" href="' + chatPrefix + '?q=' + q + '">' + L.mobAsk + '</a>' +
          '</div></div>';
        var mc = document.getElementById('np-mob-card');
        if (mc && root.ShareCard) {
          mc.addEventListener('click', function () {
            root.ShareCard.share({
              fileName: 'mobile-lucky-' + res.digits.slice(-4),
              eyebrow: 'Mobile Number Numerology',
              title: res.digits,
              hero: res.score + '%',
              verdict: L.verdict[res.verdict],
              bullets: [
                'Compound Total: ' + res.compound + '  ·  Root: ' + res.root + ' (' + res.planet + ')',
                'Last 4 Digits Root: ' + res.last4Root + '  ·  Zeroes: ' + res.zeroCount,
                res.filledMissing.length ? ('Fills Missing Lo Shu: ' + res.filledMissing.join(', ')) : 'Checked against Mulank ' + b.mulank + ' & Bhagyank ' + b.bhagyank
              ]
            });
          });
        }
      });
    }

    var entForm = document.getElementById('np-ent-form');
    if (entForm) {
      entForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var out = document.getElementById('np-ent-out');
        var val = (document.getElementById('np-ent-input') || {}).value || '';
        var b = getUserBase();
        var res = analyzeEntity(val, b.mulank, b.bhagyank);
        if (!res) { out.innerHTML = '<p class="kpc-error">' + esc(L.entErr) + '</p>'; return; }
        out.innerHTML =
          '<div class="np-score-box is-' + res.verdict + '">' +
          '<div><span class="np-badge">' + L.verdict[res.verdict] + '</span><h3>' + esc(res.raw) + ' · ' + res.score + '%</h3></div>' +
          '<div class="np-mini-stats">' +
          '<span>' + L.total + ': <b>' + res.compound + '</b></span>' +
          '<span>' + L.root + ': <b>' + res.root + ' (' + esc(res.planet) + ')</b></span>' +
          '<span>Mulank: <b>' + L.rel[res.relMulank] + '</b></span>' +
          '<span>Bhagyank: <b>' + L.rel[res.relBhagyank] + '</b></span>' +
          '</div>' +
          (res.meaning ? '<p style="margin:6px 0 0;font-size:.86rem">' + esc(res.meaning) + '</p>' : '') +
          '</div>';
      });
    }

    var loveForm = document.getElementById('np-love-form');
    if (loveForm) {
      loveForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var out = document.getElementById('np-love-out');
        var b = getUserBase();
        var pDt = U.parseIso((document.getElementById('np-love-dob') || {}).value);
        if (!b.dt || !pDt) { out.innerHTML = '<p class="kpc-error">' + esc(L.loveErr) + '</p>'; return; }
        var pr = J.numerology({ name: '', year: pDt.y, month: pDt.m, day: pDt.d });
        var lm = loveMatch(b.mulank, b.bhagyank, pr.mulank, pr.bhagyank);
        var q = encodeURIComponent('Mera mulank ' + b.mulank + '/' + b.bhagyank + ' aur mere partner ka mulank ' + pr.mulank + '/' + pr.bhagyank + ' hai — hamare love/marriage relationship ka future aur sahi direction batayein.');
        out.innerHTML =
          '<div class="np-score-box is-' + lm.tier + '">' +
          '<div><span class="np-badge">' + L.loveTier[lm.tier] + '</span><h3>' + lm.score + '% Harmony</h3></div>' +
          '<div class="np-mini-stats">' +
          '<span>You: <b>' + b.mulank + '/' + b.bhagyank + '</b></span>' +
          '<span>Partner: <b>' + pr.mulank + '/' + pr.bhagyank + '</b></span>' +
          '<span>Mulank: <b>' + L.rel[lm.rMM] + '</b></span>' +
          '<span>Bhagyank: <b>' + L.rel[lm.rBB] + '</b></span>' +
          '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px">' +
          '<button class="btn btn--gold btn--sm" type="button" id="np-love-card">🖼️ Share Love Card</button>' +
          '<a class="btn btn--line btn--sm" href="' + milanLink + '">' + L.loveMilan + '</a>' +
          '<a class="btn btn--line btn--sm" href="' + chatPrefix + '?q=' + q + '">' + L.loveAsk + '</a>' +
          '</div></div>';
        var lc = document.getElementById('np-love-card');
        if (lc && root.ShareCard) {
          lc.addEventListener('click', function () {
            root.ShareCard.share({
              fileName: 'love-match-' + lm.score,
              eyebrow: 'Numerology Love Match',
              title: 'Mulank ' + b.mulank + '  ♥  ' + pr.mulank,
              hero: lm.score + '%',
              verdict: L.loveTier[lm.tier],
              bullets: [
                'Your Numbers: ' + b.mulank + ' / ' + b.bhagyank,
                'Partner Numbers: ' + pr.mulank + ' / ' + pr.bhagyank,
                'Mulank: ' + L.rel[lm.rMM] + '  ·  Bhagyank: ' + L.rel[lm.rBB]
              ]
            });
          });
        }
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootUI);
  else bootUI();
})(typeof window !== 'undefined' ? window : globalThis);
