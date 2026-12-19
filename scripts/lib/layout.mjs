// पेज का साँचा – हेडर, फुटर, SEO, भाषा-स्विचर और साझा खंड (hi / en / hg)
import fs from 'node:fs';
import path from 'node:path';
import { COMMON } from './i18n.mjs';

export const ROOT = path.resolve(import.meta.dirname, '..', '..');

// प्रोडक्शन ओरिजिन: डिफ़ॉल्ट rashigyan.in (डोमेन खरीदने के बाद); Cloudflare Pages जैसे अलग होस्ट पर
// बिल्ड करते समय env से ओवरराइड करें – SITE_URL=https://rashigyan.pages.dev
const SITE_URL = (process.env.SITE_URL || 'https://rashigyan.in').replace(/\/+$/, '');

export const SITE = {
  url: SITE_URL,
  email: process.env.SITE_EMAIL || 'hello@rashigyan.in',
  adsenseClient: '', // उदा. 'ca-pub-1234567890123456'
  adsenseSlots: { top: '', mid: '', bottom: '' },
  affiliate: {
    gemstones: '#', // EarnKaro / Amazon आदि लिंक यहाँ डालें
    rudraksha: '#',
    puja: '#'
  }
};

export const LANGS = ['hi', 'en', 'hg'];
export const LANG_PREFIX = { hi: '', en: '/en', hg: '/hinglish' };
export const LANG_LABEL = { hi: 'हिंदी', en: 'English', hg: 'Hinglish' };

export function pathFor(lang, pathKey) {
  const prefix = LANG_PREFIX[lang] || '';
  if (pathKey === '/' || pathKey === '') return prefix + '/';
  return prefix + pathKey;
}

export const HINDI_MONTHS = ['जनवरी', 'फरवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितम्बर', 'अक्टूबर', 'नवम्बर', 'दिसम्बर'];
export const EN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const MONTHS = { hi: HINDI_MONTHS, en: EN_MONTHS, hg: EN_MONTHS };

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

// lang !== hi के लिए root-absolute internal links (§ prefix जोड़ें
export function localizeLinks(html, lang) {
  if (lang === 'hi') return html;
  const prefix = LANG_PREFIX[lang];
  return html.replace(/(href|src)="\/(?!\/)(?!(?:en|hinglish)\/)([^"]*)"/g, (m, attr, rest) => {
    const first = rest.split('/')[0];
    if (['assets', 'favicon.svg', 'manifest.json', 'robots.txt', 'sitemap.xml', '_headers', '404.html'].includes(first)) return m;
    return `${attr}="${prefix}/${rest}"`;
  });
}

export function adSlot(placement, lang = 'hi', label) {
  const t = COMMON[lang] || COMMON.hi;
  const lbl = label || t.adLabel;
  if (!SITE.adsenseClient) {
    return `<!-- AdSense स्थान (${placement}): SITE.adsenseClient भरने पर यहाँ विज्ञापन दिखेगा -->
<div class="ad-slot ad-slot--${placement}"><span>${lbl}</span></div>`;
  }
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
  const fullTitle = title === t.brand ? `${t.brand} – ${t.tagline}` : `${title} | ${t.brand}`;
  const canonical = SITE.url.replace(/\/$/, '') + pathName;
  const base = SITE.url.replace(/\/$/, '');
  const css = fs.readFileSync(path.join(ROOT, 'assets/css/fonts.css'), 'utf8') + '\n' + fs.readFileSync(path.join(ROOT, 'assets/css/style.css'), 'utf8');

  const navHtml = t.nav.map(([href, label]) =>
    `<a href="${prefix}${href}" class="${pathKey.startsWith(href) ? 'is-active' : ''}">${label}</a>`).join('');

  const switcher = LANGS.map(l => {
    const href = pathFor(l, pathKey);
    const active = l === lang;
    return `<a href="${href}" data-lang-switch="${l}" lang="${COMMON[l].htmlLang}" hreflang="${COMMON[l].htmlLang}"${active ? ' class="is-active" aria-current="true"' : ''}>${LANG_LABEL[l]}</a>`;
  }).join('');

  const footerCols = t.footerCols.map(([heading, links]) =>
    `<div class="footer-col"><h3>${heading}</h3>${links.map(([href, label]) => `<a href="${prefix}${href}">${label}</a>`).join('')}</div>`).join('');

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

  const hreflangs = LANGS.map(l =>
    `<link rel="alternate" hreflang="${COMMON[l].htmlLang}" href="${base}${pathFor(l, pathKey)}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${base}${pathFor('hi', pathKey)}">`;

  return `<!DOCTYPE html>
<html lang="${t.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${fullTitle}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${canonical}">
${hreflangs}
${noindex ? '<meta name="robots" content="noindex, follow">' : '<meta name="robots" content="index, follow, max-image-preview:large">'}
<meta name="theme-color" content="#0b0d2a">
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="${t.brand}">
<meta property="og:title" content="${fullTitle}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${canonical}">
<meta property="og:locale" content="${lang === 'en' ? 'en_IN' : 'hi_IN'}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${fullTitle}">
<meta name="twitter:description" content="${description}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="manifest" href="/manifest.json">
<link rel="preload" href="/assets/fonts/55xyezN7P8T4e0_CfIJrwdodg9HoYw0i-M9vTuMPXm4I3X_o.woff2" as="font" type="font/woff2" crossorigin>
${extraHead}
<style>
${css}
</style>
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
    <div class="lang-switch" role="group" aria-label="${t.langAria}">${switcher}</div>
    <button class="nav-toggle" type="button" aria-controls="site-nav" aria-expanded="false" aria-label="Menu">
      <span></span><span></span><span></span>
    </button>
  </div>
</header>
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
    <a class="btn btn--gold" href="${prefix}/kundli/">${t.ctaBtn}</a>
  </div>
</section>`;
}

export function fmt(str, vars) {
  return String(str).replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m));
}
