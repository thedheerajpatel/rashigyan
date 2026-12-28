// Honest Odia (or) site copy layer built over PAGES_EN + native Odia labels from REGIONAL.or.
// Long-form reference essays stay in clear English until native-speaker Odia review is complete.
import { REGIONAL } from './i18n.mjs';
import { PAGES_EN } from './pages-intl.mjs';
import { RASHI_EN, NAK_EN } from './data-intl.mjs';

const OR_DATA = REGIONAL.or;
const OR_T = OR_DATA.text;
const OR_NOTICE = 'ଟିପ୍ପଣୀ: ମୁଖ୍ୟ ପେଜ୍, ନେଭିଗେସନ୍, ଫର୍ମ, ଦୈନିକ ଗୋଚର ରାଶିଫଳ ଏବଂ AI ଗୁରୁ ଚାଟ୍ ଓଡ଼ିଆରେ ଅଛି। ବିସ୍ତୃତ ସନ୍ଦର୍ଭ ଲେଖାଗୁଡ଼ିକ ଓଡ଼ିଆ ସମୀକ୍ଷା ପର୍ଯ୍ୟନ୍ତ ଇଂରାଜୀରେ ପ୍ରଦର୍ଶିତ ହୋଇଛି।';

export const RASHI_OR = RASHI_EN.map((r, i) => ({
  ...r,
  name: OR_DATA.rashis[i] || r.en
}));

export const NAK_OR = NAK_EN;

