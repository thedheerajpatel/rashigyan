# राशिज्ञान (RashiGyan)

बहुभाषी ज्योतिष वेबसाइट – हिन्दी (डिफ़ॉल्ट), English और Hinglish में दैनिक राशिफल, मुफ़्त कुंडली कैलकुलेटर, पंचांग, कुंडली मिलान (36 गुण), साढ़े साती कैलकुलेटर, अंक ज्योतिष, KP ज्योतिष (कृष्णमूर्ति पद्धति), 27 नक्षत्र, रत्न, रुद्राक्ष और पूजा गाइड।

## भाषाएँ व URL
| भाषा | `lang` | पाथ | उदाहरण |
|---|---|---|---|
| हिन्दी (डिफ़ॉल्ट) | `hi` | `/` | `/rashifal/mesh/`, `/kundli/` |
| English | `en` | `/en/` | `/en/rashifal/mesh/`, `/en/kundli/` |
| Hinglish | `hi-Latn` | `/hinglish/` | `/hinglish/rashifal/mesh/`, `/hinglish/kundli/` |

- हेडर के भाषा स्विचर (`हिंदी | English | Hinglish`) से हर पेज का समान पेज दूसरी भाषा में खुलता है; `hreflang` + `x-default` सेट हैं।
- अनुवाद: `scripts/lib/i18n.mjs`, `scripts/lib/data-intl.mjs`, `scripts/lib/pools-intl.mjs`, `scripts/lib/pages-intl.mjs` (हिन्दी पेज-कॉपी `scripts/lib/pages-hi.mjs`), क्लाइंट स्ट्रिंग्स `assets/js/kundli-i18n.js`।

## तकनीक
- 100% स्टैटिक HTML/CSS/JS – कोई सर्वर नहीं चाहिए (Cloudflare Pages / GitHub Pages / Netlify पर मुफ़्त होस्ट)
- `scripts/build.mjs` – साइट जनरेटर (तीनों भाषाओं में होम, 12 राशिफल पेज, कुंडली, पंचांग, मिलान, साढ़े साती, अंक ज्योतिष, KP ज्योतिष, नक्षत्र, रत्न, रुद्राक्ष, पूजा, लीगल पेज, sitemap, robots)
- `assets/js/astro.js` – सूर्य/चन्द्र (Meeus)/लग्न + 9 ग्रह (क्षोभ सहित) + विंशोत्तरी दशा + मंगल दोष की ब्राउज़र-आधारित गणना (लाहिड़ी अयनांश)
- `assets/js/jyotish.js` – पंचांग (सूर्योदय-सूर्यास्त, तिथि, नक्षत्र, योग, करण, राहु काल, अभिजित, चौघड़िया), अष्टकूट 36 गुण मिलान, शनि गोचर से साढ़े साती/ढैया, अंक ज्योतिष (मूलांक/भाग्यांक/नामांक), KP पद्धति (KP अयनांश = लाहिड़ी − 5°48′40″, नक्षत्र-उप-उप स्वामी, प्लैसिडस भाव कस्प, रूलिंग प्लैनेट्स, भाव-सूचक, 249 होररी तालिका) – ब्राउज़र व Node दोनों में
- नए टूल पेज (`/panchang/`, `/milan/`, `/sadesati/`, `/numerology/`, `/kp/`): `assets/js/tools-common.js` + `tools-i18n.js` + हर पेज की स्क्रिप्ट; सारी गणना क्लाइंट-साइड, कोई डेटा सर्वर पर नहीं
- दैनिक राशिफल: तारीख़-आधारित deterministic पूल; पेज पर बेक किया हुआ + `site.js` ब्राउज़र में आज की तारीख़ से अपडेट करता है
- होम UX: 12 राशियों का क्लिक करने योग्य चक्र, सूर्योदय/सूर्यास्त/राहु काल सहित "आज का पंचांग" कार्ड, स्कोर + आज के सार वाले राशि कार्ड, 6 टूल + 4 गाइड सेक्शन, और मोबाइल पर नीचे तीन-बटन डॉक (राशिफल · कुंडली · पंचांग)
- राशिफल पेज/हब पर WhatsApp शेयर + "लिंक कॉपी" (कोई ट्रैकिंग नहीं); `assets/og-image.png` / `og-image-en.png` / `og-image-hinglish.png` मौजूद होने पर हर पेज में उसकी भाषा की `og:image` / `twitter:image` अपने-आप जुड़ जाती है

