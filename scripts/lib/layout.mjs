// पेज का साँचा – हेडर, फुटर, SEO, भाषा-स्विचर और साझा खंड (hi / en / hg)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { COMMON, REGIONAL } from './i18n.mjs';

export const ROOT = path.resolve(import.meta.dirname, '..', '..');

let _cachedCssMeta = null;
function getCssBundle() {
  if (_cachedCssMeta) return _cachedCssMeta;
  const raw = fs.readFileSync(path.join(ROOT, 'assets/css/fonts.css'), 'utf8') + '\n' +
    fs.readFileSync(path.join(ROOT, 'assets/css/style.css'), 'utf8') + '\n' +
    fs.readFileSync(path.join(ROOT, 'assets/css/v6-theme.css'), 'utf8');
  const min = raw
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};:,>~])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim();
  const hash = crypto.createHash('sha256').update(min).digest('hex').slice(0, 8);
  const outDir = path.join(ROOT, 'dist/assets/css');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'bundle.css'), min, 'utf8');
  _cachedCssMeta = { href: `/assets/css/bundle.css?v=${hash}`, hash };
  return _cachedCssMeta;
}

// प्रोडक्शन ओरिजिन: डिफ़ॉल्ट dheerajastroguru.pages.dev (कस्टम डोमेन आने पर env से ओवरराइड करें – SITE_URL=https://dheerajastroguru.com)
const SITE_URL = (process.env.SITE_URL || 'https://dheerajastroguru.pages.dev').replace(/\/+$/, '');

export const SITE = {
  url: SITE_URL,
  email: process.env.SITE_EMAIL || 'hello@dheerajastroguru.com',
  adsenseClient: '', // उदा. 'ca-pub-1234567890123456'
  adsenseSlots: { top: '', mid: '', bottom: '' },
  affiliate: {
    gemstones: '#', // EarnKaro / Amazon आदि लिंक यहाँ डालें
    rudraksha: '#',
    puja: '#'
  }
};

export const LANGS = ['en', 'hg', 'hi', 'or'];
export const ALL_LANGS = ['en', 'hg', 'hi', 'or'];
export const LANG_PREFIX = { en: '', hg: '/hinglish', hi: '/hi', or: '/or' };
export const LANG_LABEL = { en: 'English', hg: 'Hinglish', hi: 'हिन्दी', or: 'ଓଡ଼ିଆ' };
export const REGIONAL_PATHS = [];

