// Batch 3 Programmatic SEO Page Builders (Royal Ivory & Gold luxury layout, hi/en/hg)
import { NAKSHATRAS, MOBILE_TOTALS, NUM_RULER, mulankPairScore } from './seo-batch3.mjs';

function esc(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function langStr(lang, hi, en, hg) {
  return lang === 'hi' ? hi : (lang === 'hg' ? hg : en);
}

function faqLd(faqs, inLang) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: inLang,
    mainEntity: faqs.map(([q, a]) => ({
      '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') }
    }))
  };
}

export function nakshatraHubPage(L, { page, breadcrumbs, breadcrumbLd, ctaBand }) {
  const lang = L.lang;
  const items = [['/', L.t.homeLabel], ['/nakshatra/', langStr(lang, '27 नक्षत्र', '27 Nakshatras', '27 Nakshatras')]];
  const cards = NAKSHATRAS.map((n, i) => `
    <a class="card card-link" href="/nakshatra/${n.slug}/" style="display:grid;gap:6px">
      <span class="eyebrow" style="margin:0">${String(i + 1).padStart(2, '0')} · ${esc(n.planet)}</span>
      <h3 style="margin:0;color:var(--night)">${esc(lang === 'hi' ? n.hi : n.en)}</h3>
      <p class="muted" style="margin:0;font-size:.86rem">${esc(n.span)} · ${esc(n.deity)}</p>
    </a>`).join('');

  const content = `
<section class="page-head">
  <div class="wrap">
    ${breadcrumbs(items, lang)}
    <span class="eyebrow" style="margin-top:14px">${langStr(lang, 'वैदिक व KP ज्योतिष', 'Vedic & KP Astrology', 'Vedic & KP Jyotish')}</span>
    <h1>${langStr(lang, 'सभी 27 नक्षत्र — स्वभाव, करियर, प्रेम व उपाय', 'All 27 Nakshatras — Traits, Career, Love & Remedies', 'Sabhi 27 Nakshatras — Nature, Career, Love & Upay')}</h1>
    <p class="lead">${langStr(lang, 'हर जन्म नक्षत्र का स्वामी ग्रह, देवता, उपयुक्त करियर, विवाह स्वभाव, स्वास्थ्य सावधानियाँ और शुभ मंत्र जानें।', 'Explore the ruling planet, deity, best career paths, marriage traits, health focus and sacred mantra of all 27 lunar mansions.', 'Har janam nakshatra ka ruling planet, deity, career, love traits, health focus aur lucky mantra jaanein.')}</p>
  </div>
</section>
<div class="wrap">
  <div class="grid grid--3">${cards}</div>
</div>
${ctaBand(lang)}`;

  return page({
    title: langStr(lang, '27 नक्षत्र सूची — अर्थ, स्वामी ग्रह, करियर व उपाय', 'All 27 Nakshatras List — Meaning, Ruling Planet, Career & Remedies', '27 Nakshatra List — Meaning, Planet, Career & Upay'),
    description: langStr(lang, 'अश्विनी से रेवती तक सभी 27 नक्षत्रों का सम्पूर्ण वैदिक व KP मार्गदर्शन।', 'Complete guide to all 27 Nakshatras from Ashwini to Revati: deity, ruler, career, marriage, health & mantra.', 'Ashwini se Revati tak sabhi 27 Nakshatras ka complete Vedic & KP guide.'),
    pathKey: '/nakshatra/',
    content, lang,
    jsonLd: [breadcrumbLd(items, lang)]
  });
}

