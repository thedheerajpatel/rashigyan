import { REGIONAL } from './i18n.mjs';
import { page, pathFor, breadcrumbLd } from './layout.mjs';

export function regionalChatCopy(code) {
  const data = REGIONAL[code], text = data.text;
  return {
    crumb: text.title, eyebrow: text.tagline, h1: text.h1, lead: text.lead,
    modes: { birth: text.birth, horary: text.horary },
    labels: {
      name: text.name, namePh: text.name, date: text.date, time: text.time, city: text.city,
      cityPh: text.cityPh, hNum: text.hNum, hDate: text.hDate, hTime: text.hTime,
      hCity: text.place, loadBirth: text.load, loadHorary: text.send + ' →', tzNote: text.privacy
    },
    defaultCity: 'Delhi',
    chat: {
      title: text.title, newChat: text.newChat, share: text.share, copied: text.copied,
      summaryToggle: text.details, promptH: text.nextPrompt, inputLabel: text.input,
      inputPh: text.input, micLabel: text.micStart, send: text.send, sending: text.sending,
      emptyHint: text.empty, keyToggle: 'API Key', keyLabel: 'Gemini API Key', keyPh: 'AIza...',
      keySave: text.keySave, keyNote: text.errMissingKey, disclaimer: text.disclaimer
    },
    suggestions: data.questions.map(question => [question, question]),
    explainEyebrow: text.tagline, explainH2: text.how,
    cards: [[text.how, text.howBody], [text.privacy, text.disclaimer], [data.name, text.notice]],
    faqs: [[text.how, text.howBody], [text.noTime + '?', text.lead]],
    seoTitle: text.brand + ' – ' + text.title,
    seoDesc: text.lead
  };
}

export function regionalHomePage(code) {
  const data = REGIONAL[code], text = data.text;
  const content = `<section class="section">
  <div class="wrap regional-home">
    <span class="eyebrow">${data.name} · ${text.tagline}</span>
    <h1>${text.h1}</h1>
    <p class="lead">${text.lead}</p>
    <div class="hero__actions"><a class="btn btn--gold" href="/kp-chat/">${text.start}</a></div>
    <p class="form-note">${text.privacy}</p>
    <div class="grid grid--3 regional-topics">${data.questions.slice(0, 3).map(question => `<a class="card" href="${pathFor(code, '/kp-chat/')}?q=${encodeURIComponent(question)}"><h2>${question}</h2><span>${text.start}</span></a>`).join('')}</div>
    <div class="card regional-note"><h2>${text.how}</h2><p>${text.howBody}</p><p>${text.noTime} — BNN · ${text.moonStar}</p></div>
    <div class="card regional-note"><h2>${text.englishTools}</h2><p>${text.notice}</p><div class="hero__actions"><a class="btn btn--line" href="/en/kundli/" lang="en">Kundli (English)</a><a class="btn btn--line" href="/en/numerology/" lang="en">Numerology (English)</a></div></div>
    <p class="form-note">${text.disclaimer}</p>
  </div>
</section>`;
  return page({
    title: text.brand, description: text.lead, pathKey: '/', content, lang: code, isHome: true,
    jsonLd: [breadcrumbLd([['/', text.home]], code)]
  });
}