const SHELL_I18N = {
  en: { ws: 'Workspace', home: 'Home', chat: 'AI Guru Chat', kp: 'KP Studio', charts: 'Charts & Systems', kundli: 'Kundli', milan: 'Milan (36)', panchang: 'Panchang', sadesati: 'Sade Sati', tools: 'Guidance Tools', num: 'Numerology', tarot: 'Tarot (3-Card)', vastu: 'Vastu', rashi: 'Rashifal', nak: '27 Nakshatra', search: 'Search', famTitle: 'Switch Profile (Family / Client)', famNote: 'Saved locally in this browser. Chart data is sent to our AI server only when you ask a question after consenting.', addChart: '+ Add Birth Chart', noTime: 'No Birth Time? Ask BNN', chatShort: 'Ask AI', kpShort: 'KP Pro', langModal: 'Select Language' },
  hg: { ws: 'Workspace', home: 'Home', chat: 'AI Guru Chat', kp: 'KP Studio', charts: 'Charts & Systems', kundli: 'Kundli', milan: 'Milan (36)', panchang: 'Panchang', sadesati: 'Sade Sati', tools: 'Guidance Tools', num: 'Numerology', tarot: 'Tarot (3-Card)', vastu: 'Vastu', rashi: 'Rashifal', nak: '27 Nakshatra', search: 'Search', famTitle: 'Profile Badlein (Family / Client)', famNote: 'Ye data sirf aapke browser me save rehta hai. Consent ke baad hi AI server ko bheja jata hai.', addChart: '+ Birth Chart Jodein', noTime: 'Time Nahi? BNN Puchein', chatShort: 'Ask AI', kpShort: 'KP Pro', langModal: 'Bhasha Chunein' },
  hi: { ws: 'कार्यक्षेत्र', home: 'होम', chat: 'AI गुरु चैट', kp: 'KP रिपोर्ट', charts: 'कुंडली व प्रणालियाँ', kundli: 'कुंडली', milan: 'मिलान (36)', panchang: 'पंचांग', sadesati: 'साढ़े साती', tools: 'अन्य टूल', num: 'अंक ज्योतिष', tarot: 'टैरो (3-कार्ड)', vastu: 'वास्तु', rashi: 'राशिफल', nak: '27 नक्षत्र', search: 'खोजें', famTitle: 'प्रोफाइल बदलें (परिवार / क्लाइंट)', famNote: 'यह विवरण आपके ब्राउज़र में सहेजा जाता है। सहमति के बाद ही AI सर्वर को भेजा जाता है।', addChart: '+ जन्म कुंडली जोड़ें', noTime: 'समय नहीं? BNN पूछें', chatShort: 'AI पूछें', kpShort: 'KP प्रो', langModal: 'भाषा चुनें' },
  or: { ws: 'କାର୍ଯ୍ୟକ୍ଷେତ୍ର', home: 'ହୋମ୍', chat: 'AI ଗୁରୁ ଚାଟ୍', kp: 'KP ରିପୋର୍ଟ', charts: 'କୁଣ୍ଡଳୀ ଓ ପ୍ରଣାଳୀ', kundli: 'କୁଣ୍ଡଳୀ', milan: 'ମିଳନ (36)', panchang: 'ପଞ୍ଚାଙ୍ଗ', sadesati: 'ସାଢ଼େ ସାତୀ', tools: 'ଅନ୍ୟ ଟୁଲ୍', num: 'ଅଙ୍କ ଜ୍ୟୋତିଷ', tarot: 'ଟ୍ୟାରୋ', vastu: 'ବାସ୍ତୁ', rashi: 'ରାଶିଫଳ', nak: '27 ନକ୍ଷତ୍ର', search: 'ଖୋଜନ୍ତୁ', famTitle: 'ପ୍ରୋଫାଇଲ୍ ବଦଳାନ୍ତୁ', famNote: 'ଏହି ତଥ୍ୟ ଆପଣଙ୍କ ବ୍ରାଉଜରରେ ସଂରକ୍ଷିତ ରହେ। ସମ୍ମତି ପରେ ହିଁ AI ସର୍ଭରକୁ ପଠାଯାଏ।', addChart: '+ ଜନ୍ମ କୁଣ୍ଡଳୀ ଯୋଡ଼ନ୍ତୁ', noTime: 'ସମୟ ନାହିଁ? BNN ପଚାରନ୍ତୁ', chatShort: 'AI ପଚାରନ୍ତୁ', kpShort: 'KP ପ୍ରୋ', langModal: 'ଭାଷା ବାଛନ୍ତୁ' }
};

export function availableLangs() {
  return LANGS;
}

export function pathFor(lang, pathKey) {
  const prefix = LANG_PREFIX[lang] || '';
  if (pathKey === '/' || pathKey === '') return prefix + '/';
  return prefix + pathKey;
}

export const HINDI_MONTHS = ['जनवरी', 'फरवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितम्बर', 'अक्टूबर', 'नवम्बर', 'दिसम्बर'];
export const OR_MONTHS = ['ଜାନୁଆରୀ', 'ଫେବୃଆରୀ', 'ମାର୍ଚ୍ଚ', 'ଅପ୍ରେଲ', 'ମଇ', 'ଜୁନ', 'ଜୁଲାଇ', 'ଅଗଷ୍ଟ', 'ସେପ୍ଟେମ୍ବର', 'ଅକ୍ଟୋବର', 'ନଭେମ୍ବର', 'ଡିସେମ୍ବର'];
export const EN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const MONTHS = { hi: HINDI_MONTHS, or: OR_MONTHS, en: EN_MONTHS, hg: EN_MONTHS };

export function dateFor(lang, date) {
  const m = MONTHS[lang] || HINDI_MONTHS;
  return `${date.getDate()} ${m[date.getMonth()]} ${date.getFullYear()}`;
}