export function nakshatraDetailPage(L, idx, { page, breadcrumbs, breadcrumbLd, ctaBand }) {
  const n = NAKSHATRAS[idx];
  const lang = L.lang;
  const label = lang === 'hi' ? n.hi : n.en;
  const items = [['/', L.t.homeLabel], ['/nakshatra/', langStr(lang, '27 नक्षत्र', '27 Nakshatras', '27 Nakshatras')], [`/nakshatra/${n.slug}/`, label]];
  const qChat = encodeURIComponent(langStr(lang, `मेरा नक्षत्र ${n.hi} (${n.en}) है — मेरे करियर, विवाह, धन और सही उपाय बताएँ।`, `My birth Nakshatra is ${n.en} (${n.planet}). Guide me on career, love/marriage, money and remedies.`, `Mera janam nakshatra ${n.en} (${n.planet}) hai — mere career, shaadi, paisa aur sahi upay batayein.`));
  const others = NAKSHATRAS.filter((_, i) => i !== idx).slice(0, 9).map(o =>
    `<a class="chip" href="/nakshatra/${o.slug}/">${esc(lang === 'hi' ? o.hi : o.en)}</a>`).join('');

  const faqs = [
    [langStr(lang, `${n.hi} नक्षत्र का स्वामी ग्रह कौन है?`, `Which planet rules ${n.en} Nakshatra?`, `${n.en} Nakshatra ka ruling planet kaun hai?`),
     langStr(lang, `${n.hi} (${n.en}) नक्षत्र का स्वामी ग्रह ${n.planet} है और इसके देवता ${n.deity} हैं।`, `${n.en} Nakshatra is ruled by ${n.planet} and presided over by ${n.deity}.`, `${n.en} Nakshatra ka ruling planet ${n.planet} hai aur deity ${n.deity} hain.`)],
    [langStr(lang, `${n.hi} नक्षत्र के लिए कौन सा करियर अच्छा है?`, `Which careers suit ${n.en} Nakshatra?`, `${n.en} Nakshatra ke liye kaunsa career best hai?`),
     `${n.career}.`]
  ];

  const content = `
<section class="page-head">
  <div class="wrap">
    ${breadcrumbs(items, lang)}
    <span class="eyebrow" style="margin-top:14px">${esc(n.span)} · ${esc(n.planet)}</span>
    <h1>${esc(label)} ${langStr(lang, 'नक्षत्र — सम्पूर्ण फलादेश व उपाय', 'Nakshatra — Traits, Career, Love & Remedies', 'Nakshatra — Nature, Career, Love & Upay')}</h1>
    <p class="lead">${langStr(lang, `देवता: ${n.deity} · प्रतीक: ${n.symbol} · गण: ${n.gana} · नाड़ी: ${n.nadi} · योनि: ${n.yoni}`, `Deity: ${n.deity} · Symbol: ${n.symbol} · Gana: ${n.gana} · Nadi: ${n.nadi} · Yoni: ${n.yoni}`, `Deity: ${n.deity} · Symbol: ${n.symbol} · Gana: ${n.gana} · Nadi: ${n.nadi} · Yoni: ${n.yoni}`)}</p>
  </div>
</section>
<div class="wrap">
  <div class="grid grid--2">
    <div class="card"><h2>💼 ${langStr(lang, 'करियर व धन', 'Career & Strengths', 'Career & Growth')}</h2><p>${esc(n.career)}.</p></div>
    <div class="card"><h2>❤️ ${langStr(lang, 'प्रेम व विवाह', 'Love & Marriage', 'Love & Marriage')}</h2><p>${esc(n.love)}</p></div>
    <div class="card"><h2>🌿 ${langStr(lang, 'स्वास्थ्य सावधानी', 'Health Focus', 'Health Focus')}</h2><p>${esc(n.health)}</p></div>
    <div class="card"><h2>🕉️ ${langStr(lang, 'शुभ मंत्र व दिन', 'Mantra & Lucky Day', 'Lucky Mantra & Day')}</h2>
      <p><strong>${esc(n.mantra)}</strong> (108× ${langStr(lang, 'रोज़ सुबह', 'daily morning', 'roz subah')})</p>
      <p class="muted" style="margin:6px 0 0">${langStr(lang, 'शुभ दिन', 'Lucky Day', 'Lucky Day')}: <b>${esc(n.luckyDay)}</b> · ${langStr(lang, 'रत्न केवल पूरी कुंडली जाँचकर पहनें।', 'Wear gemstones only after full chart check.', 'Ratna sirf full kundli check karke pehnein.')}</p>
    </div>
  </div>
  <div class="card" style="margin-top:18px;display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;border-left:4px solid var(--gold)">
    <div><strong>${langStr(lang, `क्या ${n.hi} आपका जन्म नक्षत्र है?`, `Is ${n.en} your birth Nakshatra?`, `Kya ${n.en} aapka janam nakshatra hai?`)}</strong><p class="muted" style="margin:4px 0 0">${langStr(lang, 'दशा, गोचर और सुरक्षित रत्न जानने के लिए गुरु जी से पूछें।', 'Get personalized timing & safe remedies in AI Guru Chat.', 'Dasha timing aur safe upay ke liye Guru Ji se puchein.')}</p></div>
    <div style="display:flex;flex-wrap:wrap;gap:8px">
      <a class="btn btn--gold" href="/kp-chat/?q=${qChat}">${langStr(lang, '✦ गुरु जी से पूछें →', '✦ Ask Guru Ji →', '✦ Guru Ji Se Puchein →')}</a>
      <a class="btn btn--line" href="/kundli/">${langStr(lang, 'मुफ़्त कुंडली बनाएँ', 'Check My Kundli', 'Apna Nakshatra Check Karein')}</a>
    </div>
  </div>
  <div class="card" style="margin-top:18px">
    <h3 style="margin:0 0 10px">${langStr(lang, 'अन्य नक्षत्र देखें', 'Explore More Nakshatras', 'Baaki Nakshatras Dekhein')}</h3>
    <div class="chip-row">${others}<a class="chip" href="/nakshatra/">→ ${langStr(lang, 'सभी 27', 'All 27', 'Sabhi 27')}</a></div>
  </div>
  <div class="faq" style="margin-top:18px">${faqs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
</div>
${ctaBand(lang)}`;

  return page({
    title: langStr(lang, `${n.hi} (${n.en}) नक्षत्र — स्वामी, करियर, विवाह व उपाय`, `${n.en} Nakshatra — Ruling Planet, Career, Marriage & Remedies`, `${n.en} Nakshatra — Planet, Career, Shaadi & Upay`),
    description: `${n.en} Nakshatra (${n.span}), ruled by ${n.planet} (${n.deity}): career paths, marriage traits, health care & ${n.mantra}.`,
    pathKey: `/nakshatra/${n.slug}/`,
    content, lang,
    jsonLd: [breadcrumbLd(items, lang), faqLd(faqs, L.t.inLanguage)]
  });
}

