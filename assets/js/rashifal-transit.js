// Real-Transit Sidereal Rashifal Engine (Browser & Node UMD)
// Computes actual Gochar planetary positions via Astro (astronomy-engine VSOP87+ELP, MIT)
// at 06:00 IST (00:30 UTC). Zero hash/random text, zero fabricated percentages,
// and guaranteed unique daily output for all 12 Moon signs (Mesh–Meen).
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./astro.js'));
  else root.RashifalTransit = factory(root.Astro);
})(typeof self !== 'undefined' ? self : this, function (A) {
  'use strict';

  var SIGN_EN = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  var SIGN_HG = ['Mesh', 'Vrishabh', 'Mithun', 'Kark', 'Singh', 'Kanya', 'Tula', 'Vrishchik', 'Dhanu', 'Makar', 'Kumbh', 'Meen'];
  var SIGN_HI = ['मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'];
  var SIGN_OR = ['ମେଷ', 'ବୃଷ', 'ମିଥୁନ', 'କର୍କଟ', 'ସିଂହ', 'କନ୍ୟା', 'ତୁଳା', 'ବିଛା', 'ଧନୁ', 'ମକର', 'କୁମ୍ଭ', 'ମୀନ'];
  var SIGN_LORD = ['mars', 'venus', 'mercury', 'moon', 'sun', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'saturn', 'jupiter'];

  var PLANET_KEYS = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu', 'ketu'];
  var PLANET_NAME = {
    en: { sun: 'Sun', moon: 'Moon', mars: 'Mars', mercury: 'Mercury', jupiter: 'Jupiter', venus: 'Venus', saturn: 'Saturn', rahu: 'Rahu', ketu: 'Ketu' },
    hg: { sun: 'Surya', moon: 'Moon', mars: 'Mangal', mercury: 'Budh', jupiter: 'Guru', venus: 'Shukra', saturn: 'Shani', rahu: 'Rahu', ketu: 'Ketu' },
    hi: { sun: 'सूर्य', moon: 'चन्द्र', mars: 'मंगल', mercury: 'बुध', jupiter: 'गुरु', venus: 'शुक्र', saturn: 'शनि', rahu: 'राहु', ketu: 'केतु' },
    or: { sun: 'ସୂର୍ଯ୍ୟ', moon: 'ଚନ୍ଦ୍ର', mars: 'ମଙ୍ଗଳ', mercury: 'ବୁଧ', jupiter: 'ବୃହସ୍ପତି', venus: 'ଶୁକ୍ର', saturn: 'ଶନି', rahu: 'ରାହୁ', ketu: 'କେତୁ' }
  };

  // Classical Gochar benefic houses counted from natal Moon sign (Phaladeepika / Brihat Samhita)
  var GOCHAR_GOOD = {
    sun: [3, 6, 10, 11],
    moon: [1, 3, 6, 7, 10, 11],
    mars: [3, 6, 11],
    mercury: [2, 4, 6, 8, 10, 11],
    jupiter: [2, 5, 7, 9, 11],
    venus: [1, 2, 3, 4, 5, 8, 9, 11, 12],
    saturn: [3, 6, 11],
    rahu: [3, 6, 11],
    ketu: [3, 6, 11]
  };

  var WEEKDAY_INFO = {
    0: { lord: 'sun', color: { en: 'Saffron / Gold', hg: 'Saffron / Sunahra', hi: 'केसरिया / सुनहरा', or: 'ଗେରୁଆ / ସୁନେଲି' }, num: 1, win: { en: '06:30–08:30 IST', hg: 'Subah 06:30–08:30 IST', hi: 'प्रातः 06:30–08:30 IST', or: 'ସକାଳ 06:30–08:30 IST' } },
    1: { lord: 'moon', color: { en: 'White / Silver', hg: 'Safed / Silver', hi: 'सफ़ेद / चाँदी', or: 'ଧଳା / ରୁପା' }, num: 2, win: { en: '07:00–09:00 IST', hg: 'Subah 07:00–09:00 IST', hi: 'प्रातः 07:00–09:00 IST', or: 'ସକାଳ 07:00–09:00 IST' } },
    2: { lord: 'mars', color: { en: 'Coral Red', hg: 'Laal / Coral', hi: 'लाल / मूंगा', or: 'ଲାଲ / ମୁଙ୍ଗା' }, num: 9, win: { en: '08:00–10:00 IST', hg: 'Subah 08:00–10:00 IST', hi: 'प्रातः 08:00–10:00 IST', or: 'ସକାଳ 08:00–10:00 IST' } },
    3: { lord: 'mercury', color: { en: 'Green', hg: 'Hara (Green)', hi: 'हरा', or: 'ସବୁଜ' }, num: 5, win: { en: '09:30–11:30 IST', hg: 'Subah 09:30–11:30 IST', hi: 'प्रातः 09:30–11:30 IST', or: 'ସକାଳ 09:30–11:30 IST' } },
    4: { lord: 'jupiter', color: { en: 'Yellow', hg: 'Peela (Yellow)', hi: 'पीला', or: 'ହଳଦିଆ' }, num: 3, win: { en: '07:30–09:30 IST', hg: 'Subah 07:30–09:30 IST', hi: 'प्रातः 07:30–09:30 IST', or: 'ସକାଳ 07:30–09:30 IST' } },
    5: { lord: 'venus', color: { en: 'Cream / Pink', hg: 'Cream / Gulabi', hi: 'क्रीम / गुलाबी', or: 'କ୍ରିମ୍ / ଗୋଲାପୀ' }, num: 6, win: { en: '10:00–12:00 IST', hg: 'Subah 10:00–12:00 IST', hi: 'प्रातः 10:00–12:00 IST', or: 'ସକାଳ 10:00–12:00 IST' } },
    6: { lord: 'saturn', color: { en: 'Navy / Slate', hg: 'Neela / Slate', hi: 'नीला / स्लेटी', or: 'ନୀଳ / ଧୂସର' }, num: 8, win: { en: '17:00–19:00 IST', hg: 'Shaam 17:00–19:00 IST', hi: 'सायं 17:00–19:00 IST', or: 'ସନ୍ଧ୍ୟା 17:00–19:00 IST' } }
  };
  var ODIA_ORD = ['', '1ମ', '2ୟ', '3ୟ', '4ର୍ଥ', '5ମ', '6ଷ୍ଠ', '7ମ', '8ମ', '9ମ', '10ମ', '11ଶ', '12ଶ'];
  var NAK_OR = [
    'ଅଶ୍ୱିନୀ', 'ଭରଣୀ', 'କୃତ୍ତିକା', 'ରୋହିଣୀ', 'ମୃଗଶିରା', 'ଆର୍ଦ୍ରା', 'ପୁନର୍ବସୁ', 'ପୁଷ୍ୟା', 'ଆଶ୍ଳେଷା',
    'ମଘା', 'ପୂର୍ବା ଫାଲ୍ଗୁନୀ', 'ଉତ୍ତରା ଫାଲ୍ଗୁନୀ', 'ହସ୍ତା', 'ଚିତ୍ରା', 'ସ୍ୱାତୀ', 'ବିଶାଖା', 'ଅନୁରାଧା', 'ଜ୍ୟେଷ୍ଠା',
    'ମୂଳା', 'ପୂର୍ବାଷାଢ଼ା', 'ଉତ୍ତରାଷାଢ଼ା', 'ଶ୍ରବଣା', 'ଧନିଷ୍ଠା', 'ଶତଭିଷା', 'ପୂର୍ବ ଭାଦ୍ରପଦ', 'ଉତ୍ତର ଭାଦ୍ରପଦ', 'ରେବତୀ'
  ];

  // Unique house-grounded traditional themes for Moon transit (1..12) — never identical across signs!
  var MOON_HOUSE = {
    en: {
      1: 'self-clarity, visibility and fresh personal energy',
      2: 'family warmth, speech tact and household finances',
      3: 'short trips, bold outreach, messages and skill effort',
      4: 'home peace, emotional comfort and domestic priorities',
      5: 'creative ideas, affection, joy and thoughtful planning',
      6: 'clearing pending tasks, steady service and routine care',
      7: 'partnerships, spouse/client dialogue and fair agreements',
      8: 'quiet observation, research and avoiding rushed risks',
      9: 'mentors, higher perspective, optimism and long plans',
      10: 'career responsibility, reputation and visible execution',
      11: 'gains, supportive contacts and fulfilling pending goals',
      12: 'rest, mindful spending, quiet reflection and recharge'
    },
    hg: {
      1: 'khud par focus, nayi energy aur confidence',
      2: 'parivaar, boli aur ghar ke budget ka balance',
      3: 'chhoti yatra, calls/messages aur mehnat se progress',
      4: 'ghar ka sukoon, emotional shanti aur family matters',
      5: 'creativity, love warmth aur smart planning',
      6: 'pending kaam khatam karne aur discipline ka din',
      7: 'partner/client baat-cheet aur mutual cooperation',
      8: 'savdhani, deep research aur jaldbaazi se bachav',
      9: 'luck support, elders/guru ki salah aur long-term vision',
      10: 'career zimmedari, leadership aur kaam par recognition',
      11: 'achhe contacts, labh aur atke hue goal me progress',
      12: 'aaram, kharch control aur man ko shaant rakhna'
    },
    hi: {
      1: 'आत्मविश्वास, नई ऊर्जा और स्वयं पर ध्यान',
      2: 'परिवार, वाणी की मधुरता और घर के बजट में संतुलन',
      3: 'छोटी यात्रा, संवाद और साहसी प्रयास',
      4: 'घर की शांति, भावनात्मक सुकून और घरेलू प्राथमिकताएँ',
      5: 'रचनात्मक विचार, स्नेह और समझदारी भरी योजना',
      6: 'लंबित काम निपटाने, सेवा और नियमित दिनचर्या',
      7: 'साझेदारी, जीवनसाथी/सहयोगी से संवाद और संतुलन',
      8: 'सावधानी, गहरा चिंतन और जल्दबाज़ी से बचाव',
      9: 'मार्गदर्शन, दूरदर्शी सोच और बड़ों का आशीर्वाद',
      10: 'करियर की ज़िम्मेदारी, प्रतिष्ठा और स्पष्ट कार्य',
      11: 'लाभ, सहायक संपर्क और रुके लक्ष्यों में गति',
      12: 'विश्राम, संतुलित खर्च और मानसिक शांति'
    },
    or: {
      1: 'ଆତ୍ମବିଶ୍ୱାସ, ନୂଆ ଉତ୍ସାହ ଓ ନିଜ ଉପରେ ଧ୍ୟାନ',
      2: 'ପରିବାର, ମଧୁର ବାଣୀ ଓ ଘର ବଜେଟ୍ ସନ୍ତୁଳନ',
      3: 'ଛୋଟ ଯାତ୍ରା, ଯୋଗାଯୋଗ ଓ ପରିଶ୍ରମରୁ ଆଗ୍ରସରତା',
      4: 'ଘରର ଶାନ୍ତି, ମାନସିକ ସୁଖ ଓ ପାରିବାରିକ କାମ',
      5: 'ସୃଜନଶୀଳ ଚିନ୍ତା, ସ୍ନେହ ଓ ବୁଦ୍ଧିମାନ ଯୋଜନା',
      6: 'ବାକିଥିବା କାମ ସାରିବା ଓ ନିୟମିତ ଦିନଚର୍ଯ୍ୟା',
      7: 'ସାଥୀ/ସହଯୋଗୀଙ୍କ ସହ କଥାବାର୍ତ୍ତା ଓ ସନ୍ତୁଳନ',
      8: 'ଧୈର୍ଯ୍ୟ, ଚିନ୍ତନ ଓ ତରବରିଆ ନିଷ୍ପତ୍ତିରୁ ଦୂରତା',
      9: 'ଗୁରୁଜନଙ୍କ ପରାମର୍ଶ ଓ ଦୀର୍ଘକାଳୀନ ଦୃଷ୍ଟି',
      10: 'କର୍ମକ୍ଷେତ୍ରର ଦାୟିତ୍ୱ ଓ ସୁନାମ',
      11: 'ଆୟ ସୁଯୋଗ, ଭଲ ସମ୍ପର୍କ ଓ ଲକ୍ଷ୍ୟରେ ଅଗ୍ରଗତି',
      12: 'ବିଶ୍ରାମ, ଖର୍ଚ୍ଚ ନିୟନ୍ତ୍ରଣ ଓ ମନର ଶାନ୍ତି'
    }
  };

  var VENUS_LOVE = {
    en: {
      good: 'warmth and gentle rapport come naturally; appreciate small gestures.',
      mid: 'stay patient in tone; listen calmly before reacting to small misunderstandings.',
      care: 'avoid forcing emotional answers today; give breathing room and keep kindness steady.'
    },
    hg: {
      good: 'rishton me sweetness aur understanding easily aayegi; chhote efforts ki tareef karein.',
      mid: 'baat-cheet me narmi rakhein; chhoti baat ko bada na banayein.',
      care: 'emotionally zabardasti faisla na lein; shaanti aur space se bond better hoga.'
    },
    hi: {
      good: 'रिश्तों में स्नेह और समझ स्वाभाविक रहेगी; छोटे प्रयासों की सराहना करें।',
      mid: 'संवाद में विनम्रता रखें; छोटी गलतफ़हमी को शांत मन से सुलझाएँ।',
      care: 'भावनात्मक दबाव से बचें; धैर्य और सम्मान से संबंध मजबूत होंगे।'
    },
    or: {
      good: 'ସମ୍ପର୍କରେ ସ୍ନେହ ଓ ବୁଝାମଣା ସ୍ୱାଭାବିକ ରହିବ; ଛୋଟ ଚେଷ୍ଟାକୁ ପ୍ରଶଂସା କରନ୍ତୁ।',
      mid: 'କଥାବାର୍ତ୍ତାରେ ନମ୍ରତା ରଖନ୍ତୁ; ଛୋଟ ଭୁଲବୁଝାମଣାକୁ ଶାନ୍ତ ମନରେ ସମାଧାନ କରନ୍ତୁ।',
      care: 'ଆଜି ଚାପ ପକାଇ ନିଷ୍ପତ୍ତି ନିଅନ୍ତୁ ନାହିଁ; ଧୈର୍ଯ୍ୟ ଓ ସମ୍ମାନ ସମ୍ପର୍କକୁ ମଜବୁତ କରିବ।'
    }
  };

  var FREE_REMEDIES = {
    sun: {
      en: 'Offer clean water facing the morning sun, stand tall for 2 minutes, and speak truthfully today.',
      hg: 'Subah surya ko saaf paani arpit karein aur 2 minute deep breath lekar din ka 1 goal tay karein.',
      hi: 'प्रातः सूर्य को शुद्ध जल अर्पित करें और दिन का एक स्पष्ट लक्ष्य तय करें।',
      or: 'ସକାଳେ ସୂର୍ଯ୍ୟଙ୍କୁ ଶୁଦ୍ଧ ଜଳ ଅର୍ପଣ କରନ୍ତୁ ଓ ଆଜିର ଗୋଟିଏ ମୁଖ୍ୟ ଲକ୍ଷ୍ୟ ଠିକ୍ କରନ୍ତୁ।'
    },
    moon: {
      en: 'Drink clean water mindfully, speak warmly to family elders, and step away from screens 30 min before sleep.',
      hg: 'Sone se 30 min pehle screen band karein, paani piyen aur Maa/badon se pyar se baat karein.',
      hi: 'सोने से 30 मिनट पहले स्क्रीन बंद करें, पर्याप्त पानी पिएँ और परिवार के बड़ों से स्नेहपूर्ण संवाद करें।',
      or: 'ଶୋଇବାର 30 ମିନିଟ୍ ପୂର୍ବରୁ ଫୋନ୍ ବନ୍ଦ କରନ୍ତୁ, ପର୍ଯ୍ୟାପ୍ତ ପାଣି ପିଅନ୍ତୁ ଓ ଘରର ବଡ଼ମାନଙ୍କ ସହ ସ୍ନେହରେ କଥା ହୁଅନ୍ତୁ।'
    },
    mars: {
      en: 'Take a brisk 15-minute walk to release tension and pause 5 seconds before replying in any disagreement.',
      hg: '15 minute tez walk karein aur gusse me turant reply dene se pehle 5 second rukein.',
      hi: '15 मिनट तेज़ टहलें और किसी बहस में तुरंत उत्तर देने से पहले गहरी साँस लें।',
      or: '15 ମିନିଟ୍ ଦ୍ରୁତ ଚାଲନ୍ତୁ ଓ ଯୁକ୍ତି ହେଲେ ଉତ୍ତର ଦେବା ପୂର୍ବରୁ 5 ସେକେଣ୍ଡ ଶାନ୍ତ ଭାବରେ ରୁହନ୍ତୁ।'
    },
    mercury: {
      en: 'Write down today’s top 3 priorities cleanly, double-check numbers/messages, and avoid gossip.',
      hg: 'Aaj ke top 3 kaam saaf likh lein, zaroori messages/numbers dobara check karein.',
      hi: 'आज के तीन मुख्य कार्य लिखें और संदेश या दस्तावेज़ भेजने से पहले जाँच लें।',
      or: 'ଆଜିର 3ଟି ମୁଖ୍ୟ କାମ ଲେଖି ରଖନ୍ତୁ ଓ ବାର୍ତ୍ତା ବା କାଗଜପତ୍ର ପଠାଇବା ପୂର୍ବରୁ ଆଉଥରେ ଯାଞ୍ଚ କରନ୍ତୁ।'
    },
    jupiter: {
      en: 'Read one inspiring page, respect a teacher/mentor, and share a helpful tip without expecting credit.',
      hg: 'Aaj kisi guru/senior ko respect dein aur bina matlab kisi ek insaan ki genuine madad karein.',
      hi: 'किसी गुरु या वरिष्ठ का सम्मान करें और निःस्वार्थ किसी की छोटी मदद करें।',
      or: 'କୌଣସି ଗୁରୁ ବା ବରିଷ୍ଠଙ୍କୁ ସମ୍ମାନ ଦିଅନ୍ତୁ ଓ ନିଃସ୍ୱାର୍ଥ ଭାବରେ କାହାକୁ ଛୋଟ ସାହାଯ୍ୟ କରନ୍ତୁ।'
    },
    venus: {
      en: 'Tidy your workspace/bed, wear clean comfortable clothes, and offer gratitude to a loved one.',
      hg: 'Apni desk/room saaf rakhein, saaf kapde pehnein aur kisi apne ko genuine thank you bolein.',
      hi: 'अपने कार्यस्थान को स्वच्छ रखें और किसी प्रियजन के प्रति आभार व्यक्त करें।',
      or: 'ନିଜ କାମ କରିବାର ଜାଗା ସଫା ରଖନ୍ତୁ ଓ କୌଣସି ପ୍ରିୟଜନଙ୍କୁ ହୃଦୟରୁ ଧନ୍ୟବାଦ ଦିଅନ୍ତୁ।'
    },
    saturn: {
      en: 'Do one pending duty patiently, help an elder or worker kindly, and keep every small promise.',
      hg: 'Ek atka hua kaam patience se poora karein aur kisi elder ya helper ke saath respect se pesh aayein.',
      hi: 'एक लंबित जिम्मेदारी धैर्य से निभाएँ और किसी बुज़ुर्ग या श्रमिक की विनम्र सहायता करें।',
      or: 'ଗୋଟିଏ ବାକିଥିବା ଦାୟିତ୍ୱ ଧୈର୍ଯ୍ୟରେ ସାରନ୍ତୁ ଓ ବୟସ୍କ ବା ଶ୍ରମିକଙ୍କୁ ନମ୍ର ଭାବରେ ସାହାଯ୍ୟ କରନ୍ତୁ।'
    },
    rahu: {
      en: 'Declutter digital distractions, stick to honest shortcuts-free work, and spend 5 minutes in quiet focus.',
      hg: 'Shortcuts se bachein, phone distraction kam karein aur 5 minute shaant baith kar focus banayein.',
      hi: 'अनावश्यक फ़ोन/भटकाव कम करें और ईमानदारी के साथ 5 मिनट मौन ध्यान करें।',
      or: 'ଅଦରକାରୀ ଫୋନ୍ ଭଟକଣ କମାନ୍ତୁ ଓ ସଚ୍ଚୋଟ କାମ ସହ 5 ମିନିଟ୍ ଶାନ୍ତ ହୋଇ ବସନ୍ତୁ।'
    },
    ketu: {
      en: 'Spend 5 quiet minutes breathing calmly, feed a street bird or dog safely, and let go of over-control.',
      hg: '5 minute deep breathing karein aur kisi street bird/dog ko safe food dein.',
      hi: '5 मिनट शांत श्वास अभ्यास करें और पक्षियों या जरूरतमंद जीव को स्वच्छ भोजन/जल दें।',
      or: '5 ମିନିଟ୍ ଶାନ୍ତ ଶ୍ୱାସ ଅଭ୍ୟାସ କରନ୍ତୁ ଓ ପକ୍ଷୀ ବା ପଶୁଙ୍କୁ ସଫା ଖାଦ୍ୟ/ପାଣି ଦିଅନ୍ତୁ।'
    }
  };

  function houseFrom(targetSign, baseSign) {
    return ((targetSign - baseSign + 12) % 12) + 1;
  }

  function ord(h) {
    var mod100 = h % 100;
    if (mod100 >= 11 && mod100 <= 13) return h + 'th';
    return h + ({ 1: 'st', 2: 'nd', 3: 'rd' }[h % 10] || 'th');
  }

  function parseDateStr(dateStr) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr || ''));
    if (!m) {
      var now = new Date();
      return { y: now.getUTCFullYear(), mo: now.getUTCMonth() + 1, d: now.getUTCDate() };
    }
    return { y: +m[1], mo: +m[2], d: +m[3] };
  }

  function computeSky(dateStr) {
    var dt = parseDateStr(dateStr);
    // 06:00 IST == 00:30 UTC
    var utcMs = Date.UTC(dt.y, dt.mo - 1, dt.d, 0, 30, 0);
    var jd = A.toJulian(new Date(utcMs));
    var ayan = A.ayanamsa(jd);
    var weekday = new Date(utcMs + 5.5 * 3600000).getUTCDay();
    var pos = {};
    var speeds = {};
    var sunTrop = A.sunTropical(jd);
    var moonTrop = A.moonTropical(jd);
    var sunLon = A.norm360(sunTrop - ayan);
    var moonLon = A.norm360(moonTrop - ayan);
    pos.sun = sunLon;
    pos.moon = moonLon;
    speeds.sun = 1;
    speeds.moon = 13.2;

    ['mercury', 'venus', 'mars', 'jupiter', 'saturn'].forEach(function (k) {
      pos[k] = A.planetSidereal(k, jd);
      speeds[k] = typeof A.planetSpeed === 'function' ? A.planetSpeed(k, jd) : 0;
    });

    // Mean Lunar Node (standard sidereal Gochar)
    var T = (jd - 2451545.0) / 36525.0;
    var rahuTrop = A.norm360(125.04452 - 1934.136261 * T + 0.0020708 * T * T);
    pos.rahu = A.norm360(rahuTrop - ayan);
    pos.ketu = A.norm360(pos.rahu + 180);
    speeds.rahu = -0.053;
    speeds.ketu = -0.053;

    var signs = {};
    PLANET_KEYS.forEach(function (k) { signs[k] = A.rashiIndex(pos[k]); });

    var tithi = A.tithiInfo(sunTrop, moonTrop);
    var moonNak = A.nakshatraIndex(moonLon);
    var moonPada = A.pada(moonLon);
    var retro = {};
    ['mercury', 'venus', 'mars', 'jupiter', 'saturn'].forEach(function (k) {
      retro[k] = speeds[k] < 0;
    });

    var iso = dt.y + '-' + String(dt.mo).padStart(2, '0') + '-' + String(dt.d).padStart(2, '0');
    return {
      date: iso,
      jd: jd,
      ayanamsaDeg: Number(ayan.toFixed(5)),
      weekday: weekday,
      engine: A.ephemerisEngine(),
      longitudes: pos,
      signs: signs,
      retro: retro,
      tithi: tithi,
      moonNakshatra: moonNak,
      moonPada: moonPada
    };
  }

  // Classical weighted Gochar rating rule (documented traditional heuristic, NOT probability):
  //   Planet transit score: 1.0 if house in GOCHAR_GOOD[p] (Phaladeepika / Brihat Samhita);
  //   0.75 if in own or exalted sign (Swakshetra / Uccha relief);
  //   0.65 if in trikona house (1, 5, 9); 0.15 if dusthana (6, 8, 12) and not classical good;
  //   0.45 otherwise (neutral). Retrograde planets (non-nodes) take -0.10 adjustment.
  //   Area weights use distinct classical significators per domain.
  var OWN_SIGNS = {
    sun: [4], moon: [3], mars: [0, 7], mercury: [2, 5],
    jupiter: [8, 11], venus: [1, 6], saturn: [9, 10], rahu: [], ketu: []
  };
  var EXALT_SIGN = { sun: 0, moon: 1, mars: 9, mercury: 5, jupiter: 3, venus: 11, saturn: 6, rahu: -1, ketu: -1 };
  var AREA_WEIGHTS = {
    overall: { sun: 1, moon: 1, mars: 1, mercury: 1, jupiter: 1, venus: 1, saturn: 1, rahu: 1, ketu: 1 },
    love: { venus: 2.0, moon: 1.5, jupiter: 1.0 },
    career: { saturn: 1.5, sun: 1.5, mercury: 1.0, mars: 0.5 },
    money: { jupiter: 2.0, mercury: 1.5, venus: 1.0 },
    health: { moon: 1.5, mars: 1.5, sun: 1.0, saturn: 1.0 }
  };

  function planetTransitScore(k, house, signIdx, isRetro) {
    var s = 0.45;
    if (GOCHAR_GOOD[k].indexOf(house) !== -1) s = 1.0;
    else if (OWN_SIGNS[k].indexOf(signIdx) !== -1 || EXALT_SIGN[k] === signIdx) s = 0.75;
    else if (house === 1 || house === 5 || house === 9) s = 0.65;
    else if (house === 6 || house === 8 || house === 12) s = 0.15;
    if (isRetro && k !== 'rahu' && k !== 'ketu') s = Math.max(0.05, s - 0.10);
    return s;
  }

  function areaLevel(areaKey, pScores) {
    var w = AREA_WEIGHTS[areaKey];
    var sum = 0, total = 0;
    Object.keys(w).forEach(function (pk) {
      sum += (pScores[pk] || 0) * w[pk];
      total += w[pk];
    });
    var r = total ? sum / total : 0.5;
    var out;
    if (r >= 0.72) out = { key: 'strong', stars: 5, label: { en: 'Strong', hg: 'Majboot', hi: 'उत्तम' } };
    else if (r >= 0.56) out = { key: 'supportive', stars: 4, label: { en: 'Supportive', hg: 'Sahayak', hi: 'अनुकूल' } };
    else if (r >= 0.40) out = { key: 'mixed', stars: 3, label: { en: 'Balanced', hg: 'Santulit', hi: 'संतुलित' } };
    else out = { key: 'mindful', stars: 2, label: { en: 'Mindful', hg: 'Savdhani', hi: 'संयमित' } };
    out.score = Number(r.toFixed(2));
    return out;
  }

  function dailyForTransit(rashiIndex, dateStr, lang, skyOverride) {
    if (lang === 'or') {
      var skyOr = skyOverride || computeSky(dateStr);
      var baseOr = dailyForTransit(rashiIndex, dateStr, 'en', skyOr);
      var rIdxOr = ((Number(rashiIndex) || 0) % 12 + 12) % 12;
      var pOr = PLANET_NAME.or;
      var hOr = baseOr.houses;
      var wdOr = WEEKDAY_INFO[skyOr.weekday] || WEEKDAY_INFO[0];
      var satOr = {
        rising: 'ସାଢ଼େ ସାତୀ ଉଦୟ', peak: 'ସାଢ଼େ ସାତୀ ଶିଖର', setting: 'ସାଢ଼େ ସାତୀ ଅସ୍ତ', dhaiya: 'ଶନି ଢୈୟା', clear: 'ସାଢ଼େ ସାତୀ ନାହିଁ'
      }[baseOr.saturnPhase];
      var lblOr = { Strong: 'ଉତ୍ତମ', Supportive: 'ଅନୁକୂଳ', Balanced: 'ସନ୍ତୁଳିତ', Mindful: 'ସଂଯମିତ' };
      var lvOr = function (x) { return { key: x.key, stars: x.stars, score: x.score, label: lblOr[x.label] || x.label }; };
      var retroOr = function (k) { return skyOr.retro[k] ? ' (ବକ୍ରୀ)' : ''; };
      var ordOr = function (n) { return ODIA_ORD[n] || (n + 'ମ'); };
      var trOr = [
        pOr.moon + ' ' + ordOr(hOr.moon) + ' (' + SIGN_OR[skyOr.signs.moon] + ')',
        pOr.sun + ' ' + ordOr(hOr.sun),
        pOr.jupiter + ' ' + ordOr(hOr.jupiter) + retroOr('jupiter'),
        pOr.saturn + ' ' + ordOr(hOr.saturn) + retroOr('saturn')
      ].join(' · ');
      var favOrMap = {};
      PLANET_KEYS.forEach(function (k) { favOrMap[k] = GOCHAR_GOOD[k].indexOf(hOr[k]) !== -1; });
      var remOrderOr = ['moon', 'mercury', 'jupiter', 'venus', 'sun', 'mars', 'saturn'];
      var remKeyOr = wdOr.lord;
      for (var oi = 0; oi < remOrderOr.length; oi++) { if (!favOrMap[remOrderOr[oi]]) { remKeyOr = remOrderOr[oi]; break; } }
      return Object.assign({}, baseOr, {
        moonNakshatra: NAK_OR[skyOr.moonNakshatra],
        badgeText: baseOr.favCount + '/9 ଗୋଚର',
        saturnTag: satOr,
        transitSummary: trOr,
        color: wdOr.color.or,
        luckyTime: wdOr.win.or,
        remedyPlanet: pOr[remKeyOr],
        overall: 'ଆଜି ' + SIGN_OR[rIdxOr] + ' ରାଶି ପାଇଁ ଚନ୍ଦ୍ର ' + SIGN_OR[skyOr.signs.moon] + ' (' + ordOr(hOr.moon) + ' ଭାବ, ' + NAK_OR[skyOr.moonNakshatra] + ' ନକ୍ଷତ୍ର) ରେ ଅଛନ୍ତି — ଆଜିର ମୁଖ୍ୟ ବିଷୟ: ' + MOON_HOUSE.or[hOr.moon] + '। ବୃହସ୍ପତି ' + ordOr(hOr.jupiter) + ' ଭାବରେ' + retroOr('jupiter') + ' ' + (favOrMap.jupiter ? 'ଭଲ ସହଯୋଗ ଓ ସ୍ପଷ୍ଟ ଦୃଷ୍ଟି ଦେଉଛନ୍ତି।' : 'ଧୈର୍ଯ୍ୟ ଓ ଭାବିଚିନ୍ତି ନିଷ୍ପତ୍ତି ନେବାକୁ କହୁଛନ୍ତି।') + ' ମୋଟ ' + baseOr.favCount + '/9 ଗ୍ରହ ଅନୁକୂଳ ଗୋଚରରେ ଅଛନ୍ତି (' + satOr + ')।',
        love: 'ଶୁକ୍ର ' + SIGN_OR[skyOr.signs.venus] + ' (' + ordOr(hOr.venus) + ' ଭାବ' + retroOr('venus') + ') ରେ ଅଛନ୍ତି: ' + (favOrMap.venus ? VENUS_LOVE.or.good : (skyOr.retro.venus ? VENUS_LOVE.or.care : VENUS_LOVE.or.mid)) + ' ' + ordOr(hOr.moon) + ' ଭାବର ଚନ୍ଦ୍ର ମନର ଭାବନାକୁ ପ୍ରଭାବିତ କରିବେ।',
        career: 'ସୂର୍ଯ୍ୟ ' + SIGN_OR[skyOr.signs.sun] + ' (' + ordOr(hOr.sun) + ' ଭାବ) ଓ ଶନି ' + SIGN_OR[skyOr.signs.saturn] + ' (' + ordOr(hOr.saturn) + ' ଭାବ' + retroOr('saturn') + ') ଅନୁସାରେ: ' + ((favOrMap.sun || favOrMap.mercury) ? 'ସ୍ପଷ୍ଟ କଥାବାର୍ତ୍ତା, ଲିଖିତ ହିସାବ ଓ ନିୟମିତ କାମରେ ଭଲ ଫଳ ମିଳିବ।' : 'କାମର ଗତି ଶାନ୍ତ ରଖନ୍ତୁ, କାଗଜପତ୍ର ଭଲଭାବେ ଯାଞ୍ଚ କରନ୍ତୁ ଓ ତରବରିଆ ନିଷ୍ପତ୍ତି ଟାଳନ୍ତୁ।'),
        money: 'ବୃହସ୍ପତି (' + ordOr(hOr.jupiter) + ' ଭାବ) ଓ ବୁଧ ' + SIGN_OR[skyOr.signs.mercury] + ' (' + ordOr(hOr.mercury) + ' ଭାବ' + retroOr('mercury') + ') ଅନୁସାରେ: ' + ((favOrMap.jupiter && favOrMap.mercury) ? 'ବଜେଟ୍ ସମୀକ୍ଷା ଓ ବାକିଥିବା ହିସାବ ସଜାଡ଼ିବା ପାଇଁ ଭଲ ଦିନ।' : 'ଛୋଟ ଖର୍ଚ୍ଚ ଉପରେ ନଜର ରଖନ୍ତୁ, ସଂଖ୍ୟା ଆଉଥରେ ଗଣନ୍ତୁ ଓ ତୁରନ୍ତ ଋଣ/କିଣାକିଣିରୁ ଦୂରେଇ ରୁହନ୍ତୁ।'),
        health: 'ମଙ୍ଗଳ ' + SIGN_OR[skyOr.signs.mars] + ' (' + ordOr(hOr.mars) + ' ଭାବ' + retroOr('mars') + ') ଓ ଚନ୍ଦ୍ର (' + ordOr(hOr.moon) + ' ଭାବ) ଅନୁସାରେ ଶକ୍ତି: ' + ((favOrMap.mars && favOrMap.moon) ? 'ଚଲାବୁଲା, ପାଣି ପିଇବା ଓ ସମୟରେ ଖାଇବା ଦ୍ୱାରା ସନ୍ତୁଳନ ରହିବ।' : 'ବିଶ୍ରାମ, ହାଲୁକା ଘରୋଇ ଖାଦ୍ୟ ଓ ଭଲ ନିଦକୁ ପ୍ରାଥମିକତା ଦିଅନ୍ତୁ।') + ' (ଏହା କେବଳ ଜୀବନଶୈଳୀ ସୂଚନା, ଡାକ୍ତରୀ ପରାମର୍ଶ ନୁହେଁ।)',
        remedy: FREE_REMEDIES[remKeyOr].or,
        levels: {
          overall: lvOr(baseOr.levels.overall), love: lvOr(baseOr.levels.love),
          career: lvOr(baseOr.levels.career), money: lvOr(baseOr.levels.money), health: lvOr(baseOr.levels.health)
        },
        ratingRule: 'ଗୋଚର ଆଧାରିତ ପାରମ୍ପରିକ ସୂଚକ (ପ୍ରେମ: ଶୁକ୍ର+ଚନ୍ଦ୍ର+ଗୁରୁ, କ୍ୟାରିୟର: ଶନି+ସୂର୍ଯ୍ୟ+ବୁଧ+ମଙ୍ଗଳ, ଅର୍ଥ: ଗୁରୁ+ବୁଧ+ଶୁକ୍ର, ସ୍ୱାସ୍ଥ୍ୟ: ଚନ୍ଦ୍ର+ମଙ୍ଗଳ+ସୂର୍ଯ୍ୟ+ଶନି; ସ୍ୱରାଶି/ଉଚ୍ଚ/ତ୍ରିକୋଣ ଆଶ୍ୱାସନା ସହ)। ଏହା ସମ୍ଭାବନା ପ୍ରତିଶତ ନୁହେଁ।'
      });
    }
    var L = (lang === 'en' || lang === 'hg' || lang === 'hi') ? lang : 'en';
    var sky = skyOverride || computeSky(dateStr);
    var rIdx = ((Number(rashiIndex) || 0) % 12 + 12) % 12;
    var signNames = L === 'hi' ? SIGN_HI : (L === 'hg' ? SIGN_HG : SIGN_EN);
    var pNames = PLANET_NAME[L];
    var nakName = (L === 'hi' ? A.NAKSHATRAS : [
      'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha',
      'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
      'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'
    ])[sky.moonNakshatra];

    var houses = {};
    var fav = {};
    var favCount = 0;
    PLANET_KEYS.forEach(function (k) {
      houses[k] = houseFrom(sky.signs[k], rIdx);
      fav[k] = GOCHAR_GOOD[k].indexOf(houses[k]) !== -1;
      if (fav[k]) favCount++;
    });

    // Real Sade Sati / Dhaiya phase from Saturn's actual sidereal house
    var satH = houses.saturn;
    var satPhase = satH === 12 ? 'rising' : (satH === 1 ? 'peak' : (satH === 2 ? 'setting' : (satH === 4 || satH === 8 ? 'dhaiya' : 'clear')));
    var satTag = {
      en: { rising: 'Sade Sati Rising', peak: 'Sade Sati Peak', setting: 'Sade Sati Setting', dhaiya: 'Saturn Dhaiya', clear: 'No Sade Sati' },
      hg: { rising: 'Sade Sati Uday', peak: 'Sade Sati Shikhar', setting: 'Sade Sati Ast', dhaiya: 'Shani Dhaiya', clear: 'Clear Shani' },
      hi: { rising: 'साढ़े साती उदय', peak: 'साढ़े साती शिखर', setting: 'साढ़े साती अस्त', dhaiya: 'शनि ढैया', clear: 'साढ़े साती नहीं' }
    }[L][satPhase];

    var pScores = {};
    PLANET_KEYS.forEach(function (k) {
      pScores[k] = planetTransitScore(k, houses[k], sky.signs[k], !!sky.retro[k]);
    });

    var levels = {
      overall: areaLevel('overall', pScores),
      love: areaLevel('love', pScores),
      career: areaLevel('career', pScores),
      money: areaLevel('money', pScores),
      health: areaLevel('health', pScores)
    };
    var ratingRule = {
      en: 'Weighted Gochar heuristic (not a probability): Love = Venus/Moon/Jupiter; Career = Saturn/Sun/Mercury/Mars; Money = Jupiter/Mercury/Venus; Health = Moon/Mars/Sun/Saturn. Classical good = 1.0, own/exalted = 0.75, trine = 0.65, neutral = 0.45, dusthana = 0.15 (−0.10 retrograde).',
      hg: 'Gochar weighted rule (probability nahi): Love = Shukra/Moon/Guru; Career = Shani/Surya/Budh/Mangal; Money = Guru/Budh/Shukra; Health = Moon/Mangal/Surya/Shani. Good = 1.0, own/exalt = 0.75, trine = 0.65, neutral = 0.45, dusthana = 0.15 (−0.10 retro).',
      hi: 'गोचर भारित नियम (संभावना प्रतिशत नहीं): प्रेम = शुक्र/चन्द्र/गुरु; करियर = शनि/सूर्य/बुध/मंगल; धन = गुरु/बुध/शुक्र; स्वास्थ्य = चन्द्र/मंगल/सूर्य/शनि। शुभ = 1.0, स्वराशि/उच्च = 0.75, त्रिकोण = 0.65, सामान्य = 0.45, दुस्थान = 0.15 (−0.10 वक्री)।'
    }[L];

    var moonTheme = MOON_HOUSE[L][houses.moon];
    var moonSignName = signNames[sky.signs.moon];
    var jupSignName = signNames[sky.signs.jupiter];
    var satSignName = signNames[sky.signs.saturn];
    var sunSignName = signNames[sky.signs.sun];
    var venSignName = signNames[sky.signs.venus];
    var mercSignName = signNames[sky.signs.mercury];
    var marsSignName = signNames[sky.signs.mars];

    var retroNote = function (k) {
      if (!sky.retro[k]) return '';
      return L === 'hi' ? ' (वक्री)' : (L === 'hg' ? ' (Vakri)' : ' (R)');
    };

    // Build genuinely distinct, astronomy-cited daily guidance for every sign
    var overall, love, career, money, health;
    if (L === 'en') {
      overall = `With the Moon transiting ${moonSignName} (your ${ord(houses.moon)} house, ${nakName} Nakshatra), today highlights ${moonTheme}. Jupiter in your ${ord(houses.jupiter)} house (${jupSignName}${retroNote('jupiter')}) ${fav.jupiter ? 'supports perspective and steadier outcomes' : 'invites patience and double-checking expectations'}. ${favCount}/9 planets sit in supportive Gochar houses (${satTag}).`;
      love = `Venus in ${venSignName} (${ord(houses.venus)} house${retroNote('venus')}) shapes bonds: ${fav.venus ? VENUS_LOVE.en.good : (sky.retro.venus ? VENUS_LOVE.en.care : VENUS_LOVE.en.mid)} Moon in the ${ord(houses.moon)} house sets today's emotional tone.`;
      career = `Sun in ${sunSignName} (${ord(houses.sun)} house) drives visibility while Saturn in ${satSignName} (${ord(houses.saturn)} house${retroNote('saturn')}) tests consistency. ${fav.sun || fav.mercury ? 'Good day for clear communication, written follow-ups and structured execution.' : 'Keep pace steady, document commitments and avoid rushing big approvals.'}`;
      money = `Jupiter (${ord(houses.jupiter)} house) and Mercury in ${mercSignName} (${ord(houses.mercury)} house${retroNote('mercury')}) guide financial decisions. ${fav.jupiter && fav.mercury ? 'Review plans calmly — steady budgeting or follow-ups work well.' : 'Track small expenses, verify figures twice and avoid impulsive purchases or loans.'}`;
      health = `Mars in ${marsSignName} (${ord(houses.mars)} house${retroNote('mars')}) and Moon (${ord(houses.moon)} house) reflect your energy rhythm. ${fav.mars && fav.moon ? 'Channel momentum into a balanced walk, hydration and regular meals.' : 'Prioritize rest, light fresh food, screen breaks and unhurried sleep.'} (General wellness note, not medical advice.)`;
    } else if (L === 'hg') {
      overall = `Aaj ${signNames[rIdx]} rashi walon ke liye Moon ${moonSignName} (aapke ${houses.moon}th house, ${nakName} nakshatra) me hai — focus rahega: ${moonTheme}. Guru ${jupSignName} (${houses.jupiter}th house${retroNote('jupiter')}) ${fav.jupiter ? 'achha support aur sahi soch de rahe hain' : 'patience aur reality check mang rahe hain'}. Gochar me ${favCount}/9 grah favourable hain (${satTag}).`;
      love = `Shukra ${venSignName} (${houses.venus}th house${retroNote('venus')}) me hai: ${fav.venus ? VENUS_LOVE.hg.good : (sky.retro.venus ? VENUS_LOVE.hg.care : VENUS_LOVE.hg.mid)} ${houses.moon}th house ka Moon emotional tone decide karega.`;
      career = `Surya ${sunSignName} (${houses.sun}th house) aur Shani ${satSignName} (${houses.saturn}th house${retroNote('saturn')}) ka asar: ${fav.sun || fav.mercury ? 'clear baat-cheet, mails aur planned execution ke liye accha din.' : 'kaam steady pace par rakhein, written record rakhein aur jaldbaazi taalein.'}`;
      money = `Guru (${houses.jupiter}th house) aur Budh ${mercSignName} (${houses.mercury}th house${retroNote('mercury')}) paiso ka flow dikha rahe hain. ${fav.jupiter && fav.mercury ? 'Budget review aur pending follow-up ke liye accha waqt.' : 'Chhote kharche note karein, calculation dobara check karein aur impulse spending taalein.'}`;
      health = `Mangal ${marsSignName} (${houses.mars}th house${retroNote('mars')}) aur Moon (${houses.moon}th house) ke hisab se energy: ${fav.mars && fav.moon ? 'walk, paani aur regular meals se energy balanced rahegi.' : 'rest, halka ghar ka khana aur proper sleep par dhyan dein.'} (Wellness tip only, medical advice nahi.)`;
    } else {
      overall = `आज ${signNames[rIdx]} राशि के लिए चन्द्र ${moonSignName} (${houses.moon}वें भाव, ${nakName} नक्षत्र) में गोचर कर रहे हैं — आज का केंद्र: ${moonTheme}। गुरु ${jupSignName} (${houses.jupiter}वें भाव${retroNote('jupiter')}) ${fav.jupiter ? 'सकारात्मक दृष्टि और स्थिर सहयोग दे रहे हैं' : 'धैर्य और व्यावहारिक समीक्षा का संकेत दे रहे हैं'}। कुल ${favCount}/9 ग्रह अनुकूल गोचर में हैं (${satTag})।`;
      love = `शुक्र ${venSignName} (${houses.venus}वें भाव${retroNote('venus')}) में हैं: ${fav.venus ? VENUS_LOVE.hi.good : (sky.retro.venus ? VENUS_LOVE.hi.care : VENUS_LOVE.hi.mid)} ${houses.moon}वें भाव का चन्द्र मन की गति दर्शाता है।`;
      career = `सूर्य ${sunSignName} (${houses.sun}वें भाव) और शनि ${satSignName} (${houses.saturn}वें भाव${retroNote('saturn')}) के गोचर में ${fav.sun || fav.mercury ? 'स्पष्ट संवाद, लिखित रिकॉर्ड और समयबद्ध कार्य से लाभ मिलेगा।' : 'काम की गति संतुलित रखें, दस्तावेज़ जाँचें और जल्दबाज़ी से बचें।'}`;
      money = `गुरु (${houses.jupiter}वें भाव) और बुध ${mercSignName} (${houses.mercury}वें भाव${retroNote('mercury')}) से ${fav.jupiter && fav.mercury ? 'बजट समीक्षा और लंबित लेन-देन की जाँच के लिए अनुकूल दिन।' : 'छोटे खर्चों पर नज़र रखें, आँकड़े दोहराएँ और आवेगी खरीद या उधार से बचें।'}`;
      health = `मंगल ${marsSignName} (${houses.mars}वें भाव${retroNote('mars')}) व चन्द्र (${houses.moon}वें भाव) अनुसार ऊर्जा: ${fav.mars && fav.moon ? 'टहलने, जल और नियमित भोजन से उत्साह बना रहेगा।' : 'विश्राम, हल्का भोजन और पूरी नींद को प्राथमिकता दें।'} (केवल सामान्य जीवनशैली सुझाव, चिकित्सा सलाह नहीं।)`;
    }

    // Choose free/low-cost daily habit linked to the first non-favourable classical planet (fallback: weekday lord)
    var wd = WEEKDAY_INFO[sky.weekday] || WEEKDAY_INFO[0];
    var focusOrder = ['moon', 'mercury', 'jupiter', 'venus', 'sun', 'mars', 'saturn'];
    var remPlanet = wd.lord;
    for (var i = 0; i < focusOrder.length; i++) {
      if (!fav[focusOrder[i]]) { remPlanet = focusOrder[i]; break; }
    }
    var remedy = FREE_REMEDIES[remPlanet][L];

    var transitSummary = [
      pNames.moon + ' H' + houses.moon + ' (' + moonSignName + ')',
      pNames.sun + ' H' + houses.sun + ' (' + sunSignName + ')',
      pNames.jupiter + ' H' + houses.jupiter + retroNote('jupiter'),
      pNames.saturn + ' H' + houses.saturn + retroNote('saturn')
    ].join(' · ');

    var transitChips = PLANET_KEYS.map(function (k) {
      return {
        planet: k,
        name: pNames[k],
        sign: signNames[sky.signs[k]],
        house: houses[k],
        retro: !!sky.retro[k],
        favourable: fav[k]
      };
    });

    return {
      date: sky.date,
      source: 'sidereal-gochar-v1',
      engine: sky.engine,
      ayanamsaDeg: sky.ayanamsaDeg,
      moonNakshatra: nakName,
      moonPada: sky.moonPada,
      tithiLabel: sky.tithi.label,
      favCount: favCount,
      totalPlanets: 9,
      badgeText: favCount + '/9 Gochar',
      saturnPhase: satPhase,
      saturnTag: satTag,
      transitSummary: transitSummary,
      transits: transitChips,
      houses: houses,
      overall: overall,
      love: love,
      career: career,
      money: money,
      health: health,
      remedy: remedy,
      remedyPlanet: pNames[remPlanet],
      color: wd.color[L],
      luckyNumber: ((rIdx + wd.num) % 9) + 1,
      luckyTime: wd.win[L],
      levels: {
        overall: { key: levels.overall.key, stars: levels.overall.stars, score: levels.overall.score, label: levels.overall.label[L] },
        love: { key: levels.love.key, stars: levels.love.stars, score: levels.love.score, label: levels.love.label[L] },
        career: { key: levels.career.key, stars: levels.career.stars, score: levels.career.score, label: levels.career.label[L] },
        money: { key: levels.money.key, stars: levels.money.stars, score: levels.money.score, label: levels.money.label[L] },
        health: { key: levels.health.key, stars: levels.health.stars, score: levels.health.score, label: levels.health.label[L] }
      },
      ratingRule: ratingRule
    };
  }

  return {
    GOCHAR_GOOD: GOCHAR_GOOD,
    AREA_WEIGHTS: AREA_WEIGHTS,
    computeSky: computeSky,
    dailyForTransit: dailyForTransit
  };
});
