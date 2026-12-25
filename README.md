# राशिज्ञान (RashiGyan)

बहुभाषी ज्योतिष वेबसाइट – हिन्दी (डिफ़ॉल्ट), English और Hinglish में दैनिक राशिफल, मुफ़्त कुंडली कैलकुलेटर, पंचांग, कुंडली मिलान (36 गुण), साढ़े साती कैलकुलेटर, अंक ज्योतिष, KP ज्योतिष (कृष्णमूर्ति पद्धति), 27 नक्षत्र, रत्न, रुद्राक्ष और पूजा गाइड।

## भाषाएँ व URL
| भाषा | `lang` | पाथ | उदाहरण |
|---|---|---|---|
| हिन्दी (डिफ़ॉल्ट) | `hi` | `/` | `/rashifal/mesh/`, `/kundli/` |
| English | `en` | `/en/` | `/en/rashifal/mesh/`, `/en/kundli/` |
| Hinglish | `hi-Latn` | `/hinglish/` | `/hinglish/rashifal/mesh/`, `/hinglish/kundli/` |
| ଓଡ଼ିଆ (Odia) | `or` | `/or/` | `/or/`, `/or/kp-chat/` |
| मराठी (Marathi) | `mr` | `/mr/` | `/mr/`, `/mr/kp-chat/` |
| ગુજરાતી (Gujarati) | `gu` | `/gu/` | `/gu/`, `/gu/kp-chat/` |
| বাংলা (Bengali) | `bn` | `/bn/` | `/bn/`, `/bn/kp-chat/` |

- हेडर और first-visit language picker में सात भाषाएँ हैं। हिन्दी / English / Hinglish में सभी पेज हैं; Odia / Marathi / Gujarati / Bengali में अभी native home और AI chat हैं (कुल 488 HTML पेज)।
- Regional chat के forms, errors, suggested questions, planet/sign names और greetings स्थानीय भाषा में हैं। Gemini और Workers AI को उसी भाषा/script में उत्तर देने का निर्देश मिलता है; वास्तविक AI अनुवाद की native-speaker समीक्षा अभी ज़रूरी है।
- Regional speech locale `or-IN` / `mr-IN` / `gu-IN` / `bn-IN` है; recognition और voices की उपलब्धता browser/device पर निर्भर है। Microphone browser permission के बाद केवल same-origin उपयोग के लिए सक्षम है।
- बाकी tools स्पष्ट `English` label के साथ `/en/...` पर खुलते हैं; उनके नकली regional pages/hreflang नहीं बनाए जाते। Unsupported tool से regional language चुनने पर उस भाषा का home खुलता है।
- साझा regional strings/config: `assets/js/regional-i18n.js`; native page copy: `scripts/lib/regional.mjs`; supported regional routes: `REGIONAL_PATHS` in `scripts/lib/layout.mjs`। पूरी तरह अनुवादित tool जोड़ने पर ही इस route list को बढ़ाएँ।
- Local validation: `pnpm build && pnpm test`। Regional tests में route/SEO checks, native digits/city aliases, browser DOM-shim, language-specific history और mocked Gemini/Workers AI दोनों शामिल हैं।
- अनुवाद: `scripts/lib/i18n.mjs`, `scripts/lib/data-intl.mjs`, `scripts/lib/pools-intl.mjs`, `scripts/lib/pages-intl.mjs` (हिन्दी पेज-कॉपी `scripts/lib/pages-hi.mjs`), क्लाइंट स्ट्रिंग्स `assets/js/kundli-i18n.js`।

## तकनीक
- 100% स्टैटिक HTML/CSS/JS – कोई सर्वर नहीं चाहिए (Cloudflare Pages / GitHub Pages / Netlify पर मुफ़्त होस्ट)
- `scripts/build.mjs` – साइट जनरेटर (तीनों भाषाओं में होम, 12 राशिफल पेज, कुंडली, पंचांग, मिलान, साढ़े साती, अंक ज्योतिष, KP ज्योतिष, नक्षत्र, रत्न, रुद्राक्ष, पूजा, लीगल पेज, sitemap, robots)
- `assets/js/astro.js` – सूर्य/चन्द्र (Meeus)/लग्न + 9 ग्रह (क्षोभ सहित) + विंशोत्तरी दशा + मंगल दोष की ब्राउज़र-आधारित गणना (लाहिड़ी अयनांश)
- `assets/js/jyotish.js` – पंचांग (सूर्योदय-सूर्यास्त, तिथि, नक्षत्र, योग, करण, राहु काल, अभिजित, चौघड़िया), अष्टकूट 36 गुण मिलान, शनि गोचर से साढ़े साती/ढैया, अंक ज्योतिष (मूलांक/भाग्यांक/नामांक), KP पद्धति (KP अयनांश = लाहिड़ी से लगभग `0°05′33″` [Newcomb] / `0°05′49″` [classic diff] / `0°06′44″` [Old] कम — `5°48′40″` नहीं, नक्षत्र-उप-उप स्वामी, प्लैसिडस भाव कस्प, रूलिंग प्लैनेट्स, भाव-सूचक, 249 होररी तालिका) – ब्राउज़र व Node दोनों में
- नए टूल पेज (`/panchang/`, `/milan/`, `/sadesati/`, `/numerology/`, `/kp/`): `assets/js/tools-common.js` + `tools-i18n.js` + हर पेज की स्क्रिप्ट; चार्ट गणना क्लाइंट-साइड होती है, जन्म स्थान खोज `/api/places` (Photon/Nominatim/Open-Meteo) को जाती है, और AI चैट/मिलान रिपोर्ट सहमति के बाद ही गणना किए गए चार्ट को Cloudflare Functions → Google Gemini / Workers AI को भेजती हैं।
- दैनिक राशिफल: तारीख़-आधारित deterministic पूल; पेज पर बेक किया हुआ + `site.js` ब्राउज़र में आज की तारीख़ से अपडेट करता है
- होम UX: 12 राशियों का क्लिक करने योग्य चक्र, सूर्योदय/सूर्यास्त/राहु काल सहित "आज का पंचांग" कार्ड, स्कोर + आज के सार वाले राशि कार्ड, 6 टूल + 4 गाइड सेक्शन, और मोबाइल पर नीचे तीन-बटन डॉक (राशिफल · कुंडली · पंचांग)
- राशिफल पेज/हब पर WhatsApp शेयर + "लिंक कॉपी" (कोई ट्रैकिंग नहीं); `assets/og-image.png` / `og-image-en.png` / `og-image-hinglish.png` मौजूद होने पर हर पेज में उसकी भाषा की `og:image` / `twitter:image` अपने-आप जुड़ जाती है