export function sadeSatiRashiPage(L, idx, slug, liveSs, { page, breadcrumbs, breadcrumbLd, ctaBand }) {
  const lang = L.lang;
  const rName = L.rashis[idx].name || slug;
  const enName = L.rashis[idx].en || slug;
  const phaseMap = {
    rising: langStr(lang, 'उदय चरण (सक्रिय) ⚠️', 'Rising Phase (Active) ⚠️', 'Rising Phase (Active) ⚠️'),
    peak: langStr(lang, 'शिखर चरण (अधिक सावधानी) ⚠️', 'Peak Phase (Active) ⚠️', 'Peak Phase (Active) ⚠️'),
    setting: langStr(lang, 'अस्त चरण (समाप्ति की ओर)', 'Setting Phase (Active)', 'Setting Phase (Active)'),
    dhaiya1: langStr(lang, 'लघु ढैया (4वाँ भाव) सक्रिय', 'Small Dhaiya (4th) Active', 'Dhaiya (4th) Active'),
    dhaiya2: langStr(lang, 'लघु ढैया (8वाँ भाव) सक्रिय', 'Small Dhaiya (8th) Active', 'Dhaiya (8th) Active'),
    none: langStr(lang, 'अभी साढ़े साती नहीं ✓', 'Currently Clear (No Sade Sati) ✓', 'Abhi Sade Sati Nahi ✓')
  };
  const statusLabel = phaseMap[liveSs && liveSs.phase] || phaseMap.none;
  const periods = (liveSs && Array.isArray(liveSs.sadeSatis) ? liveSs.sadeSatis : []).slice(0, 3);
  const items = [['/', L.t.homeLabel], ['/sadesati/', langStr(lang, 'साढ़े साती', 'Sade Sati', 'Sade Sati')], [`/sadesati/${slug}/`, rName]];
  const siblingLinks = L.rashis.map((r, i) =>
    `<a class="chip" href="/sadesati/${['mesh','vrishabh','mithun','kark','singh','kanya','tula','vrishchik','dhanu','makar','kumbh','meen'][i]}/">${esc(lang === 'hi' ? r.name : r.en)}</a>`).join('');
  const qChat = encodeURIComponent(langStr(lang, `मेरी राशि ${rName} है — मेरे लिए शनि साढ़े साती / ढैया का प्रभाव और आसान उपाय बताएँ।`, `My Moon sign is ${enName}. Explain how Saturn Sade Sati / Dhaiya affects my career and give simple remedies.`, `Meri rashi ${enName} hai — mere liye Shani Sade Sati / Dhaiya ka asar aur easy upay batayein.`));

  const periodRows = periods.map(p =>
    `<tr><td>${esc(String(p.start || '').slice(0, 10) || '—')}</td><td>${esc(String(p.peakStart || p.peak || '').slice(0, 10) || '—')}</td><td>${esc(String(p.end || '').slice(0, 10) || '—')}</td></tr>`).join('');

  const faqs = [
    [langStr(lang, `${rName} राशि पर 2026–27 में साढ़े साती है क्या?`, `Is ${enName} under Sade Sati in 2026–27?`, `Kya ${enName} rashi par 2026–27 me Sade Sati hai?`),
     `${rName} (${enName}): ${statusLabel}.`],
    [langStr(lang, 'साढ़े साती के आसान ₹0–₹100 उपाय क्या हैं?', 'What are simple low-cost Sade Sati remedies?', 'Sade Sati ke easy ₹0–₹100 upay kya hain?'),
     langStr(lang, 'हर शनिवार शाम पीपल के नीचे सरसों के तेल का दीपक जलाएँ, हनुमान चालीसा का पाठ करें और ज़रूरतमंद की मदद करें।', 'Light a mustard oil lamp under a Peepal tree on Saturday evening, recite Hanuman Chalisa, and stay disciplined & helpful.', 'Har Saturday shaam Peepal ke neeche sarso tel ka diya jalayein, Hanuman Chalisa padhein aur zarooratmand ki madad karein.')]
  ];

  const content = `
<section class="page-head">
  <div class="wrap">
    ${breadcrumbs(items, lang)}
    <span class="eyebrow" style="margin-top:14px">${langStr(lang, 'शनि गोचर 2025–2032+', 'Saturn Transit 2025–2032+', 'Shani Gochar 2025–2032+')}</span>
    <h1>${esc(rName)} (${esc(enName)}) ${langStr(lang, 'शनि साढ़े साती 2026–27 व उपाय', 'Shani Sade Sati 2026–27 & Remedies', 'Shani Sade Sati 2026–27 & Upay')}</h1>
    <p class="lead">${langStr(lang, 'वर्तमान खगोलीय स्थिति:', 'Live Astronomical Status:', 'Live Status:')} <strong>${esc(statusLabel)}</strong></p>
  </div>
</section>
<div class="wrap">
  <div class="card">
    <h2>${langStr(lang, 'साढ़े साती समय-सारणी', 'Sade Sati Timeline', 'Sade Sati Dates')}</h2>
    <div class="table-scroll"><table class="planet-table">
      <thead><tr><th>${langStr(lang, 'शुरुआत (उदय)', 'Start (Rising)', 'Start')}</th><th>${langStr(lang, 'मध्य (शिखर)', 'Peak', 'Peak')}</th><th>${langStr(lang, 'समाप्ति (अस्त)', 'End (Setting)', 'End')}</th></tr></thead>
      <tbody>${periodRows || '<tr><td colspan="3">—</td></tr>'}</tbody>
    </table></div>
    <p class="muted" style="margin:12px 0 0">${langStr(lang, 'साढ़े साती डरने की चीज़ नहीं है — यह मेहनत, अनुशासन और करियर निर्माण का समय होता है।', 'Sade Sati is not a curse — it builds long-term discipline, maturity and durable career foundations.', 'Sade Sati darne ki cheez nahi hai — ye mehnat, discipline aur strong base banane ka time hota hai.')}</p>
  </div>
  <div class="grid grid--2" style="margin-top:18px">
    <div class="card"><h2>🕉️ ${langStr(lang, 'सरल शनिवार उपाय', 'Simple Saturday Remedies', 'Easy Saturday Upay')}</h2>
      <ul>
        <li>${langStr(lang, 'शनिवार शाम पीपल के पेड़ के नीचे सरसों के तेल का दीपक।', 'Mustard oil diya under a Peepal tree on Saturday evening.', 'Saturday shaam Peepal ke neeche sarso tel ka diya.')}</li>
        <li>${langStr(lang, 'हनुमान चालीसा या "ॐ शं शनैश्चराय नमः" (108×)।', 'Hanuman Chalisa or "Om Sham Shanicharaya Namah" (108×).', 'Hanuman Chalisa ya "Om Sham Shanicharaya Namah" (108×).')}</li>
        <li>${langStr(lang, 'मज़दूरों/बुज़ुर्गों का सम्मान व छोटे झूठ-शॉर्टकट से बचाव।', 'Respect elders & workers; avoid shortcuts or careless promises.', 'Buzurgon aur workers ka samman karein; shortcuts se bachein.')}</li>
      </ul>
    </div>
    <div class="card" style="display:grid;align-content:center;gap:10px;border-left:4px solid var(--gold)">
      <h2 style="margin:0">${langStr(lang, 'अपनी सटीक दशा भी जाँचें', 'Check Your Full Birth Chart Too', 'Apni Exact Dasha Check Karein')}</h2>
      <p class="muted" style="margin:0">${langStr(lang, 'केवल राशि से नहीं — जन्म कुंडली की दशा से असली असर पता चलता है।', 'Real impact depends on your active Mahadasha & Saturn house strength.', 'Asli asar aapki active Dasha aur Shani strength se pata chalta hai.')}</p>
      <div style="display:flex;flex-wrap:wrap;gap:8px">
        <a class="btn btn--gold" href="/kp-chat/?q=${qChat}">${langStr(lang, '✦ गुरु जी से पूछें →', '✦ Ask Guru Ji →', '✦ Guru Ji Se Puchein →')}</a>
        <a class="btn btn--line" href="/sadesati/?rashi=${slug}">${langStr(lang, 'पूरा कैलकुलेटर', 'Full Calculator', 'Full Calculator')}</a>
      </div>
    </div>
  </div>
  <div class="card" style="margin-top:18px"><div class="chip-row">${siblingLinks}</div></div>
  <div class="faq" style="margin-top:18px">${faqs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
</div>
${ctaBand(lang)}`;

  return page({
    title: langStr(lang, `${rName} शनि साढ़े साती 2026–27 — तारीख़ें व उपाय`, `${enName} Shani Sade Sati 2026–27 — Dates, Phase & Remedies`, `${enName} Shani Sade Sati 2026–27 — Dates & Upay`),
    description: `${enName} (${rName}) Saturn Sade Sati 2026–27 live phase (${statusLabel}), projected dates 2025–2032+ & simple remedies.`,
    pathKey: `/sadesati/${slug}/`,
    content, lang,
    jsonLd: [breadcrumbLd(items, lang), faqLd(faqs, L.t.inLanguage)]
  });
}