export function isoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function logoMark() {
  return `<svg viewBox="0 0 40 40" aria-hidden="true" class="logo-mark">
    <circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".55"/>
    <circle cx="20" cy="20" r="13" fill="none" stroke="currentColor" stroke-width=".8" opacity=".35"/>
    <circle cx="20" cy="20" r="3.2" fill="currentColor"/>
    ${Array.from({ length: 12 }, (_, i) => {
      const a = (i * 30) * Math.PI / 180;
      const x1 = 20 + Math.cos(a) * 13, y1 = 20 + Math.sin(a) * 13;
      const x2 = 20 + Math.cos(a) * 17.5, y2 = 20 + Math.sin(a) * 17.5;
      return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="currentColor" stroke-width="1" opacity=".7"/>`;
    }).join('')}
  </svg>`;
}

// lang के अनुसार /hinglish, /hi या /or प्रीफ़िक्स जोड़ें (English root / पर रहता है)
export function localizeLinks(html, lang) {
  const prefix = LANG_PREFIX[lang] || '';
  if (!prefix) return html;
  return html.replace(/(href|src)="\/(?!\/)(?!hinglish\/|hi\/|or\/)([^"]*)"/g, (m, attr, rest) => {
    const first = rest.split('/')[0];
    if (['assets', 'favicon.svg', 'manifest.json', 'robots.txt', 'sitemap.xml', '_headers', '_redirects', '404.html'].includes(first)) return m;
    return `${attr}="${prefix}/${rest}"`;
  });
}

export function adSlot(placement, lang = 'hi', label) {
  if (!SITE.adsenseClient) return '';
  const t = COMMON[lang] || COMMON.hi;
  const lbl = label || t.adLabel;
  return `<div class="ad-slot ad-slot--${placement}">
  <span class="ad-label">${lbl}</span>
  <ins class="adsbygoogle" style="display:block" data-ad-client="${SITE.adsenseClient}" data-ad-slot="${SITE.adsenseSlots[placement] || ''}" data-ad-format="auto" data-full-width-responsive="true"></ins>
  <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>