## बिल्ड व टेस्ट
### Calculation reliability
- **Kundli report / PDF:** after creating a chart on `/kp-chat/`, open the dedicated report preview and choose **Print / Save as PDF** (A4). `/kp/` also offers a report handoff. Controls support seven languages; report tables deliberately use consistent English labels for cross-provider verification. Includes birth/UTC/settings, three vector charts, planet/cusp star–sub–sub-sub tables, significators, D9/D10, five active dasha levels, nine Mahadashas and their Bhuktis, plus active-parent Antara/Sookshma/Prana tables. Unknown-time reports withhold time-sensitive sections. This is not an automatic PDF matcher or a full 66-page Vaani clone.
- Report generation/printing is local and excludes AI messages and keys. If Android WebView cannot print, download the self-contained UTF-8 HTML report, open it in a regular browser and use Print → Save as PDF. No private report is deployed. `node scripts/test-report.mjs` covers report snapshots, intervals, escaping, privacy and print/download lifecycle; a native print dialog still needs device-level user confirmation. See `docs/kp-verification-report.md`.
- Calculation-basis panels and private local chart JSON exports are available in all seven chat languages. They expose UTC, coordinates/timezone, numerical positions, selected ayanamsa/nodes, house fallback and exact UTC boundaries of five active dasha levels. These are client-computed diagnostics, not independently verified predictions.
- Ruling Planets and horary now honor the selected ayanamsa; saved charts, chat history and AI links preserve calculation settings. Existing Vimshottari calculations retain the **365.2425-day** year and IST display; these conventions are exposed, not silently changed to force another provider's dates. See `docs/astrology-benchmark-2026-12-23.md` for the primary-source comparison and remaining work.
- Advanced birth-time sensitivity samples seven charts across ±15 minutes, compares relevant cusps/houses, Moon, D9/D10 and active dashas, and sends explicit evidence limits to the AI every turn. This is not rectification, a confidence interval or proven predictive accuracy.
- `node scripts/test-prediction.mjs` verifies sensitivity and the offline holdout evaluator. See `docs/prediction-evaluation.md` for consent, private-data handling, prospective/blinded evaluation and fair baseline comparisons. No real prediction-success percentage is claimed without a genuinely evaluated dataset.
- Birth-place resolution fails closed: select the intended suggestion when multiple cities match. Unknown locations and missing timezones never silently become Varanasi/India.
- Local time uses historical IANA offsets, including DST. Skipped or repeated local times are rejected rather than guessing a UTC instant; historical precision also depends on the browser's timezone database.
- KP birth/horary, quick-start and matching time inputs accept seconds (`HH:MM:SS`). Calculations, saved charts and share links preserve them; existing `HH:MM` inputs use zero seconds. This fixes time truncation, not predictive validity or parity with another astrology application.
- KP-Newcomb uses the date-based epoch/precession convention observed in KP Vaani's public client on 2026-12-23; Old and Straight remain unchanged. This is numerical convention compatibility, not certification, a Swiss Ephemeris integration or copied prediction rules. See `docs/kp-vaani-rea-audit.md` for provenance and limitations. A calculation revision isolates new chat histories from pre-correction chart interpretations.
- Unknown birth time uses noon only as a reference, not a rectified time. Exact houses, Moon/nakshatra and dasha claims are not justified; the chat hides reference-only chart tables.
- AI receives client-computed provenance and uncertainty. Traditional interpretations, numerical scores and remedies are not validated probabilities, guaranteed outcomes or medical/financial/legal advice.
- `node scripts/test-accuracy.mjs` checks 21 saved NASA/JPL Horizons apparent geocentric longitude references (Sun, Moon and five planets at three epochs), with a fixed 0.01° regression threshold. This is a limited reference comparison, not a global error bound or validation of astrology. Fixture metadata records the source/query/frame; routine tests run offline.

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