export function mobileTotalPage(L, item, { page, breadcrumbs, breadcrumbLd, ctaBand }) {
  const lang = L.lang;
  const items = [
    ['/', L.t.homeLabel],
    ['/numerology/', langStr(lang, 'अंक ज्योतिष', 'Numerology', 'Numerology')],
    [`/numerology/mobile-number/${item.n}/`, `Total ${item.n} (${item.planet})`]
  ];
  const others = MOBILE_TOTALS.map(m =>
    `<a class="chip" href="/numerology/mobile-number/${m.n}/">Total ${m.n} · ${m.planet}</a>`).join('');

  const faqs = [
    [langStr(lang, `क्या मोबाइल नंबर कुल योग ${item.n} शुभ है?`, `Is Mobile Number Total ${item.n} lucky?`, `Kya Mobile Number Total ${item.n} lucky hai?`),
     `${item.verdict} (${item.planet}). Best for: ${item.bestFor} Friendly Mulanks: ${item.friends}.`],
    [langStr(lang, `नंबर ${item.n} के साथ कौन सी घड़ी शुभ रहती है?`, `Which wrist watch suits Mobile Number ${item.n}?`, `Total ${item.n} ke saath kaunsi watch lucky hai?`),
     `${item.watch}.`]
  ];

  const content = `
<section class="page-head">
  <div class="wrap">
    ${breadcrumbs(items, lang)}
    <span class="eyebrow" style="margin-top:14px">${langStr(lang, 'मोबाइल नंबर अंक ज्योतिष', 'Mobile Number Numerology', 'Mobile Number Numerology')} · ${esc(lang === 'hi' ? item.hiPlanet : item.planet)}</span>
    <h1>${langStr(lang, `मोबाइल नंबर कुल योग ${item.n} (${item.hiPlanet}) — शुभ या अशुभ?`, `Mobile Number Total ${item.n} (${item.planet}) — Lucky or Not?`, `Mobile Number Total ${item.n} (${item.planet}) — Lucky Hai Ya Nahi?`)}</h1>
    <p class="lead"><strong>${esc(item.verdict)}</strong> — ${esc(item.bestFor)}</p>
  </div>
</section>
<div class="wrap">
  <div class="grid grid--2">
    <div class="card"><h2>✓ ${langStr(lang, 'मित्र मूलांक व शुभ जोड़ी', 'Friendly Numbers & Power Pairs', 'Friendly Mulanks & Good Pairs')}</h2>
      <p><strong>${langStr(lang, 'मित्र मूलांक', 'Best for Mulank', 'Best for Mulank')}:</strong> ${esc(item.friends)}</p>
      <p><strong>${langStr(lang, 'शत्रु / सावधानी मूलांक', 'Avoid for Mulank', 'Avoid for Mulank')}:</strong> ${esc(item.enemies)}</p>
      <p><strong>${langStr(lang, 'शुभ अंक जोड़ी', 'Power Digit Pairs', 'Lucky Digit Pairs')}:</strong> ${esc(item.pairs)}</p>
    </div>
    <div class="card"><h2>⌚ ${langStr(lang, 'शुभ घड़ी व सावधानी', 'Matching Watch & Caution', 'Matching Watch & Caution')}</h2>
      <p><strong>${langStr(lang, 'कलाई घड़ी गाइड', 'Best Wrist Watch', 'Best Wrist Watch')}:</strong> ${esc(item.watch)}</p>
      <p class="muted"><strong>${langStr(lang, 'सावधानी', 'Caution', 'Caution')}:</strong> ${esc(item.caution)}</p>
    </div>
  </div>
  <div class="card" style="margin-top:18px;display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;border-left:4px solid var(--gold)">
    <div><strong>${langStr(lang, 'अपना 10-अंकों का मोबाइल नंबर जाँचें', 'Analyze Your 10-Digit Mobile Number', 'Apna 10-Digit Mobile Number Check Karein')}</strong><p class="muted" style="margin:4px 0 0">${langStr(lang, 'अंतिम 4 अंक, जोड़ी और फ्री PNG शेयर कार्ड तुरंत पाएँ।', 'Instant score, digit pair audit & 1080×1350 PNG share card.', 'Exact score, digit pairs & WhatsApp PNG share card turant paayein.')}</p></div>
    <a class="btn btn--gold" href="/numerology/#num-pro-hub">${langStr(lang, '📱 नंबर चेक करें →', '📱 Check My Number →', '📱 Check My Number →')}</a>
  </div>
  <div class="card" style="margin-top:18px"><div class="chip-row">${others}</div></div>
  <div class="faq" style="margin-top:18px">${faqs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
</div>
${ctaBand(lang)}`;

  return page({
    title: langStr(lang, `मोबाइल नंबर योग ${item.n} (${item.hiPlanet}) — लाभ, जोड़ी व उपाय`, `Mobile Number Total ${item.n} (${item.planet}) Meaning, Pairs & Lucky Check`, `Mobile Number Total ${item.n} (${item.planet}) — Lucky or Not?`),
    description: `Mobile number sum ${item.n} (${item.planet}): ${item.verdict}. Best for ${item.bestFor} Friendly Mulanks ${item.friends}, power pairs ${item.pairs}.`,
    pathKey: `/numerology/mobile-number/${item.n}/`,
    content, lang,
    jsonLd: [breadcrumbLd(items, lang), faqLd(faqs, L.t.inLanguage)]
  });
}