</div>`;
}

export function affiliateCard(kind, title, text, price, lang = 'hi') {
  const t = COMMON[lang] || COMMON.hi;
  const href = SITE.affiliate[kind] || '#';
  const disabled = href === '#';
  return `<a class="product-card${disabled ? ' product-card--soon' : ''}" href="${href}" ${disabled ? 'aria-disabled="true" onclick="return false"' : 'rel="sponsored nofollow noopener" target="_blank"'}>
    <span class="product-card__tag">${t.tags[kind] || kind}</span>
    <strong>${title}</strong>
    <span class="product-card__text">${text}</span>
    <span class="product-card__foot">${price ? `<span class="product-card__price">${price}</span>` : ''}<span class="product-card__cta">${disabled ? t.soon : t.see}</span></span>
  </a>`;
}

export function stars(pct) {
  const filled = Math.round(pct / 20);
  return `<span class="stars" aria-hidden="true">${'★'.repeat(filled)}<span class="stars__off">${'★'.repeat(5 - filled)}</span></span>`;
}

export function page(opts) {
  const {
    title, description, pathKey = '/', content, bodyClass = '',
    jsonLd = [], noindex = false, ogType = 'website', extraHead = '', lang = 'hi', isHome = false
  } = opts;
  const t = COMMON[lang] || COMMON.hi;
  const prefix = LANG_PREFIX[lang] || '';
  const pathName = pathFor(lang, pathKey);
  const hasBrand = title === t.brand || title.startsWith(`${t.brand} –`) || title.startsWith(`${t.brand} —`) || title.startsWith(`${t.brand} |`);
  const fullTitleBase = title === t.brand ? `${t.brand} – ${t.tagline}` : (hasBrand ? title : `${title} | ${t.brand}`);
  const fullTitle = (lang === 'hg' && title !== t.brand && !/Hinglish|Jawaab|Shaadi|Kaise|Aaj|Bata|Kundli Milan.*Match/i.test(title) && ['Disclaimer', 'Privacy Policy', 'Terms & Conditions', 'Dheeraj Astro Guru – Personal AI Astrologer Chat (Vedic, KP, Nadi, BNN)', 'Kundli Milan – 36 Guna Ashtakoot Guna Milan Calculator', 'Free 3-Card Tarot Reading — Love, Career & Yes/No'].includes(title))
    ? (hasBrand ? `${title} (Hinglish)` : `${title} (Hinglish) | ${t.brand}`)
    : fullTitleBase;
  const rawDesc = String(description || '');
  const descTag = { hg: ' (Hinglish)', hi: ' (हिन्दी)', or: ' (ଓଡ଼ିଆ)' }[lang] || '';
  const hasIndic = /[\u0900-\u097F\u0B00-\u0B7F]/.test(rawDesc);
  const safeDesc = (descTag && !hasIndic && !rawDesc.includes(descTag.trim()) && !/\b(Hinglish|Hindi|Odia)\b/i.test(rawDesc))
    ? rawDesc.replace(/\.$/, '') + descTag + '.'
    : (lang === 'hg' && rawDesc.includes('Hinglish') ? rawDesc : (descTag && !hasIndic && !rawDesc.includes(descTag.trim()) ? rawDesc + descTag : rawDesc));
  const canonical = SITE.url.replace(/\/$/, '') + pathName;
  const base = SITE.url.replace(/\/$/, '');
  // भाषा-अनुसार OG इमेज (न मिले तो डिफ़ॉल्ट हिन्दी वाली)
  const ogNames = lang === 'en'
    ? ['og-image-en.png', 'og-image.png']
    : lang === 'hg'
      ? ['og-image-hinglish.png', 'og-image.png']
      : ['og-image.png'];
  const ogFile = ogNames.map(f => path.join(ROOT, 'assets', f)).find(f => fs.existsSync(f)) || '';
  const ogImage = ogFile ? `${base}/assets/${path.basename(ogFile)}` : '';
  const cssBundle = getCssBundle();

  const navHtml = t.nav.map(([href, label]) =>
    `<a href="${pathFor(lang, href)}" class="${(href === '/' ? pathKey === '/' : pathKey.startsWith(href)) ? 'is-active' : ''}">${label}</a>`).join('');

  const switcher = ALL_LANGS.map(l => {
    const href = pathFor(l, availableLangs(pathKey).includes(l) ? pathKey : '/');
    const active = l === lang;
    return `<a href="${href}" data-lang-switch="${l}" lang="${COMMON[l].htmlLang}" hreflang="${COMMON[l].htmlLang}"${active ? ' class="is-active" aria-current="true"' : ''}>${LANG_LABEL[l]}</a>`;
  }).join('');

  const footerCols = t.footerCols.map(([heading, links]) =>
    `<div class="footer-col"><h3>${heading}</h3>${links.map(([href, label]) => `<a href="${pathFor(lang, href)}">${label}</a>`).join('')}</div>`).join('');

  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: t.brand,
      url: SITE.url,
      logo: SITE.url + '/favicon.svg',
      email: SITE.email
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: t.brand,
      url: SITE.url + prefix + '/',
      inLanguage: t.inLanguage
    },
    ...jsonLd
  ];

  const hreflangs = availableLangs(pathKey).map(l =>
    `<link rel="alternate" hreflang="${COMMON[l].htmlLang}" href="${base}${pathFor(l, pathKey)}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${base}${pathFor('en', pathKey)}">`;

  const ui = SHELL_I18N[lang] || SHELL_I18N.en;
  const altLocales = ['en_IN', 'hi_IN', 'or_IN'].filter(loc => loc !== t.inLanguage.replace('-', '_'));
  const ogAltTags = altLocales.map(loc => `<meta property="og:locale:alternate" content="${loc}">`).join('\n');
  return `<!DOCTYPE html>
