# राशिज्ञान (RashiGyan)

हिन्दी ज्योतिष वेबसाइट – दैनिक राशिफल, मुफ़्त कुंडली कैलकुलेटर, 27 नक्षत्र, रत्न, रुद्राक्ष और पूजा गाइड।

## तकनीक
- 100% स्टैटिक HTML/CSS/JS – कोई सर्वर नहीं चाहिए (Cloudflare Pages / GitHub Pages / Netlify पर मुफ़्त होस्ट)
- `scripts/build.mjs` – साइट जनरेटर (होम, 12 राशिफल पेज, कुंडली, नक्षत्र, रत्न, रुद्राक्ष, पूजा, लीगल पेज, sitemap, robots)
- `assets/js/astro.js` – सूर्य/चन्द्र/लग्न + 9 ग्रह + विंशोत्तरी दशा + मंगल दोष की ब्राउज़र-आधारित गणना (लाहिड़ी अयनांश)
- दैनिक राशिफल: तारीख़-आधारित deterministic पूल; पेज पर बेक किया हुआ + `site.js` ब्राउज़र में आज की तारीख़ से अपडेट करता है

## बिल्ड
```bash
node scripts/build.mjs            # → dist/
BASE_PATH=/rashigyan node scripts/build.mjs   # सबपाथ प्रीव्यू (GitHub Pages)
```
हर दिन (या हर बिल्ड पर) चलाने से राशिफल की तारीख़ व पंचांग ताज़ा रहते हैं। रोज़ाना ऑटो-रिबिल्ड के लिए `.github/workflows/daily.yml` देखें।

## मॉनिटाइज़ेशन कॉन्फ़िग (`scripts/lib/layout.mjs` → `SITE`)
- `adsenseClient`: `ca-pub-...` भरते ही सभी पेजों पर AdSense यूनिट सक्रिय
- `adsenseSlots`: `top`, `mid`, `bottom` के slot ID
- `affiliate.gemstones / rudraksha / puja`: EarnKaro / Amazon आदि साझेदार लिंक (`#` रहने पर कार्ड "जल्द उपलब्ध" दिखाते हैं)

## लाइव
- प्रीव्यू: https://thedheerajpatel.github.io/rashigyan/
- प्रोडक्शन डोमेन (खरीदना बाकी): rashigyan.in (config में `SITE.url` बदलें)