export function compatHubPage(L, { page, breadcrumbs, breadcrumbLd, ctaBand }) {
  const lang = L.lang;
  const items = [
    ['/', L.t.homeLabel],
    ['/numerology/', langStr(lang, 'अंक ज्योतिष', 'Numerology', 'Numerology')],
    ['/numerology/compatibility/', langStr(lang, 'मूलांक लव मैच', 'Love Compatibility (1–9)', 'Mulank Love Match (1–9)')]
  ];
  const rows = [];
  for (let a = 1; a <= 9; a++) {
    const chips = [];
    for (let b = 1; b <= 9; b++) {
      const s = mulankPairScore(a, b);
      chips.push(`<a class="chip" href="/numerology/compatibility/${a}-and-${b}/">${a} ♥ ${b} (${s.score}%)</a>`);
    }
    rows.push(`<div class="card"><h3>${langStr(lang, `मूलांक ${a} (${NUM_RULER[a]}) लव व विवाह मैच`, `Mulank ${a} (${NUM_RULER[a]}) Love Matches`, `Mulank ${a} (${NUM_RULER[a]}) Matches`)}</h3><div class="chip-row">${chips.join('')}</div></div>`);
  }
  const content = `
<section class="page-head">
  <div class="wrap">
    ${breadcrumbs(items, lang)}
    <span class="eyebrow" style="margin-top:14px">${langStr(lang, '81 जोड़ियाँ · अंक ज्योतिष', '81 Pairs · Numerology', '81 Pairs · Numerology')}</span>
    <h1>${langStr(lang, 'मूलांक 1 से 9 लव व विवाह अनुकूलता चार्ट', 'Mulank 1–9 Love & Marriage Compatibility Chart', 'Mulank 1–9 Love & Shaadi Compatibility Chart')}</h1>
    <p class="lead">${langStr(lang, 'अपना और पार्टनर का मूलांक चुनें और तुरंत आपसी सामंजस्य, ताकत और सावधानी जानें।', 'Tap your Mulank and your partner’s Mulank to see instant harmony %, strengths and relationship advice.', 'Apna aur partner ka Mulank chunein aur instant harmony % & tips dekhein.')}</p>
  </div>
</section>
<div class="wrap"><div class="grid grid--3">${rows.join('')}</div></div>
${ctaBand(lang)}`;

  return page({
    title: langStr(lang, 'मूलांक 1–9 लव व विवाह मैच (सभी 81 जोड़ियाँ)', 'Mulank 1 to 9 Love & Marriage Compatibility (All 81 Pairs)', 'Mulank 1–9 Love & Shaadi Compatibility (81 Pairs)'),
    description: 'Complete 81-pair Mulank & Life Path love compatibility chart with harmony %, planetary chemistry and marriage guidance.',
    pathKey: '/numerology/compatibility/',
    content, lang,
    jsonLd: [breadcrumbLd(items, lang)]
  });
}