## बिल्ड व टेस्ट
```bash
node scripts/build.mjs            # → dist/ (90 पेज, 3 भाषाएँ)
BASE_PATH=/rashigyan node scripts/build.mjs   # सबपाथ प्रीव्यू (GitHub Pages)
node scripts/test.mjs             # बिल्ड + आंतरिक लिंक + भाषा जाँच
node scripts/test-kundli.mjs      # तीनों भाषाओं में कुंडली submit → render फ़्लो
node scripts/test-jyotish.mjs     # ज्योतिष इंजन (पंचांग/मिलान/साढ़े साती/अंक/KP) + पाँचों टूल पेजों का DOM-शिम फ़्लो
python3 scripts/og-image.py       # वैकल्पिक: तीनों भाषाओं की OG इमेज (1200×630) – Pillow + pango-view चाहिए
```
हर दिन (या हर बिल्ड पर) चलाने से राशिफल की तारीख़ व पंचांग ताज़ा रहते हैं। रोज़ाना ऑटो-रिबिल्ड के लिए `.github/workflows/daily.yml` देखें।

## मॉनिटाइज़ेशन कॉन्फ़िग (`scripts/lib/layout.mjs` → `SITE`)
- `adsenseClient`: `ca-pub-...` भरते ही सभी पेजों पर AdSense यूनिट सक्रिय
- `adsenseSlots`: `top`, `mid`, `bottom` के slot ID
- `affiliate.gemstones / rudraksha / puja`: EarnKaro / Amazon आदि साझेदार लिंक (`#` रहने पर कार्ड "जल्द उपलब्ध" दिखाते हैं)

## लाइव
- **प्रोडक्शन (Cloudflare Pages, ऑटो-डिप्लॉय `main` पर):** https://rashigyan.pages.dev · [/en/](https://rashigyan.pages.dev/en/) · [/hinglish/](https://rashigyan.pages.dev/hinglish/)
- GitHub Pages प्रीव्यू (वैकल्पिक): https://thedheerajpatel.github.io/rashigyan/ · [/en/](https://thedheerajpatel.github.io/rashigyan/en/) · [/hinglish/](https://thedheerajpatel.github.io/rashigyan/hinglish/)
- कस्टम डोमेन (खरीदना बाकी): `rashigyan.in` — डोमेन मिलने पर Cloudflare Pages प्रोजेक्ट `rashigyan` में Custom domain जोड़ें और `SITE_URL` env var हटाएँ/`https://rashigyan.in` करें (डिफ़ॉल्ट वही है)। बिल्ड सेटिंग: command `node scripts/build.mjs`, output `dist`।

### Cloudflare Pages
- प्रोजेक्ट: `rashigyan` (GitHub `thedheerajpatel/rashigyan`, branch `main` से जुड़ा — हर push पर ऑटो बिल्ड/डिप्लॉय)
- Build command: `node scripts/build.mjs` · Output directory: `dist` · Root: `/`
- Env var: `SITE_URL=https://rashigyan.pages.dev` (कस्टम डोमेन आने पर बदलें; canonical, hreflang, sitemap, robots इसी से बनते हैं)
- रोज़ाना रिबिल्ड: `.github/workflows/daily.yml` → Cloudflare deploy hook (repo secret `CLOUDFLARE_DEPLOY_HOOK`) + GitHub Pages preview dispatch
- GitHub Actions का `pages.yml` भी `SITE_URL` repo variable (fallback `https://rashigyan.pages.dev`) से बिल्ड/टेस्ट करता है
- स्थानीय रूप से जाँच: `SITE_URL=https://rashigyan.pages.dev node scripts/build.mjs && SITE_URL=https://rashigyan.pages.dev node scripts/test.mjs` (फिर सामान्य `node scripts/build.mjs` से `dist/` वापस डिफ़ॉल्ट पर)
