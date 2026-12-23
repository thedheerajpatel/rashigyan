(function (root, factory) {
  var translations = factory();
  if (typeof module === 'object' && module.exports) module.exports = translations;
  if (root && root.document) root.CHART_AUDIT_I18N = translations;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  return {
    hi: {
      title: 'गणना का आधार व सीमाएँ', export: 'चार्ट JSON डाउनलोड',
      note: 'जन्म विवरण और UTC जाँचें। ग्रह-गणना की सटीकता भविष्यवाणी की सफलता का प्रमाण नहीं है। दशा प्रदर्शन IST में है; JSON में सटीक UTC सीमाएँ हैं।',
      privacy: 'डाउनलोड में जन्म विवरण होते हैं; इसे निजी रखें। डाउनलोड के लिए कोई सर्वर अनुरोध नहीं होता।',
      error: 'इस ब्राउज़र में डाउनलोड उपलब्ध नहीं है।',
      labels: ['UTC क्षण', 'समय क्षेत्र / ऑफसेट', 'अक्षांश / देशांतर', 'एपिमेरिस', 'अयनांश / नोड', 'भाव पद्धति', 'दशा वर्ष / समय क्षेत्र', 'गणना संस्करण']
    },
    en: {
      title: 'Calculation basis & limits', export: 'Download chart JSON',
      note: 'Check birth details and UTC. Astronomical precision is not proof of predictive success. Dasha display uses IST; JSON includes exact UTC boundaries.',
      privacy: 'The download contains birth details; keep it private. Downloading makes no server request.',
      error: 'Download is unavailable in this browser.',
      labels: ['UTC instant', 'Timezone / offset', 'Latitude / longitude', 'Ephemeris', 'Ayanamsa / node', 'House system', 'Dasha year / timezone', 'Calculation revision']
    },
    hg: {
      title: 'Calculation ka basis aur limits', export: 'Chart JSON download',
      note: 'Birth details aur UTC check karein. Grah calculation ki precision prediction success ka proof nahi. Dasha display IST mein hai; JSON mein exact UTC boundaries hain.',
      privacy: 'Download mein birth details hain; private rakhein. Download par koi server request nahi hoti.',
      error: 'Is browser mein download available nahi hai.',
      labels: ['UTC instant', 'Timezone / offset', 'Latitude / longitude', 'Ephemeris', 'Ayanamsa / node', 'House system', 'Dasha year / timezone', 'Calculation revision']
    },
    or: {
      title: 'ଗଣନାର ଆଧାର ଓ ସୀମା', export: 'ଚାର୍ଟ JSON ଡାଉନଲୋଡ୍',
      note: 'ଜନ୍ମ ବିବରଣୀ ଓ UTC ଯାଞ୍ଚ କରନ୍ତୁ। ଗ୍ରହ ଗଣନାର ସଠିକତା ଭବିଷ୍ୟବାଣୀର ସଫଳତାର ପ୍ରମାଣ ନୁହେଁ। ଦଶା ISTରେ; JSONରେ ସଠିକ UTC ସୀମା ଅଛି।',
      privacy: 'ଡାଉନଲୋଡ୍‌ରେ ଜନ୍ମ ବିବରଣୀ ଅଛି; ଗୋପନ ରଖନ୍ତୁ। ଡାଉନଲୋଡ୍ ପାଇଁ ସର୍ଭରକୁ ଅନୁରୋଧ ଯାଏ ନାହିଁ।',
      error: 'ଏହି ବ୍ରାଉଜରରେ ଡାଉନଲୋଡ୍ ଉପଲବ୍ଧ ନାହିଁ।',
      labels: ['UTC ସମୟ', 'ସମୟ ମଣ୍ଡଳ / ଅଫସେଟ୍', 'ଅକ୍ଷାଂଶ / ଦ୍ରାଘିମା', 'ଗ୍ରହ ଗଣନା ଇଞ୍ଜିନ୍', 'ଅୟନାଂଶ / ନୋଡ୍', 'ଭାବ ପଦ୍ଧତି', 'ଦଶା ବର୍ଷ / ସମୟ ମଣ୍ଡଳ', 'ଗଣନା ସଂସ୍କରଣ']
    },
    mr: {
      title: 'गणनेचा आधार व मर्यादा', export: 'कुंडली JSON डाउनलोड',
      note: 'जन्मतपशील व UTC तपासा. ग्रहगणनेची अचूकता म्हणजे भाकिताच्या यशाचा पुरावा नाही. दशा ISTमध्ये; JSONमध्ये अचूक UTC सीमा आहेत.',
      privacy: 'डाउनलोडमध्ये जन्मतपशील आहेत; खाजगी ठेवा. डाउनलोडसाठी सर्व्हरला विनंती जात नाही.',
      error: 'या ब्राउझरमध्ये डाउनलोड उपलब्ध नाही.',
      labels: ['UTC वेळ', 'वेळक्षेत्र / ऑफसेट', 'अक्षांश / रेखांश', 'ग्रहगणना इंजिन', 'अयनांश / नोड', 'भाव पद्धत', 'दशा वर्ष / वेळक्षेत्र', 'गणना आवृत्ती']
    },
    gu: {
      title: 'ગણતરીનો આધાર અને મર્યાદા', export: 'કુંડળી JSON ડાઉનલોડ',
      note: 'જન્મ વિગતો અને UTC તપાસો. ગ્રહગણતરીની ચોકસાઈ આગાહીની સફળતાનો પુરાવો નથી. દશા ISTમાં; JSONમાં ચોક્કસ UTC સીમાઓ છે.',
      privacy: 'ડાઉનલોડમાં જન્મ વિગતો છે; ખાનગી રાખો. ડાઉનલોડ માટે સર્વરને વિનંતી જતી નથી.',
      error: 'આ બ્રાઉઝરમાં ડાઉનલોડ ઉપલબ્ધ નથી.',
      labels: ['UTC સમય', 'સમય ક્ષેત્ર / ઑફસેટ', 'અક્ષાંશ / રેખાંશ', 'ગ્રહગણતરી એન્જિન', 'અયનાંશ / નોડ', 'ભાવ પદ્ધતિ', 'દશા વર્ષ / સમય ક્ષેત્ર', 'ગણતરી આવૃત્તિ']
    },
    bn: {
      title: 'গণনার ভিত্তি ও সীমা', export: 'কুণ্ডলী JSON ডাউনলোড',
      note: 'জন্মতথ্য ও UTC যাচাই করুন। গ্রহগণনার নির্ভুলতা ভবিষ্যদ্বাণীর সাফল্যের প্রমাণ নয়। দশা IST-তে; JSON-এ সঠিক UTC সীমা আছে।',
      privacy: 'ডাউনলোডে জন্মতথ্য আছে; ব্যক্তিগত রাখুন। ডাউনলোডের জন্য সার্ভারে অনুরোধ যায় না।',
      error: 'এই ব্রাউজারে ডাউনলোড উপলব্ধ নয়।',
      labels: ['UTC সময়', 'সময় অঞ্চল / অফসেট', 'অক্ষাংশ / দ্রাঘিমাংশ', 'গ্রহগণনা ইঞ্জিন', 'অয়নাংশ / নোড', 'ভাব পদ্ধতি', 'দশা বছর / সময় অঞ্চল', 'গণনা সংস্করণ']
    }
  };
});
