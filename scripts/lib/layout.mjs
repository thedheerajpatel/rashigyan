// पेज का साँचा – हेडर, फुटर, SEO और साझा खंड
import fs from 'node:fs';
import path from 'node:path';

export const ROOT = path.resolve(import.meta.dirname, '..', '..');

export const SITE = {
  name: 'राशिज्ञान',
  nameEn: 'RashiGyan',
  tagline: 'ज्योतिष, सरल भाषा में',
  url: 'https://rashigyan.in',
  email: 'hello@rashigyan.in',
  adsenseClient: '', // उदा. 'ca-pub-1234567890123456'
  adsenseSlots: { top: '', mid: '', bottom: '' },
  affiliate: {
    gemstones: '#', // EarnKaro / Amazon आदि लिंक यहाँ डालें
    rudraksha: '#',
    puja: '#'
  }
};

export const HINDI_MONTHS = ['जनवरी', 'फरवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितम्बर', 'अक्टूबर', 'नवम्बर', 'दिसम्बर'];

export function hindiDate(date) {
  return `${date.getDate()} ${HINDI_MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export function isoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const NAV = [
  ['/rashifal/', 'राशिफल'],
  ['/kundli/', 'कुंडली'],
  ['/ratna/', 'रत्न'],
  ['/rudraksha/', 'रुद्राक्ष'],
  ['/puja/', 'पूजा']
];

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

export function adSlot(placement, label = 'विज्ञापन') {
  if (!SITE.adsenseClient) {
    return `<!-- AdSense स्थान (${placement}): ${SITE.adsenseClient ? '' : 'data-ad-client और data-ad-slot भरने पर यहाँ विज्ञापन दिखेगा'} -->
<div class="ad-slot ad-slot--${placement}" aria-hidden="true"><span>${label}</span></div>`;
  }
  return `<div class="ad-slot ad-slot--${placement}">
  <span class="ad-label">${label}</span>
  <ins class="adsbygoogle" style="display:block" data-ad-client="${SITE.adsenseClient}" data-ad-slot="${SITE.adsenseSlots[placement] || ''}" data-ad-format="auto" data-full-width-responsive="true"></ins>
  <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>
</div>`;
}

export function affiliateCard(kind, title, text, price) {
  const href = SITE.affiliate[kind] || '#';
  const disabled = href === '#';
  return `<a class="product-card${disabled ? ' product-card--soon' : ''}" href="${href}" ${disabled ? 'aria-disabled="true" onclick="return false"' : 'rel="sponsored nofollow noopener" target="_blank"'}>
    <span class="product-card__tag">${kind === 'gemstones' ? 'रत्न' : kind === 'rudraksha' ? 'रुद्राक्ष' : 'पूजा'}</span>
    <strong>${title}</strong>
    <span class="product-card__text">${text}</span>
    <span class="product-card__foot">${price ? `<span class="product-card__price">${price}</span>` : ''}<span class="product-card__cta">${disabled ? 'जल्द उपलब्ध' : 'देखें →'}</span></span>
  </a>`;
}

export function stars(pct) {
  const filled = Math.round(pct / 20);
  return `<span class="stars" aria-label="${pct}%">${'★'.repeat(filled)}<span class="stars__off">${'★'.repeat(5 - filled)}</span></span>`;
}

export function page(opts) {
  const {
    title, description, pathName = '/', content, bodyClass = '',
    jsonLd = [], noindex = false, ogType = 'website', extraHead = ''
  } = opts;

  const fullTitle = title === SITE.name ? `${SITE.name} – ${SITE.tagline}` : `${title} | ${SITE.name}`;
  const canonical = SITE.url.replace(/\/$/, '') + (pathName === '/' ? '/' : pathName);
  const css = fs.readFileSync(path.join(ROOT, 'assets/css/style.css'), 'utf8');
  const navHtml = NAV.map(([href, label]) =>
    `<a href="${href}" class="${pathName.startsWith(href) ? 'is-active' : ''}">${label}</a>`).join('');

  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: SITE.name,
      alternateName: SITE.nameEn,
      url: SITE.url,
      logo: SITE.url + '/favicon.svg',
      email: SITE.email
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: SITE.name,
      url: SITE.url,
      inLanguage: 'hi-IN'
    },
    ...jsonLd
  ];

  return `<!DOCTYPE html>
<html lang="hi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${fullTitle}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${canonical}">
${noindex ? '<meta name="robots" content="noindex, follow">' : '<meta name="robots" content="index, follow, max-image-preview:large">'}
<meta name="theme-color" content="#0b0d2a">
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="${SITE.name}">
<meta property="og:title" content="${fullTitle}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${canonical}">
<meta property="og:locale" content="hi_IN">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${fullTitle}">
<meta name="twitter:description" content="${description}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="manifest" href="/manifest.json">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Tiro+Devanagari+Hindi:ital@0;1&family=Mukta:wght@300;400;500;600;700&display=swap" rel="stylesheet">
${extraHead}
<style>
${css}
</style>
${ld.map(x => `<script type="application/ld+json">${JSON.stringify(x)}</script>`).join('\n')}
</head>
<body class="${bodyClass}">
<a class="skip-link" href="#main">मुख्य सामग्री पर जाएँ</a>
<header class="site-header">
  <div class="wrap site-header__inner">
    <a class="brand" href="/" aria-label="${SITE.name} – होम">
      ${logoMark()}
      <span class="brand__text"><strong>${SITE.name}</strong><small>${SITE.tagline}</small></span>
    </a>
    <nav class="nav" id="site-nav" aria-label="मुख्य मेन्यू">
      ${navHtml}
      <a href="/nakshatra/">नक्षत्र</a>
    </nav>
    <button class="nav-toggle" type="button" aria-controls="site-nav" aria-expanded="false" aria-label="मेन्यू खोलें">
      <span></span><span></span><span></span>
    </button>
  </div>
</header>
<main id="main">
${content}
</main>
<footer class="site-footer">
  <div class="wrap footer-grid">
    <div class="footer-brand">
      <a class="brand brand--footer" href="/">
        ${logoMark()}
        <span class="brand__text"><strong>${SITE.name}</strong><small>${SITE.tagline}</small></span>
      </a>
      <p>राशिफल, कुंडली और ज्योतिषीय मार्गदर्शन – सरल हिन्दी में। हमारा उद्देश्य परंपरा को आधुनिक, साफ़ और समझने योग्य रूप में रखना है।</p>
    </div>
    <div class="footer-col">
      <h3>ज्योतिष</h3>
      <a href="/rashifal/">आज का राशिफल</a>
      <a href="/kundli/">कुंडली बनाएँ</a>
      <a href="/nakshatra/">27 नक्षत्र</a>
    </div>
    <div class="footer-col">
      <h3>उपाय</h3>
      <a href="/ratna/">रत्न</a>
      <a href="/rudraksha/">रुद्राक्ष</a>
      <a href="/puja/">पूजा</a>
    </div>
    <div class="footer-col">
      <h3>जानकारी</h3>
      <a href="/about/">हमारे बारे में</a>
      <a href="/contact/">संपर्क</a>
      <a href="/privacy-policy/">गोपनीयता नीति</a>
      <a href="/terms/">नियम</a>
      <a href="/disclaimer/">अस्वीकरण</a>
    </div>
  </div>
  <div class="wrap footer-bottom">
    <p>© ${new Date().getFullYear()} ${SITE.name} · सभी अधिकार सुरक्षित</p>
    <p class="footer-note">ज्योतिषीय जानकारी मार्गदर्शन के लिए है, चिकित्सा या कानूनी सलाह नहीं।</p>
  </div>
</footer>
<script src="/assets/js/site.js" defer></script>
</body>
</html>`;
}

export function breadcrumbs(items) {
  const lis = items.map(([href, label], i) => {
    const isLast = i === items.length - 1;
    return `<li>${isLast ? `<span aria-current="page">${label}</span>` : `<a href="${href}">${label}</a>`}</li>`;
  }).join('');
  return `<nav class="crumbs" aria-label="ब्रेडक्रम्ब"><ol>${lis}</ol></nav>`;
}

export function breadcrumbLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([href, label], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: label,
      item: SITE.url.replace(/\/$/, '') + (href || '/')
    }))
  };
}

export function ctaBand() {
  return `<section class="cta-band">
  <div class="wrap cta-band__inner">
    <div>
      <h2>अपनी कुंडली से शुरुआत करें</h2>
      <p>जन्म तिथि, समय और स्थान भरें – राशि, नक्षत्र, लग्न और तिथि की तुरंत जानकारी पाएँ। पूरी रिपोर्ट हिन्दी में।</p>
    </div>
    <a class="btn btn--gold" href="/kundli/">मुफ़्त कुंडली बनाएँ</a>
  </div>
</section>`;
}