<html lang="${t.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${fullTitle}</title>
<meta name="description" content="${safeDesc}">
<link rel="canonical" href="${canonical}">
${hreflangs}
${noindex ? '<meta name="robots" content="noindex, follow">' : '<meta name="robots" content="index, follow, max-image-preview:large">'}
<meta name="theme-color" content="#faf6f0">
<meta name="color-scheme" content="light dark">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" media="print" onload="this.media='all'">
<noscript><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet"></noscript>
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="${t.brand}">
<meta property="og:title" content="${fullTitle}">
<meta property="og:description" content="${safeDesc}">
<meta property="og:url" content="${canonical}">
${ogImage ? `<meta property="og:image" content="${ogImage}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${t.brand} – ${t.tagline}">
<meta name="twitter:image" content="${ogImage}">\n` : ''}<meta property="og:locale" content="${t.inLanguage.replace('-', '_')}">
${ogAltTags}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${fullTitle}">
<meta name="twitter:description" content="${safeDesc}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/img/icon-192.png">
<link rel="manifest" href="/manifest.json">
<link rel="preload" href="/assets/fonts/iJWKBXyXfDDVXbnBrXyw023e.woff2" as="font" type="font/woff2" crossorigin>
${extraHead}
<script>window.DAG_CONSULT_WA='917978048835';try{var _t=localStorage.getItem('dag_theme');if(_t==='light'||_t==='ivory'||_t==='sapphire')_t='daylight';else if(_t==='dark')_t='obsidian';if(_t!=='daylight'&&_t!=='evening'&&_t!=='obsidian'){_t=(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches)?'obsidian':'daylight';}document.documentElement.setAttribute('data-theme',_t);}catch(e){document.documentElement.setAttribute('data-theme','daylight');}</script>
<link rel="stylesheet" href="${cssBundle.href}">
${ld.map(x => `<script type="application/ld+json">${JSON.stringify(x)}</script>`).join('\n')}
</head>
<body class="${bodyClass}" data-lang="${lang}"${isHome ? ' data-root="1"' : ''}>
<a class="skip-link" href="#main">${t.skip}</a>
<header class="site-header">
  <div class="wrap site-header__inner">
    <a class="brand" href="${prefix}/" aria-label="${t.brand} – home">
      ${logoMark()}
      <span class="brand__text"><strong>${t.brand}</strong><small>${t.tagline}</small></span>
    </a>
    <nav class="nav" id="site-nav" aria-label="${t.navAria}">
      ${navHtml}
    </nav>
    <button type="button" class="cmd-trigger" data-cmd-open aria-label="Quick search (Ctrl+K)" title="Quick search (Ctrl+K)">
      <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <span>${ui.search}</span><kbd>⌘K</kbd>
    </button>
    <div class="theme-swatches" role="group" aria-label="Studio theme">
      <button type="button" class="tsw tsw--daylight" data-set-theme="daylight" aria-label="Warm Daylight theme" title="Warm Daylight"></button>
      <button type="button" class="tsw tsw--evening" data-set-theme="evening" aria-label="Royal Evening theme" title="Royal Evening"></button>
      <button type="button" class="tsw tsw--obsidian" data-set-theme="obsidian" aria-label="Midnight Gold theme" title="Midnight Gold"></button>
    </div>
    <details class="lang-switch" aria-label="${t.langAria}">
      <summary class="lang-switch__btn">${LANG_LABEL[lang]}</summary>
      <div class="lang-switch__menu" role="group" aria-label="${t.langAria}">${switcher}</div>
    </details>
    <button class="nav-toggle" type="button" aria-controls="site-nav" aria-expanded="false" aria-label="${t.menuLabel}">
      <span></span><span></span><span></span>
    </button>
  </div>
</header>
<div class="dag-shell">
<aside class="dag-sidebar" aria-label="Astrology Studio modules">
  <div class="dag-sb__group">
    <span class="dag-sb__hdr">${ui.ws}</span>
    <a class="dag-sb__item${pathKey === '/' ? ' is-active' : ''}" href="${pathFor(lang, '/')}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg><span>${ui.home}</span></a>
    <a class="dag-sb__item${pathKey.startsWith('/kp-chat') ? ' is-active' : ''}" href="${pathFor(lang, '/kp-chat/')}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg><span>${ui.chat}</span><em class="dag-sb__pill">AI</em></a>
    <a class="dag-sb__item${pathKey === '/kp/' ? ' is-active' : ''}" href="${pathFor(lang, '/kp/')}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18"/></svg><span>${ui.kp}</span><em class="dag-sb__pill">PRO</em></a>
  </div>
  <div class="dag-sb__group">
    <span class="dag-sb__hdr">${ui.charts}</span>
    <a class="dag-sb__item${pathKey.startsWith('/kundli') ? ' is-active' : ''}" href="${pathFor(lang, '/kundli/')}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 3l18 18M21 3L3 21"/></svg><span>${ui.kundli}</span></a>
    <a class="dag-sb__item${pathKey.startsWith('/milan') ? ' is-active' : ''}" href="${pathFor(lang, '/milan/')}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z"/></svg><span>${ui.milan}</span></a>
    <a class="dag-sb__item${pathKey.startsWith('/panchang') ? ' is-active' : ''}" href="${pathFor(lang, '/panchang/')}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg><span>${ui.panchang}</span></a>
    <a class="dag-sb__item${pathKey.startsWith('/sadesati') ? ' is-active' : ''}" href="${pathFor(lang, '/sadesati/')}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M2 15c3-2 7-3 10-3s7 1 10 3"/></svg><span>${ui.sadesati}</span></a>
  </div>
  <div class="dag-sb__group">
    <span class="dag-sb__hdr">${ui.tools}</span>
    <a class="dag-sb__item${pathKey.startsWith('/numerology') ? ' is-active' : ''}" href="${pathFor(lang, '/numerology/')}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/></svg><span>${ui.num}</span></a>
    <a class="dag-sb__item${pathKey.startsWith('/tarot') ? ' is-active' : ''}" href="${pathFor(lang, '/tarot/')}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M12 8l1.5 3 3 .5-2.2 2 .6 3-2.9-1.6-2.9 1.6.6-3-2.2-2 3-.5z"/></svg><span>${ui.tarot}</span></a>
    <a class="dag-sb__item${pathKey.startsWith('/vastu') ? ' is-active' : ''}" href="${pathFor(lang, '/vastu/')}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><polygon points="12 2 19 21 12 17 5 21 12 2"/></svg><span>${ui.vastu}</span></a>
    <a class="dag-sb__item${pathKey.startsWith('/rashifal') ? ' is-active' : ''}" href="${pathFor(lang, '/rashifal/')}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M4.9 4.9l2.1 2.1m10 10l2.1 2.1M4.9 19.1L7 17m10-10l2.1-2.1"/></svg><span>${ui.rashi}</span></a>
    <a class="dag-sb__item${pathKey.startsWith('/nakshatra') ? ' is-active' : ''}" href="${pathFor(lang, '/nakshatra/')}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 16.8 5.8 21.3l2.4-7.4L2 9.4h7.6z"/></svg><span>${ui.nak}</span></a>
  </div>
  <div class="dag-sb__foot">
    <span class="dag-sb__dot"></span>
    <div><strong>VSOP87+ELP</strong><small>KP-Newcomb · Offline Math</small></div>
    <button type="button" class="dag-pwa-btn" id="dag-pwa-install" hidden>Install</button>
  </div>