export function compatPairPage(L, a, b, { page, breadcrumbs, breadcrumbLd, ctaBand }) {
  const lang = L.lang;
  const s = mulankPairScore(a, b);
  const tierTxt = {
    best: langStr(lang, 'अत्यंत शुभ जोड़ी ✓', 'Highly Compatible ✓', 'Superb Match ✓'),
    good: langStr(lang, 'अच्छा तालमेल ✓', 'Good Harmony ✓', 'Achhi Tuning ✓'),
    mixed: langStr(lang, 'मिश्रित (समझदारी ज़रूरी)', 'Mixed (Needs Understanding)', 'Mixed (Patience Zaroori)'),
    avoid: langStr(lang, 'चुनौतीपूर्ण (ध्यान रखें)', 'Challenging (Extra Care)', 'Challenging (Dhyan Rakhein)')
  }[s.tier];
  const items = [
    ['/', L.t.homeLabel],
    ['/numerology/', langStr(lang, 'अंक ज्योतिष', 'Numerology', 'Numerology')],
    ['/numerology/compatibility/', langStr(lang, 'लव मैच', 'Compatibility', 'Love Match')],
    [`/numerology/compatibility/${a}-and-${b}/`, `${a} & ${b}`]
  ];
  const related = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(x =>
    `<a class="chip" href="/numerology/compatibility/${a}-and-${x}/">${a} ♥ ${x}</a>`).join('');
  const qChat = encodeURIComponent(langStr(lang, `मेरा मूलांक ${a} और पार्टनर का ${b} है — हमारे प्रेम और विवाह के बारे में स्पष्ट सलाह बताएँ।`, `My Mulank is ${a} and my partner’s is ${b}. Share honest love & marriage guidance for us.`, `Mera Mulank ${a} aur partner ka ${b} hai — hamare love aur shaadi ka future batayein.`));

  const content = `
<section class="page-head">
  <div class="wrap">
    ${breadcrumbs(items, lang)}
    <span class="eyebrow" style="margin-top:14px">${NUM_RULER[a]} ♥ ${NUM_RULER[b]}</span>
    <h1>${langStr(lang, `मूलांक ${a} और मूलांक ${b} लव व विवाह अनुकूलता`, `Mulank ${a} & Mulank ${b} Love & Marriage Compatibility`, `Mulank ${a} aur ${b} Love & Shaadi Match`)}</h1>
    <p class="lead"><strong>${s.score}% — ${esc(tierTxt)}</strong></p>
  </div>
</section>
<div class="wrap">
  <div class="np-score-box is-${s.tier}">
    <div class="np-mini-stats">
      <span><strong>Mulank ${a}:</strong> ${NUM_RULER[a]} (${s.r1})</span>
      <span><strong>Mulank ${b}:</strong> ${NUM_RULER[b]} (${s.r2})</span>
      <span><strong>Score:</strong> ${s.score}%</span>
    </div>
    <p style="margin:6px 0 0">${langStr(lang,
      `मूलांक ${a} (${NUM_RULER[a]}) और ${b} (${NUM_RULER[b]}) के बीच ग्रह संबंध "${tierTxt}" दिखाता है। अंतिम विवाह निर्णय के लिए 36 गुण मिलान और दशा-सप्तम भाव ज़रूर जाँचें।`,
      `The planetary link between ${a} (${NUM_RULER[a]}) and ${b} (${NUM_RULER[b]}) indicates "${tierTxt}". Always cross-check full birth charts (36-Guna Milan + 7th house + Dasha) before major commitments.`,
      `${a} (${NUM_RULER[a]}) aur ${b} (${NUM_RULER[b]}) ka planet match "${tierTxt}" dikhata hai. Final shaadi decision ke liye 36-Guna Milan aur dono charts zaroor check karein.`)}</p>
    <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px">
      <a class="btn btn--gold" href="/milan/">${langStr(lang, '❤️ 36 गुण मिलान करें →', '❤️ Full 36-Guna Milan →', '❤️ 36-Guna Milan Karein →')}</a>
      <a class="btn btn--line" href="/kp-chat/?q=${qChat}">${langStr(lang, '✦ लव पर गुरु जी से पूछें', '✦ Ask Guru Ji About Love', '✦ Love Par Guru Ji Se Puchein')}</a>
    </div>
  </div>
  <div class="card" style="margin-top:18px">
    <h3 style="margin:0 0 10px">${langStr(lang, `मूलांक ${a} की अन्य जोड़ियाँ`, `More Matches for Mulank ${a}`, `Mulank ${a} ki Baaki Matches`)}</h3>
    <div class="chip-row">${related}<a class="chip" href="/numerology/compatibility/">→ All 81</a></div>
  </div>
</div>
${ctaBand(lang)}`;

  return page({
    title: langStr(lang, `मूलांक ${a} और ${b} शादी अनुकूलता (${s.score}%)`, `Mulank ${a} and ${b} Love & Marriage Compatibility (${s.score}%)`, `Mulank ${a} aur ${b} Love & Marriage Match (${s.score}%)`),
    description: `Mulank ${a} (${NUM_RULER[a]}) & Mulank ${b} (${NUM_RULER[b]}) love and marriage compatibility score is ${s.score}% (${tierTxt}). Check 36-Guna Milan & tips.`,
    pathKey: `/numerology/compatibility/${a}-and-${b}/`,
    content, lang,
    jsonLd: [breadcrumbLd(items, lang)]
  });
}

