// Interactive 3-Card Tarot Reading (22 Major Arcana, Past / Present / Future, zero bloat, hi/en/hg)
(function (root) {
  'use strict';

  var CARDS = [
    { n: 0, sym: '🃏', en: 'The Fool', hi: 'द फूल (नई शुरुआत)', hg: 'The Fool (Nayi Shuruat)', up: 'Fresh start, leap of faith, exciting unexpected opening.', rev: 'Pause before rushing — check facts first.', love: 'New spark or fresh chapter awaits; stay open yet grounded.', career: 'Good time to launch a new idea after basic planning.', yes: 'YES' },
    { n: 1, sym: '✨', en: 'The Magician', hi: 'द मैजिशियन (शक्ति)', hg: 'The Magician (Shakti)', up: 'You already have the tools and skill to manifest success.', rev: 'Scattered focus or mixed signals — simplify your goal.', love: 'Strong attraction and clear communication open doors.', career: 'Take initiative now; your talent gets noticed.', yes: 'YES' },
    { n: 2, sym: '🌙', en: 'The High Priestess', hi: 'हाई प्रीस्टेस (अंतर्ज्ञान)', hg: 'High Priestess (Intuition)', up: 'Trust your quiet gut instinct; hidden facts are surfacing.', rev: 'Overthinking or ignoring red flags — wait for clarity.', love: 'Read between the lines; patience reveals true feelings.', career: 'Research quietly before signing or announcing.', yes: 'WAIT' },
    { n: 3, sym: '👑', en: 'The Empress', hi: 'द एम्प्रेस (समृद्धि)', hg: 'The Empress (Samriddhi)', up: 'Abundance, warmth, creativity and nurturing growth.', rev: 'Over-giving or neglect of self-care — restore balance.', love: 'Deep affection, fertility, marriage & home harmony.', career: 'Creative projects and businesses bloom steadily.', yes: 'YES' },
    { n: 4, sym: '🏛️', en: 'The Emperor', hi: 'द एम्परर (स्थिरता)', hg: 'The Emperor (Sthirta)', up: 'Structure, discipline, authority and stable foundations.', rev: 'Control issues or stubborn ego slowing progress.', love: 'Committed, protective partner; soften rigidity.', career: 'Leadership, promotion or solid business rules pay off.', yes: 'YES' },
    { n: 5, sym: '🪔', en: 'The Hierophant', hi: 'द हायरोफैंट (मार्गदर्शन)', hg: 'The Hierophant (Guidance)', up: 'Tradition, mentor wisdom, blessings and formal steps.', rev: 'Break an outdated habit; find your own authentic path.', love: 'Traditional commitment, family approval or engagement.', career: 'Seek a trusted mentor, certification or structured role.', yes: 'YES' },
    { n: 6, sym: '❤️', en: 'The Lovers', hi: 'द लवर्स (प्रेम)', hg: 'The Lovers (Prem)', up: 'Aligned hearts, mutual choice and meaningful bond.', rev: 'Indecision, temptation or miscommunication — talk honestly.', love: 'Strong soulmate chemistry and heartfelt choice.', career: 'Winning partnership or values-aligned job offer.', yes: 'YES' },
    { n: 7, sym: '🏇', en: 'The Chariot', hi: 'द चैरियट (विजय)', hg: 'The Chariot (Vijay)', up: 'Driven victory, determination and forward travel.', rev: 'Stalled momentum or inner tug-of-war — pick one lane.', love: 'Bold step forward closes distance; avoid rushing.', career: 'Fast advancement, travel or beating competition.', yes: 'YES' },
    { n: 8, sym: '🦁', en: 'Strength', hi: 'स्ट्रेंथ (धैर्य)', hg: 'Strength (Dhairya)', up: 'Quiet courage, patience and calm mastery over stress.', rev: 'Self-doubt or burnout — rest and rebuild confidence.', love: 'Gentle empathy heals past tension deeply.', career: 'Steady persistence beats loud pressure right now.', yes: 'YES' },
    { n: 9, sym: '🕯️', en: 'The Hermit', hi: 'द हर्मिट (आत्ममंथन)', hg: 'The Hermit (Clarity)', up: 'Step back for inner clarity; wise solitude brings answers.', rev: 'Too isolated — reconnect with trusted people.', love: 'Give space to reflect before making a big promise.', career: 'Deep learning, specialization or solo planning wins.', yes: 'WAIT' },
    { n: 10, sym: '🎡', en: 'Wheel of Fortune', hi: 'व्हील ऑफ़ फ़ॉर्च्यून (भाग्य)', hg: 'Wheel of Fortune (Bhagya)', up: 'Lucky turning point — destiny shifts in your favor.', rev: 'Temporary delay; stay adaptable while cycles reset.', love: 'Fated meeting or sudden positive relationship shift.', career: 'Unexpected opportunity or lucky timing swing.', yes: 'YES' },
    { n: 11, sym: '⚖️', en: 'Justice', hi: 'जस्टिस (न्याय)', hg: 'Justice (Nyay)', up: 'Fair karma, truth, balanced outcomes and clear contracts.', rev: 'Unfair delay or missing truth — double-check paperwork.', love: 'Honest accountability brings peace and fairness.', career: 'Legal, exam, interview or audit resolves fairly.', yes: 'MAYBE' },
    { n: 12, sym: '🔄', en: 'The Hanged Man', hi: 'द हैंग्ड मैन (ठहराव)', hg: 'The Hanged Man (Pause)', up: 'New perspective comes when you stop forcing outcomes.', rev: 'Resistance creates unnecessary delay — let go gently.', love: 'Wait calmly instead of chasing; perspective shifts soon.', career: 'Strategic pause prepares a smarter comeback.', yes: 'WAIT' },
    { n: 13, sym: '🌅', en: 'Transformation (Card XIII)', hi: 'परिवर्तन (कार्ड XIII)', hg: 'Badlav / New Chapter (Card XIII)', up: 'Clean ending of an old chapter leading to real rebirth.', rev: 'Clinging to what already ended delays better blessings.', love: 'Release old baggage so healthier love can enter.', career: 'Major pivot or job change brings fresh growth.', yes: 'NO' },
    { n: 14, sym: '🕊️', en: 'Temperance', hi: 'टेम्परेंस (संतुलन)', hg: 'Temperance (Balance)', up: 'Patience, healing, harmony and steady blended progress.', rev: 'Imbalance or impatience — slow down and recalibrate.', love: 'Peaceful reconciliation and calm emotional healing.', career: 'Balanced teamwork & steady income growth.', yes: 'YES' },
    { n: 15, sym: '⛓️', en: 'The Devil', hi: 'द डेविल (आसक्ति)', hg: 'The Devil (Attachment)', up: 'Notice unhealthy attachment, stress or impulse habits.', rev: 'Breaking free from a toxic loop or draining pattern.', love: 'Set clear boundaries; choose peace over obsession.', career: 'Watch burnout, bad debt or tempting shortcuts.', yes: 'NO' },
    { n: 16, sym: '⚡', en: 'The Tower', hi: 'द टावर (अचानक सच)', hg: 'The Tower (Sudden Shift)', up: 'Sudden truth shakes shaky plans so stronger ones rise.', rev: 'Near-miss wakeup call — fix weak foundations early.', love: 'Truth clears illusions; rebuild on honesty.', career: 'Sudden shift pushes you toward a sturdier path.', yes: 'NO' },
    { n: 17, sym: '⭐', en: 'The Star', hi: 'द स्टार (आशा)', hg: 'The Star (Aasha)', up: 'Renewal, hope, healing and calm wish fulfillment.', rev: 'Low faith right now — small daily wins restore glow.', love: 'Deep healing, genuine hope and warm reconnection.', career: 'Public recognition, creative shine & long-term luck.', yes: 'YES' },
    { n: 18, sym: '🌘', en: 'The Moon', hi: 'द मून (भ्रम)', hg: 'The Moon (Confusion)', up: 'Emotions run deep; avoid rushing decisions in fog.', rev: 'Confusion is lifting; truth becomes easier to see.', love: 'Clarify doubts kindly instead of assuming the worst.', career: 'Hold off big risks until full facts are visible.', yes: 'WAIT' },
    { n: 19, sym: '☀️', en: 'The Sun', hi: 'द सन (सफलता)', hg: 'The Sun (Safalta)', up: 'Pure joy, clarity, vitality, success and warm blessings.', rev: 'Brief cloud passing — bright success is still ahead.', love: 'Happiness, mutual pride, celebration and marriage joy.', career: 'Breakthrough growth, praise and strong financial shine.', yes: 'YES' },
    { n: 20, sym: '🎺', en: 'Judgement', hi: 'जजमेंट (पुकार)', hg: 'Judgement (Awakening)', up: 'Big calling, second chance and decisive breakthrough.', rev: 'Self-criticism holding back your next big step.', love: 'Honest closure or meaningful second chance.', career: 'Major promotion, review success or life purpose shift.', yes: 'YES' },
    { n: 21, sym: '🌍', en: 'The World', hi: 'द वर्ल्ड (पूर्णता)', hg: 'The World (Completion)', up: 'Successful completion, travel, mastery and full circle.', rev: 'Almost done — finish the last loose end calmly.', love: 'Fulfilling milestone, long-distance reunion or marriage.', career: 'Global reach, goal achievement & proud reward.', yes: 'YES' }
  ];

  function drawThree() {
    var pool = CARDS.slice();
    var out = [];
    for (var i = 0; i < 3; i++) {
      var idx = Math.floor(Math.random() * pool.length);
      var c = pool.splice(idx, 1)[0];
      out.push({ card: c, reversed: Math.random() < 0.28 });
    }
    return out;
  }

  var api = { CARDS: CARDS, drawThree: drawThree };
  root.TarotEngine = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;

  if (typeof document === 'undefined') return;

  function boot() {
    var U = root.ToolsUI;
    var btn = document.getElementById('tarot-draw-btn');
    var grid = document.getElementById('tarot-grid');
    var summary = document.getElementById('tarot-summary');
    var topicSel = document.getElementById('tarot-topic');
    var shareBtn = document.getElementById('tarot-share-btn');
    var askBtn = document.getElementById('tarot-ask-btn');
    if (!btn || !grid || !summary) return;
    var lang = (U && U.lang) || document.body.getAttribute('data-lang') || 'hi';
    var chatPrefix = ({ en: '', hg: '/hinglish', hi: '/hi', or: '/or' }[lang] || '') + '/kp-chat/';
    var lastDraw = null;

    var slotLabels = lang === 'hi'
      ? ['अतीत / जड़', 'वर्तमान ऊर्जा', 'आने वाला परिणाम']
      : (lang === 'hg' ? ['Past / Root', 'Present Energy', 'Future Outcome'] : ['Past / Root', 'Present Energy', 'Future Outcome']);

    function nameOf(c) { return lang === 'hi' ? c.hi : (lang === 'hg' ? c.hg : c.en); }

    function runDraw() {
      var topic = (topicSel && topicSel.value) || 'love';
      var picks = drawThree();
      lastDraw = { topic: topic, picks: picks };
      var cardsHtml = picks.map(function (p, i) {
        var c = p.card;
        var msg = topic === 'love' ? c.love : (topic === 'career' ? c.career : (p.reversed ? c.rev : c.up));
        var ori = p.reversed
          ? (lang === 'hi' ? 'उल्टा (सावधानी)' : (lang === 'hg' ? 'Reversed (Dhyan)' : 'Reversed'))
          : (lang === 'hi' ? 'सीधा (सकारात्मक)' : (lang === 'hg' ? 'Upright (Positive)' : 'Upright'));
        return '<article class="tarot-card' + (p.reversed ? ' is-rev' : '') + '">' +
          '<span class="tarot-slot">' + slotLabels[i] + '</span>' +
          '<div class="tarot-art" aria-hidden="true">' + c.sym + '</div>' +
          '<h3>' + nameOf(c) + '</h3>' +
          '<span class="tarot-ori">' + ori + '</span>' +
          '<p>' + msg + '</p>' +
          '</article>';
      }).join('');
      grid.innerHTML = cardsHtml;

      var fut = picks[2];
      var yn = fut.reversed && fut.card.yes === 'YES' ? 'MAYBE' : fut.card.yes;
      var ynTxt = yn === 'YES'
        ? (lang === 'hi' ? 'सकारात्मक संकेत (हाँ) ✓' : 'Strong Positive (YES) ✓')
        : (yn === 'NO'
          ? (lang === 'hi' ? 'अभी रोक / बदलाव बेहतर' : 'Pause / Rethink (NO)')
          : (lang === 'hi' ? 'धैर्य रखें — स्पष्टता आ रही है' : 'Wait / Mixed (' + yn + ')'));
      summary.innerHTML = '<div class="np-score-box is-' + (yn === 'YES' ? 'best' : (yn === 'NO' ? 'avoid' : 'mixed')) + '">' +
        '<span class="np-badge">' + (topic.toUpperCase()) + ' TAROT</span>' +
        '<h3>' + ynTxt + '</h3>' +
        '<p style="margin:0">' + (lang === 'hi'
          ? 'अंतिम कार्ड ' + nameOf(fut.card) + ' दिखाता है: ' + (fut.reversed ? fut.card.rev : fut.card.up)
          : 'Outcome card ' + nameOf(fut.card) + ': ' + (fut.reversed ? fut.card.rev : fut.card.up)) + '</p>' +
        '</div>';
      summary.hidden = false;
      if (shareBtn) shareBtn.hidden = false;
      if (askBtn) {
        var names = picks.map(function (p) { return p.card.en + (p.reversed ? '(Rev)' : ''); }).join(', ');
        askBtn.href = chatPrefix + '?q=' + encodeURIComponent('My 3-card Tarot reading for ' + topic + ' showed: ' + names + '. Cross-check this honestly with my astrology chart & give simple guidance.');
        askBtn.hidden = false;
      }
    }

    btn.addEventListener('click', runDraw);
    if (shareBtn && shareBtn.addEventListener) {
      shareBtn.addEventListener('click', function () {
        if (!lastDraw || !root.ShareCard) return;
        var fut = lastDraw.picks[2];
        var yn = fut.reversed && fut.card.yes === 'YES' ? 'MAYBE' : fut.card.yes;
        root.ShareCard.share({
          fileName: 'tarot-' + lastDraw.topic,
          eyebrow: '3-Card Tarot Reading',
          title: lastDraw.topic.toUpperCase() + ' GUIDANCE',
          hero: yn,
          verdict: fut.card.en + (fut.reversed ? ' (Reversed)' : ''),
          bullets: lastDraw.picks.map(function (p, idx) {
            return slotLabels[idx] + ': ' + p.card.en + (p.reversed ? ' (Rev)' : '');
          })
        });
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(typeof window !== 'undefined' ? window : globalThis);