</aside>
<div class="dag-shell__body">
<main id="main">
${localizeLinks(content, lang)}
</main>
<footer class="site-footer">
  <div class="wrap footer-grid">
    <div class="footer-brand">
      <a class="brand brand--footer" href="${prefix}/">
        ${logoMark()}
        <span class="brand__text"><strong>${t.brand}</strong><small>${t.tagline}</small></span>
      </a>
      <p>${t.footerAbout}</p>
    </div>
    ${footerCols}
  </div>
  <div class="wrap footer-bottom">
    <p>© ${new Date().getFullYear()} ${t.brand} · ${t.copyright}</p>
    <p class="footer-note">${t.footerNote}</p>
  </div>
</footer>
</div>
</div>
<dialog class="fam-modal" id="dag-family-modal" aria-label="Family & Client Profiles">
  <div class="fam-box">
    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
      <h3 style="margin:0">${ui.famTitle}</h3>
      <button type="button" class="cmd-close" data-fam-close aria-label="Close">✕</button>
    </div>
    <p class="muted" style="margin:0;font-size:.82rem">${ui.famNote}</p>
    <div class="fam-list" id="dag-fam-list"></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <a class="btn btn--gold btn--sm" href="${pathFor(lang, '/kp/')}">${ui.addChart}</a>
      <a class="btn btn--line btn--sm" href="${pathFor(lang, '/kp-chat/?mode=birth&noTime=1')}">${ui.noTime}</a>
    </div>
  </div>
</dialog>
<dialog class="cmd-modal" id="dag-cmd-modal" aria-label="Quick Command Search">
  <div class="cmd-box">
    <div class="cmd-head">
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input id="dag-cmd-input" type="search" placeholder="Jump to KP Studio, Shadbala, Clients, Rashis, Theme…" autocomplete="off" aria-label="Search modules and saved clients">
      <button type="button" class="cmd-close" data-cmd-close aria-label="Close">Esc</button>
    </div>
    <div class="cmd-results" id="dag-cmd-results" role="listbox"></div>
  </div>
</dialog>
<dialog class="lang-modal" id="dag-lang-modal" aria-labelledby="dag-lang-title">
  <div class="lang-modal__box">
    <span class="eyebrow" style="margin:0 0 6px">${t.brand}</span>
    <h2 id="dag-lang-title">${ui.langModal}</h2>
    <div class="lang-modal__btns">
      ${ALL_LANGS.map(code => `<a class="btn ${code === lang ? 'btn--gold' : 'btn--line'}" href="${pathFor(code, availableLangs(pathKey).includes(code) ? pathKey : '/')}" data-lang-pick="${code}" lang="${COMMON[code].htmlLang}">${LANG_LABEL[code]}</a>`).join('\n      ')}
    </div>
  </div>