export function tarotPage(L, { page, breadcrumbs, breadcrumbLd, ctaBand }) {
  const lang = L.lang;
  const items = [['/', L.t.homeLabel], ['/tarot/', langStr(lang, 'टैरो कार्ड रीडिंग', '3-Card Tarot Reading', '3-Card Tarot Reading')]];
  const content = `
<section class="page-head">
  <div class="wrap">
    ${breadcrumbs(items, lang)}
    <span class="eyebrow" style="margin-top:14px">${langStr(lang, '22 मेजर आर्काना · 100% मुफ़्त', '22 Major Arcana · Free', '22 Major Arcana · 100% Free')}</span>
    <h1>${langStr(lang, '🃏 3-कार्ड टैरो रीडिंग (अतीत · वर्तमान · भविष्य)', '🃏 Free 3-Card Tarot Reading (Love, Career & Yes/No)', '🃏 3-Card Tarot Reading (Love, Career & Yes/No)')}</h1>
    <p class="lead">${langStr(lang, 'अपने मन में एक प्रश्न सोचें, विषय चुनें और 3 कार्ड निकालें — तुरंत स्पष्ट संकेत और PNG शेयर कार्ड पाएँ।', 'Focus on your question, pick a topic and draw 3 cards for instant Past / Present / Future clarity & a shareable PNG card.', 'Mann me ek sawal sochein, topic chunein aur 3 cards nikalen — turant direction aur PNG share card paayein.')}</p>
  </div>
</section>
<div class="wrap">
  <div class="card">
    <div class="form-grid" style="align-items:end">
      <div class="field">
        <label for="tarot-topic">${langStr(lang, 'आपका विषय चुनें', 'Choose Topic', 'Apna Topic Chunein')}</label>
        <select id="tarot-topic">
          <option value="love">${langStr(lang, '❤️ प्रेम / शादी / रिश्ता', '❤️ Love / Marriage / Ex', '❤️ Love / Shaadi / Ex')}</option>
          <option value="career">${langStr(lang, '💼 करियर / नौकरी / व्यापार', '💼 Career / Job / Business', '💼 Career / Job / Business')}</option>
          <option value="yesno">${langStr(lang, '🔮 हाँ / नहीं मार्गदर्शन', '🔮 General Yes / No Guidance', '🔮 General Yes / No')}</option>
        </select>
      </div>
      <div class="field" style="display:flex;flex-wrap:wrap;gap:10px">
        <button class="btn btn--gold" type="button" id="tarot-draw-btn">✦ ${langStr(lang, '3 कार्ड निकालें', 'Draw 3 Cards', '3 Cards Nikalein')}</button>
        <button class="btn btn--line" type="button" id="tarot-share-btn" hidden>🖼️ ${langStr(lang, 'शेयर कार्ड (PNG)', 'Share Card (PNG)', 'Share Card (PNG)')}</button>
      </div>
    </div>
    <div id="tarot-summary" style="margin-top:16px" hidden></div>
    <div class="tarot-grid" id="tarot-grid"></div>
    <div style="margin-top:16px">
      <a class="btn btn--line" id="tarot-ask-btn" href="/kp-chat/" hidden>✦ ${langStr(lang, 'अपनी कुंडली से मिलाएँ (गुरु जी से पूछें) →', 'Cross-Check With My Kundli (Ask Guru Ji) →', 'Kundli Se Match Karein (Guru Ji) →')}</a>
    </div>
  </div>
</div>
${ctaBand(lang)}`;

  return page({
    title: langStr(lang, 'मुफ़्त 3-कार्ड टैरो कार्ड रीडिंग — लव, करियर व हाँ/नहीं', 'Free 3-Card Tarot Reading — Love, Career & Yes/No', 'Free 3-Card Tarot Reading — Love, Career & Yes/No'),
    description: langStr(lang, 'अतीत, वर्तमान और भविष्य के लिए तुरंत 3-कार्ड टैरो रीडिंग, AI कुंडली मिलान व PNG शेयर कार्ड।', 'Draw 3 Major Arcana Tarot cards for Love, Career & Yes/No guidance with upright/reversed meanings and shareable PNG cards.', 'Instant 3-card Tarot reading for Love, Career & Yes/No + shareable PNG card.'),
    pathKey: '/tarot/',
    content, lang,
    jsonLd: [breadcrumbLd(items, lang)]
  }).replace('<script src="/assets/js/site.js" defer></script>',
    '<script src="/assets/js/share-card.js" defer></script>\n<script src="/assets/js/tarot.js" defer></script>\n<script src="/assets/js/site.js" defer></script>');
}

