(function (root, factory) {
  var report = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = report;
  if (root && root.document) root.KpReport = report;
})(typeof window !== 'undefined' ? window : globalThis, function (root) {
  'use strict';

  var COPY = {
    hi: { button: 'कुंडली रिपोर्ट / PDF', print: 'प्रिंट / PDF सेव करें', download: 'ऑफ़लाइन बुक डाउनलोड', close: 'वापस जाएँ', note: 'यह पूर्ण A–Z जनम कुंडली बुक (55–75+ A4 पेज) है। तुलना के लिए अंग्रेज़ी लेबल हैं। Print में “Save as PDF” चुनें। जन्म विवरण निजी रखें।', error: 'रिपोर्ट नहीं खुली। पहले कुंडली दोबारा बनाएँ।', unavailable: 'प्रिंट उपलब्ध नहीं है। ऑफ़लाइन बुक डाउनलोड करके ब्राउज़र में खोलें और Print / Save as PDF चुनें।' },
    en: { button: 'Kundli Book / PDF', print: 'Print / Save PDF', download: 'Download Book HTML', close: 'Close', note: 'Full A–Z Janam Kundli Book (~55–75 A4 pages with 120-yr 3-level Antara dashas, 12 houses, 9 planets & Shodashvarga). Choose “Save as PDF” in Print. Keep birth details private.', error: 'Could not open the report. Rebuild the chart first.', unavailable: 'Printing is unavailable. Download the offline book, open it in a browser and choose Print / Save as PDF.' },
    hg: { button: 'Kundli Book / PDF', print: 'Print / Save PDF', download: 'Download Book', close: 'Close', note: 'Full A–Z Janam Kundli Book (~55–75 A4 pages: 120-yr MD/AD/PD, 12 houses, 9 planets, D2–D60 & remedies). Print mein “Save as PDF” chunein. Birth details private rakhein.', error: 'Report nahi khuli. Pehle chart dobara banayein.', unavailable: 'Print available nahi. Offline book download karke browser mein kholein aur Print / Save as PDF chunein.' },
    or: { button: 'କୁଣ୍ଡଳୀ ବୁକ୍ / PDF', print: 'ପ୍ରିଣ୍ଟ / PDF ସେଭ୍', download: 'ବୁକ୍ ଡାଉନଲୋଡ୍', close: 'ବନ୍ଦ', note: 'ପୂର୍ଣ୍ଣ A–Z ଜନ୍ମ କୁଣ୍ଡଳୀ ବୁକ୍ (~55–75 A4 ପୃଷ୍ଠା)। ତୁଳନା ପାଇଁ ଇଂରାଜୀ ଲେବଲ୍। Print ରେ “Save as PDF” ବାଛନ୍ତୁ। ଜନ୍ମତଥ୍ୟ ବ୍ୟକ୍ତିଗତ ରଖନ୍ତୁ।', error: 'ରିପୋର୍ଟ ଖୋଲିଲା ନାହିଁ। କୁଣ୍ଡଳୀ ପୁଣି ତିଆରି କରନ୍ତୁ।', unavailable: 'ପ୍ରିଣ୍ଟ ଉପଲବ୍ଧ ନାହିଁ। ଅଫଲାଇନ୍ ବୁକ୍ ଡାଉନଲୋଡ୍ କରି ବ୍ରାଉଜରରେ Print / Save as PDF ବାଛନ୍ତୁ।' },
    mr: { button: 'कुंडली अहवाल / PDF', print: 'प्रिंट / PDF जतन करा', download: 'ऑफलाइन बुक डाउनलोड', close: 'परत', note: 'पूर्ण A–Z जन्म कुंडली अहवाल (~55–75 A4 पाने). Print मध्ये “Save as PDF” निवडा. जन्ममाहिती खाजगी ठेवा.', error: 'अहवाल उघडला नाही. कुंडली पुन्हा तयार करा.', unavailable: 'प्रिंट उपलब्ध नाही. ऑफलाइन बुक डाउनलोड करून ब्राउझरमध्ये Print / Save as PDF निवडा.' },
    gu: { button: 'કુંડળી રિપોર્ટ / PDF', print: 'પ્રિન્ટ / PDF સાચવો', download: 'ઓફલાઇન બુક ડાઉનલોડ', close: 'બંધ', note: 'સંપૂર્ણ A–Z જન્મ કુંડળી બુક (~55–75 A4 પાનાં). Print માં “Save as PDF” પસંદ કરો. જન્મ વિગતો ખાનગી રાખો.', error: 'રિપોર્ટ ખૂલ્યો નથી. કુંડળી ફરી બનાવો.', unavailable: 'પ્રિન્ટ ઉપલબ્ધ નથી. ઓફલાઇન બુક ડાઉનલોડ કરીને બ્રાઉઝરમાં Print / Save as PDF પસંદ કરો.' },
    bn: { button: 'কুণ্ডলী রিপোর্ট / PDF', print: 'প্রিন্ট / PDF সংরক্ষণ', download: 'অফলাইন বুক ডাউনলোড', close: 'বন্ধ', note: 'সম্পূর্ণ A–Z জন্ম কুণ্ডলী বুক (~55–75 A4 পৃষ্ঠা)। Print-এ “Save as PDF” বেছে নিন। জন্মতথ্য ব্যক্তিগত রাখুন।', error: 'রিপোর্ট খোলেনি। কুণ্ডলী আবার তৈরি করুন।', unavailable: 'প্রিন্ট উপলব্ধ নয়। অফলাইন বুক ডাউনলোড করে ব্রাউজারে Print / Save as PDF বেছে নিন।' }
  };

  var SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];

  var HOUSE_PROFILES = {
    1: { title: 'House 1 — Self, Lagna & Personality', karaka: 'Sun', body: 'Identity, first impressions, physical vitality, mindset, initiative, and how you approach new chapters.', career: 'Independent roles, visible leadership, personal brand, and self-driven initiatives.', relation: 'Sets how openly you listen, compromise, and express emotional boundaries.', habit: 'Begin the morning with 2 minutes of calm breathing, sunlight, and one clear daily priority.' },
    2: { title: 'House 2 — Wealth, Speech & Family Values', karaka: 'Jupiter', body: 'Savings, household resources, family upbringing, food habits, and tone of communication.', career: 'Finance, banking, advisory, teaching, voice/writing, and family-run enterprises.', relation: 'Words carry extra weight; gentle speech resolves friction far faster than arguing.', habit: 'Track small daily expenses honestly and speak one word of gratitude at home.' },
    3: { title: 'House 3 — Courage, Skills & Short Journeys', karaka: 'Mars', body: 'Hands-on effort, communication, media, hobbies, siblings, neighbours, and short commutes.', career: 'Sales, marketing, digital media, coding, writing, logistics, and entrepreneurial hustle.', relation: 'Warmth with siblings, friends, and peers builds steady everyday support.', habit: 'Spend 20 focused minutes sharpening one practical skill or writing down plans clearly.' },
    4: { title: 'House 4 — Home, Peace of Mind & Foundations', karaka: 'Moon', body: 'Emotional comfort, mother/nurturing figures, residence, vehicles, property, and foundational schooling.', career: 'Real estate, interiors, hospitality, education, agriculture, and remote/home-based work.', relation: 'Protecting home tranquility keeps work stress from spilling into loved ones.', habit: 'Keep your desk and sleeping space uncluttered and step away from screens 30 min before bed.' },
    5: { title: 'House 5 — Creativity, Learning & Joy', karaka: 'Jupiter', body: 'Creative intelligence, romance, higher learning, speculative discipline, mentoring, and children.', career: 'Design, arts, analytics, strategy, advisory, education, and product creation.', relation: 'Playful appreciation and shared curiosity deepen emotional warmth.', habit: 'Read one thoughtful page or spend 15 minutes on a creative hobby without checking notifications.' },
    6: { title: 'House 6 — Daily Work, Service & Routine', karaka: 'Mars / Saturn', body: 'Salaried work, structured habits, problem solving, debts/obligations, competition, and daily stamina.', career: 'Corporate roles, engineering, operations, law/compliance, healthcare support, and service industries.', relation: 'Small everyday acts of reliability matter more than grand promises.', habit: 'Keep regular meal/sleep timings, hydrate well, and finish one pending task patiently.' },
    7: { title: 'House 7 — Partnerships, Spouse & Public Dealings', karaka: 'Venus', body: 'Marriage, long-term partnerships, contracts, client relationships, trade, and open negotiation.', career: 'Business partnerships, consulting, diplomacy, retail, client success, and joint ventures.', relation: 'Mutual respect, shared expectations, and listening without defensiveness build durability.', habit: 'Pause 5 seconds before reacting during disagreements and honour small commitments.' },
    8: { title: 'House 8 — Transformation, Research & Resilience', karaka: 'Saturn', body: 'Deep investigation, hidden patterns, shared finances/insurance, psychology, patience, and renewal.', career: 'Research, auditing, taxation, data science, cybersecurity, insurance, and crisis turnaround.', relation: 'Emotional transparency and trust around shared money prevent hidden resentments.', habit: 'Avoid impulsive shortcuts or high-pressure risks; journal thoughts calmly during change.' },
    9: { title: 'House 9 — Dharma, Mentors & Long-Term Vision', karaka: 'Jupiter', body: 'Ethics, higher education, teachers/gurus, long-distance travel, publishing, and guiding philosophy.', career: 'Academia, law, global travel, publishing, coaching, research, and strategic leadership.', relation: 'Shared values and mutual respect for each other’s beliefs anchor long-term harmony.', habit: 'Thank a mentor or elder and act ethically even when no one is watching.' },
    10: { title: 'House 10 — Career, Karma & Public Standing', karaka: 'Sun / Saturn / Mercury', body: 'Vocation, reputation, authority, tangible achievements, social contribution, and accountability.', career: 'Executive roles, administration, technology, commerce, governance, and public professions.', relation: 'Balancing ambition with present-moment family time protects both success and peace.', habit: 'Review top 3 career goals each week and deliver honest, documented quality work.' },
    11: { title: 'House 11 — Gains, Networks & Aspirations', karaka: 'Jupiter', body: 'Income growth, supportive communities, friends, elder siblings, and fulfillment of sustained goals.', career: 'Networking, sales scale, digital communities, product launches, and collaborative ventures.', relation: 'Healthy friendships refresh perspective and provide grounded emotional backing.', habit: 'Reconnect with one supportive colleague or friend and help someone without expecting credit.' },
    12: { title: 'House 12 — Rest, Retreat & Global Horizons', karaka: 'Saturn / Ketu', body: 'Sleep quality, foreign connections, quiet reflection, charitable giving, expenses, and letting go.', career: 'International trade, remote global teams, hospitals, spirituality, research labs, and retreats.', relation: 'Giving each other quiet personal recharge space restores warmth naturally.', habit: 'Maintain a calm wind-down routine, review recurring expenses, and practise small quiet kindness.' }
  };

  var PLANET_PROFILES = {
    sun: { name: 'Sun (Surya)', nature: 'Vitality, Confidence, Authority & Clarity', strengths: 'Natural self-respect, leadership presence, purpose, and fairness when balanced.', watch: 'Avoid rigid pride or impatience when others move at a different pace.', habit: 'Greet morning daylight for 2–3 minutes and keep one small daily promise to yourself.', cultural: 'Traditional weekday: Sunday · Metal reference: Copper/Gold (strictly optional).' },
    moon: { name: 'Moon (Chandra)', nature: 'Mind, Emotions, Care & Adaptability', strengths: 'Empathy, intuition, nurturing warmth, creativity, and responsive communication.', watch: 'Notice mood swings or over-thinking late at night; rest before deciding.', habit: 'Drink clean water mindfully, speak gently to family elders, and sleep on time.', cultural: 'Traditional weekday: Monday · Metal reference: Silver (strictly optional).' },
    mars: { name: 'Mars (Mangal)', nature: 'Energy, Drive, Courage & Execution', strengths: 'Decisive action, stamina, protectiveness, technical focus, and perseverance.', watch: 'Channel restlessness into exercise rather than blunt words or rushed choices.', habit: 'Take a brisk 15–20 minute walk and count to 5 before answering in tense moments.', cultural: 'Traditional weekday: Tuesday · Metal reference: Copper/Gold (strictly optional).' },
    mercury: { name: 'Mercury (Budh)', nature: 'Intellect, Speech, Trade & Analysis', strengths: 'Quick learning, writing, numbers, humour, adaptability, and practical diplomacy.', watch: 'Avoid scattered multitasking, gossip, or sending messages without double-checking.', habit: 'Write down your top 3 tasks clearly and read contracts/figures twice.', cultural: 'Traditional weekday: Wednesday · Metal reference: Silver/Gold (strictly optional).' },
    jupiter: { name: 'Jupiter (Guru)', nature: 'Wisdom, Expansion, Ethics & Guidance', strengths: 'Optimism, fairness, mentorship, teaching, financial prudence, and broader perspective.', watch: 'Watch over-promising, complacency, or ignoring small practical details.', habit: 'Read one inspiring page daily and share a helpful tip without expecting reward.', cultural: 'Traditional weekday: Thursday · Metal reference: Gold (strictly optional).' },
    venus: { name: 'Venus (Shukra)', nature: 'Harmony, Arts, Affection & Comfort', strengths: 'Diplomacy, aesthetic sense, warmth, cooperation, and appreciation of beauty.', watch: 'Avoid impulsive comfort spending or suppressing honest boundaries to keep peace.', habit: 'Keep surroundings neat, dress cleanly, and express sincere gratitude to loved ones.', cultural: 'Traditional weekday: Friday · Metal reference: Silver/Platinum (strictly optional).' },
    saturn: { name: 'Saturn (Shani)', nature: 'Discipline, Structure, Patience & Karma', strengths: 'Endurance, mastery through repetition, honesty, fairness, and lasting achievements.', watch: 'Avoid harsh self-criticism, procrastination, or feeling discouraged by slow progress.', habit: 'Finish one overdue duty calmly and treat elders and service workers with respect.', cultural: 'Traditional weekday: Saturday · Metal reference: Steel/Silver (strictly optional).' },
    rahu: { name: 'Rahu (North Node)', nature: 'Ambition, Innovation & Unconventional Paths', strengths: 'Modern thinking, bold curiosity, digital/foreign reach, and breaking stale patterns.', watch: 'Avoid shortcuts, digital overload, hype, or chasing quick-win promises.', habit: 'Declutter phone notifications, stay strictly factual, and spend 5 minutes in silent focus.', cultural: 'Traditional shadow node — gemstones are NOT routinely advised without specialist review.' },
    ketu: { name: 'Ketu (South Node)', nature: 'Insight, Detachment & Deep Research', strengths: 'Laser focus, minimalism, technical/spiritual clarity, and freedom from shallow approval.', watch: 'Avoid sudden withdrawal, miscommunication, or neglecting practical follow-through.', habit: 'Practise 5 minutes of quiet breathing, feed birds/animals safely, and finish what you start.', cultural: 'Traditional shadow node — gemstones are NOT routinely advised without specialist review.' }
  };

  // High-contrast, dark-theme-immune, print-friendly A4 book stylesheet
  var STYLE = [
    '.kp-report{font:13.5px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#14203b!important;background:#ffffff!important;max-width:1000px;margin:auto;padding:24px;overflow-wrap:break-word;word-break:normal}',
    '.kp-report *{box-sizing:border-box}',
    '.kp-report h1,.kp-report h2,.kp-report h3,.kp-report h4,.kp-report p,.kp-report li,.kp-report td,.kp-report dt,.kp-report dd,.kp-report figcaption,.kp-report span,.kp-report strong,.kp-report small{color:#14203b!important}',
    '.kp-report a{color:#1d4ed8!important;text-decoration:underline}',
    '.kp-report .report-cover{background:linear-gradient(155deg,#101c3a 0%,#231350 60%,#4c1d52 100%)!important;color:#fff!important;padding:42px 28px 34px;border-radius:12px;border-bottom:6px solid #d4a13e;margin-bottom:24px;text-align:center}',
    '.kp-report .report-cover *{color:#ffffff!important}',
    '.kp-report .report-cover .report-brand{color:#fcd34d!important;font-weight:800;letter-spacing:.14em;font-size:12px;text-transform:uppercase;margin:0 0 12px}',
    '.kp-report .report-cover .report-emblem-lg{width:76px;height:76px;margin:0 auto 14px;border-radius:50%;background:#0b1128;border:3px solid #eab64a;color:#fcd34d!important;display:flex;align-items:center;justify-content:center;font-size:36px;font-weight:700}',
    '.kp-report .report-cover h1{font-size:30px;line-height:1.18;margin:6px 0 8px;color:#fff!important}',
    '.kp-report .report-cover .cover-sub{font-size:14px;color:#f5e6c8!important;margin:0 0 22px}',
    '.kp-report .cover-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;max-width:680px;margin:18px auto 0;text-align:left}',
    '.kp-report .cover-cell{background:rgba(255,255,255,.10)!important;border:1px solid rgba(252,211,77,.35);border-radius:8px;padding:10px 12px}',
    '.kp-report .cover-cell small{display:block;font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;color:#fcd34d!important;margin-bottom:2px}',
    '.kp-report .cover-cell strong{display:block;font-size:13.5px;color:#ffffff!important}',
    '.kp-report .cover-badge{display:inline-block;margin-top:20px;padding:6px 14px;border-radius:999px;background:#d4a13e!important;color:#101c3a!important;font-size:11.5px;font-weight:800;letter-spacing:.04em}',
    '.kp-report .report-masthead{display:flex;align-items:center;gap:14px;background:linear-gradient(135deg,#12203a,#2d1463)!important;color:#fff!important;padding:16px 20px;border-radius:10px;margin-bottom:16px;border-bottom:4px solid #d4a13e}',
    '.kp-report .report-masthead *{color:#fff!important}',
    '.kp-report .report-emblem{width:46px;height:46px;flex:0 0 auto;border-radius:12px;background:#0b0d2a!important;border:2px solid #eab64a;color:#fcd34d!important;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:700}',
    '.kp-report .report-masthead h1{font-size:22px;line-height:1.18;margin:2px 0;color:#fff!important}',
    '.kp-report .report-masthead p{margin:0;color:#f5e6c8!important;font-size:12.5px}',
    '.kp-report .report-masthead .report-brand{color:#fcd34d!important;font-weight:800;letter-spacing:.1em;font-size:11px;margin:0}',
    '.kp-report .report-footer{margin-top:26px;padding-top:12px;border-top:2px solid #d4a13e;font-size:11.5px;color:#334155!important;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px}',
    '.kp-report .report-footer *{color:#334155!important}',
    '.kp-report h2{font-size:18.5px;line-height:1.3;margin:22px 0 10px;padding:8px 12px;background:#f7f2e7!important;border-left:4px solid #b8821f;border-radius:0 6px 6px 0;color:#12203a!important}',
    '.kp-report h3{font-size:14.5px;line-height:1.35;margin:14px 0 6px;color:#2d1463!important;border-bottom:1px solid #e4dccb;padding-bottom:3px}',
    '.kp-report p{margin:7px 0;color:#1a243d!important}',
    '.kp-report ul,.kp-report ol{margin:6px 0 10px;padding-left:20px}',
    '.kp-report li{margin:4px 0;color:#1a243d!important}',
    '.kp-report .report-brand{color:#7a4a12!important;font-weight:800;letter-spacing:.06em}',
    '.kp-report .report-notice{border-left:4px solid #b8821f;background:#fff8eb!important;padding:10px 14px;border-radius:0 6px 6px 0;margin:12px 0}',
    '.kp-report .report-notice p{color:#3b2708!important;font-size:12.5px;margin:4px 0}',
    '.kp-report .report-toc{columns:2;column-gap:24px;list-style:none;padding:0;margin:10px 0}',
    '.kp-report .report-toc li{break-inside:avoid;padding:5px 0;border-bottom:1px dashed #d5ccb8;font-size:12.5px;color:#12203a!important}',
    '.kp-report .report-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch;max-width:100%;margin:8px 0 14px}',
    '.kp-report table{width:100%;border-collapse:collapse;font-size:12px;background:#fff!important}',
    '.kp-report th,.kp-report td{border:1px solid #c9d1de;padding:6px 8px;text-align:left;vertical-align:top;white-space:normal;word-break:normal!important;overflow-wrap:normal!important}',
    '.kp-report th{background:#162447!important;color:#ffffff!important;font-weight:700}',
    '.kp-report tbody tr:nth-child(even) td{background:#f7f9fc!important}',
    '.kp-report .report-charts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;margin:12px 0}',
    '.kp-report figure{margin:0;padding:10px;border:1px solid #dfd7c5;border-radius:8px;background:#fffdf8!important;text-align:center}',
    '.kp-report figcaption{font-weight:700;font-size:12.5px;margin-bottom:6px;color:#12203a!important}',
    '.kp-report svg{width:100%;height:auto;max-height:340px;display:block;margin:auto}',
    /* Force crisp ivory/navy chart SVGs inside PDF report regardless of dark site theme */
    '.kp-report .svg-bg-a{stop-color:#fffdf8!important}',
    '.kp-report .svg-bg-b{stop-color:#f5eddd!important}',
    '.kp-report .svg-frame{stroke:#a6701a!important}',
    '.kp-report .svg-lines{stroke:#b8862b!important;opacity:.85!important}',
    '.kp-report .svg-lagna{fill:rgba(212,161,62,.16)!important}',
    '.kp-report .svg-sign{fill:#8c5308!important}',
    '.kp-report .svg-pl{fill:#14203b!important}',
    '.kp-report .svg-pl-r{fill:#b91c1c!important}',
    '.kp-report .report-caption{font-size:12px;color:#334155!important}',
    '.kp-report .report-section,.kp-report .report-page{margin:22px 0}',
    '.kp-report .report-card{border:1px solid #dfd7c5;border-radius:8px;padding:12px 14px;background:#fffdf9!important;margin:10px 0}',
    '.kp-report .report-card h4{margin:0 0 6px;font-size:13.5px;color:#2d1463!important}',
    '.kp-report .report-kv{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:10px 0}',
    '.kp-report .report-kv div{background:#f7f2e7!important;border-radius:6px;padding:8px 10px;border-left:3px solid #c98a1c}',
    '.kp-report .report-kv small{display:block;font-size:10px;text-transform:uppercase;letter-spacing:.05em;color:#6e4b16!important;font-weight:700}',
    '.kp-report .report-kv strong{display:block;font-size:13px;color:#12203a!important}',
    '.kp-report .report-bar-row{display:grid;grid-template-columns:86px 1fr 78px;align-items:center;gap:8px;margin:6px 0;font-size:12px}',
    '.kp-report .report-bar-track{height:12px;border-radius:999px;background:#e5e9f2!important;overflow:hidden}',
    '.kp-report .report-bar-fill{display:block;height:100%;background:linear-gradient(90deg,#c98a1c,#2d1463)!important;border-radius:999px}',
    '.kp-report .sav-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:10px 0}',
    '.kp-report .sav-cell{border:1px solid #d5ccb8;border-radius:6px;padding:8px;text-align:center;background:#fffdf8!important}',
    '.kp-report .sav-cell.is-hi{border-color:#15803d;background:#eefaf2!important}',
    '.kp-report .sav-cell.is-lo{border-color:#b45309;background:#fff7ea!important}',
    '.kp-report .sav-cell strong{display:block;font-size:16px;color:#12203a!important}',
    '.kp-report .sav-cell small{font-size:10.5px;color:#334155!important}',
    '.kp-report .antara-table{font-size:10.5px!important}',
    '.kp-report .antara-table th,.kp-report .antara-table td{padding:3.5px 5px!important}',
    '.kp-report .report-time{font-variant-numeric:tabular-nums}',
    '.kp-report-dialog{width:100vw;max-width:1100px;height:94dvh;max-height:96vh;border:1px solid #b4bdca;padding:0;background:#ffffff!important;color:#14203b!important;overflow:auto}',
    '.kp-report-dialog::backdrop{background:#10182dcc}',
    '.kp-report-dialog:not([open]){display:none}',
    '.kp-report-dialog.report-fallback{display:block;position:fixed;inset:2vh 0;margin:auto;z-index:2147483646}',
    '.report-controls{position:sticky;top:0;z-index:5;background:#162447!important;color:#fff!important;border-bottom:3px solid #d4a13e;padding:10px 14px;display:flex;gap:8px;flex-wrap:wrap;align-items:center}',
    '.report-controls button{font:700 13px system-ui;cursor:pointer;border:1px solid rgba(255,255,255,.35);border-radius:8px;padding:8px 13px;background:#fff!important;color:#12203a!important;min-height:38px}',
    '.report-controls button[data-report-print]{background:#d4a13e!important;color:#101c3a!important;border-color:#d4a13e!important}',
    '.report-controls p{flex-basis:100%;margin:0;font:12px/1.4 system-ui;color:#f1f5f9!important}',
    '.report-controls [role=status]{color:#fecaca!important}',
    '@media(max-width:600px){.report-controls{position:static!important;padding:10px!important;gap:6px!important}.report-controls button{flex:1 1 auto;padding:8px 9px!important;font-size:12px!important}.kp-report{padding:10px!important}.kp-report .report-charts,.kp-report .cover-grid,.kp-report .report-kv{grid-template-columns:1fr!important}.kp-report .report-toc{columns:1!important}.kp-report .sav-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important}.kp-report table{min-width:500px;font-size:11px!important}.kp-report th,.kp-report td{padding:5px 6px!important}.kp-report .report-cover{padding:26px 16px!important}.kp-report .report-cover h1{font-size:23px!important}}',
    '@media print{@page{size:A4;margin:12mm 10mm}body.kp-report-print{margin:0!important;padding:0!important;background:#fff!important}body.kp-report-print> :not(#kp-report-dialog){display:none!important}body.kp-report-print #kp-report-dialog{display:block!important;position:static!important;inset:auto!important;width:auto!important;max-width:none!important;height:auto!important;max-height:none!important;overflow:visible!important;border:0!important;margin:0!important;padding:0!important}.report-controls{display:none!important}.kp-report{max-width:none;padding:0;font-size:9.2pt;overflow:visible}.kp-report h1{font-size:20pt}.kp-report h2{font-size:13.5pt;break-after:avoid;margin-top:0}.kp-report h3{font-size:11pt;break-after:avoid}.kp-report .report-section,.kp-report .report-page{break-before:page;margin-top:0}.kp-report .report-cover{break-after:page;margin:0;border-radius:0;min-height:255mm;display:flex;flex-direction:column;justify-content:center}.kp-report .report-section:first-of-type{break-before:auto}.kp-report .report-scroll{overflow:visible}.kp-report table{min-width:0;width:100%;font-size:7.6pt;table-layout:auto}.kp-report .antara-table{font-size:6.8pt!important}.kp-report .antara-table th,.kp-report .antara-table td{padding:2.5px 4px!important}.kp-report th,.kp-report td{padding:4px 5px;word-break:normal!important}.kp-report thead{display:table-header-group}.kp-report tr,.kp-report figure,.kp-report .report-card{break-inside:avoid}.kp-report .report-charts{grid-template-columns:repeat(2,minmax(0,1fr))}.kp-report figure{margin:6px}.kp-report-dialog::backdrop{display:none}}'
  ].join('');

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (character) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character];
    });
  }
  function cap(value) { return value ? value.charAt(0).toUpperCase() + value.slice(1) : '—'; }
  function fixed(value) { return typeof value === 'number' && isFinite(value) ? value.toFixed(8) : '—'; }
  function ist(milliseconds) { return new Date(milliseconds + 19800000).toISOString().slice(0, 19).replace('T', ' ') + ' IST'; }
  function istDate(milliseconds) { return new Date(milliseconds + 19800000).toISOString().slice(0, 10); }
  function table(headings, rows, cls) {
    return '<div class="report-scroll"><table' + (cls ? ' class="' + cls + '"' : '') + '><thead><tr>' + headings.map(function (heading) { return '<th scope="col">' + esc(heading) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (row) {
      return '<tr>' + row.map(function (cell) { return '<td>' + esc(Array.isArray(cell) ? cell.join(', ') : cell) + '</td>'; }).join('') + '</tr>';
    }).join('') + '</tbody></table></div>';
  }
  function section(title, content) { return '<section class="report-section"><h2>' + esc(title) + '</h2>' + content + '</section>'; }
  function pageBreakBlock(title, content) { return '<section class="report-page"><h2>' + esc(title) + '</h2>' + content + '</section>'; }
  function periodRow(period, parent) {
    return [parent ? cap(parent) + ' / ' + cap(period.lord) : cap(period.lord), ist(period.startMs), ist(period.endMs)];
  }

  function buildModel(source, engine) {
    if (!source || !source.chart || !source.result || !source.dasha || !engine) throw new Error('Load a chart first');
    var snapshot = JSON.parse(JSON.stringify(source));
    var chart = snapshot.chart;
    var birthMs = Date.parse(chart.dataQuality.utc);
    var referenceMs = snapshot.referenceUtcMs;
    var moon = snapshot.result.planets.filter(function (planet) { return planet.key === 'moon'; })[0];
    if (!isFinite(birthMs) || typeof referenceMs !== 'number' || !isFinite(referenceMs) || !moon || typeof moon.lon !== 'number' || !isFinite(moon.lon)) throw new Error('Invalid chart provenance');
    var fullPeriods = [];
    var fullAntaras = [];
    if (!chart.timeUnknown) {
      snapshot.dasha.mahas.forEach(function (maha) {
        var midpoint = maha.startMs + (maha.endMs - maha.startMs) / 2;
        var periods = engine.kpDasha(moon.lon, birthMs, midpoint);
        if (periods.currentMaha.lord !== maha.lord || Math.abs(periods.currentMaha.endMs - maha.endMs) > 1) throw new Error('Inconsistent dasha periods');
        fullPeriods.push({ maha: maha, bhuktis: periods.bhuktis });
        var bhuktiEntries = [];
        periods.bhuktis.forEach(function (bhukti) {
          var bMid = bhukti.startMs + (bhukti.endMs - bhukti.startMs) / 2;
          var bCalc = engine.kpDasha(moon.lon, birthMs, bMid);
          bhuktiEntries.push({ bhukti: bhukti, antaras: bCalc.antaras || [] });
        });
        fullAntaras.push({ maha: maha, bhuktiEntries: bhuktiEntries });
      });
    }
    return {
      schema: 'dheeraj-kp-report-v2-book',
      generatedUtc: new Date().toISOString(),
      chart: chart,
      result: snapshot.result,
      dasha: snapshot.dasha,
      referenceUtc: new Date(referenceMs).toISOString(),
      periods: fullPeriods,
      fullAntaras: fullAntaras
    };
  }

  function render(model, extra) {
    var chart = model.chart, result = model.result, dasha = model.dasha;
    var quality = chart.dataQuality, settings = chart.settings;
    var unknown = !!chart.timeUnknown;
    var ascSignName = (result.cusps && result.cusps[0]) ? SIGNS[result.cusps[0].rashi] : 'Unknown';
    var moonRes = (result.planets || []).filter(function (p) { return p.key === 'moon'; })[0];
    var moonSignName = moonRes ? SIGNS[moonRes.rashi] : 'Unknown';
    var activeMd = (!unknown && dasha.currentMaha) ? cap(dasha.currentMaha.lord) : 'Unknown (no birth time)';
    var activeAd = (!unknown && dasha.currentBhukti) ? cap(dasha.currentBhukti.lord) : '—';
    var activePd = (!unknown && dasha.currentAntara) ? cap(dasha.currentAntara.lord) : '—';
    var totalAntaraRows = 0;
    (model.fullAntaras || []).forEach(function (g) { g.bhuktiEntries.forEach(function (b) { totalAntaraRows += b.antaras.length; }); });

    var warnings = [
      'Private birth details: store and share only with consent. Generated locally offline — zero AI chat, API keys or conversations included.',
      'Client-computed calculation report, not independent verification or proof of predictive accuracy. This is not a full clone of another provider\'s report.'
    ];
    if (unknown) warnings.push('BIRTH TIME UNKNOWN: noon reference only. Do not verify exact cusps, houses, ruling planets, divisional ascendants or dasha dates from this report; these sections are withheld. Even Moon/sign positions may change during the day.');
    if (quality.houseFallback) warnings.push('POLAR FALLBACK: equal houses were used instead of Placidus. Compare the actual house method, not just the label KP.');
    if (chart.mode === 'horary') warnings.push('HORARY CHART: these are cast-time planets and numbered horary cusps, not a natal birth chart. Ruling Planets use the supplied cast time/location, not the numbered ascendant.');

    // Cover Page (A4 Page 1)
    var cover = '<header class="report-cover"><div class="report-masthead" style="justify-content:center;background:transparent!important;border:0!important;padding:0;margin:0">' +
      '<div class="report-emblem-lg" aria-hidden="true">☉</div></div>' +
      '<p class="report-brand">DHEERAJ ASTRO GURU · dheerajastroguru.pages.dev</p>' +
      '<h1>Complete A–Z KP Kundli Book</h1>' +
      '<p class="cover-sub">' + esc(chart.mode === 'horary' ? 'KP Horary Prashna Edition' : 'Vedic · KP Placidus · Shodashvarga · 120-Year Vimshottari Edition') + '</p>' +
      '<div class="cover-grid">' +
        '<div class="cover-cell"><small>Name / Chart</small><strong>' + esc(chart.meta.name || (chart.mode === 'horary' ? 'Horary Chart' : 'Birth Chart')) + '</strong></div>' +
        '<div class="cover-cell"><small>Date &amp; Local Time</small><strong>' + esc(chart.meta.date + ' · ' + chart.meta.time) + '</strong></div>' +
        '<div class="cover-cell"><small>Place &amp; Timezone</small><strong>' + esc(chart.meta.city) + '</strong></div>' +
        '<div class="cover-cell"><small>Lagna · Moon Sign</small><strong>' + esc(unknown ? 'Time Unknown (Moon: ' + moonSignName + ' ref)' : ascSignName + ' · ' + moonSignName) + '</strong></div>' +
        '<div class="cover-cell"><small>Active Dasha (MD/AD/PD)</small><strong>' + esc(unknown ? 'Withheld (no birth time)' : activeMd + ' → ' + activeAd + ' → ' + activePd) + '</strong></div>' +
        '<div class="cover-cell"><small>Ayanamsa &amp; Node</small><strong>' + esc(settings.ayanamsaMode + ' · ' + settings.nodeMode + ' node') + '</strong></div>' +
      '</div>' +
      '<span class="cover-badge">' + (unknown ? 'NO-BIRTH-TIME SAFE EDITION' : 'FULL BOOK EDITION · ~60+ PRINTABLE A4 PAGES') + '</span>' +
    '</header>';

    var body = '<div class="report-notice">' + warnings.map(function (warning) { return '<p>' + esc(warning) + '</p>'; }).join('') + '</div>';

    // Table of Contents
    var tocItems = unknown
      ? ['1. Birth / cast details & calculation settings', '3. Planetary positions (noon reference)', '10. Cross-provider verification guide', '15. Guidance boundaries & free-first habits']
      : [
          '1. Birth / cast details & settings', '2. Kundli charts (KP, D1, Chandra)', '3. Planetary positions (8-dec longitude)',
          '4. 12-house Placidus Bhava cusps', '5. Ruling Planets & Significators (A–D)', '6. D9 Navamsa & D10 Dashamsa',
          '7. Active 5-level Vimshottari dasha', '8. 9 Mahadasha & Bhukti timeline', '9. Active Antara, Sookshma & Prana',
          '10. Cross-provider comparison guide', '11. Shodashvarga book (D2–D60)', '12. Classical Shadbala (BPHS bars)',
          '13. KP major aspects & tight hits', '14. Tajika Varshaphal & Sahams', '15. Guidance boundaries & free-first habits',
          '16. A–Z Bhava life reading (Houses 1–12, 12 pages)', '17. Planetary deep profiles (Sun–Ketu, 9 pages)',
          '18. 120-Year MD → Bhukti → Antara book (' + totalAntaraRows + ' real rows)',
          '19. Multi-system synthesis, SAV 337 & safe remedies', '20. 24-month outlook & reflection checklist'
        ];
    body += section('Contents — Book Roadmap', '<p class="report-caption">Schema ' + esc(model.schema) + ' · Generated UTC: ' + esc(model.generatedUtc) + ' · Use Print → Save as PDF (A4, default margins) to export the complete book.</p><ul class="report-toc">' + tocItems.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>');

    // Section 1
    body += section('1. Birth / cast details & calculation settings', table(['Field', 'Recorded value'], [
      ['Chart mode', chart.mode], ['Horary number', chart.horary ? chart.horary.number : 'Not applicable'], ['Name', chart.meta.name || 'Not supplied'], ['Local date / time', chart.meta.date + ' ' + chart.meta.time],
      ['Place', chart.meta.city], ['Timezone / offset hours', quality.timezone + ' / ' + quality.tzOffset], ['Latitude / longitude', quality.lat + ' / ' + quality.lon],
      [unknown ? 'Noon reference UTC' : 'Birth / cast UTC', quality.utc], ['Time quality', quality.timeAccuracy],
      ['Julian day', fixed(chart.meta.julianDay)], ['Ephemeris', chart.meta.ephemeris], ['Ayanamsa mode', settings.ayanamsaMode],
      ['Ayanamsa degrees', fixed(chart.meta.ayanamsaDegrees)], ['Rahu / Ketu mode', settings.nodeMode], ['House system actually used', chart.meta.houseSystem],
      ['Dasha year days / display timezone', dasha.yearLengthDays + ' / ' + dasha.displayTimezone], ['Dasha reference UTC', model.referenceUtc], ['Calculation revision', settings.calculationRevision]
    ]));

    // Section 2 (MUST remain exactly 3 <svg elements!)
    if (!unknown && extra && extra.northChartSvg) {
      var charts = [['kp', 'KP bhava chart'], ['lagna', 'D1 — Rashi / Lagna'], ['chandra', 'Chandra chart']].map(function (entry) {
        var svg = extra.northChartSvg(result, 'en', entry[0]).replace(/kpBg/g, 'reportBg-' + entry[0]);
        return '<figure><figcaption>' + esc(entry[1]) + '</figcaption>' + svg + '</figure>';
      }).join('');
      body += section('2. Kundli charts', '<p>House numbers and sign numbers are different. Compare KP bhava placements against KP bhava, and whole-sign D1 against D1. Charts are styled in light ivory &amp; navy for crisp printing.</p><div class="report-charts">' + charts + '</div>');
    }

    // Section 3
    body += section('3. Planetary positions — sign, star, sub & sub-sub', '<p class="report-caption">Absolute sidereal longitude: degrees from 0° Aries, shown to 8 decimals for reproducibility, not a claim of that physical precision. Displayed DMS truncates seconds. R = retrograde.</p>' + table(['Planet', 'Sign', 'DMS in sign', 'Longitude °', 'Sign lord', 'Star lord', 'Sub lord', 'Sub-sub lord', 'KP house / R'], chart.planets.map(function (planet) {
      return [planet.planet, planet.sign, planet.deg, fixed(planet.longitudeDegrees), planet.signLord, planet.starLord, planet.subLord, planet.subSubLord, (unknown ? 'Uncertain' : planet.house) + (planet.retrograde ? ' / R' : '')];
    })));

    if (!unknown) {
      // Section 4
      body += section('4. Bhava cusps — 12-house comparison', table(['Cusp', 'Sign', 'DMS in sign', 'Longitude °', 'Sign lord', 'Star lord', 'Sub lord', 'Sub-sub lord'], chart.cusps.map(function (cusp) {
        return [cusp.house, cusp.sign, cusp.deg, fixed(cusp.longitudeDegrees), cusp.signLord, cusp.starLord, cusp.subLord, cusp.subSubLord];
      })));

      // Section 5
      body += section('5. Ruling Planets & house significators', '<h3>Ruling Planets at the supplied birth / cast time</h3>' + table(['Role', 'Planet'], Object.keys(chart.rulingPlanets.roles).map(function (role) { return [role, chart.rulingPlanets.roles[role]]; })) + '<h3>House significators (A–D)</h3>' + table(['House', 'House lord', 'A: stars of occupants', 'B: occupants', 'C: star of lord', 'D: house lord'], chart.significators.map(function (item) {
        return [item.house, item.houseLord, item.levelA_starLordsOfOccupants, item.levelB_occupants, item.levelC_starLordOfHouseLord, item.levelD_houseLord];
      })));

      // Section 6
      body += section('6. D9 & D10 positions', '<p>Primary divisional charts D9 (Navamsa — relationships/dharma) and D10 (Dashamsa — career/status) appear below; complete individual Shodashvarga tables (D2–D60) appear in Section 11 when ProEngine is loaded.</p>' + ['d9', 'd10'].map(function (key) {
        var division = result[key];
        return division ? '<h3>' + key.toUpperCase() + ' — ascendant: ' + esc(SIGNS[division.ascSign]) + '</h3>' + table(['Planet', 'Sign', 'Sign lord', 'House'], division.planets.map(function (planet) { return [cap(planet.key), SIGNS[planet.sign], cap(planet.signLord), planet.house]; })) : '';
      }).join(''));

      // Section 7
      body += section('7. Active five-level Vimshottari dasha', '<p>Reference: ' + esc(model.referenceUtc) + '. Year = ' + esc(dasha.yearLengthDays) + ' days. Start inclusive; end exclusive. First periods may be clipped at birth. Dates below include seconds; the UTC columns remove timezone ambiguity.</p><p>Birth star lord: ' + esc(cap(dasha.birthStarLord)) + '; remaining balance: ' + esc(dasha.balanceYears.toFixed(8)) + ' years.</p>' + table(['Level', 'Lord', 'Start IST', 'End IST', 'Start UTC', 'End UTC'], ['currentMaha', 'currentBhukti', 'currentAntara', 'currentSookshma', 'currentPrana'].map(function (key) {
        var period = dasha[key];
        return period ? [key.replace('current', ''), cap(period.lord), ist(period.startMs), ist(period.endMs), new Date(period.startMs).toISOString(), new Date(period.endMs).toISOString()] : [key, 'Unavailable', '', '', '', ''];
      })));

      // Section 8
      body += section('8. Mahadasha & Bhukti timeline', '<p>First nine Mahadashas from birth, with every retained Bhukti. Fixed dates are comparable across reports generated on different dates.</p>' + model.periods.map(function (group) {
        return '<h3>' + esc(cap(group.maha.lord)) + ': ' + esc(ist(group.maha.startMs)) + ' → ' + esc(ist(group.maha.endMs)) + '</h3>' + table(['Mahadasha / Bhukti', 'Start IST (inclusive)', 'End IST (exclusive)'], group.bhuktis.map(function (period) { return periodRow(period, group.maha.lord); }));
      }).join(''));

      // Section 9
      body += section('9. Detailed periods under active parents', '<p>Antara rows belong to the active Bhukti; Sookshma rows to the active Antara; Prana rows to the active Sookshma. Reference UTC: ' + esc(model.referenceUtc) + '.</p>' + [['Antara', 'antaras'], ['Sookshma', 'sookshmas'], ['Prana', 'pranas']].map(function (entry) {
        return '<h3>' + entry[0] + '</h3>' + table(['Lord', 'Start IST (inclusive)', 'End IST (exclusive)'], (dasha[entry[1]] || []).map(function (period) { return periodRow(period); }));
      }).join(''));
    }

    // Section 10
    body += section('10. How to compare with another PDF', '<ol><li>Match birth date, time including seconds, latitude/longitude and UTC first. A city name alone is not sufficient.</li><li>Match ephemeris/frame, ayanamsa, mean/true nodes and actual house system. Compare matching chart types.</li><li>Compare each planet and all 12 cusps: sign, DMS, star lord, sub lord and sub-sub lord. Near boundaries, compare the raw longitude and birth-time sensitivity, not just a rounded label.</li><li>Match dasha-year convention and display timezone. This site uses 365.2425-day years. The previously inspected Vaani public UI stated 365.25 days; verify the convention used in your actual report. A date difference is not automatically a calculation bug.</li><li>Compare fixed timeline boundaries before comparing the currently active dasha; active periods depend on the report reference date.</li><li>Matching calculations does not validate future predictions. Unknown birth time and fallback warnings must remain attached to any comparison.</li></ol><p class="report-caption">Text and vector charts are generated from this chart snapshot. No uploaded reference PDF or third-party report template is embedded. No automated match percentage is claimed.</p>');

    // Sections 11–14 (ProEngine Shodashvarga D2–D60 individual pages, Shadbala, Aspects, Varshaphal)
    var sbInput = { year: Number((chart.meta.date || '2000-01-01').slice(0, 4)), month: Number((chart.meta.date || '2000-01-01').slice(5, 7)), day: Number((chart.meta.date || '2000-01-01').slice(8, 10)), hour: Number((chart.meta.time || '12:00').slice(0, 2)), minute: Number((chart.meta.time || '12:00').slice(3, 5)), second: Number((chart.meta.time || '00:00:00').slice(6, 8)) || 0, lat: quality.lat, lon: quality.lon, tzOffset: quality.tzOffset };
    if (!unknown && root.ProEngine) {
      var PE = root.ProEngine;
      var vargas = PE.computeVargas ? PE.computeVargas(result) : null;
      if (vargas && vargas.charts) {
        var vIds = ['D2', 'D3', 'D4', 'D7', 'D9', 'D10', 'D12', 'D24', 'D30', 'D60'];
        var vOverview = vIds.map(function (id) {
          var vc = vargas.charts[id];
          if (!vc) return null;
          return [id + ' (' + vc.title.replace(/^D\d+\s+/, '') + ')', vc.ascSignName, vc.planets.map(function (p) { return cap(p.key).slice(0, 2) + ':' + p.signName.slice(0, 2); }).join(' ')];
        }).filter(Boolean);
        var vimRows = Object.keys(vargas.vimshopaka || {}).map(function (k) { return [cap(k), String(vargas.vimshopaka[k]) + ' / 20']; });
        body += section('11. Shodashvarga (D2–D60) & Shadvarga Vimshopaka', '<p>Vargottama (same sign in D1 &amp; D9): <strong>' + esc((vargas.vargottama || []).join(', ') || 'None') + '</strong>.</p>' + table(['Varga', 'Asc', 'Planet signs'], vOverview) + table(['Planet', 'Shadvarga Vimshopaka'], vimRows));
        // Individual pages: 2 Vargas per A4 page = 5 crisp Shodashvarga pages!
        for (var vi = 0; vi < vIds.length; vi += 2) {
          var pairHtml = vIds.slice(vi, vi + 2).map(function (id) {
            var vc = vargas.charts[id];
            if (!vc) return '';
            return '<h3>' + esc(vc.title) + ' — Ascendant: ' + esc(vc.ascSignName) + '</h3>' +
              table(['Planet', 'Varga Sign', 'Sign Lord', 'House from Varga Asc'], vc.planets.map(function (p) {
                return [cap(p.key), p.signName, cap(p.signLord || ''), p.house != null ? p.house : ((p.sign - vc.ascSign + 12) % 12) + 1];
              }));
          }).join('');
          if (pairHtml) body += pageBreakBlock('11.' + (Math.floor(vi / 2) + 1) + ' Divisional Charts — ' + vIds.slice(vi, vi + 2).join(' & '), pairHtml);
        }
      }
      var sb = PE.computeShadbala ? PE.computeShadbala(result, sbInput, root.Jyotish) : null;
      if (sb && sb.rows) {
        var barsHtml = sb.rows.map(function (r) {
          var pct = Math.max(8, Math.min(100, Math.round((r.pctOfRequired / 180) * 100)));
          return '<div class="report-bar-row"><strong>' + esc(cap(r.planet)) + '</strong><span class="report-bar-track"><span class="report-bar-fill" style="width:' + pct + '%"></span></span><span>' + esc(r.pctOfRequired + '% (#' + r.rank + ')') + '</span></div>';
        }).join('');
        body += section('12. Classical Shadbala (BPHS approximation)', '<p>Strongest: <strong>' + esc(cap(sb.strongest)) + '</strong> · Weakest: <strong>' + esc(cap(sb.weakest)) + '</strong>. ' + esc(sb.note) + '</p>' + '<div class="report-card"><h4>Strength Comparison Bar Chart</h4>' + barsHtml + '</div>' + table(['Planet', 'Sthana', 'Dig', 'Kala', 'Chesta', 'Naisargika', 'Drik', 'Rupas / Req', '% (Rank)'], sb.rows.map(function (r) {
          return [cap(r.planet), r.sthana, r.dig, r.kala, r.chesta, r.naisargika, r.drik, r.rupas + ' / ' + r.requiredRupas, r.pctOfRequired + '% (#' + r.rank + ')'];
        })));
      }
      var am = PE.computeAspectMatrix ? PE.computeAspectMatrix(result) : null;
      if (am && am.tightHits && am.tightHits.length) {
        body += section('13. KP major aspects (tight hits)', table(['Point A', 'Point B', 'Aspect', 'Angle', 'Orb °'], am.tightHits.map(function (h) {
          return [h.a, h.b, h.name, h.angle + '°', h.orb];
        })));
      }
      if (chart.mode === 'birth' && root.Jyotish && PE.computeTajikaVarshaphal) {
        var rBirthMs = Date.parse(quality.utc);
        var rRefMs = Date.parse(model.referenceUtc);
        var vr = (isFinite(rBirthMs) && isFinite(rRefMs)) ? PE.computeTajikaVarshaphal(result, rBirthMs, rRefMs, sbInput, settings, root.Jyotish) : null;
        if (vr) {
          body += section('14. Tajika Varshaphal (Solar Return)', table(['Metric', 'Value'], [
            ['Running Year / Age', 'Year ' + vr.runningYear + ' (Age ' + vr.age + ')'],
            ['Solar Return Local', vr.solarReturnLocal + ' (UTC ' + vr.solarReturnUtc + ')'],
            ['Varsha Ascendant', vr.varshaAsc],
            ['Muntha', vr.munthaSign + ' (H' + vr.munthaHouse + ')'],
            ['Varshesha (Year Lord)', cap(vr.varshesha)],
            ['Panchadhikari', 'Muntha ' + cap(vr.panchadhikari.munthaLord) + ', Varsha ' + cap(vr.panchadhikari.varshaLord) + ', Janma ' + cap(vr.panchadhikari.janmaLord) + ', Tri-Rashi ' + cap(vr.panchadhikari.triRashiPati) + ', Dina/Ratri ' + cap(vr.panchadhikari.dinaRatriPati)]
          ]) + '<h3>Key Tajika Sahams</h3>' + table(['Saham', 'Sign', 'DMS', 'Varsha House'], vr.sahams.map(function (s) {
            return [s.name, s.sign, s.dms, 'H' + s.house];
          })) + '<h3>Mudda Dasha</h3>' + table(['Lord', 'Days', 'Start', 'End'], vr.muddaDasha.map(function (m) {
            return [cap(m.lord) + (m.active ? ' (Active)' : ''), m.days, m.start, m.end];
          })));
        }
      }
    }

    // Section 15 (required by test-phase5.mjs)
    body += section('15. Guidance boundaries & free-first habits', '<ul><li><strong>No guaranteed outcomes &amp; zero fear:</strong> Astrology offers reflective perspectives, never absolute guarantees. This report intentionally avoids fear-based labels, lifespan predictions, or disease claims.</li><li><strong>Professional boundaries:</strong> Nothing here is medical, legal, financial, or investment advice. Consult licensed professionals for health, legal, or money decisions.</li><li><strong>Free-first remedies:</strong> Prioritise zero-cost daily habits (consistent sleep, morning sunlight, hydration, gratitude, calm breathwork, and kindness/service). Any traditional mantra, charity, or gemstone mention is strictly optional — there is zero pressure to buy anything.</li></ul>');

    if (!unknown) {
      // Section 16: 12 Dedicated A4 Pages — Bhava-by-Bhava Life Reading (H1–H12)
      for (var h = 1; h <= 12; h++) {
        var hp = HOUSE_PROFILES[h];
        var cusp = chart.cusps[h - 1] || {};
        var sig = (chart.significators || [])[h - 1] || {};
        var occ = (chart.planets || []).filter(function (p) { return p.house === h; });
        var lordPlanet = (chart.planets || []).filter(function (p) { return p.planet === cusp.signLord; })[0];
        var hContent =
          '<div class="report-kv">' +
            '<div><small>Cusp Sign &amp; DMS</small><strong>' + esc((cusp.sign || '—') + ' ' + (cusp.deg || '')) + '</strong></div>' +
            '<div><small>Sign · Star · Sub · SSL</small><strong>' + esc([cusp.signLord, cusp.starLord, cusp.subLord, cusp.subSubLord].filter(Boolean).join(' → ')) + '</strong></div>' +
            '<div><small>Occupants in House ' + h + '</small><strong>' + esc(occ.length ? occ.map(function (p) { return p.planet + (p.retrograde ? ' (R)' : ''); }).join(', ') : 'Empty house (judged via lord & star)') + '</strong></div>' +
            '<div><small>House Lord Placement</small><strong>' + esc(lordPlanet ? (lordPlanet.planet + ' in H' + lordPlanet.house + ' (' + lordPlanet.sign + ')') : (cusp.signLord || '—')) + '</strong></div>' +
          '</div>' +
          '<h3>Significator Table (House ' + h + ')</h3>' +
          table(['Grade', 'Role', 'Planets'], [
            ['A (Strongest)', 'Star lords of occupants', sig.levelA_starLordsOfOccupants || []],
            ['B', 'Occupants of House ' + h, sig.levelB_occupants || []],
            ['C', 'Star lord of house lord', sig.levelC_starLordOfHouseLord || []],
            ['D', 'House lord itself', sig.levelD_houseLord || []]
          ]) +
          '<div class="report-card"><h4>Traditional Life Domains (Natural Karaka: ' + esc(hp.karaka) + ')</h4><p>' + esc(hp.body) + '</p></div>' +
          '<div class="report-card"><h4>Career &amp; Work Application</h4><p>' + esc(hp.career) + '</p></div>' +
          '<div class="report-card"><h4>Relationships &amp; Personal Harmony</h4><p>' + esc(hp.relation) + '</p></div>' +
          '<div class="report-card"><h4>Free Daily Habit for House ' + h + '</h4><p>' + esc(hp.habit) + '</p></div>' +
          '<p class="report-caption">Interpretive framework: traditional Vedic/KP themes grounded in your computed House ' + h + ' cusp, occupants, and significators. Reflective guidance only — not a guarantee.</p>';
        body += pageBreakBlock('16.' + h + ' ' + hp.title, hContent);
      }

      // Section 17: 9 Dedicated A4 Pages — Planetary Deep Profiles (Sun–Ketu)
      (result.planets || []).forEach(function (pl, pIdx) {
        var prof = PLANET_PROFILES[pl.key] || { name: cap(pl.key), nature: '—', strengths: '—', watch: '—', habit: '—', cultural: '—' };
        var pMeta = (chart.planets || []).filter(function (x) { return x.planet.toLowerCase() === pl.key; })[0] || {};
        var ownedList = (pl.ownedHouses || []).map(function (n) { return 'H' + n; }).join(', ') || 'Node (no direct sign ownership)';
        var starPl = (result.planets || []).filter(function (x) { return x.key === pl.starLord; })[0];
        var subPl = (result.planets || []).filter(function (x) { return x.key === pl.subLord; })[0];
        var pContent =
          '<div class="report-kv">' +
            '<div><small>Sidereal Position</small><strong>' + esc(SIGNS[pl.rashi] + ' ' + (pMeta.deg || '') + ' (' + fixed(pl.lon) + '°)') + '</strong></div>' +
            '<div><small>KP House &amp; Motion</small><strong>' + esc('H' + pl.house + ' · ' + (pl.retro ? 'Retrograde (R)' : 'Direct')) + '</strong></div>' +
            '<div><small>Sign · Star · Sub · SSL</small><strong>' + esc([cap(pl.signLord), cap(pl.starLord), cap(pl.subLord), cap(pl.subSubLord)].join(' → ')) + '</strong></div>' +
            '<div><small>Owned Houses &amp; Tenancy</small><strong>' + esc(ownedList + ' · ' + (pl.tenancy || '—')) + '</strong></div>' +
          '</div>' +
          '<h3>KP 3-Step Signification Chain</h3>' +
          table(['Level', 'Planet', 'Occupies', 'Owns'], [
            ['1. Planet', cap(pl.key), 'H' + pl.house, ownedList],
            ['2. Star Lord', cap(pl.starLord), starPl ? 'H' + starPl.house : '—', starPl ? ((starPl.ownedHouses || []).map(function (n) { return 'H' + n; }).join(', ') || 'Node') : '—'],
            ['3. Sub Lord', cap(pl.subLord), subPl ? 'H' + subPl.house : '—', subPl ? ((subPl.ownedHouses || []).map(function (n) { return 'H' + n; }).join(', ') || 'Node') : '—']
          ]) +
          '<div class="report-card"><h4>Core Significations</h4><p>' + esc(prof.nature) + '</p></div>' +
          '<div class="report-card"><h4>Balanced Strengths</h4><p>' + esc(prof.strengths) + '</p></div>' +
          '<div class="report-card"><h4>Mindful Growth Area</h4><p>' + esc(prof.watch) + '</p></div>' +
          '<div class="report-card"><h4>Zero-Cost Daily Practice</h4><p>' + esc(prof.habit) + '</p></div>' +
          '<p class="report-caption">' + esc(prof.cultural) + ' Always prioritize free daily habits before considering any optional cultural item.</p>';
        body += pageBreakBlock('17.' + (pIdx + 1) + ' Planet Profile — ' + prof.name, pContent);
      });

      // Section 18: Complete 120-Year Vimshottari Mahadasha -> Bhukti -> Antara Book (~18–20 A4 Pages!)
      (model.fullAntaras || []).forEach(function (group, mIdx) {
        var mdRows = [];
        group.bhuktiEntries.forEach(function (be) {
          be.antaras.forEach(function (an) {
            mdRows.push([cap(be.bhukti.lord), cap(an.lord), istDate(an.startMs), istDate(an.endMs)]);
          });
        });
        var half = Math.ceil(mdRows.length / 2);
        var part1 = mdRows.slice(0, half);
        var part2 = mdRows.slice(half);
        var headMeta = '<p class="report-caption">' + esc(cap(group.maha.lord)) + ' Mahadasha: <strong>' + esc(ist(group.maha.startMs)) + '</strong> to <strong>' + esc(ist(group.maha.endMs)) + '</strong> (' + mdRows.length + ' real computed Antara intervals, year = ' + esc(dasha.yearLengthDays) + ' days).</p>';
        body += pageBreakBlock('18.' + (mIdx + 1) + 'a ' + cap(group.maha.lord) + ' MD — Bhukti / Antara Schedule (Part 1)', headMeta + table(['Bhukti', 'Antara', 'Start (IST)', 'End (IST)'], part1, 'antara-table'));
        if (part2.length) {
          body += pageBreakBlock('18.' + (mIdx + 1) + 'b ' + cap(group.maha.lord) + ' MD — Bhukti / Antara Schedule (Part 2)', headMeta + table(['Bhukti', 'Antara', 'Start (IST)', 'End (IST)'], part2, 'antara-table'));
        }
      });

      // Section 19: Multi-System Synthesis, SAV 337 Grid, Personality, Numerology & Safe Remedies
      var ms = (root.MultiSystem && root.MultiSystem.analyze && isFinite(Date.parse(quality.utc)))
        ? root.MultiSystem.analyze({ kpChart: result, birthUtcMs: Date.parse(quality.utc), nowMs: Date.parse(model.referenceUtc), dasha: dasha, birthDateStr: chart.meta.date, name: chart.meta.name || '' })
        : null;
      var s19 = '';
      if (ms && ms.vedic && ms.vedic.sav && Array.isArray(ms.vedic.sav.byHouse)) {
        var savCells = ms.vedic.sav.byHouse.map(function (pts, idx) {
          var cls = pts >= 30 ? 'sav-cell is-hi' : (pts <= 24 ? 'sav-cell is-lo' : 'sav-cell');
          return '<div class="' + cls + '"><small>House ' + (idx + 1) + '</small><strong>' + esc(pts) + '</strong></div>';
        }).join('');
        s19 += '<h3>Sarvashtakavarga (SAV 337 Points)</h3><div class="sav-grid">' + savCells + '</div>';
      }
      if (ms && ms.vedic && Array.isArray(ms.vedic.yogas) && ms.vedic.yogas.length) {
        s19 += '<h3>Classical Yogas Noted</h3>' + table(['Yoga / Pattern', 'Summary'], ms.vedic.yogas.slice(0, 12).map(function (y) { return [y.name || y, y.note || y.desc || 'Traditional combination']; }));
      }
      if (ms && ms.numerology) {
        s19 += '<h3>Numerology Snapshot</h3>' + table(['Metric', 'Value'], [
          ['Mulank (Driver)', ms.numerology.mulank || ms.numerology.driver || '—'],
          ['Bhagyank (Conductor)', ms.numerology.bhagyank || ms.numerology.conductor || '—'],
          ['Friendly Numbers', Array.isArray(ms.numerology.friends) ? ms.numerology.friends.join(', ') : (ms.numerology.friends || '—')]
        ]);
      }
      if (ms && ms.personality) {
        s19 += '<div class="report-card"><h4>Balanced Personality Themes</h4><p>' + esc(ms.personality.summary || ms.personality.core || '') + '</p></div>';
      }
      if (root.KpAdvanced && root.KpAdvanced.computeCompleteRemedyPack) {
        var pack = root.KpAdvanced.computeCompleteRemedyPack(result, ms && ms.lalKitab, 'en');
        if (pack) {
          s19 += '<h3>Free-First Daily Practices &amp; Cultural Notes</h3>' +
            '<ul>' + (pack.dailyHabits || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
            '<h3>Safe House-Based Lal Kitab Cultural Habits</h3>' +
            '<ul>' + (pack.lalKitabRemedies || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
            '<p class="report-caption">Optional traditional gemstone reference (strictly no pressure to buy): ' + esc(pack.primaryGemstone.stone + ' (' + pack.primaryGemstone.planet + ', budget uparatna: ' + pack.primaryGemstone.substitute + ')') + '. ' + esc(pack.note) + '</p>';
        }
      }
      if (!s19) s19 = '<p>Open this report from the full <code>/kp/</code> workspace to populate live Multi-System SAV 337, Yogas, Numerology, and Safe Remedy synthesis tables alongside the core ephemeris and 120-year dasha book.</p>';
      body += pageBreakBlock('19. Multi-System Synthesis, SAV 337 & Safe Remedies', s19);

      // Section 20: 24-Month Outlook & Reflection Checklist
      var s20 = '';
      if (ms && ms.next24m && Array.isArray(ms.next24m) && ms.next24m.length) {
        s20 += table(['Period / Area', 'Traditional Theme'], ms.next24m.slice(0, 16).map(function (item) {
          return [item.period || item.label || item.month || '—', item.summary || item.theme || item.note || String(item)];
        }));
      }
      if (root.KpAdvanced && root.KpAdvanced.computeTransitTriggers && root.Jyotish) {
        var trs = root.KpAdvanced.computeTransitTriggers(result, dasha, Date.parse(model.referenceUtc), sbInput, settings, root.Jyotish) || [];
        if (trs.length) {
          s20 += '<h3>Next 120 Days — Transit Degree Triggers</h3>' + table(['Window', 'Planet', 'Focus Note'], trs.slice(0, 12).map(function (t) {
            return [t.start + ' → ' + t.end, t.planet, t.note];
          }));
        }
      }
      s20 += '<div class="report-card"><h4>Personal Reflection &amp; Verification Checklist</h4><ol><li>Write 3 real dated past milestones (education, job change, marriage, relocation) and compare them against Section 18.</li><li>Record whether your birth time is hospital-recorded or estimated — near cusp borders, ±15 min shifts sub-lords.</li><li>Focus on one calm zero-cost daily habit for 21 days before making any optional ritual or gemstone decision.</li><li>Consult qualified doctors, lawyers, and licensed financial advisors for real-world decisions.</li></ol></div>';
      body += pageBreakBlock('20. Upcoming Transit Windows & Reflection Checklist', s20);
    }

    var footer = '<footer class="report-footer"><span><strong>Dheeraj Astro Guru</strong> · dheerajastroguru.pages.dev</span><span>Generated locally in browser · Complete A–Z Book Edition · Guidance only · Not medical, legal or investment advice</span></footer>';
    return '<article class="kp-report" lang="en">' + cover + body + footer + '</article>';
  }

  function documentHtml(model, extra) {
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>Dheeraj Astro Guru - Complete A-Z Kundli Book</title><style>' + STYLE + '</style></head><body><p class="report-controls">Private offline Janam Kundli Book. In your browser choose Print → Save as PDF (A4 paper, ~55–75 pages).</p>' + render(model, extra) + '</body></html>';
  }

  function open(source, language) {
    var copy = COPY[language] || COPY.en;
    var model = buildModel(source, root.Jyotish);
    var extra = root.KpExtra;
    var doc = root.document;
    var previousFocus = doc.activeElement;
    var dialog = doc.createElement('dialog');
    dialog.id = 'kp-report-dialog';
    dialog.className = 'kp-report-dialog';
    dialog.setAttribute('aria-label', copy.button);
    dialog.setAttribute('lang', language === 'hg' ? 'hi-Latn' : language);
    dialog.innerHTML = '<style>' + STYLE + '</style><div class="report-controls"><button type="button" data-report-print>' + esc(copy.print) + '</button><button type="button" data-report-download>' + esc(copy.download) + '</button><button type="button" data-report-close>' + esc(copy.close) + '</button><p>' + esc(copy.note) + '</p><p role="status" data-report-status hidden></p></div>' + render(model, extra);
    var status = dialog.querySelector('[data-report-status]');
    var closed = false;
    function close() {
      if (closed) return;
      closed = true;
      doc.body.classList.remove('kp-report-print');
      if (typeof dialog.close === 'function' && dialog.open) dialog.close();
      dialog.remove();
      if (previousFocus && previousFocus.focus) previousFocus.focus();
    }
    dialog.querySelector('[data-report-close]').addEventListener('click', close);
    dialog.addEventListener('cancel', function (event) { event.preventDefault(); close(); });
    dialog.addEventListener('close', close);
    dialog.addEventListener('keydown', function (event) {
      if (typeof dialog.showModal === 'function') return;
      if (event.key === 'Escape') { event.preventDefault(); close(); }
      if (event.key === 'Tab') {
        var first = dialog.querySelector('[data-report-print]');
        var last = dialog.querySelector('[data-report-close]');
        if (event.shiftKey && doc.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && doc.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    });
    dialog.querySelector('[data-report-print]').addEventListener('click', function () {
      try {
        if (typeof root.print !== 'function') throw new Error('Print unavailable');
        root.print();
      } catch (error) { status.textContent = copy.unavailable; status.hidden = false; }
    });
    dialog.querySelector('[data-report-download]').addEventListener('click', function () {
      var objectUrl = null, anchor = null;
      try {
        objectUrl = root.URL.createObjectURL(new root.Blob([documentHtml(model, extra)], { type: 'text/html;charset=utf-8' }));
        anchor = doc.createElement('a');
        anchor.download = 'dheeraj-kp-verification-report.html';
        anchor.href = objectUrl;
        anchor.hidden = true;
        doc.body.appendChild(anchor);
        anchor.click();
      } catch (error) { status.textContent = copy.unavailable; status.hidden = false; }
      finally {
        if (anchor) anchor.remove();
        if (objectUrl) root.setTimeout(function () { root.URL.revokeObjectURL(objectUrl); }, 1000);
      }
    });
    try {
      doc.body.appendChild(dialog);
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else { dialog.setAttribute('open', ''); dialog.classList.add('report-fallback'); }
      doc.body.classList.add('kp-report-print');
      dialog.querySelector('[data-report-print]').focus();
    } catch (error) { close(); throw error; }
    return { close: close };
  }

  return { copy: COPY, buildModel: buildModel, render: render, documentHtml: documentHtml, styles: STYLE, open: open };
});