</dialog>
${pathKey.startsWith('/kp-chat') ? '' : `<nav class="dag-app-bar" aria-label="Quick mobile navigation">
  <a href="${pathFor(lang, '/')}" class="${pathKey === '/' ? 'is-active' : ''}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg><span>${ui.home}</span></a>
  <a href="${pathFor(lang, '/kp-chat/')}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg><span>${ui.chatShort}</span></a>
  <a href="${pathFor(lang, '/kp/')}" class="${pathKey === '/kp/' ? 'is-active' : ''}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18"/></svg><span>${ui.kpShort}</span></a>
  <a href="${pathFor(lang, '/kundli/')}" class="${pathKey.startsWith('/kundli') ? 'is-active' : ''}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 3l18 18M21 3L3 21"/></svg><span>${ui.kundli}</span></a>
  <button type="button" data-cmd-open aria-label="${ui.search}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><span>${ui.search}</span></button>
</nav>`}
${(pathKey.startsWith('/kp-chat') || isHome) ? '' : `<a class="dag-fab" href="${prefix}/kp-chat/" aria-label="${ui.chat}" title="${ui.chat}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M12 7v2"/><path d="M12 13h.01"/></svg></a>`}
<script src="/assets/js/shared-birth.js" defer></script>
<script src="/assets/js/site.js" defer></script>
</body>
</html>`;
}

export function breadcrumbs(items, lang = 'hi') {
  const prefix = LANG_PREFIX[lang] || '';
  const lis = items.map(([href, label], i) => {
    const isLast = i === items.length - 1;
    const url = href === '/' ? prefix + '/' : prefix + href;
    return `<li>${isLast ? `<span aria-current="page">${label}</span>` : `<a href="${url}">${label}</a>`}</li>`;
  }).join('');
  return `<nav class="crumbs" aria-label="Breadcrumb"><ol>${lis}</ol></nav>`;
}

export function breadcrumbLd(items, lang = 'hi') {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([href, label], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: label,
      item: SITE.url.replace(/\/$/, '') + pathFor(lang, href)
    }))
  };
}

export function ctaBand(lang = 'hi') {
  const t = COMMON[lang] || COMMON.hi;
  const prefix = LANG_PREFIX[lang] || '';
  return `<section class="cta-band">
  <div class="wrap cta-band__inner">
    <div>
      <h2>${t.ctaH2}</h2>
      <p>${t.ctaP}</p>
    </div>
    <a class="btn btn--gold" href="${pathFor(lang, '/kundli/')}">${t.ctaBtn}</a>
  </div>
</section>`;
}

// शेयर बार – WhatsApp (भारत में सबसे आम) + लिंक कॉपी। URL बिल्ड के ओरिजिन से बनता है।
export function shareRow(lang = 'hi', urlPath = '/', title = '') {
  const t = COMMON[lang] || COMMON.hi;
  const s = t.share;
  const url = SITE.url.replace(/\/$/, '') + pathFor(lang, urlPath);
  const text = encodeURIComponent(`${title} | ${t.brand} – ${url}`);
  return `<div class="share-row">
  <span class="share-row__label">${s.label}</span>
  <a class="share-btn share-btn--wa" href="https://wa.me/?text=${text}" target="_blank" rel="noopener noreferrer">
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a9.6 9.6 0 0 0-8.3 14.4L2 22l5.7-1.5A9.6 9.6 0 1 0 12 2Zm0 17.4a7.8 7.8 0 0 1-4-1.1l-.3-.2-3.4.9.9-3.3-.2-.3a7.8 7.8 0 1 1 7 4Z"/><path d="M16.7 14.2c-.3-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.4 6.4 0 0 1-3.2-2.8c-.2-.4.2-.4.6-1.2.1-.2 0-.4 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 2.9 2.9 0 0 0-.9 2.2 5 5 0 0 0 1.1 2.7 11.6 11.6 0 0 0 4.6 4.1 5.3 5.3 0 0 0 3.2.6 2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.2-.3-.3-.6-.4Z"/></svg>
    ${s.whatsapp}
  </a>
  <button class="share-btn" type="button" data-copy-link="${url}" data-copied="${s.copied}">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
    ${s.copy}
  </button>
  <span class="copy-status" data-copy-status role="status" aria-live="polite"></span>
</div>`;
}

export function fmt(str, vars) {
  return String(str).replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m));
}