export function vastuPage(L, { page, breadcrumbs, breadcrumbLd, ctaBand }) {
  const lang = L.lang;
  const items = [['/', L.t.homeLabel], ['/vastu/', langStr(lang, 'वास्तु चेकर', 'Vastu Compass Checker', 'Vastu Checker')]];
  const dirOpts = (def) => ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'].map(d =>
    `<option value="${d}"${d === def ? ' selected' : ''}>${d}</option>`).join('');

  const content = `
<section class="page-head">
  <div class="wrap">
    ${breadcrumbs(items, lang)}
    <span class="eyebrow" style="margin-top:14px">${langStr(lang, 'बिना तोड़-फोड़ वास्तु सुधार', 'Non-Demolition Vastu Remedies', 'Bina Tod-Phod Vastu Upay')}</span>
    <h1>${langStr(lang, '🧭 8-दिशा वास्तु होम व ऑफ़िस चेकर', '🧭 Interactive 8-Direction Vastu Checker', '🧭 8-Direction Vastu Home & Office Checker')}</h1>
    <p class="lead">${langStr(lang, 'अपने घर या ऑफ़िस की मुख्य दिशाएँ चुनें और तुरंत वास्तु स्कोर व आसान ₹0–₹500 उपाय पाएँ।', 'Select the directions of your key rooms to get an instant Vastu score, visual compass map & practical non-demolition fixes.', 'Apne ghar ya office ke rooms ki direction chunein aur instant Vastu score + easy upay paayein.')}</p>
  </div>
</section>
<div class="wrap">
  <div class="card">
    <form id="vastu-form" novalidate>
      <div class="form-grid form-grid--3">
        <div class="field"><label for="vs-entrance">${langStr(lang, 'मुख्य द्वार', 'Main Door', 'Main Door')}</label><select id="vs-entrance">${dirOpts('E')}</select></div>
        <div class="field"><label for="vs-kitchen">${langStr(lang, 'रसोई (Kitchen)', 'Kitchen', 'Kitchen')}</label><select id="vs-kitchen">${dirOpts('SE')}</select></div>
        <div class="field"><label for="vs-bedroom">${langStr(lang, 'मास्टर बेडरूम', 'Master Bedroom', 'Master Bedroom')}</label><select id="vs-bedroom">${dirOpts('SW')}</select></div>
        <div class="field"><label for="vs-pooja">${langStr(lang, 'पूजा स्थान', 'Pooja Room', 'Pooja Room')}</label><select id="vs-pooja">${dirOpts('NE')}</select></div>
        <div class="field"><label for="vs-locker">${langStr(lang, 'तिजोरी / धन', 'Cash / Locker', 'Cash / Locker')}</label><select id="vs-locker">${dirOpts('N')}</select></div>
        <div class="field"><label for="vs-desk">${langStr(lang, 'वर्क / स्टडी डेस्क', 'Work / Study Desk', 'Work / Study Desk')}</label><select id="vs-desk">${dirOpts('E')}</select></div>
        <div class="field"><label for="vs-toilet">${langStr(lang, 'टॉयलेट / बाथरूम', 'Toilet / Bath', 'Toilet / Bath')}</label><select id="vs-toilet">${dirOpts('NW')}</select></div>
      </div>
      <div style="margin-top:16px;display:flex;flex-wrap:wrap;gap:10px">
        <button class="btn btn--gold" type="submit">✦ ${langStr(lang, 'वास्तु स्कोर देखें', 'Check Vastu Score', 'Vastu Score Dekhein')}</button>
        <button class="btn btn--line" type="button" id="vastu-share-btn" hidden>🖼️ ${langStr(lang, 'शेयर कार्ड (PNG)', 'Share Card (PNG)', 'Share Card (PNG)')}</button>
      </div>
    </form>
    <div class="v-compass" id="vastu-compass"></div>
    <div id="vastu-out" style="margin-top:16px" hidden></div>
  </div>
</div>
${ctaBand(lang)}`;

  return page({
    title: langStr(lang, 'मुफ़्त 8-दिशा वास्तु चेकर — स्कोर व बिना तोड़-फोड़ उपाय', 'Free 8-Direction Vastu Checker — Score & Practical Fixes', 'Free 8-Direction Vastu Checker — Score & Easy Upay'),
    description: langStr(lang, 'मुख्य द्वार, किचन, बेडरूम, पूजा, तिजोरी और टॉयलेट की दिशा से तुरंत वास्तु स्कोर व सरल उपाय।', 'Check Vastu score for Main Door, Kitchen, Bedroom, Pooja, Cash Locker, Desk & Toilet with easy non-demolition remedies.', 'Main door, kitchen, bedroom, pooja & locker Vastu check with practical remedies.'),
    pathKey: '/vastu/',
    content, lang,
    jsonLd: [breadcrumbLd(items, lang)]
  }).replace('<script src="/assets/js/site.js" defer></script>',
    '<script src="/assets/js/share-card.js" defer></script>\n<script src="/assets/js/vastu.js" defer></script>\n<script src="/assets/js/site.js" defer></script>');
}