export const PAGES_OR = {
  ...PAGES_EN,
  updatedLabel: 'ଶେଷ ଅପଡେଟ୍',
  kundli: {
    ...PAGES_EN.kundli,
    crumb: 'ଜନ୍ମ କୁଣ୍ଡଳୀ',
    eyebrow: 'ମାଗଣା ଟୁଲ୍ · ବ୍ରାଉଜରରେ ଗଣନା',
    h1: 'ମାଗଣା ଜନ୍ମ କୁଣ୍ଡଳୀ ତିଆରି କରନ୍ତୁ',
    lead: 'ଜନ୍ମ ତାରିଖ, ସମୟ ଓ ସ୍ଥାନ ଦିଅନ୍ତୁ — ଲଗ୍ନ, ନବାଂଶ (D9), ଚନ୍ଦ୍ର ରାଶି, ନକ୍ଷତ୍ର ଓ ଦଶା ସହଜ ଭାଷାରେ ଦେଖନ୍ତୁ। ' + OR_NOTICE,
    seoTitle: 'ମାଗଣା ଜନ୍ମ କୁଣ୍ଡଳୀ — ଲଗ୍ନ, D9, ନକ୍ଷତ୍ର ଓ ମହାଦଶା',
    seoDesc: 'ଆପଣଙ୍କ ଜନ୍ମ ତାରିଖ, ସମୟ ଓ ସ୍ଥାନରୁ ମାଗଣା ଓଡ଼ିଆ ଜନ୍ମ କୁଣ୍ଡଳୀ (D1 + D9), ଚନ୍ଦ୍ର ରାଶି, ନକ୍ଷତ୍ର ଓ ବିଂଶୋତ୍ତରୀ ମହାଦଶା ଦେଖନ୍ତୁ।',
    labels: {
      ...PAGES_EN.kundli.labels,
      name: OR_T.name, date: OR_T.date, time: OR_T.time, city: OR_T.city, cityPh: OR_T.cityPh,
      submit: 'କୁଣ୍ଡଳୀ ଦେଖନ୍ତୁ',
      privacy: OR_T.privacy
    },
    result: {
      ...PAGES_EN.kundli.result,
      summaryTitle: 'କୁଣ୍ଡଳୀ ସାରାଂଶ',
      planetsTitle: 'ଗ୍ରହ ଅବସ୍ଥାନ',
      dashaTitle: 'ବିଂଶୋତ୍ତରୀ ମହାଦଶା',
      mangalTitle: 'ମଙ୍ଗଳ ଦୋଷ ଓ ରତ୍ନ'
    }
  },
  panchang: {
    ...PAGES_EN.panchang,
    crumb: 'ଦୈନିକ ପଞ୍ଚାଙ୍ଗ',
    eyebrow: 'ତିଥି · ନକ୍ଷତ୍ର · ରାହୁ କାଳ',
    h1: 'ଆଜିର ପଞ୍ଚାଙ୍ଗ ଓ ମୁହୂର୍ତ୍ତ',
    lead: 'ଯେକୌଣସି ତାରିଖ ଓ ସହର ପାଇଁ ସୂର୍ଯ୍ୟୋଦୟ, ସୂର୍ଯ୍ୟାସ୍ତ, ତିଥି, ନକ୍ଷତ୍ର, ରାହୁ କାଳ ଓ ଚଉଘଡ଼ିଆ। ' + OR_NOTICE,
    labels: {
      ...PAGES_EN.panchang.labels,
      submit: 'ପଞ୍ଚାଙ୍ଗ ଦେଖନ୍ତୁ',
      privacy: OR_T.privacy
    }
  },
  milan: {
    ...PAGES_EN.milan,
    crumb: 'କୁଣ୍ଡଳୀ ମିଳନ (36)',
    eyebrow: 'ଅଷ୍ଟକୂଟ 36 ଗୁଣ ମିଳନ',
    h1: 'ବିବାହ ପାଇଁ କୁଣ୍ଡଳୀ ମିଳନ (36 ଗୁଣ)',
    lead: 'ଉଭୟଙ୍କ ଜନ୍ମ ତଥ୍ୟ ଦେଇ 36 ଗୁଣ ମିଳନ ଓ ମଙ୍ଗଳ ଦୋଷ ଯାଞ୍ଚ କରନ୍ତୁ। ' + OR_NOTICE,
    seoTitle: 'କୁଣ୍ଡଳୀ ମିଳନ — 36 ଗୁଣ ଅଷ୍ଟକୂଟ ବିବାହ ମିଳନ',
    seoDesc: 'ବର ଓ କନ୍ୟାଙ୍କ ଜନ୍ମ ତଥ୍ୟରୁ 36 ଗୁଣ ଅଷ୍ଟକୂଟ ମିଳନ, ନାଡ଼ୀ-ଭକୂଟ-ଗଣ ଓ ମଙ୍ଗଳ ଦୋଷ ଓଡ଼ିଆରେ ଯାଞ୍ଚ କରନ୍ତୁ।',
    boyTitle: 'ବରଙ୍କ ତଥ୍ୟ',
    girlTitle: 'କନ୍ୟାଙ୍କ ତଥ୍ୟ',
    labels: {
      ...PAGES_EN.milan.labels,
      name: OR_T.name, date: OR_T.date, time: OR_T.time, city: OR_T.city, cityPh: OR_T.cityPh,
      submit: 'ମିଳନ ଯାଞ୍ଚ କରନ୍ତୁ',
      privacy: OR_T.privacy
    }
  },
  sadesati: {
    ...PAGES_EN.sadesati,
    crumb: 'ଶନି ସାଢ଼େ ସାତୀ',
    h1: 'ଶନି ସାଢ଼େ ସାତୀ ଓ ଢୈୟା କ୍ୟାଲକୁଲେଟର',
    lead: 'ଆପଣଙ୍କ ଚନ୍ଦ୍ର ରାଶି ଅନୁସାରେ ବର୍ତ୍ତମାନର ଶନି ଗୋଚର ଓ ସାଢ଼େ ସାତୀ ସ୍ଥିତି ଜାଣନ୍ତୁ। ' + OR_NOTICE
  },
  numerology: {
    ...PAGES_EN.numerology,
    crumb: 'ଅଙ୍କ ଜ୍ୟୋତିଷ',
    h1: 'ଅଙ୍କ ଜ୍ୟୋତିଷ — ମୂଳାଙ୍କ, ଭାଗ୍ୟାଙ୍କ ଓ ନାମାଙ୍କ',
    lead: 'ଜନ୍ମ ତାରିଖ ଓ ନାମରୁ ମୂଳାଙ୍କ, ଭାଗ୍ୟାଙ୍କ, ମୋବାଇଲ୍ ନମ୍ବର ଓ ଶୁଭ ସଙ୍କେତ ଜାଣନ୍ତୁ। ' + OR_NOTICE
  },
  kp: {
    ...PAGES_EN.kp,
    crumb: 'KP କୁଣ୍ଡଳୀ ରିପୋର୍ଟ',
    h1: 'KP ଜ୍ୟୋତିଷ କ୍ୟାଲକୁଲେଟର ଓ ପୂର୍ଣ୍ଣ ରିପୋର୍ଟ',
    lead: 'KP ଅୟନାଂଶ (~ଲାହିରୀଠାରୁ 0°05′33″ କମ୍), ପ୍ଲାସିଡସ୍ ଭାବ, ଉପ ସ୍ୱାମୀ, 4-ଷ୍ଟେପ୍ ଓ ଦଶା। ' + OR_NOTICE,
    labels: {
      ...PAGES_EN.kp.labels,
      name: OR_T.name, date: OR_T.date, time: OR_T.time, city: OR_T.city, cityPh: OR_T.cityPh,
      submit: 'KP ରିପୋର୍ଟ ତିଆରି କରନ୍ତୁ',
      privacy: OR_T.privacy
    }
  },
  privacy: {
    ...PAGES_EN.privacy,
    crumb: 'ଗୋପନୀୟତା ନୀତି',
    h1: 'ଗୋପନୀୟତା ନୀତି (Privacy Policy)',
    desc: OR_T.privacy + ' କେବଳ ଅନାମ ଦୈନିକ ଷ୍ଟେପ୍ ଗଣନା (form_started, chart_created, question_asked, error) — କୌଣସି ଜନ୍ମ ତଥ୍ୟ କିମ୍ବା IP ନୁହେଁ। ' + OR_NOTICE
  },
  terms: { ...PAGES_EN.terms, crumb: 'ନିୟମ ଓ ସର୍ତ୍ତ', h1: 'ନିୟମ ଓ ସର୍ତ୍ତ (Terms)' },
  disclaimer: { ...PAGES_EN.disclaimer, crumb: 'ଅସ୍ୱୀକାର', h1: 'ଅସ୍ୱୀକାର (Disclaimer)', desc: OR_T.disclaimer },
  about: { ...PAGES_EN.about, crumb: 'ଆମ ବିଷୟରେ', h1: 'ଧୀରଜ ଆଷ୍ଟ୍ରୋ ଗୁରୁ ବିଷୟରେ' },
  contact: { ...PAGES_EN.contact, crumb: 'ଯୋଗାଯୋଗ', h1: 'ଯୋଗାଯୋଗ (Contact)' }
};
