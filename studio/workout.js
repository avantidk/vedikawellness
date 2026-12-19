/* Wellness Studio tab 7: Workout Guide / Muscle Explorer.
   A small articulated side-view figure (2-bone IK for arms and legs) is animated between key poses.
   Targeted muscles glow on the body. Every move lists steps and common mistakes. */
(function () {
  'use strict';
  var BASE = (document.currentScript && document.currentScript.src || '').replace(/[^/]*$/, '');
  var GROUND = 262, LT = 62, TH = 46, SH_ = 44, UA = 34, FA = 32, NECK = 22, HR = 12, FOOT = 15;
  var NS = 'http://www.w3.org/2000/svg';
  function bi(en, hi) { return '<span class="en">' + en + '</span><span class="hi" lang="hi">' + hi + '</span>'; }
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ------------------------------------------------------------------ data */
  var MU = {
    delts: ['Shoulders', 'कंधे'], traps: ['Upper back (traps)', 'ऊपरी पीठ'], chest: ['Chest', 'सीना'], abs: ['Abs', 'पेट की मांसपेशियां'], obl: ['Obliques', 'बगल का पेट'],
    lats: ['Lats (mid back)', 'पीठ (लैट्स)'], lback: ['Lower back', 'कमर'], glutes: ['Glutes', 'कूल्हे'], quads: ['Thighs (quads)', 'जांघ (आगे)'], hams: ['Hamstrings', 'जांघ (पीछे)'],
    calves: ['Calves', 'पिंडलियां'], biceps: ['Biceps', 'बाइसेप्स'], triceps: ['Triceps', 'ट्राइसेप्स'], fore: ['Forearms', 'कलाई और अग्रबाहु'], hipf: ['Hip flexors', 'कूल्हे के फ्लेक्सर']
  };
  var CATS = [['shoulders', '🏋️', 'Shoulders', 'कंधे'], ['chest', '🤸', 'Chest', 'सीना'], ['core', '🧱', 'Core', 'कोर'], ['legs', '🦵', 'Legs', 'पैर'], ['biceps', '💪', 'Biceps', 'बाइसेप्स'], ['triceps', '🦾', 'Triceps', 'ट्राइसेप्स'], ['arms', '🤲', 'Arms & forearms', 'बाजू और कलाई'], ['back', '🧗', 'Back', 'पीठ'], ['yoga', '🧘', 'Yoga asanas', 'योगासन']];
  var LV = [['Beginner', 'शुरुआती'], ['Medium', 'मध्यम'], ['Advanced', 'एडवांस']];

  var ST = { h: [200, 164], t: 0, fa: [200, 254], ha: ['s', 8, 62] };
  function F(o) { var r = {}, k; for (k in ST) r[k] = ST[k]; for (k in o) r[k] = o[k]; return r; }
  var s = function (x, y) { return ['s', x, y]; }, hh = function (x, y) { return ['h', x, y]; }, gr = function (x) { return [x, 257]; };
  var L = function (a, b) { return [a, b]; };

  /* shared pose sets */
  var HANG0 = { h: [210, 168], t: 0, ha: [210, 40], fa: [178, 226], kb: [1, .3], eb: [-1, 0] };
  var HANG1 = { h: [205, 114], t: 0, ha: [210, 40], fa: [175, 172], kb: [1, .3], eb: [-1, .2], hd: 0 };
  var PUSH0 = { h: [185, 215], t: 70, ha: gr(245), fa: [100, 246], ff: 75, eb: [-1, -.2], kb: [0, 1] };
  var PUSH1 = { h: [183, 236], t: 77, ha: gr(245), fa: [96, 248], ff: 75, eb: [-1, -.4], kb: [0, 1] };
  var CURL0 = F({ ha: s(8, 62) }), CURL1 = F({ ha: s(18, 2), eb: [-1, .2] });
  var HINGE = { h: [168, 170], t: 80, fa: [196, 254], kb: [1, 0] };
  var BENT = { h: [180, 170], t: 70, fa: [196, 254], kb: [1, 0] };
  var LIE = { h: [230, 248], t: -90, fa: [275, 254], kb: [0, -1], ff: -10 };
  var SEAT = { h: [185, 198], t: 5, fa: [240, 254], kb: [1, -.3] };
  var PRONE = { h: [150, 248], t: 90, fa: [60, 248], ff: 170, kb: [0, -1], hd: 0 };

  var EX = [
    /* ================= SHOULDERS ================= */
    { id: 'press', c: 'shoulders', n: L('Dumbbell shoulder press', 'डंबल शोल्डर प्रेस'), lv: 0, d: L('3 sets × 10', '3 सेट × 10'), p: ['delts'], s: ['triceps', 'traps'], pr: ['db'],
      poses: [F({ ha: s(8, 0), eb: [0, 1], l: L('Start: dumbbells at shoulders', 'शुरू: डंबल कंधों पर') }), F({ ha: s(3, -64), eb: [-1, 0], l: L('Press straight up', 'सीधे ऊपर दबाएं') })],
      st: [L('Stand tall, feet hip-width, dumbbells at shoulder height.', 'सीधे खड़े हों, पैर कमर जितने खुले, डंबल कंधे की ऊंचाई पर।'), L('Tighten your tummy and squeeze your glutes.', 'पेट कसें और कूल्हे टाइट रखें।'), L('Press up until arms are straight, without locking hard.', 'बाहें सीधी होने तक ऊपर दबाएं, ज़ोर से लॉक न करें।'), L('Lower slowly to the shoulders.', 'धीरे-धीरे कंधों तक वापस लाएं।')],
      mk: [L('Arching the lower back and leaning back.', 'कमर को मोड़कर पीछे झुकना।'), L('Using leg push (momentum) to lift.', 'पैरों के झटके से वज़न उठाना।'), L('Lowering only half way.', 'आधा ही नीचे लाना।')],
      wr: { n: L('Leaning back', 'पीछे झुकना'), poses: [F({ ha: s(8, 0), eb: [0, 1] }), F({ t: -17, h: [196, 164], ha: s(0, -62), eb: [-1, 0] })] } },
    { id: 'arnold', c: 'shoulders', n: L('Arnold press', 'अर्नोल्ड प्रेस'), lv: 1, d: L('3 sets × 10', '3 सेट × 10'), p: ['delts'], s: ['triceps', 'chest'], pr: ['db'],
      poses: [F({ ha: s(20, 20), eb: [0, 1], l: L('Start: palms facing you at chest', 'शुरू: हथेलियां अपनी ओर, सीने पर') }), F({ ha: s(3, -64), eb: [-1, 0], l: L('Rotate and press overhead', 'घुमाते हुए ऊपर दबाएं') })],
      st: [L('Hold dumbbells at chest height, palms facing you, elbows in front.', 'डंबल सीने की ऊंचाई पर, हथेलियां अपनी ओर, कोहनी आगे।'), L('Press up while turning palms to face forward.', 'ऊपर दबाते हुए हथेलियां आगे की ओर घुमाएं।'), L('Finish with arms straight overhead.', 'बाहें सिर के ऊपर सीधी करें।'), L('Reverse the turn as you lower.', 'नीचे आते समय उल्टा घुमाएं।')],
      mk: [L('Going too heavy and losing the smooth turn.', 'ज़्यादा वज़न से घुमाव बिगड़ना।'), L('Shrugging shoulders to the ears.', 'कंधे कानों तक उचकाना।')] },
    { id: 'fraise', c: 'shoulders', n: L('Front raise', 'फ्रंट रेज़'), lv: 0, d: L('3 sets × 12', '3 सेट × 12'), p: ['delts'], s: ['chest', 'traps'], pr: ['db'],
      poses: [F({ ha: s(8, 60), l: L('Arms down in front of thighs', 'बाहें जांघों के आगे नीचे') }), F({ ha: s(62, -6), eb: [0, -1], l: L('Raise to shoulder height', 'कंधे की ऊंचाई तक उठाएं') })],
      st: [L('Stand tall with a dumbbell in each hand.', 'हर हाथ में डंबल लेकर सीधे खड़े हों।'), L('Raise both arms forward to shoulder height, elbows soft.', 'दोनों बाहें आगे कंधे की ऊंचाई तक उठाएं, कोहनी हल्की मुड़ी।'), L('Pause for one second.', 'एक सेकंड रुकें।'), L('Lower in three counts.', 'तीन गिनती में नीचे लाएं।')],
      mk: [L('Swinging the body to lift.', 'शरीर झुलाकर उठाना।'), L('Lifting above shoulder height.', 'कंधे से ऊपर तक उठाना।')],
      wr: { n: L('Swinging the body', 'शरीर झुलाना'), poses: [F({ ha: s(8, 60) }), F({ t: -14, h: [196, 164], ha: s(60, -30), eb: [0, -1] })] } },
    { id: 'upright', c: 'shoulders', n: L('Upright row', 'अपराइट रो'), lv: 1, d: L('3 sets × 12', '3 सेट × 12'), p: ['delts', 'traps'], s: ['biceps'], pr: ['db'],
      poses: [F({ ha: s(12, 62), l: L('Hang in front of thighs', 'जांघों के आगे लटकाएं') }), F({ ha: s(16, 10), eb: [-.2, -1], l: L('Elbows lead up to chest height', 'कोहनी आगे चलकर सीने तक') })],
      st: [L('Hold dumbbells close in front of your thighs.', 'डंबल जांघों के पास सामने रखें।'), L('Pull straight up along the body, elbows higher than hands.', 'शरीर के पास से सीधे ऊपर खींचें, कोहनी हाथों से ऊंची।'), L('Stop at chest height.', 'सीने की ऊंचाई पर रुकें।'), L('Lower with control.', 'नियंत्रण से नीचे लाएं।')],
      mk: [L('Pulling above the chest, which pinches the shoulder.', 'सीने से ऊपर खींचना, इससे कंधे में दबाव पड़ता है।'), L('Keeping the weight far from the body.', 'वज़न को शरीर से दूर रखना।')] },
    { id: 'pike', c: 'shoulders', n: L('Pike push-up', 'पाइक पुश-अप'), lv: 2, d: L('3 sets × 8', '3 सेट × 8'), p: ['delts'], s: ['triceps', 'traps', 'chest'], pr: ['mat'],
      poses: [{ h: [165, 164], t: 118, ha: gr(226), fa: [150, 252], eb: [-1, -.3], kb: [1, 0], l: L('Hips high, arms straight', 'कूल्हे ऊंचे, बाहें सीधी') }, { h: [175, 168], t: 136, ha: gr(226), fa: [150, 252], eb: [-1, -.3], kb: [1, 0], hd: 14, l: L('Lower the head between the hands', 'सिर को हाथों के बीच नीचे लाएं') }],
      st: [L('Start in a downward-dog "V" with hips high.', 'ऊंचे कूल्हों के साथ उल्टे "V" में शुरू करें।'), L('Bend the elbows and lower the top of the head toward the floor.', 'कोहनी मोड़कर सिर के ऊपरी हिस्से को ज़मीन की ओर लाएं।'), L('Push the floor away to return.', 'ज़मीन को धकेलकर वापस आएं।')],
      mk: [L('Letting the hips drop so it becomes a normal push-up.', 'कूल्हे गिराकर सामान्य पुश-अप बना देना।'), L('Flaring the elbows wide.', 'कोहनी बहुत बाहर फैलाना।')] },
    { id: 'faceplull', c: 'shoulders', n: L('Face pull (band)', 'फेस पुल (बैंड)'), lv: 0, d: L('3 sets × 15', '3 सेट × 15'), p: ['delts', 'traps'], s: ['lats', 'biceps'], pr: [{ k: 'band', a: [300, 90] }],
      poses: [F({ ha: s(66, -8), eb: [0, 1], l: L('Arms forward, band tight', 'बाहें आगे, बैंड कसा हुआ') }), F({ ha: s(14, -6), eb: [-.5, -1], l: L('Pull to face, elbows high', 'चेहरे तक खींचें, कोहनी ऊंची') })],
      st: [L('Fix a band at head height and hold both ends with straight arms.', 'बैंड को सिर की ऊंचाई पर बांधें और दोनों सिरे सीधी बाहों से पकड़ें।'), L('Pull the hands toward your face, elbows high and wide.', 'हाथों को चेहरे की ओर खींचें, कोहनी ऊंची और चौड़ी।'), L('Squeeze the shoulder blades together.', 'कंधे की हड्डियों को पास लाएं।'), L('Return slowly.', 'धीरे-धीरे वापस जाएं।')],
      mk: [L('Leaning back to cheat the pull.', 'पीछे झुककर खींचना।'), L('Pulling the hands to the chest, not the face.', 'हाथ सीने तक खींचना, चेहरे तक नहीं।')] },

    /* ================= CHEST (no equipment) ================= */
    { id: 'pushup', c: 'chest', n: L('Push-up', 'पुश-अप'), lv: 1, d: L('3 sets × 10', '3 सेट × 10'), p: ['chest', 'triceps'], s: ['delts', 'abs'], pr: ['mat'],
      poses: [F2(PUSH0, { hz: 13, ez: .75, l: L('Hands a little wider than shoulders, body straight', 'हाथ कंधों से थोड़े चौड़े, शरीर सीधा') }), F2(PUSH1, { hz: 13, ez: 1.1, l: L('Lower the chest, elbows at about 45°', 'सीना नीचे लाएं, कोहनी लगभग 45° पर') })],
      st: [L('Hands slightly wider than your shoulders, fingers spread.', 'हाथ कंधों से थोड़े चौड़े, उंगलियां फैली हुई।'), L('Keep one straight line from head to heels, tummy tight.', 'सिर से एड़ी तक एक सीधी रेखा, पेट कसा हुआ।'), L('Lower your chest close to the floor, then push back up.', 'सीना ज़मीन के पास तक लाएं, फिर ऊपर धकेलें।')],
      mk: [L('Hips sagging or sticking up.', 'कूल्हे लटकना या ऊपर उठना।'), L('Elbows flared straight out to the sides.', 'कोहनियां बिल्कुल बगल में फैलाना।'), L('Only going half way down.', 'आधा ही नीचे जाना।')] },
    { id: 'kneepush', c: 'chest', n: L('Knee push-up', 'घुटनों पर पुश-अप'), lv: 0, d: L('3 sets × 12', '3 सेट × 12'), p: ['chest', 'triceps'], s: ['delts', 'abs'], pr: ['mat'],
      poses: [{ h: [190, 228], t: 58, ha: gr(245), fa: [116, 230], ff: 150, kb: [0, 1], eb: [-1, -.2], hz: 11, ez: .7, l: L('Knees down, straight line from knees to head', 'घुटने ज़मीन पर, घुटनों से सिर तक सीधी रेखा') },
        { h: [185, 237], t: 67, ha: gr(245), fa: [112, 232], ff: 150, kb: [0, 1], eb: [-1, -.4], hz: 11, ez: 1, l: L('Lower the chest toward the floor', 'सीना ज़मीन की ओर लाएं') }],
      st: [L('Kneel and place your hands a little wider than your shoulders.', 'घुटनों के बल आएं, हाथ कंधों से थोड़े चौड़े रखें।'), L('Walk the hands forward until knees, hips and head are in one line.', 'हाथ आगे ले जाएं ताकि घुटने, कूल्हे और सिर एक रेखा में हों।'), L('Lower the chest, then push back up.', 'सीना नीचे लाएं, फिर ऊपर धकेलें।')],
      mk: [L('Bending at the hips instead of keeping a straight line.', 'सीधी रेखा की बजाय कूल्हों से मुड़ना।'), L('Dropping the head toward the floor.', 'सिर को ज़मीन की ओर गिराना।')] },
    /* ================= CORE ================= */
    { id: 'plank', c: 'core', n: L('Plank', 'प्लैंक'), lv: 0, d: L('3 × 30 to 45 sec', '3 × 30 से 45 सेकंड'), p: ['abs'], s: ['delts', 'glutes', 'lback'], pr: ['mat'],
      poses: [PUSH0, F2(PUSH0, { h: [185, 213], l: 0 })].map(function (p, i) { p.l = i ? L('Brace and squeeze glutes', 'पेट कसें और कूल्हे टाइट करें') : L('Straight line from head to heels', 'सिर से एड़ी तक सीधी रेखा'); return p; }),
      st: [L('Hands under shoulders, body in one straight line.', 'हाथ कंधों के नीचे, शरीर एक सीधी रेखा में।'), L('Pull the belly button toward the spine.', 'नाभि को रीढ़ की ओर खींचें।'), L('Squeeze glutes, keep the neck long.', 'कूल्हे टाइट करें, गर्दन सीधी रखें।'), L('Breathe normally. Do not hold your breath.', 'सामान्य सांस लें, सांस न रोकें।')],
      mk: [L('Hips sagging and straining the lower back.', 'कूल्हे लटकने से कमर पर ज़ोर पड़ता है।'), L('Hips piking up too high.', 'कूल्हे बहुत ऊपर उठाना।'), L('Looking forward and cranking the neck.', 'आगे देखकर गर्दन पर ज़ोर डालना।')],
      wr: { n: L('Sagging hips', 'कूल्हे लटकना'), poses: [PUSH0, { h: [180, 238], t: 62, ha: gr(245), fa: [92, 248], ff: 75, eb: [-1, -.2], kb: [0, 1] }] } },
    { id: 'crunch', c: 'core', n: L('Crunch', 'क्रंच'), lv: 0, d: L('3 sets × 15', '3 सेट × 15'), p: ['abs'], s: ['obl', 'hipf'], pr: ['mat'],
      poses: [F2(LIE, { ha: s(-22, -10), eb: [0, -1], l: L('Lie back, knees bent', 'पीठ के बल, घुटने मुड़े') }), F2(LIE, { t: -50, hd: 20, ha: s(-8, -20), eb: [0, -1], l: L('Curl the shoulders up', 'कंधे ऊपर उठाएं') })],
      st: [L('Lie on your back, knees bent, feet flat.', 'पीठ के बल लेटें, घुटने मुड़े, पैर ज़मीन पर।'), L('Hands lightly behind the head, elbows wide.', 'हाथ हल्के से सिर के पीछे, कोहनी चौड़ी।'), L('Curl the shoulders off the floor by using the abs.', 'पेट की ताकत से कंधे ज़मीन से उठाएं।'), L('Lower slowly. Keep the lower back on the floor.', 'धीरे नीचे आएं। कमर ज़मीन पर रखें।')],
      mk: [L('Pulling on the neck with the hands.', 'हाथों से गर्दन खींचना।'), L('Coming all the way up, which uses the hip muscles.', 'पूरा ऊपर आ जाना, इससे कूल्हे की मांसपेशियां काम करती हैं।'), L('Moving too fast.', 'बहुत तेज़ करना।')] },
    { id: 'legraise', c: 'core', n: L('Lying leg raise', 'लेग रेज़'), lv: 1, d: L('3 sets × 12', '3 सेट × 12'), p: ['abs', 'hipf'], s: ['quads'], pr: ['mat'],
      poses: [F2(LIE, { fa: [318, 247], kb: [0, -1], ff: -80, ha: [205, 255], l: L('Legs straight, near the floor', 'पैर सीधे, ज़मीन के पास') }), F2(LIE, { fa: [238, 160], ff: -80, ha: [205, 255], kb: [0, -1], l: L('Raise legs to vertical', 'पैर सीधे ऊपर उठाएं') })],
      st: [L('Lie on your back with hands under the hips.', 'पीठ के बल लेटें, हाथ कूल्हों के नीचे।'), L('Keep legs together and straight, raise them to the ceiling.', 'पैर जुड़े और सीधे रखकर छत की ओर उठाएं।'), L('Lower slowly but stop before the heels touch the floor.', 'धीरे नीचे लाएं, एड़ी ज़मीन छूने से पहले रुकें।')],
      mk: [L('Letting the lower back arch off the floor.', 'कमर का ज़मीन से उठ जाना।'), L('Dropping the legs quickly.', 'पैर झटके से गिराना।')],
      wr: { n: L('Back arches up', 'कमर ऊपर उठना'), poses: [F2(LIE, { fa: [318, 247], ff: -80, ha: [205, 255] }), F2(LIE, { h: [230, 244], t: -96, fa: [238, 160], ff: -80, ha: [205, 255], kb: [0, -1] })] } },
    { id: 'climber', c: 'core', n: L('Mountain climber', 'माउंटेन क्लाइंबर'), lv: 1, d: L('3 × 30 sec', '3 × 30 सेकंड'), p: ['abs', 'hipf'], s: ['delts', 'quads'], pr: ['mat'], mode: 'pp',
      poses: [F2(PUSH0, { fa2: [205, 236], kb: [0, 1], kb2: [1, -.5], l: L('Drive one knee in', 'एक घुटना अंदर लाएं') }), F2(PUSH0, { fa: [205, 236], fa2: [100, 246], ff2: 75, kb: [1, -.5], kb2: [0, 1], l: L('Switch legs fast', 'तेज़ी से पैर बदलें') })],
      st: [L('Start in a high plank, hands under shoulders.', 'हाई प्लैंक में शुरू करें, हाथ कंधों के नीचे।'), L('Drive one knee toward the chest.', 'एक घुटना सीने की ओर लाएं।'), L('Switch legs like running on the spot.', 'जगह पर दौड़ने की तरह पैर बदलें।'), L('Keep hips level and shoulders over hands.', 'कूल्हे बराबर और कंधे हाथों के ऊपर रखें।')],
      mk: [L('Hips bouncing up and down.', 'कूल्हे ऊपर-नीचे उछलना।'), L('Hands too far forward.', 'हाथ बहुत आगे रखना।')] },
    { id: 'birddog', c: 'core', n: L('Bird-dog', 'बर्ड-डॉग'), lv: 0, d: L('3 sets × 8 per side', '3 सेट × 8 हर तरफ'), p: ['lback', 'glutes'], s: ['abs', 'delts'], pr: ['mat'],
      poses: [{ h: [185, 208], t: 90, ha: gr(247), fa: [141, 254], ff: 100, kb: [1, .6], eb: [-1, 0], l: L('Tabletop: hands under shoulders', 'टेबलटॉप: हाथ कंधों के नीचे') }, { h: [185, 208], t: 90, ha: s(66, -6), ha2: gr(247), fa: [141, 254], fa2: [95, 206], ff2: 170, ff: 100, kb: [1, .6], kb2: [0, 1], eb: [-1, 0], l: L('Reach arm and opposite leg', 'एक हाथ और विपरीत पैर फैलाएं') }],
      st: [L('Start on hands and knees, back flat like a table.', 'हाथों और घुटनों पर, पीठ टेबल की तरह सीधी।'), L('Reach one arm forward and the opposite leg back.', 'एक हाथ आगे और विपरीत पैर पीछे फैलाएं।'), L('Hold 2 seconds without twisting the hips.', 'कूल्हे घुमाए बिना 2 सेकंड रुकें।'), L('Return and switch sides.', 'वापस आएं और तरफ बदलें।')],
      mk: [L('Lifting the leg too high and arching the back.', 'पैर बहुत ऊंचा उठाकर कमर मोड़ना।'), L('Rotating the hips open.', 'कूल्हे खोलकर घुमा देना।')] },
    { id: 'deadbug', c: 'core', n: L('Dead bug', 'डेड बग'), lv: 0, d: L('3 sets × 8 per side', '3 सेट × 8 हर तरफ'), p: ['abs'], s: ['hipf', 'delts'], pr: ['mat'],
      poses: [F2(LIE, { fa: [276, 205], kb: [0, -1], ha: s(0, -64), l: L('Knees over hips, arms up', 'घुटने कूल्हों पर, बाहें ऊपर') }), F2(LIE, { fa: [276, 205], fa2: [318, 244], ff2: -80, kb: [0, -1], ha: s(-60, -8), ha2: s(0, -64), l: L('Lower opposite arm and leg', 'विपरीत हाथ और पैर नीचे') })],
      st: [L('Lie on your back, arms to the ceiling, knees over hips at 90 degrees.', 'पीठ के बल, बाहें छत की ओर, घुटने कूल्हों के ऊपर 90 डिग्री पर।'), L('Press the lower back into the floor.', 'कमर को ज़मीन में दबाएं।'), L('Slowly lower one arm overhead and the opposite leg straight.', 'धीरे एक हाथ सिर के पीछे और विपरीत पैर सीधा नीचे करें।'), L('Return and switch.', 'वापस आएं और बदलें।')],
      mk: [L('Back arching away from the floor.', 'कमर ज़मीन से उठना।'), L('Moving fast instead of slowly.', 'धीरे की जगह तेज़ करना।')] },
    { id: 'hollow', c: 'core', n: L('Hollow hold', 'हॉलो होल्ड'), lv: 2, d: L('3 × 20 sec', '3 × 20 सेकंड'), p: ['abs'], s: ['hipf', 'quads'], pr: ['mat'],
      poses: [F2(LIE, { fa: [318, 247], ff: -80, ha: s(-60, -4), kb: [0, -1], l: L('Lie flat, arms overhead', 'सीधे लेटें, बाहें सिर के पीछे') }), F2(LIE, { t: -75, hd: 15, fa: [300, 200], ff: -60, ha: s(-60, -22), kb: [0, -1], l: L('Lift shoulders and legs, hold', 'कंधे और पैर उठाकर रोकें') })],
      st: [L('Lie on your back, press the lower back down.', 'पीठ के बल लेटें, कमर ज़मीन में दबाएं।'), L('Lift shoulders and straight legs a few inches.', 'कंधे और सीधे पैर कुछ इंच उठाएं।'), L('Make a shallow banana shape and hold.', 'हल्के केले जैसा आकार बनाकर रुकें।')],
      mk: [L('Lower back lifting off the floor.', 'कमर का उठना।'), L('Lifting the head and straining the neck.', 'सिर उठाकर गर्दन पर ज़ोर डालना।')] },

    /* ================= LEGS ================= */
    { id: 'squat', c: 'legs', n: L('Bodyweight squat', 'बॉडीवेट स्क्वाट'), lv: 0, d: L('3 sets × 15', '3 सेट × 15'), p: ['quads', 'glutes'], s: ['hams', 'calves', 'abs'], pr: [],
      poses: [F({ ha: s(22, 18), eb: [0, 1], l: L('Stand, feet shoulder-width', 'सीधे खड़े, पैर कंधे जितने खुले') }), { h: [150, 214], t: 40, fa: [196, 254], kb: [1, 0], ha: s(46, 4), eb: [0, 1], l: L('Sit back and down', 'पीछे और नीचे बैठें') }],
      st: [L('Feet shoulder-width, toes slightly out.', 'पैर कंधे जितने खुले, पंजे थोड़े बाहर।'), L('Push the hips back as if sitting on a chair.', 'कुर्सी पर बैठने की तरह कूल्हे पीछे ले जाएं।'), L('Go down until thighs are about parallel to the floor.', 'जांघें ज़मीन के लगभग समानांतर होने तक नीचे जाएं।'), L('Press through the whole foot to stand.', 'पूरे पंजे से दबाकर खड़े हों।')],
      mk: [L('Heels lifting off the floor.', 'एड़ियां उठ जाना।'), L('Knees collapsing inward.', 'घुटने अंदर की ओर गिरना।'), L('Rounding the lower back.', 'कमर का गोल होना।')],
      wr: { n: L('Heels lifting', 'एड़ियां उठना'), poses: [F({ ha: s(22, 18), eb: [0, 1] }), { h: [150, 206], t: 40, fa: [198, 245], ff: 65, kb: [1, 0], ha: s(46, 4), eb: [0, 1] }] } },
    { id: 'lunge', c: 'legs', n: L('Forward lunge', 'लंज'), lv: 1, d: L('3 sets × 10 per leg', '3 सेट × 10 हर पैर'), p: ['quads', 'glutes'], s: ['hams', 'calves'], pr: [],
      poses: [F({ ha: s(10, 56), fa2: [194, 254], l: L('Stand tall', 'सीधे खड़े') }), { h: [188, 208], t: 4, fa: [258, 254], fa2: [112, 244], ff2: 65, kb: [1, -.3], kb2: [0, 1], ha: s(8, 56), l: L('Step forward and lower', 'आगे कदम रखकर नीचे जाएं') }],
      st: [L('Stand tall, hands on hips or by your sides.', 'सीधे खड़े, हाथ कमर पर या बगल में।'), L('Take a big step forward.', 'एक बड़ा कदम आगे बढ़ाएं।'), L('Lower until both knees are about 90 degrees.', 'दोनों घुटने लगभग 90 डिग्री होने तक नीचे जाएं।'), L('Push off the front foot to return.', 'आगे वाले पैर से धकेलकर वापस आएं।')],
      mk: [L('Front knee going far past the toes.', 'आगे का घुटना पंजे से बहुत आगे जाना।'), L('Leaning the torso forward.', 'धड़ को आगे झुकाना।'), L('Short step that overloads the knee.', 'छोटा कदम जिससे घुटने पर ज़ोर पड़ता है।')] },
    { id: 'bridge', c: 'legs', n: L('Glute bridge', 'ग्लूट ब्रिज'), lv: 0, d: L('3 sets × 15', '3 सेट × 15'), p: ['glutes', 'hams'], s: ['lback', 'abs'], pr: ['mat'],
      poses: [F2(LIE, { ha: [205, 255], l: L('Lie back, feet flat', 'पीठ के बल, पैर ज़मीन पर') }), F2(LIE, { h: [222, 206], t: -130, ha: [205, 255], l: L('Lift hips, squeeze glutes', 'कूल्हे उठाएं, ग्लूट्स दबाएं') })],
      st: [L('Lie on your back, knees bent, feet close to the hips.', 'पीठ के बल, घुटने मुड़े, पैर कूल्हों के पास।'), L('Press through the heels and lift the hips.', 'एड़ियों से दबाकर कूल्हे उठाएं।'), L('Squeeze the glutes at the top for 2 seconds.', 'ऊपर 2 सेकंड ग्लूट्स दबाएं।'), L('Lower slowly.', 'धीरे नीचे आएं।')],
      mk: [L('Pushing up with the lower back, not the glutes.', 'कूल्हों की जगह कमर से ऊपर उठना।'), L('Feet too far away so hamstrings cramp.', 'पैर बहुत दूर रखने से हैमस्ट्रिंग में खिंचाव।')] },
    { id: 'wallsit', c: 'legs', n: L('Wall sit', 'वॉल सिट'), lv: 1, d: L('3 × 30 sec', '3 × 30 सेकंड'), p: ['quads'], s: ['glutes', 'calves'], pr: [{ k: 'wall', x: 152 }],
      poses: [F({ h: [172, 164], fa: [180, 254], ha: s(10, 58), l: L('Back flat on the wall', 'पीठ दीवार से सटी') }), { h: [172, 208], t: 0, fa: [220, 252], kb: [1, 0], ha: hh(46, -4), eb: [0, 1], l: L('Slide down to 90 degrees and hold', '90 डिग्री तक सरकें और रुकें') }],
      st: [L('Stand with your back against a wall, feet a step ahead.', 'पीठ दीवार से लगाकर खड़े हों, पैर एक कदम आगे।'), L('Slide down until the knees are bent about 90 degrees.', 'घुटने लगभग 90 डिग्री मुड़ने तक नीचे सरकें।'), L('Keep the back flat and hold.', 'पीठ सीधी रखकर रुकें।')],
      mk: [L('Knees going past the toes.', 'घुटने पंजों से आगे जाना।'), L('Resting the hands on the thighs, which takes the load off.', 'हाथ जांघों पर रखने से मेहनत कम हो जाती है।')] },
    { id: 'calf', c: 'legs', n: L('Calf raise', 'काफ रेज़'), lv: 0, d: L('3 sets × 20', '3 सेट × 20'), p: ['calves'], s: ['quads'], pr: [],
      poses: [F({ ha: s(8, 62), l: L('Feet flat', 'पैर ज़मीन पर') }), F({ h: [200, 153], fa: [200, 243], ff: 78, ha: s(8, 62), l: L('Rise high on the toes', 'पंजों पर ऊंचा उठें') })],
      st: [L('Stand tall, feet hip-width. Hold a wall for balance if needed.', 'सीधे खड़े, पैर कमर जितने खुले। संतुलन के लिए दीवार पकड़ सकते हैं।'), L('Rise up on the toes as high as you can.', 'जितना हो सके पंजों पर ऊपर उठें।'), L('Pause and squeeze the calves.', 'रुककर पिंडलियां दबाएं।'), L('Lower slowly.', 'धीरे नीचे आएं।')],
      mk: [L('Bouncing quickly.', 'झटके से करना।'), L('Rolling the ankles outward.', 'टखने बाहर की ओर मुड़ना।')] },
    { id: 'rdl', c: 'legs', n: L('Romanian deadlift', 'रोमानियन डेडलिफ्ट'), lv: 1, d: L('3 sets × 10', '3 सेट × 10'), p: ['hams', 'glutes'], s: ['lback', 'fore'], pr: ['db'],
      poses: [F({ ha: s(6, 62), l: L('Stand with weights at thighs', 'वज़न जांघों के पास') }), F2(HINGE, { ha: s(4, 62), eb: [-1, 0], l: L('Push hips back, flat back', 'कूल्हे पीछे, पीठ सीधी') })],
      st: [L('Stand with dumbbells at the front of your thighs.', 'डंबल जांघों के आगे लेकर खड़े हों।'), L('Soften the knees and push the hips back.', 'घुटने हल्के मोड़ें और कूल्हे पीछे धकेलें।'), L('Slide the weights down the legs until you feel the hamstrings stretch.', 'वज़न को पैरों के साथ नीचे सरकाएं जब तक हैमस्ट्रिंग में खिंचाव न लगे।'), L('Squeeze the glutes to stand up.', 'ग्लूट्स दबाकर खड़े हों।')],
      mk: [L('Rounding the back.', 'पीठ गोल करना।'), L('Bending the knees too much and squatting.', 'घुटने बहुत मोड़कर स्क्वाट बना देना।'), L('Weights drifting away from the legs.', 'वज़न पैरों से दूर हो जाना।')],
      wr: { n: L('Squatting instead of hinging', 'हिंज की जगह स्क्वाट'), poses: [F({ ha: s(6, 62) }), { h: [162, 202], t: 55, fa: [196, 254], kb: [1, 0], ha: s(14, 62), eb: [-1, 0] }] } },
    { id: 'stepup', c: 'legs', n: L('Step-up', 'स्टेप-अप'), lv: 0, d: L('3 sets × 10 per leg', '3 सेट × 10 हर पैर'), p: ['quads', 'glutes'], s: ['hams', 'calves'], pr: [{ k: 'box', x: 255, y: 220, w: 70, h: 42 }],
      poses: [{ h: [225, 170], t: 6, fa: [268, 212], fa2: [195, 254], kb: [1, -.2], kb2: [1, 0], ha: s(8, 56), l: L('One foot on the step', 'एक पैर स्टेप पर') }, { h: [278, 124], t: 0, fa: [278, 212], fa2: [264, 204], kb: [1, 0], kb2: [1, -.2], ha: s(8, 56), l: L('Stand up fully on the step', 'स्टेप पर पूरे खड़े हों') }],
      st: [L('Place one whole foot on a sturdy step or chair.', 'एक पूरा पैर मज़बूत स्टेप या कुर्सी पर रखें।'), L('Push through that heel and stand up tall.', 'उसी एड़ी से दबाकर पूरे खड़े हों।'), L('Step back down slowly with control.', 'नियंत्रण से धीरे नीचे उतरें।'), L('Finish all reps, then switch legs.', 'सारे रेप्स करके पैर बदलें।')],
      mk: [L('Pushing off the back foot.', 'पीछे के पैर से धक्का देना।'), L('Using a step that is too high.', 'बहुत ऊंचा स्टेप चुनना।')] },

    { id: 'march', c: 'legs', n: L('High-knee march', 'हाई-नी मार्च'), lv: 0, d: L('3 × 40 sec', '3 × 40 सेकंड'), p: ['hipf', 'quads'], s: ['abs', 'calves'], pr: [], mode: 'seq',
      poses: [F({ fa: [238, 206], kb: [1, 0], fa2: [196, 254], ha: s(-18, 56), ha2: s(26, 40), eb: [-1, .4], l: L('Drive one knee up to hip height', 'एक घुटना कूल्हे की ऊंचाई तक उठाएं') }),
        F({ fa: [203, 254], fa2: [196, 254], ha: s(4, 62), ha2: s(4, 62), l: L('Step down softly', 'धीरे से पैर नीचे रखें') }),
        F({ fa: [203, 254], fa2: [234, 206], kb2: [1, 0], ha: s(26, 40), ha2: s(-18, 56), eb: [-1, .4], l: L('Switch: the other knee up, opposite arm swings', 'दूसरा घुटना ऊपर, उल्टा हाथ आगे') }),
        F({ fa: [203, 254], fa2: [196, 254], ha: s(4, 62), ha2: s(4, 62), l: L('Step down softly', 'धीरे से पैर नीचे रखें') })],
      st: [L('Stand tall with your tummy gently tight.', 'सीधे खड़े हों, पेट हल्का कसा हुआ।'), L('Lift one knee to hip height while the opposite arm swings forward.', 'एक घुटना कूल्हे की ऊंचाई तक उठाएं, उल्टा हाथ आगे झुलाएं।'), L('Switch sides in a steady rhythm. Speed up to a jog when you are ready.', 'लय में पैर बदलें। तैयार हों तो जॉग जैसा तेज़ करें।')],
      mk: [L('Leaning back as the knee comes up.', 'घुटना उठाते समय पीछे झुकना।'), L('Stomping the foot down hard.', 'पैर ज़ोर से पटकना।')] },
    { id: 'donkey', c: 'legs', n: L('Donkey kick', 'डंकी किक'), lv: 0, d: L('3 sets × 12 per leg', '3 सेट × 12 हर पैर'), p: ['glutes'], s: ['hams', 'abs'], pr: ['mat'],
      poses: [{ h: [185, 208], t: 90, ha: gr(247), fa: [141, 254], ff: 100, kb: [1, .6], eb: [-1, 0], l: L('Tabletop: hands under shoulders, knees under hips', 'टेबलटॉप: हाथ कंधों के नीचे, घुटने कूल्हों के नीचे') },
        { h: [185, 208], t: 90, ha: gr(247), fa: [141, 254], fa2: [139, 160], ff2: 185, ff: 100, kb: [1, .6], kb2: [-1, .2], eb: [-1, 0], l: L('Press one foot up to the ceiling, knee bent', 'एक पैर छत की ओर धकेलें, घुटना मुड़ा') }],
      st: [L('Start on hands and knees with a flat back.', 'हाथों और घुटनों पर, पीठ सीधी रखकर शुरू करें।'), L('Keeping the knee bent, press one foot up toward the ceiling.', 'घुटना मोड़े रखते हुए एक पैर छत की ओर धकेलें।'), L('Squeeze the glute at the top, lower slowly, then switch legs.', 'ऊपर कूल्हा कसें, धीरे नीचे लाएं, फिर पैर बदलें।')],
      mk: [L('Arching the lower back to kick higher.', 'ऊंचा उठाने के लिए कमर मोड़ना।'), L('Swinging the leg fast.', 'पैर तेज़ी से झुलाना।')] },
    /* ================= BICEPS ================= */
    { id: 'curl', c: 'biceps', n: L('Dumbbell curl', 'डंबल कर्ल'), lv: 0, d: L('3 sets × 12', '3 सेट × 12'), p: ['biceps'], s: ['fore'], pr: ['db'],
      poses: [F({ ha: s(8, 62), l: L('Arms straight down', 'बाहें सीधी नीचे') }), F({ ha: s(18, 2), eb: [-1, .2], l: L('Curl up, elbows pinned', 'ऊपर कर्ल करें, कोहनी स्थिर') })],
      st: [L('Stand tall with a dumbbell in each hand, palms forward.', 'हर हाथ में डंबल, हथेलियां आगे, सीधे खड़े हों।'), L('Keep the elbows pinned at your sides.', 'कोहनी बगल से चिपकाकर रखें।'), L('Curl the weight up to the shoulders.', 'वज़न को कंधों तक ऊपर लाएं।'), L('Lower slowly in three counts.', 'तीन गिनती में धीरे नीचे लाएं।')],
      mk: [L('Swinging the body to lift the weight.', 'शरीर झुलाकर वज़न उठाना।'), L('Elbows drifting forward.', 'कोहनी आगे खिसकना।'), L('Dropping the weight quickly.', 'वज़न तेज़ी से गिराना।')],
      wr: { n: L('Swinging the body', 'शरीर झुलाना'), poses: [F({ ha: s(8, 62) }), F({ t: -16, h: [195, 164], ha: s(36, -4), eb: [-1, .6] })] } },
    { id: 'hammer', c: 'biceps', n: L('Hammer curl', 'हैमर कर्ल'), lv: 0, d: L('3 sets × 12', '3 सेट × 12'), p: ['biceps', 'fore'], s: [], pr: ['db'],
      poses: [F({ ha: s(8, 62), l: L('Palms face your thighs', 'हथेलियां जांघों की ओर') }), F({ ha: s(18, 2), eb: [-1, .2], l: L('Curl with thumbs up', 'अंगूठा ऊपर रखकर कर्ल करें') })],
      st: [L('Hold the dumbbells like hammers, palms facing each other.', 'डंबल को हथौड़े की तरह पकड़ें, हथेलियां आमने-सामने।'), L('Curl up without turning the wrists.', 'कलाई घुमाए बिना ऊपर लाएं।'), L('Lower with control.', 'नियंत्रण से नीचे लाएं।')],
      mk: [L('Rocking the back.', 'पीठ को आगे-पीछे झुलाना।'), L('Letting the wrists bend.', 'कलाई मुड़ने देना।')] },
    { id: 'conc', c: 'biceps', n: L('Concentration curl', 'कॉन्सन्ट्रेशन कर्ल'), lv: 1, d: L('3 sets × 10 per arm', '3 सेट × 10 हर बाजू'), p: ['biceps'], s: ['fore'], pr: ['db', { k: 'box', x: 150, y: 206, w: 70, h: 56 }],
      poses: [{ h: [185, 198], t: 52, fa: [240, 254], kb: [1, -.3], ha: [255, 222], eb: [0, 1], l: L('Arm hangs, elbow on thigh', 'बाजू लटकी, कोहनी जांघ पर') }, { h: [185, 198], t: 52, fa: [240, 254], kb: [1, -.3], ha: [248, 160], eb: [0, 1], l: L('Curl to the shoulder', 'कंधे तक कर्ल') }],
      st: [L('Sit on a bench, lean forward, rest the elbow on the inner thigh.', 'बेंच पर बैठें, आगे झुकें, कोहनी जांघ के अंदर टिकाएं।'), L('Curl the dumbbell toward the shoulder.', 'डंबल को कंधे की ओर कर्ल करें।'), L('Squeeze the biceps at the top.', 'ऊपर बाइसेप्स दबाएं।'), L('Lower fully and repeat, then switch arm.', 'पूरा नीचे लाकर दोहराएं, फिर बाजू बदलें।')],
      mk: [L('Lifting the elbow off the thigh.', 'कोहनी जांघ से उठाना।'), L('Using the back to swing the weight.', 'पीठ से वज़न झुलाना।')] },
    { id: 'chinup', c: 'biceps', n: L('Chin-up', 'चिन-अप'), lv: 2, d: L('3 sets × 5 to 8', '3 सेट × 5 से 8'), p: ['biceps', 'lats'], s: ['fore', 'delts'], pr: [{ k: 'bar', x: 130, y: 40, w: 160 }], pk: 1,
      poses: [F2(HANG0, { l: L('Dead hang, arms straight', 'बाहें सीधी, लटके हुए') }), F2(HANG1, { hd: -4, l: L('Chin over the bar', 'ठोड़ी बार के ऊपर') })],
      st: [L('Grip the bar shoulder-width with palms facing you.', 'हथेलियां अपनी ओर रखकर कंधे जितनी दूरी पर बार पकड़ें।'), L('Pull the elbows down toward your ribs.', 'कोहनी को पसलियों की ओर नीचे खींचें।'), L('Lift the chin over the bar.', 'ठोड़ी को बार के ऊपर ले जाएं।'), L('Lower fully with control.', 'नियंत्रण से पूरा नीचे आएं।')],
      mk: [L('Kicking the legs to get momentum.', 'पैर चलाकर झटका लेना।'), L('Not going all the way down.', 'पूरा नीचे न आना।'), L('Shrugging the shoulders up to the ears.', 'कंधे कानों तक उचकाना।')] },
    { id: 'bandcurl', c: 'biceps', n: L('Resistance-band curl', 'बैंड कर्ल'), lv: 0, d: L('3 sets × 15', '3 सेट × 15'), p: ['biceps'], s: ['fore'], pr: [{ k: 'band', a: [204, 258] }],
      poses: [F({ ha: s(8, 62), l: L('Stand on the band', 'बैंड पर खड़े हों') }), F({ ha: s(18, 2), eb: [-1, .2], l: L('Curl against the band', 'बैंड के विरुद्ध कर्ल') })],
      st: [L('Stand on the middle of the band and hold both ends.', 'बैंड के बीच पर खड़े हों और दोनों सिरे पकड़ें।'), L('Curl the hands up to the shoulders.', 'हाथों को कंधों तक कर्ल करें।'), L('Lower slowly, keeping the band tight.', 'बैंड कसा रखकर धीरे नीचे लाएं।')],
      mk: [L('Letting the band snap down.', 'बैंड को झटके से छोड़ना।'), L('Leaning back to finish the rep.', 'रेप पूरा करने को पीछे झुकना।')] },

    /* ================= TRICEPS ================= */
    { id: 'dips', c: 'triceps', n: L('Chair dips', 'चेयर डिप्स'), lv: 1, d: L('3 sets × 10', '3 सेट × 10'), p: ['triceps'], s: ['delts', 'chest'], pr: [{ k: 'box', x: 118, y: 214, w: 58, h: 48 }],
      poses: [{ h: [190, 208], t: -13, ha: [172, 216], fa: [255, 254], kb: [1, -.8], eb: [-1, .2], l: L('Arms straight, hips off the chair', 'बाहें सीधी, कूल्हे कुर्सी से दूर') }, { h: [192, 240], t: -12, ha: [172, 216], fa: [255, 254], kb: [1, -.8], eb: [-1, .3], l: L('Bend elbows to 90 degrees', 'कोहनी 90 डिग्री तक मोड़ें') }],
      st: [L('Sit on the edge of a sturdy chair, hands beside the hips.', 'मज़बूत कुर्सी के किनारे बैठें, हाथ कूल्हों के पास।'), L('Slide the hips off and bend the knees.', 'कूल्हे आगे सरकाएं और घुटने मोड़ें।'), L('Bend the elbows straight back to 90 degrees.', 'कोहनी सीधे पीछे 90 डिग्री तक मोड़ें।'), L('Press up until the arms are straight.', 'बाहें सीधी होने तक ऊपर दबाएं।')],
      mk: [L('Hips drifting far from the chair.', 'कूल्हे कुर्सी से बहुत दूर जाना।'), L('Going too deep, which strains the shoulders.', 'बहुत नीचे जाने से कंधों पर खिंचाव।'), L('Elbows flaring out.', 'कोहनी बाहर फैलना।')] },
    { id: 'ohext', c: 'triceps', n: L('Overhead triceps extension', 'ओवरहेड ट्राइसेप्स एक्सटेंशन'), lv: 0, d: L('3 sets × 12', '3 सेट × 12'), p: ['triceps'], s: ['delts'], pr: ['db'],
      poses: [F({ ha: s(-8, -6), eb: [0, -1], l: L('Weight behind the head', 'वज़न सिर के पीछे') }), F({ ha: s(3, -64), eb: [-1, 0], l: L('Extend straight overhead', 'ऊपर सीधा करें') })],
      st: [L('Hold one dumbbell with both hands overhead.', 'दोनों हाथों से एक डंबल सिर के ऊपर पकड़ें।'), L('Bend the elbows to lower it behind the head.', 'कोहनी मोड़कर उसे सिर के पीछे लाएं।'), L('Straighten the arms to lift it back up.', 'बाहें सीधी करके वापस ऊपर उठाएं।'), L('Keep the elbows pointing forward.', 'कोहनी आगे की ओर रखें।')],
      mk: [L('Elbows flaring wide.', 'कोहनी बाहर फैलना।'), L('Arching the lower back.', 'कमर मोड़ना।')] },
    { id: 'kick', c: 'triceps', n: L('Triceps kickback', 'ट्राइसेप्स किकबैक'), lv: 0, d: L('3 sets × 12', '3 सेट × 12'), p: ['triceps'], s: ['delts', 'lback'], pr: ['db'],
      poses: [F2(BENT, { ha: s(-32, 34), eb: [-.5, -1], l: L('Elbow high, forearm hangs', 'कोहनी ऊंची, अग्रबाहु लटकी') }), F2(BENT, { ha: s(-66, 6), eb: [-.5, -1], l: L('Straighten the arm back', 'बाजू पीछे सीधी करें') })],
      st: [L('Hinge forward with a flat back and bring the elbow up beside the body.', 'पीठ सीधी रखकर आगे झुकें और कोहनी शरीर के पास ऊपर लाएं।'), L('Straighten the arm backward.', 'बाजू को पीछे की ओर सीधा करें।'), L('Squeeze the triceps, then bend slowly.', 'ट्राइसेप्स दबाएं, फिर धीरे मोड़ें।')],
      mk: [L('Dropping the elbow so the weight swings.', 'कोहनी गिराने से वज़न झूलता है।'), L('Using a weight that is too heavy.', 'बहुत भारी वज़न लेना।')] },
    { id: 'pushdown', c: 'triceps', n: L('Band pushdown', 'बैंड पुशडाउन'), lv: 0, d: L('3 sets × 15', '3 सेट × 15'), p: ['triceps'], s: ['fore'], pr: [{ k: 'band', a: [226, 8] }],
      poses: [F({ ha: s(26, 24), eb: [-1, .5], l: L('Elbows at sides, hands at chest', 'कोहनी बगल में, हाथ सीने पर') }), F({ ha: s(10, 62), eb: [-1, .2], l: L('Push down, arms straight', 'नीचे दबाएं, बाहें सीधी') })],
      st: [L('Anchor a band above head height and hold it near the chest.', 'बैंड को सिर से ऊपर बांधें और सीने के पास पकड़ें।'), L('Keep the elbows tucked at your sides.', 'कोहनी बगल से चिपकाकर रखें।'), L('Push the hands down until the arms are straight.', 'बाहें सीधी होने तक हाथ नीचे दबाएं।'), L('Return slowly.', 'धीरे वापस आएं।')],
      mk: [L('Elbows moving forward and back.', 'कोहनी आगे-पीछे हिलना।'), L('Leaning over the band.', 'बैंड के ऊपर झुक जाना।')] },
    { id: 'skull', c: 'triceps', n: L('Skull crusher', 'स्कल क्रशर'), lv: 2, d: L('3 sets × 10', '3 सेट × 10'), p: ['triceps'], s: ['delts'], pr: ['db', { k: 'box', x: 120, y: 232, w: 190, h: 30 }],
      poses: [{ h: [260, 218], t: -90, fa: [305, 254], kb: [0, -1], ha: s(0, -64), eb: [-1, 0], l: L('Arms straight above the chest', 'बाहें सीने के ऊपर सीधी') }, { h: [260, 218], t: -90, fa: [305, 254], kb: [0, -1], ha: s(-32, -34), eb: [0, -1], l: L('Lower the weight to the forehead', 'वज़न को माथे तक नीचे लाएं') }],
      st: [L('Lie on a bench holding a dumbbell above the chest.', 'बेंच पर लेटकर डंबल सीने के ऊपर पकड़ें।'), L('Bend only the elbows to lower the weight toward the forehead.', 'सिर्फ कोहनी मोड़कर वज़न माथे की ओर लाएं।'), L('Extend the arms to return.', 'बाहें सीधी करके वापस आएं।')],
      mk: [L('Letting the elbows drift outward.', 'कोहनी बाहर की ओर जाना।'), L('Using a heavy weight near the face. Use a lighter one.', 'चेहरे के पास भारी वज़न। हल्का वज़न लें।')] },
    { id: 'closepush', c: 'triceps', n: L('Close-grip push-up', 'क्लोज़-ग्रिप पुश-अप'), lv: 1, d: L('3 sets × 10', '3 सेट × 10'), p: ['triceps', 'chest'], s: ['delts', 'abs'], pr: ['mat'],
      poses: [F2(PUSH0, { l: L('Hands under the chest, arms straight', 'हाथ सीने के नीचे, बाहें सीधी') }), F2(PUSH1, { l: L('Lower with elbows close to the body', 'कोहनी शरीर के पास रखकर नीचे') })],
      st: [L('Plank position with hands close, under the chest.', 'प्लैंक में, हाथ पास-पास, सीने के नीचे।'), L('Lower with the elbows brushing the ribs.', 'कोहनी पसलियों को छूते हुए नीचे आएं।'), L('Push back up and straighten the arms.', 'वापस ऊपर दबाएं और बाहें सीधी करें।')],
      mk: [L('Hips sagging.', 'कूल्हे लटकना।'), L('Elbows flaring wide, which turns it into a normal push-up.', 'कोहनी बाहर फैलने से यह सामान्य पुश-अप बन जाता है।')] },

    /* ================= ARMS & FOREARMS ================= */
    { id: 'revcurl', c: 'arms', n: L('Reverse curl', 'रिवर्स कर्ल'), lv: 1, d: L('3 sets × 12', '3 सेट × 12'), p: ['fore', 'biceps'], s: [], pr: ['db'],
      poses: [F({ ha: s(8, 62), l: L('Palms face backward', 'हथेलियां पीछे की ओर') }), F({ ha: s(18, 2), eb: [-1, .2], l: L('Curl with an overhand grip', 'उल्टी पकड़ से कर्ल') })],
      st: [L('Hold the weights with palms facing down.', 'हथेलियां नीचे रखकर वज़न पकड़ें।'), L('Curl up keeping the wrists straight.', 'कलाई सीधी रखकर ऊपर कर्ल करें।'), L('Lower slowly.', 'धीरे नीचे लाएं।')],
      mk: [L('Wrists bending back.', 'कलाई पीछे मुड़ना।'), L('Going heavy and swinging.', 'भारी वज़न लेकर झूलना।')] },
    { id: 'circles', c: 'arms', n: L('Arm circles', 'आर्म सर्कल'), lv: 0, d: L('2 × 20 each way', '2 × 20 हर दिशा'), p: ['delts'], s: ['triceps', 'fore'], pr: [], mode: 'seq',
      poses: [F({ ha: s(62, 0), eb: [0, 1], l: L('Forward', 'आगे') }), F({ ha: s(0, -64), eb: [-1, 0], l: L('Up', 'ऊपर') }), F({ ha: s(-62, 0), eb: [0, -1], l: L('Back', 'पीछे') }), F({ ha: s(0, 64), eb: [-1, 0], l: L('Down', 'नीचे') })],
      st: [L('Stand tall with arms straight out.', 'बाहें सीधी रखकर सीधे खड़े हों।'), L('Draw big smooth circles.', 'बड़े और धीमे गोले बनाएं।'), L('Do 20 forward, then 20 backward.', '20 आगे, फिर 20 पीछे करें।')],
      mk: [L('Tiny fast circles with no range.', 'छोटे तेज़ गोले जिनमें पूरी गति नहीं होती।'), L('Shrugging the shoulders.', 'कंधे उचकाना।')] },
    { id: 'farmer', c: 'arms', n: L("Farmer's carry", 'फार्मर्स कैरी'), lv: 0, d: L('3 × 30 steps', '3 × 30 कदम'), p: ['fore', 'traps'], s: ['abs', 'glutes'], pr: ['db'], mode: 'pp',
      poses: [F({ ha: s(4, 62), fa: [222, 254], fa2: [176, 254], kb: [1, 0], kb2: [1, 0], l: L('Walk tall, heavy weights', 'सीधे चलें, भारी वज़न') }), F({ ha: s(4, 62), fa: [178, 254], fa2: [224, 254], kb: [1, 0], kb2: [1, 0], l: L('Step with short, steady strides', 'छोटे और स्थिर कदम') })],
      st: [L('Pick up heavy dumbbells or bags, one in each hand.', 'दोनों हाथों में भारी डंबल या थैले उठाएं।'), L('Stand tall, shoulders back, grip tight.', 'सीधे खड़े, कंधे पीछे, पकड़ मज़बूत।'), L('Walk with small steady steps.', 'छोटे स्थिर कदमों से चलें।')],
      mk: [L('Leaning to one side.', 'एक तरफ झुकना।'), L('Shrugging the shoulders toward the ears.', 'कंधे कानों की ओर उचकाना।')] },
    { id: 'deadhang', c: 'arms', n: L('Dead hang', 'डेड हैंग'), lv: 1, d: L('3 × 20 to 30 sec', '3 × 20 से 30 सेकंड'), p: ['fore'], s: ['lats', 'delts'], pr: [{ k: 'bar', x: 130, y: 40, w: 160 }],
      poses: [F2(HANG0, { l: L('Relaxed hang', 'ढीला लटकना') }), F2(HANG0, { h: [210, 164], t: 0, l: L('Pull the shoulders down gently', 'कंधों को हल्का नीचे खींचें') })],
      st: [L('Hold a bar with an overhand grip, shoulder-width.', 'कंधे जितनी दूरी पर बार को ऊपर से पकड़ें।'), L('Let the body hang with arms straight.', 'बाहें सीधी रखकर लटकें।'), L('Keep a firm grip and breathe slowly.', 'पकड़ मज़बूत रखें और धीरे सांस लें।')],
      mk: [L('Letting the shoulders shrug up to the ears.', 'कंधे कानों तक चढ़ने देना।'), L('Swinging the legs.', 'पैर झुलाना।')] },
    { id: 'curlpress', c: 'arms', n: L('Curl and press', 'कर्ल और प्रेस'), lv: 1, d: L('3 sets × 10', '3 सेट × 10'), p: ['biceps', 'delts'], s: ['triceps', 'fore'], pr: ['db'], pk: 2,
      poses: [F({ ha: s(8, 62), l: L('Arms down', 'बाहें नीचे') }), F({ ha: s(18, 2), eb: [-1, .2], l: L('Curl to the shoulders', 'कंधों तक कर्ल') }), F({ ha: s(3, -64), eb: [-1, 0], l: L('Press overhead', 'सिर के ऊपर प्रेस') })],
      st: [L('Curl the dumbbells to the shoulders.', 'डंबल को कंधों तक कर्ल करें।'), L('Rotate and press them overhead.', 'घुमाकर सिर के ऊपर दबाएं।'), L('Lower back to the shoulders, then to the thighs.', 'पहले कंधों तक, फिर जांघों तक नीचे लाएं।')],
      mk: [L('Using the legs to jerk the weight up.', 'पैरों के झटके से वज़न उठाना।'), L('Arching the back during the press.', 'प्रेस में कमर मोड़ना।')] },
    { id: 'wallpush', c: 'arms', n: L('Wall push-up', 'वॉल पुश-अप'), lv: 0, d: L('3 sets × 15', '3 सेट × 15'), p: ['chest', 'triceps'], s: ['delts'], pr: [{ k: 'wallR', x: 300 }],
      poses: [{ h: [210, 168], t: 12, ha: [296, 118], fa: [196, 254], kb: [1, 0], eb: [-1, .2], l: L('Arms straight against the wall', 'बाहें दीवार पर सीधी') }, { h: [222, 168], t: 22, ha: [296, 118], fa: [196, 254], kb: [1, 0], eb: [-1, .3], l: L('Bend elbows, chest toward the wall', 'कोहनी मोड़ें, सीना दीवार की ओर') }],
      st: [L('Stand an arm and a half from the wall, hands at shoulder height.', 'दीवार से डेढ़ हाथ दूर खड़े हों, हाथ कंधे की ऊंचाई पर।'), L('Bend the elbows and bring the chest toward the wall.', 'कोहनी मोड़कर सीना दीवार की ओर लाएं।'), L('Push back to straight arms.', 'धकेलकर बाहें सीधी करें।')],
      mk: [L('Sticking the hips out.', 'कूल्हे पीछे निकालना।'), L('Standing too close to the wall.', 'दीवार के बहुत पास खड़े होना।')] },

    /* ================= BACK ================= */
    { id: 'row', c: 'back', n: L('Bent-over row', 'बेंट-ओवर रो'), lv: 1, d: L('3 sets × 10', '3 सेट × 10'), p: ['lats', 'traps'], s: ['biceps', 'lback', 'delts'], pr: ['db'],
      poses: [F2(BENT, { ha: s(6, 60), l: L('Hinge, arms hang', 'आगे झुकें, बाहें लटकी') }), F2(BENT, { ha: s(-18, 30), eb: [-1, -.5], l: L('Row elbows back, squeeze', 'कोहनी पीछे खींचें, पीठ दबाएं') })],
      st: [L('Hinge forward from the hips, back flat, knees soft.', 'कूल्हों से आगे झुकें, पीठ सीधी, घुटने हल्के मुड़े।'), L('Pull the dumbbells to the lower ribs.', 'डंबल को निचली पसलियों तक खींचें।'), L('Squeeze the shoulder blades together.', 'कंधे की हड्डियों को पास लाएं।'), L('Lower with control.', 'नियंत्रण से नीचे लाएं।')],
      mk: [L('Rounding the back.', 'पीठ गोल करना।'), L('Standing up as you pull.', 'खींचते समय ऊपर उठ जाना।'), L('Shrugging instead of pulling the elbows.', 'कोहनी खींचने की जगह कंधे उचकाना।')],
      wr: { n: L('Rising up while pulling', 'खींचते समय ऊपर उठना'), poses: [F2(BENT, { ha: s(6, 60) }), F2(BENT, { t: 40, h: [190, 166], ha: s(-18, 30), eb: [-1, -.5] })] } },
    { id: 'oarow', c: 'back', n: L('One-arm dumbbell row', 'वन-आर्म डंबल रो'), lv: 0, d: L('3 sets × 10 per arm', '3 सेट × 10 हर बाजू'), p: ['lats'], s: ['biceps', 'traps', 'lback'], pr: ['db', { k: 'box', x: 205, y: 214, w: 95, h: 48 }],
      poses: [{ h: [160, 172], t: 80, ha: s(6, 56), ha2: [235, 210], fa: [170, 254], fa2: [150, 254], kb: [1, 0], eb: [-1, 0], l: L('Hand on the bench, arm hangs', 'हाथ बेंच पर, दूसरी बाजू लटकी') }, { h: [160, 172], t: 80, ha: s(-18, 30), ha2: [235, 210], fa: [170, 254], fa2: [150, 254], kb: [1, 0], eb: [-1, -.5], l: L('Row to the hip', 'कूल्हे तक खींचें') }],
      st: [L('Place one hand and knee on a bench, back flat.', 'एक हाथ और घुटना बेंच पर रखें, पीठ सीधी।'), L('Pull the dumbbell to your hip with the elbow close.', 'कोहनी पास रखकर डंबल कूल्हे तक खींचें।'), L('Pause, then lower slowly.', 'रुककर धीरे नीचे लाएं।')],
      mk: [L('Twisting the torso to lift.', 'धड़ घुमाकर उठाना।'), L('Pulling to the chest instead of the hip.', 'कूल्हे की जगह सीने तक खींचना।')] },
    { id: 'superman', c: 'back', n: L('Superman', 'सुपरमैन'), lv: 0, d: L('3 sets × 12', '3 सेट × 12'), p: ['lback', 'glutes'], s: ['traps', 'hams'], pr: ['mat'],
      poses: [F2(PRONE, { ha: [284, 250], eb: [-1, 0], l: L('Lie face down, arms forward', 'पेट के बल, बाहें आगे') }), F2(PRONE, { h: [150, 244], t: 68, hd: 8, fa: [62, 226], ha: [276, 214], eb: [-1, 0], l: L('Lift arms, chest and legs', 'बाहें, सीना और पैर उठाएं') })],
      st: [L('Lie face down with arms stretched forward.', 'पेट के बल लेटें, बाहें आगे फैलाएं।'), L('Lift arms, chest and legs a few inches together.', 'बाहें, सीना और पैर साथ में कुछ इंच उठाएं।'), L('Hold for 2 seconds, then lower.', '2 सेकंड रुकें, फिर नीचे आएं।')],
      mk: [L('Craning the neck up.', 'गर्दन को ऊपर तानना।'), L('Lifting too high and compressing the lower back.', 'बहुत ऊंचा उठाकर कमर दबाना।')] },
    { id: 'pullup', c: 'back', n: L('Pull-up', 'पुल-अप'), lv: 2, d: L('3 sets × 5 to 8', '3 सेट × 5 से 8'), p: ['lats'], s: ['biceps', 'traps', 'fore'], pr: [{ k: 'bar', x: 130, y: 40, w: 160 }],
      poses: [F2(HANG0, { l: L('Dead hang, shoulders engaged', 'बाहें सीधी, कंधे सक्रिय') }), F2(HANG1, { hd: -4, l: L('Pull the chest to the bar', 'सीना बार तक खींचें') })],
      st: [L('Grip the bar slightly wider than the shoulders, palms away.', 'हथेलियां बाहर की ओर रखकर कंधों से थोड़ा चौड़ा बार पकड़ें।'), L('Pull the elbows down and back toward the hips.', 'कोहनी को नीचे और कूल्हों की ओर पीछे खींचें।'), L('Chin over the bar, chest up.', 'ठोड़ी बार के ऊपर, सीना ऊपर।'), L('Lower all the way with control.', 'नियंत्रण से पूरा नीचे आएं।')],
      mk: [L('Half reps that never reach a full hang.', 'आधे रेप्स, पूरा हैंग न करना।'), L('Swinging and kicking.', 'झूलना और पैर चलाना।'), L('Craning the neck over the bar.', 'बार के ऊपर गर्दन तानना।')] },
    { id: 'pulldown', c: 'back', n: L('Lat pulldown (band)', 'लैट पुलडाउन (बैंड)'), lv: 0, d: L('3 sets × 12', '3 सेट × 12'), p: ['lats'], s: ['biceps', 'traps'], pr: [{ k: 'band', a: [236, 6] }, { k: 'box', x: 140, y: 206, w: 62, h: 56 }],
      poses: [F2(SEAT, { ha: s(10, -64), eb: [-1, 0], l: L('Arms overhead, band tight', 'बाहें ऊपर, बैंड कसा') }), F2(SEAT, { t: -10, ha: s(20, 12), eb: [-1, .5], l: L('Pull the bar to the chest', 'बार को सीने तक खींचें') })],
      st: [L('Sit tall and hold the band overhead, a little wider than the shoulders.', 'सीधे बैठें और बैंड को कंधों से थोड़ा चौड़ा सिर के ऊपर पकड़ें।'), L('Pull the elbows down toward the ribs.', 'कोहनी को पसलियों की ओर खींचें।'), L('Squeeze the back, then return slowly.', 'पीठ दबाएं, फिर धीरे वापस जाएं।')],
      mk: [L('Leaning back too far.', 'बहुत पीछे झुकना।'), L('Pulling with the arms only.', 'सिर्फ बाहों से खींचना।')] },
    { id: 'goodmorning', c: 'back', n: L('Good morning', 'गुड मॉर्निंग'), lv: 1, d: L('3 sets × 12', '3 सेट × 12'), p: ['lback', 'hams'], s: ['glutes'], pr: [],
      poses: [F({ ha: ['d', -8, 6], eb: [0, -1], l: L('Hands behind head', 'हाथ सिर के पीछे') }), F2(HINGE, { ha: ['d', -8, 6], eb: [0, -1], l: L('Hinge with a flat back', 'सीधी पीठ से आगे झुकें') })],
      st: [L('Stand with feet hip-width, hands lightly behind the head.', 'पैर कमर जितने खुले, हाथ हल्के से सिर के पीछे।'), L('Push the hips back and bow forward, back flat.', 'कूल्हे पीछे धकेलकर पीठ सीधी रखते हुए आगे झुकें।'), L('Stop when the torso is near parallel to the floor.', 'धड़ ज़मीन के लगभग समानांतर होने पर रुकें।'), L('Drive the hips forward to stand.', 'कूल्हे आगे धकेलकर खड़े हों।')],
      mk: [L('Rounding the upper back.', 'ऊपरी पीठ गोल करना।'), L('Locking the knees completely.', 'घुटने पूरी तरह लॉक करना।'), L('Going heavy before learning the form.', 'तरीका सीखने से पहले भारी वज़न लेना।')] },

    /* ================= YOGA ================= */
    { id: 'surya', c: 'yoga', n: L('Surya Namaskar (Sun salutation)', 'सूर्य नमस्कार'), lv: 1, d: L('5 to 12 rounds', '5 से 12 राउंड'), p: ['delts', 'quads', 'abs'], s: ['triceps', 'hams', 'lback', 'chest'], pr: ['mat'], mode: 'pp', pk: 3,
      poses: [F({ ha: s(14, 12), eb: [0, 1], l: L('1. Pranamasana (prayer)', '1. प्रणामासन') }), F({ h: [208, 164], t: -16, ha: s(-6, -64), l: L('2. Hasta Uttanasana (arms up)', '2. हस्त उत्तानासन') }), { h: [178, 166], t: 140, fa: [200, 254], ha: gr(228), kb: [1, 0], eb: [-1, 0], l: L('3. Padahastasana (forward fold)', '3. पादहस्तासन') }, { h: [180, 225], t: 60, ha: gr(238), fa: [95, 243], ff: 65, fa2: [252, 254], kb: [0, 1], kb2: [1, -.4], eb: [-1, 0], l: L('4. Ashwa Sanchalanasana (lunge)', '4. अश्व संचालनासन') }, F2(PUSH0, { l: L('5. Plank', '5. फलकासन') }), F2(PUSH1, { l: L('6. Ashtanga Namaskara (low)', '6. अष्टांग नमस्कार') }), { h: [150, 247], t: 48, fa: [62, 250], ff: 170, ha: gr(204), kb: [0, -1], eb: [-1, 0], l: L('7. Bhujangasana (cobra)', '7. भुजंगासन') }, { h: [135, 168], t: 133, ha: gr(230), fa: [110, 254], kb: [1, 0], eb: [-1, 0], l: L('8. Adho Mukha Svanasana (down dog)', '8. अधोमुख श्वानासन') }],
      st: [L('Flow through the poses with one breath per move: inhale up, exhale down.', 'हर मुद्रा के साथ एक सांस: सांस लेते ऊपर, छोड़ते नीचे।'), L('Step the right leg back for the lunge, then the left for plank.', 'लंज के लिए दायां पैर पीछे ले जाएं, फिर प्लैंक के लिए बायां।'), L('Return along the same path and repeat on the other leg.', 'उसी रास्ते लौटें और दूसरे पैर से दोहराएं।')],
      mk: [L('Rushing without breath control.', 'सांस पर ध्यान दिए बिना जल्दी करना।'), L('Collapsing the lower back in the cobra.', 'भुजंगासन में कमर पर दबाव डालना।'), L('Bending the arms too much in plank.', 'प्लैंक में बाहें बहुत मोड़ना।')] },
    { id: 'bhujang', c: 'yoga', n: L('Bhujangasana (Cobra)', 'भुजंगासन'), lv: 0, d: L('Hold 15 to 30 sec, 3 times', '15 से 30 सेकंड रोकें, 3 बार'), p: ['lback', 'chest'], s: ['abs', 'triceps', 'glutes'], pr: ['mat'],
      poses: [F2(PRONE, { ha: [215, 255], eb: [-1, 0], l: L('Lie on the belly, palms by the chest', 'पेट के बल, हथेलियां सीने के पास') }), { h: [150, 247], t: 48, fa: [62, 250], ff: 170, ha: gr(204), kb: [0, -1], eb: [-1, 0], hd: 14, l: L('Lift the chest, hold and breathe', 'सीना उठाएं, रुकें और सांस लें') }],
      st: [L('Lie on the belly, legs together, palms under the shoulders.', 'पेट के बल, पैर जुड़े, हथेलियां कंधों के नीचे।'), L('Inhale, lift the head and chest using the back muscles.', 'सांस लेते हुए पीठ की ताकत से सिर और सीना उठाएं।'), L('Keep the hips on the floor and shoulders away from the ears.', 'कूल्हे ज़मीन पर, कंधे कानों से दूर रखें।'), L('Exhale and lower slowly.', 'सांस छोड़ते धीरे नीचे आएं।')],
      mk: [L('Pushing up with the arms and crunching the neck.', 'बाहों से ज़्यादा उठाकर गर्दन दबाना।'), L('Lifting the hips off the floor.', 'कूल्हे ज़मीन से उठाना।')] },
    { id: 'downdog', c: 'yoga', n: L('Adho Mukha Svanasana (Downward dog)', 'अधोमुख श्वानासन'), lv: 0, d: L('Hold 20 to 30 sec, 3 times', '20 से 30 सेकंड रोकें, 3 बार'), p: ['hams', 'delts'], s: ['calves', 'lats', 'triceps'], pr: ['mat'],
      poses: [{ h: [185, 208], t: 90, ha: gr(247), fa: [141, 254], ff: 100, kb: [1, .6], eb: [-1, 0], l: L('Start on hands and knees', 'हाथों और घुटनों पर शुरू') }, { h: [135, 168], t: 133, ha: gr(230), fa: [110, 254], kb: [1, 0], eb: [-1, 0], l: L('Lift the hips into an inverted V', 'कूल्हे उठाकर उल्टा V बनाएं') }],
      st: [L('From hands and knees, tuck the toes and lift the hips up and back.', 'हाथों-घुटनों से, पंजे मोड़कर कूल्हे ऊपर और पीछे उठाएं।'), L('Press the floor away, lengthen the spine.', 'ज़मीन को धकेलें, रीढ़ लंबी करें।'), L('Heels reach toward the floor, knees can stay soft.', 'एड़ियां ज़मीन की ओर, घुटने हल्के मुड़े रह सकते हैं।')],
      mk: [L('Rounding the back to straighten the legs.', 'पैर सीधे करने के लिए पीठ गोल करना।'), L('Hands too close to the feet.', 'हाथ पैरों के बहुत पास रखना।')] },
    { id: 'utkat', c: 'yoga', n: L('Utkatasana (Chair pose)', 'उत्कटासन'), lv: 0, d: L('Hold 20 to 30 sec, 3 times', '20 से 30 सेकंड रोकें, 3 बार'), p: ['quads', 'glutes'], s: ['delts', 'lback', 'calves'], pr: [],
      poses: [F({ ha: s(0, -64), eb: [-1, 0], l: L('Stand tall, arms up', 'सीधे खड़े, बाहें ऊपर') }), { h: [150, 208], t: 40, fa: [196, 254], kb: [1, 0], ha: s(41, -49), eb: [0, -1], l: L('Sit back like on a chair', 'कुर्सी की तरह पीछे बैठें') }],
      st: [L('Stand with feet together and arms stretched up.', 'पैर जुड़े और बाहें ऊपर फैलाकर खड़े हों।'), L('Bend the knees and sit the hips back.', 'घुटने मोड़कर कूल्हे पीछे ले जाएं।'), L('Keep the chest lifted and weight in the heels.', 'सीना उठा और वज़न एड़ियों पर रखें।'), L('Hold and breathe slowly.', 'रुककर धीरे सांस लें।')],
      mk: [L('Knees going far past the toes.', 'घुटने पंजों से बहुत आगे जाना।'), L('Arching the lower back.', 'कमर को मोड़ना।')] },
    { id: 'vriksha', c: 'yoga', n: L('Vrikshasana (Tree pose)', 'वृक्षासन'), lv: 0, d: L('Hold 20 sec each leg', 'हर पैर पर 20 सेकंड'), p: ['quads', 'glutes'], s: ['calves', 'abs', 'delts'], pr: [],
      poses: [F({ ha: s(14, 12), eb: [0, 1], l: L('Stand tall, hands at the heart', 'सीधे खड़े, हाथ हृदय पर') }), F({ fa: [200, 254], fa2: [198, 205], kb2: [1, -.3], ha: s(2, -64), eb: [-1, 0], l: L('Foot on the inner thigh, arms up', 'पैर जांघ पर, बाहें ऊपर') })],
      st: [L('Stand tall and shift weight onto one foot.', 'सीधे खड़े होकर वज़न एक पैर पर डालें।'), L('Place the other foot on the inner thigh or calf, never on the knee.', 'दूसरा पैर अंदर की जांघ या पिंडली पर रखें, घुटने पर कभी नहीं।'), L('Raise the arms overhead and gaze at one point.', 'बाहें ऊपर उठाएं और एक बिंदु पर नज़र रखें।')],
      mk: [L('Pressing the foot into the knee joint.', 'पैर को घुटने के जोड़ पर दबाना।'), L('Leaning the hips out to one side.', 'कूल्हे एक तरफ निकालना।')] },
    { id: 'setu', c: 'yoga', n: L('Setu Bandhasana (Bridge pose)', 'सेतु बंधासन'), lv: 0, d: L('Hold 20 sec, 3 times', '20 सेकंड रोकें, 3 बार'), p: ['glutes', 'hams'], s: ['lback', 'quads', 'abs'], pr: ['mat'],
      poses: [F2(LIE, { ha: [205, 255], l: L('Lie back, feet near the hips', 'पीठ के बल, पैर कूल्हों के पास') }), F2(LIE, { h: [222, 204], t: -132, ha: [210, 254], l: L('Lift the hips, roll the shoulders in', 'कूल्हे उठाएं, कंधे अंदर घुमाएं') })],
      st: [L('Lie back, knees bent, feet hip-width, arms along the body.', 'पीठ के बल, घुटने मुड़े, पैर कमर जितने खुले, बाहें बगल में।'), L('Press the feet and lift the hips high.', 'पैरों से दबाकर कूल्हे ऊंचे उठाएं।'), L('Clasp the hands under the back and keep the chin off the chest.', 'हाथ पीठ के नीचे जोड़ें और ठोड़ी सीने से दूर रखें।'), L('Breathe, then roll down slowly.', 'सांस लें, फिर धीरे नीचे आएं।')],
      mk: [L('Turning the head while lifted.', 'ऊपर उठे हुए सिर घुमाना।'), L('Letting the knees fall apart.', 'घुटने अलग गिरने देना।')] },
    { id: 'navasana', c: 'yoga', n: L('Navasana (Boat pose)', 'नौकासन'), lv: 1, d: L('Hold 15 to 20 sec, 3 times', '15 से 20 सेकंड रोकें, 3 बार'), p: ['abs', 'hipf'], s: ['quads', 'lback'], pr: ['mat'],
      poses: [{ h: [215, 247], t: 0, fa: [262, 254], kb: [0, -1], ha: s(40, 18), eb: [0, 1], l: L('Sit tall, knees bent', 'सीधे बैठें, घुटने मुड़े') }, { h: [215, 247], t: -25, fa: [284, 182], ff: -60, kb: [0, -1], ha: s(62, -10), eb: [0, 1], l: L('Lean back, lift legs into a V', 'पीछे झुकें, पैर उठाकर V बनाएं') }],
      st: [L('Sit with knees bent, lean back slightly with a long spine.', 'घुटने मोड़कर बैठें, रीढ़ लंबी रखकर थोड़ा पीछे झुकें।'), L('Lift the feet until the shins are parallel to the floor.', 'पैर तब तक उठाएं जब तक पिंडलियां ज़मीन के समानांतर न हों।'), L('Reach the arms forward and straighten the legs if you can.', 'बाहें आगे फैलाएं और हो सके तो पैर सीधे करें।')],
      mk: [L('Rounding the back.', 'पीठ गोल करना।'), L('Holding the breath.', 'सांस रोकना।')] },
    { id: 'balasana', c: 'yoga', n: L('Balasana (Child pose)', 'बालासन'), lv: 0, d: L('Rest 30 to 60 sec', '30 से 60 सेकंड आराम'), p: ['lback'], s: ['glutes', 'lats'], pr: ['mat'],
      poses: [{ h: [172, 232], t: 0, fa: [166, 255], ff: 180, kb: [1, .6], ha: hh(46, -2), eb: [0, 1], l: L('Sit back on the heels', 'एड़ियों पर बैठें') }, { h: [172, 232], t: 100, fa: [166, 255], ff: 180, kb: [1, .6], ha: gr(300), eb: [-1, 0], hd: 14, l: L('Fold forward, arms stretched out', 'आगे झुकें, बाहें फैली हुई') }],
      st: [L('Kneel, big toes together, sit back toward the heels.', 'घुटनों पर बैठें, अंगूठे जुड़े, एड़ियों की ओर पीछे बैठें।'), L('Fold forward and rest the forehead on the mat.', 'आगे झुकें और माथा मैट पर टिकाएं।'), L('Stretch the arms ahead and breathe into the back.', 'बाहें आगे फैलाएं और पीठ में सांस लें।')],
      mk: [L('Forcing the hips up off the heels.', 'कूल्हे एड़ियों से ज़बरदस्ती उठाना।'), L('Tensing the shoulders.', 'कंधे कसकर रखना।')] }
  ];

  /* F2: merge poses */
  /* 3D arm details per exercise (pose by pose): h3 = hand [forward, down, outward] from the shoulder, e3 = elbow direction, pn = palm facing */
  var PRESS_UP = { h3: [3, -64, 7], e3: [0, -.2, 1], pn: [1, 0, 0] }, PRAYER = { h3: [13, 13, -16.2], pn: [0, 0, -1], e3: [0, 1, .8] };
  var P3 = {
    /* arm circles: arms straight out to the sides, the hands draw circles (forward, up, back, down) */
    circles: [{ h3: [21, 2, 55], e3: [0, 1, 0, 1], pn: [0, 1, 0] }, { h3: [0, -20, 55], e3: [0, 1, 0, 1], pn: [0, 1, 0] }, { h3: [-19, 2, 55], e3: [0, 1, 0, 1], pn: [0, 1, 0] }, { h3: [0, 21, 54], e3: [0, 1, 0, 1], pn: [0, 1, 0] }],
    press: [{ h3: [4, -21, 25], e3: [.15, 1, 1], pn: [1, 0, 0] }, PRESS_UP], arnold: [{ h3: [14, -12, 3], e3: [.6, 1, .15], pn: [-1, 0, 0] }, PRESS_UP],
    curlpress: [{ pn: [1, 0, 0] }, { pn: [-1, -1, 0] }, PRESS_UP], fraise: [{ pn: [-1, 0, 0] }, { pn: [0, 1, 0] }],
    upright: [{ pn: [-1, 0, 0], h3: [12, 60, -4] }, { pn: [-1, 0, 0], h3: [21, 17, 0], e3: [-.25, -.55, 1] }],
    faceplull: [{ pn: [0, 1, 0], e3: [0, 1, 1] }, { pn: [1, 0, 0], h3: [14, -8, 9], e3: [-.3, -.4, 1] }],
    curl: [{ pn: [1, 0, 0] }, { pn: [-1, -1, 0] }], conc: [{ pn: [1, 0, 0] }, { pn: [-1, -1, 0] }], bandcurl: [{ pn: [1, 0, 0] }, { pn: [-1, -1, 0] }],
    revcurl: [{ pn: [-1, 0, 0] }, { pn: [1, 1, 0] }],
    pulldown: [{ h3: [8, -60, 21], e3: [0, 0, 1], pn: [1, 0, 0] }, { h3: [16, 10, 12], e3: [-.2, 1, 1], pn: [1, 0, 0] }],
    pullup: [{ pn: [1, 0, 0] }, { pn: [1, 0, 0], e3: [0, 1, 1] }], chinup: [{ pn: [-1, 0, 0], hz: -3 }, { pn: [-1, 0, 0], hz: -3 }], deadhang: [{ pn: [1, 0, 0] }, { pn: [1, 0, 0] }],
    ohext: [{ h3: [-7, -8, -10], e3: [.25, -1, .25], pn: [0, 0, -1] }, { h3: [3, -64, -12], e3: [.2, -1, .2], pn: [0, 0, -1] }],
    vriksha: [PRAYER, { h3: [3, -64, -15.5], pn: [0, 0, -1], e3: [0, 0, 1] }], surya: [PRAYER],
    utkat: [{ h3: [2, -64, 0], pn: [0, 0, -1] }, { pn: [0, 0, -1], hz: 0 }],
    wallpush: [{ hf: [0, -1, 0], pn: [1, 0, 0], ez: .9 }, { hf: [0, -1, 0], pn: [1, 0, 0], ez: 1.1 }],
    squat: [{ h3: [17, 17, -15], e3: [0, 1, .9], pn: [0, 0, -1] }, { h3: [63, 3, -3], e3: [0, 1, .3], pn: [0, 1, 0] }],
    row: [{ pn: [0, 0, -1] }, { pn: [0, 0, -1] }], oarow: [{ pn: [0, 0, -1] }, { pn: [0, 0, -1] }]
  };
  function F2(base, o) { var r = {}, k; for (k in base) r[k] = base[k]; for (k in o) r[k] = o[k]; return r; }

  /* ------------------------------------------------------------------ figure maths */
  function resolve(t, sh, hip, head) {
    if (!t) return null;
    if (t[0] === 's') return [sh[0] + t[1], sh[1] + t[2]];
    if (t[0] === 'h') return [hip[0] + t[1], hip[1] + t[2]];
    if (t[0] === 'd') return [head[0] + t[1], head[1] + t[2]];
    return [t[0], t[1]];
  }
  function rad(d) { return d * Math.PI / 180; }
  function keyframe(p) {
    var hip = p.h, t = p.t || 0, hd = p.hd || 0;
    var sh = [hip[0] + LT * Math.sin(rad(t)), hip[1] - LT * Math.cos(rad(t))];
    var head = [sh[0] + NECK * Math.sin(rad(t + hd)), sh[1] - NECK * Math.cos(rad(t + hd))];
    var ha = resolve(p.ha, sh, hip, head), ha2 = p.ha2 ? resolve(p.ha2, sh, hip, head) : [ha[0] - 5, ha[1] - 1];
    var fa = resolve(p.fa, sh, hip, head), fa2 = p.fa2 ? resolve(p.fa2, sh, hip, head) : [fa[0] - 7, fa[1]];
    var eb = p.eb || [-1, .2];
    /* 3D only: hand target with a sideways part (h3 = [forward, down, outward] from the shoulder), elbow direction (e3) and palm facing (pn).
       Left and right stay mirror images unless a pose gives the far side its own values (ha2, h3b, e3b, pnb). */
    var dz0 = p.hz != null ? p.hz : (ha[1] < sh[1] - 20 ? 1.5 : 4.5);
    var h3 = p.h3 ? [sh[0] + p.h3[0], sh[1] + p.h3[1], p.h3[2]] : [ha[0], ha[1], dz0];
    var h3b = p.h3b ? [sh[0] + p.h3b[0], sh[1] + p.h3b[1], p.h3b[2]] : p.h3 ? h3.slice() : p.ha2 ? [ha2[0], ha2[1], dz0] : h3.slice();
    var e3 = p.e3 ? p.e3.concat([1]) : [eb[0], eb[1], p.ez == null ? .22 : p.ez, 0], pn = p.pn || [0, 0, -1]; /* 4th value: 1 = use e3 as a 3D direction as given */
    return { h: hip.slice(), t: t, hd: hd, ha: ha, ha2: ha2, fa: fa, fa2: fa2, fa2b: p.fa2 ? fa2 : fa.slice(), ff: p.ff == null ? 0 : p.ff, ff2: p.ff2 == null ? (p.ff == null ? 0 : p.ff) : p.ff2, eb: eb, kb: p.kb || [1, 0], kb2: p.kb2 || p.kb || [1, 0],
      h3: h3, h3b: h3b, e3: e3, e3b: p.e3b ? p.e3b.concat([1]) : e3.slice(), pn: pn, pnb: p.pnb || pn.slice(), hf: p.hf || [0, 0, 0] };
  }
  var NUM = ['t', 'hd', 'ff', 'ff2'], VEC = ['h', 'ha', 'ha2', 'fa', 'fa2', 'fa2b'], HINT = ['eb', 'kb', 'kb2'], V3 = ['h3', 'h3b', 'e3', 'e3b', 'pn', 'pnb', 'hf'];
  function lerp(a, b, u) { return a + (b - a) * u; }
  function mix(A, B, u) {
    var r = {}; NUM.forEach(function (k) { r[k] = lerp(A[k], B[k], u); });
    VEC.forEach(function (k) { r[k] = [lerp(A[k][0], B[k][0], u), lerp(A[k][1], B[k][1], u)]; });
    HINT.forEach(function (k) { r[k] = [lerp(A[k][0], B[k][0], u), lerp(A[k][1], B[k][1], u)]; });
    V3.forEach(function (k) { r[k] = A[k].map(function (v, i) { return lerp(v, B[k][i], u); }); }); return r;
  }
  function ik(S, T, l1, l2, hint) {
    var dx = T[0] - S[0], dy = T[1] - S[1], d = Math.sqrt(dx * dx + dy * dy) || .01;
    var dd = Math.min(Math.max(d, Math.abs(l1 - l2) + .5), l1 + l2 - .01), ux = dx / d, uy = dy / d;
    var a = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    var px = -uy, py = ux; if (px * hint[0] + py * hint[1] < 0) { px = -px; py = -py; }
    var E = [S[0] + a * ux + h * px, S[1] + a * uy + h * py];
    var ex = E[0] - S[0], ey = E[1] - S[1], el = Math.sqrt(ex * ex + ey * ey) || 1, E2 = [S[0] + ex / el * l1, S[1] + ey / el * l1];
    var fx = T[0] - E2[0], fy = T[1] - E2[1], fl = Math.sqrt(fx * fx + fy * fy) || 1, Tc = d > l1 + l2 ? [E2[0] + fx / fl * l2, E2[1] + fy / fl * l2] : T;
    // keep the forearm length fixed too
    var wx = Tc[0] - E2[0], wy = Tc[1] - E2[1], wl = Math.sqrt(wx * wx + wy * wy) || 1;
    return [E2, [E2[0] + wx / wl * l2, E2[1] + wy / wl * l2]];
  }
  function solve(k) {
    var rt = rad(k.t), sh = [k.h[0] + LT * Math.sin(rt), k.h[1] - LT * Math.cos(rt)];
    var head = [sh[0] + NECK * Math.sin(rad(k.t + k.hd)), sh[1] - NECK * Math.cos(rad(k.t + k.hd))];
    var arm = ik(sh, k.ha, UA, FA, k.eb), arm2 = ik(sh, k.ha2, UA, FA, k.eb);
    var leg = ik(k.h, k.fa, TH, SH_, k.kb), leg2 = ik(k.h, k.fa2, TH, SH_, k.kb2), leg2b = ik(k.h, k.fa2b, TH, SH_, k.kb2);
    return { hip: k.h, sh: sh, head: head, t: k.t, e: arm[0], w: arm[1], e2: arm2[0], w2: arm2[1], kn: leg[0], an: leg[1], kn2: leg2[0], an2: leg2[1], kn2b: leg2b[0], an2b: leg2b[1], ff: k.ff, ff2: k.ff2,
      h3: k.h3, h3b: k.h3b, e3: k.e3, e3b: k.e3b, pn: k.pn, pnb: k.pnb, hf: k.hf };
  }

  /* ------------------------------------------------------------------ drawing */
  function line(a, b, w, c, extra) { return '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round"' + (extra || '') + '/>'; }
  function circ(p, r, f, extra) { return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + r + '" fill="' + f + '"' + (extra || '') + '/>'; }
  function pt(a, b, f) { return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }
  function nrm(a, b, torso) { var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.sqrt(dx * dx + dy * dy) || 1; dx /= l; dy /= l; return torso ? [-dy, dx] : [dy, -dx]; }
  function f1(n) { return n.toFixed(1); }

  /* colours: skin, clothes, shoes (the "far" side is a shade darker for depth) */
  var SKIN = '#e8c39c', SKIN_F = '#c9a07a', TOP = '#2f5bc4', TOP_F = '#244a9e', SHORTS = '#585c63', SHORTS_F = '#45484e',
    HAIR = '#e8c39c', SHOE = '#f4f6f8', SHOE_F = '#c9d1da', SOLE = '#3a62c9', OL = '#7a5a3e';
  /* limb thickness profiles [position along bone 0..1, radius] */
  var P_SHORTS = [[0, 10.2], [1, 8.4]], P_UA = [[0, 6.3], [.28, 6], [1, 4.3]], P_FA = [[0, 4.5], [.25, 4.7], [1, 3.2]], P_TH = [[0, 9], [.4, 7.9], [1, 5.6]], P_SH = [[0, 5.7], [.3, 5.5], [1, 3.5]];
  var BK = [[0, 10], [.12, 12.5], [.35, 9], [.62, 11], [.85, 11.5], [1, 6.5]], FR = [[0, 10.5], [.2, 11], [.4, 10.5], [.62, 13], [.82, 13.5], [1, 6.5]];

  /* smooth closed path through points (Catmull-Rom converted to Bezier) */
  function smooth(pts) {
    var n = pts.length, d = 'M' + f1(pts[0][0]) + ' ' + f1(pts[0][1]);
    for (var i = 0; i < n; i++) {
      var p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      d += 'C' + f1(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + f1(p1[1] + (p2[1] - p0[1]) / 6) + ' ' + f1(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + f1(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + f1(p2[0]) + ' ' + f1(p2[1]);
    }
    return '<path d="' + d + 'Z" fill="FILL"/>';
  }
  function shape(pts, fill) { return smooth(pts).replace('FILL', fill); }
  function tab(T, t) { for (var i = 1; i < T.length; i++) if (t <= T[i][0]) { var q = T[i - 1], w = (t - q[0]) / ((T[i][0] - q[0]) || 1); return q[1] + (T[i][1] - q[1]) * w; } return T[T.length - 1][1]; }
  /* a tapered limb segment from a to b (portion t0..t1), optionally flat-ended (for clothing) */
  function tube(a, b, prof, fill, t0, t1, flat, grow, k) {
    var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / l, uy = dy / l, px = -uy, py = ux, L = [], R = [], ts = [t0];
    k = k || 1; grow = grow || 0;
    prof.forEach(function (q) { if (q[0] > t0 + .001 && q[0] < t1 - .001) ts.push(q[0]); }); ts.push(t1);
    ts.forEach(function (t) { var r = tab(prof, t) * k + grow, c = [a[0] + dx * t, a[1] + dy * t]; L.push([c[0] + px * r, c[1] + py * r]); R.push([c[0] - px * r, c[1] - py * r]); });
    var r0 = tab(prof, t0) * k + grow, r1 = tab(prof, t1) * k + grow, A = [a[0] + dx * t0, a[1] + dy * t0], B = [a[0] + dx * t1, a[1] + dy * t1], pts = L;
    if (!flat) pts = pts.concat([[B[0] + ux * r1 * .85, B[1] + uy * r1 * .85]]);
    pts = pts.concat(R.reverse());
    if (!flat) pts = pts.concat([[A[0] - ux * r0 * .85, A[1] - uy * r0 * .85]]);
    return shape(pts, fill);
  }
  /* several parts drawn as one limb: a soft dark outline first, then the colours */
  function limb(parts, k) {
    var ol = '', fl = '';
    parts.forEach(function (p) { var t0 = p[4] || 0, t1 = p[5] == null ? 1 : p[5]; ol += tube(p[0], p[1], p[2], OL, t0, t1, p[6], 1, k); fl += tube(p[0], p[1], p[2], p[3], t0, t1, p[6], 0, k); });
    return '<g opacity=".55">' + ol + '</g>' + fl;
  }
  function torsoSide(J, t0, t1, grow, fill) {
    var tn = nrm(J.hip, J.sh, true), ts = [t0];
    BK.forEach(function (q) { if (q[0] > t0 + .01 && q[0] < t1 - .01) ts.push(q[0]); }); ts.push(t1);
    function P(t, off) { return [J.hip[0] + (J.sh[0] - J.hip[0]) * t + tn[0] * off, J.hip[1] + (J.sh[1] - J.hip[1]) * t + tn[1] * off]; }
    var pts = []; ts.forEach(function (t) { pts.push(P(t, -(tab(BK, t) + grow))); });
    for (var i = ts.length - 1; i >= 0; i--) pts.push(P(ts[i], tab(FR, ts[i]) + grow));
    return shape(pts, fill);
  }

  /* muscle highlight shapes for the SIDE view */
  function muscleShape(key, J) {
    var tn = nrm(J.hip, J.sh, true), un = nrm(J.sh, J.e, false), fn = nrm(J.e, J.w, false), thn = nrm(J.hip, J.kn, false), shn = nrm(J.kn, J.an, false);
    function seg(a, b, f0, f1, n, off, w) { var p0 = pt(a, b, f0), p1 = pt(a, b, f1); return { a: [p0[0] + n[0] * off, p0[1] + n[1] * off], b: [p1[0] + n[0] * off, p1[1] + n[1] * off], w: w }; }
    switch (key) {
      case 'delts': return { c: [J.sh[0] + tn[0] * 2, J.sh[1] + tn[1] * 2], r: 9.5 };
      case 'chest': return seg(J.hip, J.sh, .62, .94, tn, 8, 12);
      case 'abs': return seg(J.hip, J.sh, .08, .56, tn, 8, 11);
      case 'obl': return seg(J.hip, J.sh, .12, .5, tn, 1, 9);
      case 'lats': return seg(J.hip, J.sh, .38, .86, tn, -8, 11);
      case 'traps': return seg(J.hip, J.sh, .84, 1.0, tn, -5, 10);
      case 'lback': return seg(J.hip, J.sh, .06, .4, tn, -8, 10);
      case 'glutes': return { c: [J.hip[0] - tn[0] * 7 + (J.kn[0] - J.hip[0]) * .1, J.hip[1] - tn[1] * 7 + (J.kn[1] - J.hip[1]) * .1], r: 10.5 };
      case 'hipf': return seg(J.hip, J.kn, .02, .3, thn, 5, 9);
      case 'quads': return seg(J.hip, J.kn, .14, .9, thn, 4.5, 9);
      case 'hams': return seg(J.hip, J.kn, .14, .9, thn, -4.5, 9);
      case 'calves': return seg(J.kn, J.an, .1, .62, shn, -4, 8);
      case 'biceps': return seg(J.sh, J.e, .14, .86, un, 3.4, 6.5);
      case 'triceps': return seg(J.sh, J.e, .14, .86, un, -3.4, 6.5);
      case 'fore': return seg(J.e, J.w, .1, .92, fn, 0, 6.5);
    }
  }
  function muscleSVG(key, J, cls, hot) {
    var m = muscleShape(key, J); if (!m) return '';
    var col = cls === 'p' ? '#ef4444' : '#f59e0b';
    if (m.c) return '<circle class="mu ' + cls + (hot ? ' hot' : '') + '" cx="' + m.c[0].toFixed(1) + '" cy="' + m.c[1].toFixed(1) + '" r="' + m.r + '" fill="' + col + '"/>';
    return '<line class="mu ' + cls + (hot ? ' hot' : '') + '" x1="' + m.a[0].toFixed(1) + '" y1="' + m.a[1].toFixed(1) + '" x2="' + m.b[0].toFixed(1) + '" y2="' + m.b[1].toFixed(1) + '" stroke="' + col + '" stroke-width="' + m.w + '" stroke-linecap="round"/>';
  }

  function shoeSide(an, ff, far) {
    var d = [Math.cos(rad(ff)), Math.sin(rad(ff))], heel = [an[0] - d[0] * 4, an[1] - d[1] * 4], toe = [an[0] + d[0] * FOOT, an[1] + d[1] * FOOT], pn = [-d[1] * 3.7, d[0] * 3.7];
    return limb([[heel, toe, [[0, 4.2], [.6, 4.4], [1, 3.1]], far ? SHOE_F : SHOE, 0, 1]]) + line([heel[0] + pn[0], heel[1] + pn[1]], [toe[0] + pn[0], toe[1] + pn[1]], 2.4, SOLE);
  }
  function headSide(J) {
    var H = J.head, u = nrm(J.sh, H, false); u = [-u[0], -u[1]]; /* nrm(...,false) gives [dy,-dx]; rebuild plain direction */
    var dx = H[0] - J.sh[0], dy = H[1] - J.sh[1], l = Math.sqrt(dx * dx + dy * dy) || 1; u = [dx / l, dy / l];
    var f = [-u[1], u[0]];
    function P(th, r) { var c = Math.cos(rad(th)), s_ = Math.sin(rad(th)); return [H[0] + r * (c * f[0] + s_ * u[0]), H[1] + r * (c * f[1] + s_ * u[1])]; }
    var hair = []; for (var th = 28; th <= 228; th += 25) hair.push(P(th, HR + .9));
    var o = circ(H, HR + 1, OL, ' opacity=".55"') + circ(H, HR, SKIN);
    o += circ(P(0, HR + 1.2), 2.4, SKIN) + circ(P(-6, HR + 1.3), 2.2, SKIN); /* nose */
    o += '<path d="M' + hair.map(function (p) { return f1(p[0]) + ' ' + f1(p[1]); }).join('L') + 'Z" fill="' + HAIR + '"/>';
    o += circ(P(200, HR * .3), 2.6, SKIN_F) + circ(P(24, HR * .6), 1.5, '#241913') + line(P(34, HR * .72), P(15, HR * .74), 1.1, HAIR); /* ear, eye, brow */
    return o;
  }
  function propsBack(pr, J) {
    var o = '';
    (pr || []).forEach(function (p) {
      if (typeof p === 'string') return;
      if (p.k === 'box') o += '<rect x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + p.h + '" rx="5" fill="#b08b5a" stroke="#8a6a3d" stroke-width="2"/>';
      else if (p.k === 'wall') o += '<rect x="' + (p.x - 12) + '" y="20" width="12" height="' + (GROUND - 20) + '" fill="#cbd5e1"/><line x1="' + p.x + '" y1="20" x2="' + p.x + '" y2="' + GROUND + '" stroke="#94a3b8" stroke-width="2"/>';
      else if (p.k === 'wallR') o += '<rect x="' + p.x + '" y="20" width="14" height="' + (GROUND - 20) + '" fill="#cbd5e1"/><line x1="' + p.x + '" y1="20" x2="' + p.x + '" y2="' + GROUND + '" stroke="#94a3b8" stroke-width="2"/>';
      else if (p.k === 'bar') o += '<rect x="' + p.x + '" y="' + (p.y - 3) + '" width="' + p.w + '" height="6" rx="3" fill="#64748b"/><rect x="' + (p.x - 4) + '" y="' + (p.y - 3) + '" width="8" height="' + (GROUND - p.y + 3) + '" fill="#94a3b8"/><rect x="' + (p.x + p.w - 4) + '" y="' + (p.y - 3) + '" width="8" height="' + (GROUND - p.y + 3) + '" fill="#94a3b8"/>';
    });
    if ((pr || []).indexOf('mat') >= 0) o += '<rect x="40" y="' + (GROUND - 2) + '" width="340" height="9" rx="4" fill="#6bbf8a" opacity=".75"/>';
    return o;
  }
  function dbSide(c, op) { return '<g opacity="' + op + '"><rect x="' + f1(c[0] - 2.2) + '" y="' + f1(c[1] - 10) + '" width="4.4" height="20" rx="2" fill="#475569"/><rect x="' + f1(c[0] - 4.8) + '" y="' + f1(c[1] - 7) + '" width="9.6" height="14" rx="2.5" fill="#1e293b"/></g>'; }
  function propsFront(pr, J) {
    var o = '';
    (pr || []).forEach(function (p) {
      if (p === 'db') o += dbSide(J.w2, .8) + dbSide(J.w, 1);
      else if (p && p.k === 'band') { var a = p.a, w = J.w; o += '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + w[0].toFixed(1) + '" y2="' + w[1].toFixed(1) + '" stroke="#e11d48" stroke-width="3"/><circle cx="' + a[0] + '" cy="' + a[1] + '" r="4" fill="#e11d48"/>'; }
    });
    return o;
  }
  function groundSvg(x, w) { return '<rect x="' + x + '" y="' + GROUND + '" width="' + w + '" height="38" fill="rgba(70,110,70,.16)"/><line x1="' + x + '" y1="' + GROUND + '" x2="' + (x + w) + '" y2="' + GROUND + '" stroke="rgba(70,110,70,.5)" stroke-width="2"/>'; }

  /* SIDE view */
  function drawFigure(J, M, pr, hotKey) {
    var o = groundSvg(0, 420) + propsBack(pr, J);
    /* far leg and arm (darker) */
    o += limb([[J.hip, J.kn2, P_TH, SKIN_F], [J.kn2, J.an2, P_SH, SKIN_F], [J.hip, J.kn2, P_SHORTS, SHORTS_F, 0, .5, true]]) + shoeSide(J.an2, J.ff2, true);
    o += limb([[J.sh, J.e2, P_UA, SKIN_F], [J.e2, J.w2, P_FA, SKIN_F]]) + circ(J.w2, 4.4, SKIN_F);
    /* torso: skin, shorts waistband, tank top */
    o += '<g opacity=".55">' + torsoSide(J, -.04, 1.02, 1, OL) + '</g>' + torsoSide(J, -.04, 1.02, 0, SKIN) + torsoSide(J, -.04, .2, .5, SHORTS) + torsoSide(J, .17, .99, .6, TOP);
    /* neck */
    o += line(J.sh, [J.head[0] - (J.head[0] - J.sh[0]) * .25, J.head[1] - (J.head[1] - J.sh[1]) * .25], 8, SKIN);
    /* near leg */
    o += limb([[J.hip, J.kn, P_TH, SKIN], [J.kn, J.an, P_SH, SKIN], [J.hip, J.kn, P_SHORTS, SHORTS, 0, .5, true]]) + shoeSide(J.an, J.ff, false);
    /* near arm */
    o += limb([[J.sh, J.e, P_UA, SKIN], [J.e, J.w, P_FA, SKIN]]) + circ(J.w, 5.2, OL, ' opacity=".55"') + circ(J.w, 4.4, SKIN);
    /* muscles (secondary first, primary on top) */
    M.s.forEach(function (k) { o += muscleSVG(k, J, 's', hotKey === k); });
    M.p.forEach(function (k) { o += muscleSVG(k, J, 'p', hotKey === k); });
    o += propsFront(pr, J) + headSide(J);
    return o;
  }

  /* ---- FRONT view: the same pose seen from the front (the side-view depth is dropped, lateral positions are added) ---- */
  var SW = 18, HWD = 9.5, CX = 100;
  function dsc(x) { return Math.max(.82, Math.min(1.25, 1 + (x - 200) * .0016)); }
  function frontGeom(J, pr) {
    var hasBar = (pr || []).some(function (p) { return p && p.k === 'bar'; });
    function sd(sign, e, w, kn, an) {
      var sc = dsc(J.sh[0]), up = w[1] < J.sh[1] - 20, wl = hasBar ? SW + 11 : (up ? SW : SW + 4), el = hasBar ? SW + 6 : SW + 3;
      return {
        out: sign > 0 ? -1 : 1,
        sh: [CX - sign * SW * sc, J.sh[1]], e: [CX - sign * el * dsc(e[0]), e[1]], w: [CX - sign * wl * dsc(w[0]), w[1]],
        hip: [CX - sign * HWD * dsc(J.hip[0]), J.hip[1]], kn: [CX - sign * (HWD + 1.5) * dsc(kn[0]), kn[1]], an: [CX - sign * (HWD + 2.5) * dsc(an[0]), an[1]],
        dA: (J.sh[0] + e[0] + w[0]) / 3 + 4, dL: (J.hip[0] + kn[0] + an[0]) / 3
      };
    }
    return { n: sd(1, J.e, J.w, J.kn, J.an), f: sd(-1, J.e2, J.w2, J.kn2, J.an2), Ts: [CX, J.sh[1]], Th: [CX, J.hip[1]], Td: (J.sh[0] + J.hip[0]) / 2, Hd: J.head[0] + 6 };
  }
  var FW = [[0, HWD + 3], [.15, HWD + 3.6], [.4, 12], [.7, SW - 1], [.93, SW + .5], [1, 7]];
  function torsoFront(G, t0, t1, grow, fill) {
    var sc = dsc(G.Td), ts = [t0]; FW.forEach(function (q) { if (q[0] > t0 + .01 && q[0] < t1 - .01) ts.push(q[0]); }); ts.push(t1);
    function P(t, off) { return [CX + off * sc, G.Th[1] + (G.Ts[1] - G.Th[1]) * t]; }
    var pts = []; ts.forEach(function (t) { pts.push(P(t, -(tab(FW, t) + grow))); });
    for (var i = ts.length - 1; i >= 0; i--) pts.push(P(ts[i], tab(FW, ts[i]) + grow));
    return shape(pts, fill);
  }
  function headFront(J, G) {
    var H = [CX, J.head[1]], dx = J.head[0] - J.sh[0], dy = J.head[1] - J.sh[1], l = Math.sqrt(dx * dx + dy * dy) || 1, u = [dx / l, dy / l], fx = -u[1], fy = u[0], sc = dsc(G.Hd), r = HR * sc;
    var o = circ(H, r + 1, OL, ' opacity=".55"') + circ([H[0] - r, H[1] + 1], 2.6, SKIN_F) + circ([H[0] + r, H[1] + 1], 2.6, SKIN_F) + circ(H, r, SKIN);
    if (fx < -.2) return o + circ(H, r + .4, HAIR);
    var fr = Math.max(H[1] - r * .9, Math.min(H[1] + r * .35, H[1] - r * .62 + fy * r * .9));
    o += '<path d="M' + f1(H[0] - r - .4) + ' ' + f1(H[1] + 1) + 'A' + f1(r + .4) + ' ' + f1(r + .4) + ' 0 0 1 ' + f1(H[0] + r + .4) + ' ' + f1(H[1] + 1) + 'Q' + f1(H[0]) + ' ' + f1(fr - r * .25) + ' ' + f1(H[0] - r - .4) + ' ' + f1(H[1] + 1) + 'Z" fill="' + HAIR + '"/>';
    if (fx > .15) { var ey = H[1] + 1 + fy * r * .55; o += circ([H[0] - r * .38, ey], 1.4 * Math.min(1, fx + .3), '#241913') + circ([H[0] + r * .38, ey], 1.4 * Math.min(1, fx + .3), '#241913') + line([H[0], ey + 2], [H[0], ey + 4.4], 1.3, SKIN_F) + line([H[0] - r * .25, ey + r * .55], [H[0] + r * .25, ey + r * .55], 1.1, '#8a4b3a'); }
    return o;
  }
  function shoeFront(an, ff, far) {
    var k = Math.abs(Math.cos(rad(ff))), c = [an[0], an[1] + 3 + (1 - k) * 2];
    return '<ellipse cx="' + f1(c[0]) + '" cy="' + f1(c[1]) + '" rx="5.6" ry="' + f1(3.6 + (1 - k) * 2) + '" fill="' + (far ? SHOE_F : SHOE) + '" stroke="' + OL + '" stroke-opacity=".5" stroke-width=".9"/>';
  }
  function fseg(a, b, w, cls, hot, col) { return '<line class="mu ' + cls + (hot ? ' hot' : '') + '" x1="' + f1(a[0]) + '" y1="' + f1(a[1]) + '" x2="' + f1(b[0]) + '" y2="' + f1(b[1]) + '" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round"/>'; }
  function muscleFront(key, G, cls, hot) {
    var col = cls === 'p' ? '#ef4444' : '#f59e0b', o = '', sc = dsc(G.Td);
    function T(t, off) { return [CX + off * sc, G.Th[1] + (G.Ts[1] - G.Th[1]) * t]; }
    function both(f) { [-1, 1].forEach(f); }
    function limbSeg(a, b, t0, t1, off, out, w) { var p0 = pt(a, b, t0), p1 = pt(a, b, t1); return fseg([p0[0] + out * off, p0[1]], [p1[0] + out * off, p1[1]], w, cls, hot, col); }
    function eachSide(f) { [G.n, G.f].forEach(f); }
    switch (key) {
      case 'delts': eachSide(function (S) { o += '<circle class="mu ' + cls + (hot ? ' hot' : '') + '" cx="' + f1(S.sh[0]) + '" cy="' + f1(S.sh[1] + 2) + '" r="8" fill="' + col + '"/>'; }); break;
      case 'chest': both(function (s_) { o += fseg(T(.66, s_ * 6.5), T(.9, s_ * 6.5), 11, cls, hot, col); }); break;
      case 'abs': both(function (s_) { o += fseg(T(.14, s_ * 3.2), T(.56, s_ * 3.2), 6, cls, hot, col); }); break;
      case 'obl': both(function (s_) { o += fseg(T(.16, s_ * 10.5), T(.52, s_ * 10.5), 5, cls, hot, col); }); break;
      case 'lats': both(function (s_) { o += fseg(T(.5, s_ * 13), T(.84, s_ * 13.5), 4.5, cls, hot, col); }); break;
      case 'lback': both(function (s_) { o += fseg(T(.12, s_ * 11), T(.4, s_ * 10.5), 4, cls, hot, col); }); break;
      case 'traps': both(function (s_) { o += fseg(T(1, s_ * 3), T(.97, s_ * 11.5), 6, cls, hot, col); }); break;
      case 'glutes': both(function (s_) { o += '<circle class="mu ' + cls + (hot ? ' hot' : '') + '" cx="' + f1(CX + s_ * (HWD + 4) * sc) + '" cy="' + f1(G.Th[1] + 3) + '" r="6.5" fill="' + col + '"/>'; }); break;
      case 'hipf': eachSide(function (S) { o += limbSeg(S.hip, S.kn, .02, .3, 0, 1, 7); }); break;
      case 'quads': eachSide(function (S) { o += limbSeg(S.hip, S.kn, .14, .9, 0, 1, 9.5); }); break;
      case 'hams': eachSide(function (S) { o += limbSeg(S.hip, S.kn, .14, .9, 4.5, S.out, 4); }); break;
      case 'calves': eachSide(function (S) { o += limbSeg(S.kn, S.an, .1, .62, 2.5, S.out, 6); }); break;
      case 'biceps': eachSide(function (S) { o += limbSeg(S.sh, S.e, .14, .86, 0, 1, 6.5); }); break;
      case 'triceps': eachSide(function (S) { o += limbSeg(S.sh, S.e, .14, .86, 3.4, S.out, 4); }); break;
      case 'fore': eachSide(function (S) { o += limbSeg(S.e, S.w, .1, .92, 0, 1, 6); }); break;
    }
    return o;
  }
  function dbFront(w, op) { return '<g opacity="' + op + '"><rect x="' + f1(w[0] - 9) + '" y="' + f1(w[1] - 2) + '" width="18" height="4" rx="2" fill="#475569"/><rect x="' + f1(w[0] - 10) + '" y="' + f1(w[1] - 6) + '" width="5" height="12" rx="2" fill="#1e293b"/><rect x="' + f1(w[0] + 5) + '" y="' + f1(w[1] - 6) + '" width="5" height="12" rx="2" fill="#1e293b"/></g>'; }
  function drawFront(J, M, pr, hotKey) {
    var G = frontGeom(J, pr), o = groundSvg(0, 200), items = [];
    (pr || []).forEach(function (p) {
      if (p === 'mat') o += '<rect x="30" y="' + (GROUND - 2) + '" width="140" height="9" rx="4" fill="#6bbf8a" opacity=".75"/>';
      else if (p && p.k === 'box') o += '<rect x="' + (CX - 44) + '" y="' + p.y + '" width="88" height="' + p.h + '" rx="5" fill="#b08b5a" stroke="#8a6a3d" stroke-width="2"/>';
      else if (p && p.k === 'wall') o += '<rect x="0" y="20" width="200" height="' + (GROUND - 20) + '" fill="#cbd5e1" opacity=".55"/>';
      else if (p && p.k === 'bar') o += '<rect x="' + (CX - 58) + '" y="' + (p.y - 3) + '" width="116" height="6" rx="3" fill="#64748b"/><rect x="' + (CX - 62) + '" y="' + (p.y - 3) + '" width="8" height="' + (GROUND - p.y + 3) + '" fill="#94a3b8"/><rect x="' + (CX + 54) + '" y="' + (p.y - 3) + '" width="8" height="' + (GROUND - p.y + 3) + '" fill="#94a3b8"/>';
    });
    var db = (pr || []).indexOf('db') >= 0;
    function leg(S, far) {
      return limb([[S.hip, S.kn, P_TH, far ? SKIN_F : SKIN], [S.kn, S.an, P_SH, far ? SKIN_F : SKIN], [S.hip, S.kn, P_SHORTS, far ? SHORTS_F : SHORTS, 0, .5, true]]) + shoeFront(S.an, far ? J.ff2 : J.ff, far);
    }
    function arm(S, far) {
      return limb([[S.sh, S.e, P_UA, far ? SKIN_F : SKIN], [S.e, S.w, P_FA, far ? SKIN_F : SKIN]]) + circ(S.w, 5.2, OL, ' opacity=".55"') + circ(S.w, 4.4, far ? SKIN_F : SKIN) + (db ? dbFront(S.w, far ? .8 : 1) : '');
    }
    var tor = '<g opacity=".55">' + torsoFront(G, -.04, 1.02, 1, OL) + '</g>' + torsoFront(G, -.04, 1.02, 0, SKIN) + torsoFront(G, -.04, .2, .5, SHORTS) + torsoFront(G, .17, .99, .6, TOP) + line(G.Ts, [CX, J.head[1] + 4], 8, SKIN);
    items.push({ d: G.Td, s: tor }, { d: G.n.dL, s: leg(G.n, false) }, { d: G.f.dL, s: leg(G.f, true) }, { d: G.n.dA, s: arm(G.n, false) }, { d: G.f.dA, s: arm(G.f, true) }, { d: G.Hd, s: headFront(J, G) });
    items.sort(function (a, b) { return a.d - b.d; });
    items.forEach(function (it) { o += it.s; });
    M.s.forEach(function (k) { o += muscleFront(k, G, 's', hotKey === k); });
    M.p.forEach(function (k) { o += muscleFront(k, G, 'p', hotKey === k); });
    (pr || []).forEach(function (p) { if (p && p.k === 'band') o += '<line x1="' + f1(CX) + '" y1="' + p.a[1] + '" x2="' + f1(G.n.w[0]) + '" y2="' + f1(G.n.w[1]) + '" stroke="#e11d48" stroke-width="2.5"/><line x1="' + f1(CX) + '" y1="' + p.a[1] + '" x2="' + f1(G.f.w[0]) + '" y2="' + f1(G.f.w[1]) + '" stroke="#e11d48" stroke-width="2.5"/>'; });
    return o;
  }

  /* ------------------------------------------------------------------ 3D figure (Three.js, loaded on demand)
     The same keyframed poses drive a real 3D mannequin, so the figure can be seen from the side, the front
     or any angle. If WebGL or the library is unavailable the page keeps the 2D drawings above. */
  var T3 = null, g3 = null;
  function load3D() {
    if (window.__vwNo3d) return;
    import('./vendor/three-full.min.js').then(function (m) { T3 = m; try { init3D(); } catch (e) { g3 = null; } }).catch(function () { });
  }
  function init3D() {
    var views = $('.mv-views'); if (!views) return;
    var cv = document.createElement('canvas'); cv.className = 'mv-3dc';
    var r = new T3.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); r.setClearColor(0, 0);
    r.shadowMap.enabled = true; r.shadowMap.type = T3.PCFShadowMap;
    r.toneMapping = 4; r.toneMappingExposure = 1.05; /* ACES filmic */
    var scene = new T3.Scene();
    scene.add(new T3.HemisphereLight(0xfff6ec, 0x7f9a80, 1.5));
    /* key light high and slightly in front, a cool rim light from behind for shape */
    var rim = new T3.DirectionalLight(0xdbe8ff, 1.3); rim.position.set(60, 380, -420); rim.target.position.set(210, 110, 0); scene.add(rim, rim.target);
    var fill = new T3.DirectionalLight(0xffe7d1, .6); fill.position.set(-300, 200, 300); fill.target.position.set(210, 110, 0); scene.add(fill, fill.target);
    var sun = new T3.DirectionalLight(0xffffff, 2.3); sun.position.set(290, 760, 130); sun.target.position.set(210, 90, 0);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .6; sun.shadow.radius = 4;
    var sc = sun.shadow.camera; sc.left = -280; sc.right = 280; sc.top = 280; sc.bottom = -280; sc.near = 50; sc.far = 1200;
    scene.add(sun, sun.target);
    /* a bright studio room: back walls and a pale wooden floor (BackSide box: from outside, only the far walls and the floor show) */
    var fc = document.createElement('canvas'); fc.width = 512; fc.height = 512; var fx = fc.getContext('2d');
    fx.fillStyle = '#dcd2c4'; fx.fillRect(0, 0, 512, 512);
    for (var pl = 0; pl < 16; pl++) { fx.fillStyle = pl % 2 ? 'rgba(120,96,70,.05)' : 'rgba(255,255,255,.06)'; fx.fillRect(0, pl * 32, 512, 32); fx.fillStyle = 'rgba(90,70,50,.10)'; fx.fillRect(0, pl * 32, 512, 1); fx.fillRect(((pl * 197) % 512), pl * 32, 1, 32); }
    var ftex = new T3.CanvasTexture(fc); ftex.colorSpace = T3.SRGBColorSpace;
    var wc = document.createElement('canvas'); wc.width = 64; wc.height = 512; var wx = wc.getContext('2d'), wg = wx.createLinearGradient(0, 0, 0, 512);
    wg.addColorStop(0, '#f7f5f1'); wg.addColorStop(.86, '#ece8e2'); wg.addColorStop(.97, '#e2ddd5'); wg.addColorStop(.975, '#cfc8be'); wg.addColorStop(1, '#d8d1c7');
    wx.fillStyle = wg; wx.fillRect(0, 0, 64, 512); var wtex = new T3.CanvasTexture(wc); wtex.colorSpace = T3.SRGBColorSpace;
    /* each wall faces the middle, so from outside the near wall is culled and only the far wall shows behind the figure */
    var wm = new T3.MeshBasicMaterial({ map: wtex }), /* unlit, so all four views get the same calm backdrop */ fm = new T3.MeshStandardMaterial({ map: ftex, roughness: .8 });
    [[520, 0, -Math.PI / 2], [-100, 0, Math.PI / 2], [210, 310, Math.PI], [210, -310, 0]].forEach(function (q) {
      var o = new T3.Mesh(new T3.PlaneGeometry(620, 700), wm); o.position.set(q[0], 350, q[1]); o.rotation.y = q[2]; o.receiveShadow = true; scene.add(o);
    });
    var floor = new T3.Mesh(new T3.PlaneGeometry(620, 620), fm); floor.rotation.x = -Math.PI / 2; floor.position.set(210, 0, 0); floor.receiveShadow = true; scene.add(floor);
    var cams = [0, 1, 2, 3].map(function () { return new T3.PerspectiveCamera(19, .8, 40, 4000); });
    r.shadowMap.autoUpdate = false; /* one shadow pass per frame, shared by the four views */
    function M(col, rough) { return new T3.MeshStandardMaterial({ color: col, roughness: rough == null ? .62 : rough, metalness: 0 }); }
    var mat = { skin: M(0xe4bf98, .5), skinF: M(0xe4bf98, .5), lip: M(0xc9937a, .55), brow: M(0xa77b58, .8), white: M(0xf3eee8, .35), eye: M(0x3a2a20, .3), top: M(0x2f5bc4, .9), shorts: M(0x63676e, .9), trim: M(0xf2f2f0, .6), hair: M(0x1c1410, .95), shoe: M(0xf6f7f9, .5), sole: M(0x3a62c9, .6), mid: M(0xe4e7ec, .55), dark: M(0x241913, .6), steel: M(0x475569, .4), plate: M(0x1e293b, .5), prop: M(0xb08b5a, .8), wall: M(0xcbd5e1, .9), pole: new T3.MeshStandardMaterial({ color: 0x94a3b8, roughness: .5, transparent: true, opacity: .35 }), mat: M(0x6bbf8a, .9), band: M(0xe11d48, .6) };
    mat.glass = new T3.MeshStandardMaterial({ color: 0xcbd5e1, roughness: .2, transparent: true, opacity: .16, depthWrite: false });
    mat.shorts.side = T3.DoubleSide; mat.top.side = T3.DoubleSide;
    function lathe(prof, t0, t1, k, seg) {
      var pts = [new T3.Vector2(0, t0)], ts = [t0]; prof.forEach(function (q) { if (q[0] > t0 + .001 && q[0] < t1 - .001) ts.push(q[0]); }); ts.push(t1);
      ts.forEach(function (t) { pts.push(new T3.Vector2(tab(prof, t) * (k || 1), t)); }); pts.push(new T3.Vector2(0, t1));
      return new T3.LatheGeometry(pts, seg || 20);
    }
    function mesh(g, m, shadow) { var o = new T3.Mesh(g, m); o.castShadow = shadow !== false; o.receiveShadow = false; scene.add(o); return o; }
    var sph = new T3.SphereGeometry(1, 20, 14);
    function ball(rad, m, sx, sy, sz) { var o = mesh(sph, m); o.userData.r = rad; o.scale.set(sx || rad, sy || rad, sz || rad); return o; }
    var G = { fig: {} }, F_ = G.fig;
    /* a fit adult: radius along each bone (0 = top joint). Thigh, shin, upper arm and forearm. */
    var A_TH = [[0, 9.4], [.14, 9.7], [.5, 8.3], [.8, 6.5], [.95, 5.2], [1, 5]], A_SH = [[0, 5], [.1, 5.3], [.28, 5.7], [.55, 4.6], [.85, 3.3], [1, 3.1]];
    var A_UA = [[0, 6.3], [.2, 5.8], [.48, 5.6], [.78, 4.6], [.93, 4], [1, 3.8]], A_FA = [[0, 3.9], [.14, 4.6], [.36, 4.3], [.7, 3.2], [.92, 2.6], [1, 2.5]];
    var cap = new T3.SphereGeometry(1, 28, 20), fin = new T3.SphereGeometry(1, 12, 8);
    function part(m) { var o = mesh(cap, m); return o; }
    ['n', 'f'].forEach(function (s_) {
      var sm = mat.skin, f = {
        th: mesh(lathe(A_TH, -.02, 1, 1, 30), sm), sh: mesh(lathe(A_SH, 0, 1, 1, 26), sm), ua: mesh(lathe(A_UA, -.04, 1, 1, 26), sm), fa: mesh(lathe(A_FA, 0, 1, 1, 24), sm),
        shorts: mesh(lathe([[0, 10.6], [.6, 10], [1, 9.8]], -.12, 1, 1, 30), mat.shorts), trim: mesh(lathe([[0, 10.15], [1, 10.15]], .86, 1, 1, 30), mat.trim), hip: ball(7.8, mat.shorts),
        kn: ball(5.1, sm), an: ball(3.2, sm), sho: ball(7.4, mat.top), el: ball(3.9, sm), wr: ball(2.55, sm),
        sleeve: mesh(lathe([[0, 7.5], [.5, 7.1], [1, 6.8]], -.1, .42, 1, 28), mat.top),
        /* muscle bellies give an athletic outline */
        calf: part(sm), quad: part(sm), vmo: part(sm), bic: part(sm), fore: part(sm), delt: part(mat.top),
        /* trainers: upper, toe box, midsole, outsole stripe */
        shoe: ball(1, mat.shoe), toe: ball(1, mat.shoe), mid: ball(1, mat.mid), sole: ball(1, mat.sole),
        palm: part(sm), fing: [], thumb: []
      };
      for (var i = 0; i < 8; i++) { var o = mesh(fin, sm); f.fing.push(o); }
      for (var j = 0; j < 2; j++) f.thumb.push(mesh(fin, sm));
      F_[s_] = f;
    });
    /* torso cross-sections: half-width (sideways), front depth (chest, belly) and back depth (glutes, lower back, shoulder blades) */
    var T_W = [[-.16, 15.4], [-.04, 16], [.08, 15], [.28, 13], [.48, 13.6], [.68, 15.8], [.82, 17.2], [.92, 17.6], [.97, 12.4], [1, 6.4]];
    var T_F = [[-.16, 7], [0, 7.6], [.2, 7.1], [.42, 7.4], [.6, 8.6], [.74, 10], [.86, 9.4], [.95, 6.6], [1, 4.8]];
    var T_B = [[-.16, 9], [-.02, 10.6], [.15, 8.2], [.36, 6.6], [.6, 8], [.8, 8.8], [.92, 7.6], [1, 4.8]];
    /* the bundled three.js build has no BufferGeometry, so reshape an open cylinder's vertices instead */
    function torsoGeo(t0, t1, grow, rings, segs) {
      var R = rings || 36, S = segs || 44, g = new T3.CylinderGeometry(1, 1, 1, S, R, true), P = g.attributes.position, iy, ix, k = 0;
      for (iy = 0; iy <= R; iy++) {
        var t = t1 - (t1 - t0) * iy / R, w = tab(T_W, t) + grow, f = tab(T_F, t) + grow, b = tab(T_B, t) + grow;
        for (ix = 0; ix <= S; ix++, k++) {
          var th = ix / S * Math.PI * 2, c = Math.sin(th), sn = Math.cos(th), e = .84; /* <1 = squarer than an ellipse, like a real ribcage */
          P.setXYZ(k, (c >= 0 ? f : b) * Math.sign(c) * Math.pow(Math.abs(c), e), t, w * Math.sign(sn) * Math.pow(Math.abs(sn), e));
        }
      }
      P.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere(); return g;
    }
    F_.torso = mesh(torsoGeo(-.16, 1, 0), mat.skin);
    F_.shirt = mesh(torsoGeo(.02, .975, 1), mat.top);
    F_.band = mesh(torsoGeo(-.17, .12, .8, 14), mat.shorts);
    F_.crotch = ball(1, mat.shorts);
    F_.neck = mesh(lathe([[0, 5.6], [.35, 4.9], [1, 4.6]], 0, 1, 1, 22), mat.skin);
    var head = new T3.Group(); scene.add(head); F_.head = head;
    function hp(g, m, x, y, z, sx, sy, sz, rz) { var o = new T3.Mesh(g, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); if (rz) o.rotation.z = rz; o.castShadow = true; head.add(o); return o; }
    /* head (x = forward, y = up): skull, jaw and chin, cheekbones, nose, lips, ears, eyes, brows, short hair */
    hp(cap, mat.skin, -.4, 1, 0, HR * .97, HR * 1.04, HR * .82);
    hp(cap, mat.skin, 3.2, -4.4, 0, HR * .6, HR * .5, HR * .62);
    hp(cap, mat.skin, 6.4, -8.2, 0, 3.4, 2.6, 3.6);
    hp(cap, mat.skin, HR * .62, -1.4, 0, 2.2, 1.8, HR * .62);
    hp(cap, mat.skin, HR * .92, -1.2, 0, 1.5, 2.6, 1.25, -.25);
    hp(cap, mat.lip, HR * .8, -5.8, 0, .45, .35, 2);
    [-1, 1].forEach(function (z) {
      hp(cap, mat.skin, -1.4, -.4, z * HR * .82, 1.5, 2.7, .9);
      hp(cap, mat.eye, HR * .8, 1.4, z * 3.7, .55, .78, .75);
      hp(cap, mat.brow, HR * .84, 3.7, z * 3.8, .35, .3, 1.9, .1);
    });
    G.props = new T3.Group(); scene.add(G.props); G.mus = new T3.Group(); scene.add(G.mus);
    var I = { v: new T3.Vector3(), a: new T3.Vector3(), b: new T3.Vector3(), q: new T3.Quaternion(), Y: new T3.Vector3(0, 1, 0), mx: new T3.Matrix4(), x: new T3.Vector3(), y: new T3.Vector3(), z: new T3.Vector3() };
    g3 = { r: r, cv: cv, scene: scene, cams: cams, mat: mat, G: G, T: T3, sph: sph, I: I, exId: null, w: 0, h: 0, lathe: lathe, mesh: mesh, ball: ball };
    views.appendChild(cv); views.classList.add('is3d'); setLabels(); loadTrainer();
    render();
  }
  function setLabels() { }
  /* ---- per-exercise props and muscle blobs ---- */
  function clearGroup(g) { while (g.children.length) g.remove(g.children[0]); }
  function build3D(ex) {
    var T = g3.T, G = g3.G, m = g3.mat; clearGroup(G.props); clearGroup(G.mus); g3.exId = ex.id; g3.box = frameEx(ex); g3.dyn = { db: [], band: [] };
    function add(g, mm, x, y, z, sx, sy, sz) { var o = new T.Mesh(g, mm); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; G.props.add(o); return o; }
    var box = new T.BoxGeometry(1, 1, 1), cyl = new T.CylinderGeometry(1, 1, 1, 14);
    (ex.pr || []).forEach(function (p) {
      if (p === 'mat') { var o = add(box, m.mat, 210, 1.6, 0); o.scale.set(340, 3.2, 90); }
      else if (p === 'db') { [0, 1].forEach(function (i) { var gp = new T.Group(); [[cyl, m.steel, 0, 1.6, 15, 1.6], [cyl, m.plate, -7, 6, 4.5, 6], [cyl, m.plate, 7, 6, 4.5, 6]].forEach(function (d) { var o = new T.Mesh(d[0], d[1]); o.rotation.x = Math.PI / 2; o.position.z = d[2]; o.scale.set(d[3], d[4], d[5]); o.castShadow = true; gp.add(o); }); G.props.add(gp); g3.dyn.db.push(gp); }); }
      else if (p.k === 'box') { var o2 = add(box, m.prop, p.x + p.w / 2, GROUND - p.y - p.h / 2, 0); o2.scale.set(p.w, p.h, 70); }
      else if (p.k === 'wall') { var o3 = add(box, m.wall, p.x - 6, (GROUND - 20) / 2, 0); o3.scale.set(12, GROUND - 20, 150); o3.userData.occ = -1; }
      else if (p.k === 'wallR') { var o4 = add(box, m.wall, p.x + 7, (GROUND - 20) / 2, 0); o4.scale.set(14, GROUND - 20, 150); o4.userData.occ = 1; }
      else if (p.k === 'bar') {
        var bx = p.x + p.w / 2, by = GROUND - p.y, o5 = add(cyl, m.steel, bx, by, 0); o5.rotation.x = Math.PI / 2; o5.scale.set(3, 130, 3);
        [-62, 62].forEach(function (z) { var o6 = add(cyl, m.pole, bx, by / 2, z); o6.scale.set(4, by, 4); });
      } else if (p.k === 'band') {
        [0, 1].forEach(function () { var o7 = add(cyl, m.band, 0, 0, 0); o7.scale.set(1.2, 1, 1.2); g3.dyn.band.push(o7); }); var o8 = add(g3.sph, m.band, p.a[0], GROUND - p.a[1], 0); o8.scale.set(4, 4, 4); g3.dyn.bandA = p.a;
      }
    });
    /* muscle highlights: soft glowing shells that sit just above the skin */
    g3.mus3 = [];
    function mk(key, cls) { var col = cls === 'p' ? 0xef4444 : 0xf59e0b, mm = new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: .35, roughness: .55, transparent: true, opacity: .55, depthWrite: false }); g3.mus3.push({ key: key, cls: cls, mat: mm, n: [], build: function () { var o = new T.Mesh(g3.sph, mm); G.mus.add(o); this.n.push(o); return o; } }); }
    ex.s.forEach(function (k) { mk(k, 's'); }); ex.p.forEach(function (k) { mk(k, 'p'); });
  }
  /* ---- per-frame pose -> 3D ---- */
  /* 3D joint positions for one pose: shoulders, elbows, wrists (3D two-bone IK), hips, knees, ankles, for the near (n, +z) and far (f) side */
  var ZS = 17.5;
  function sides3(J, ex) {
    var T = g3.T, hasBar = (ex.pr || []).some(function (p) { return p && p.k === 'bar'; });
    function W(p, z) { return new T.Vector3(p[0], GROUND - p[1], z); }
    /* two-bone IK in 3D: the elbow goes toward the pole direction P */
    function ik3(S, Tg, l1, l2, P) {
      var d = new T.Vector3().subVectors(Tg, S), dist = d.length() || .01, u = d.clone().divideScalar(dist);
      var dd = Math.min(Math.max(dist, Math.abs(l1 - l2) + .5), l1 + l2 - .01), a = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
      var pp = P.clone().addScaledVector(u, -P.dot(u)); if (pp.lengthSq() < 1e-6) pp.set(-u.y, u.x, 0); pp.normalize();
      var E = S.clone().addScaledVector(u, a).addScaledVector(pp, h), Wd = new T.Vector3().subVectors(Tg, E).normalize();
      return [E, E.clone().addScaledVector(Wd, l2)];
    }
    function sideJ(sg, A3, E3, PN, kn, an, ff, key) {
      var Sh = W(J.sh, sg * ZS), dz = A3[2] + (hasBar ? 9 : 0), Tg = new T.Vector3(A3[0], GROUND - A3[1], sg * (ZS + dz));
      /* elbow direction: as in the side view (perpendicular to shoulder->hand, on the hinted side) plus a little outward; or a full 3D direction */
      var dx = Tg.x - Sh.x, dy = Tg.y - Sh.y, dl = Math.sqrt(dx * dx + dy * dy) || 1, px = -dy / dl, py = dx / dl;
      if (px * E3[0] - py * E3[1] < 0) { px = -px; py = -py; }
      var raw = E3[3] || 0, P = new T.Vector3(px, py, sg * E3[2]).multiplyScalar(1 - raw).add(new T.Vector3(E3[0], -E3[1], sg * E3[2]).normalize().multiplyScalar(raw));
      var arm = ik3(Sh, Tg, UA, FA, P);
      return { sg: sg, key: key, tg: Tg, pole: P, sh: Sh, e: arm[0], w: arm[1], pn: new T.Vector3(PN[0], -PN[1], sg * PN[2]), hip: W(J.hip, sg * HWD), kn: W(kn, sg * (HWD + 1.2)), an: W(an, sg * (HWD + 2.2)), ff: ff };
    }
    var S = { n: sideJ(1, J.h3, J.e3, J.pn, J.kn, J.an, J.ff, 'n'), f: sideJ(-1, J.h3b, J.e3b, J.pnb, J.kn2b, J.an2b, J.ff2, 'f') };
    return S;
  }
  /* ------------------------------------------------------------------ realistic trainer
     A rigged human (Microsoft Rocketbox "Sports_Male_04", MIT licence) is posed every frame from the same exercise data:
     the torso and head follow the body line, and arms and legs are solved in 3D from the model's own shoulders and hips
     to the hand and foot targets, then each bone is turned to point there (twist from the elbow, knee and palm directions). */
  var HIP_H = GROUND - 164, ANK_H = 8; /* this figure's standing hip and ankle heights */
  var TRAINERS = { m: { dir: 'models/trainer/', fbx: 'Sports_Male_04.fbx' }, f: { dir: 'models/trainer-f/', fbx: 'Sports_Female_02.fbx' } };
  var trSex = (function () { try { return localStorage.getItem('vwTrainer') === 'f' ? 'f' : 'm'; } catch (e) { return 'm'; } })(), trCache = {}, trWant = null;
  function loadTrainer(sex) {
    sex = sex || trSex; trWant = sex;
    if (trCache[sex]) { showTrainer(trCache[sex]); return; }
    var T = g3.T, man = new T.LoadingManager(), dir = BASE + TRAINERS[sex].dir;
    man.setURLModifier(function (u) { var f = u.replace(/^.*[\\/]/, ''); if (/\.fbx$/i.test(f)) return u; if (/opacity/i.test(f)) return dir + f.replace(/\.tga$/i, '.png'); return dir + f.replace(/_specular/i, '_color').replace(/\.tga$/i, '.jpg'); });
    var st = document.getElementById('mvTrSt'); if (st) st.hidden = false;
    new T.FBXLoader(man).load(dir + TRAINERS[sex].fbx, function (o) {
      try { trCache[sex] = setupTrainer(o); if (trWant === sex) showTrainer(trCache[sex]); else o.visible = false; } catch (e) { if (window.console) console.warn('trainer', e); }
      if (st) st.hidden = true;
    }, undefined, function () { if (st) st.hidden = true; });
  }
  function showTrainer(t) {
    Object.keys(trCache).forEach(function (k) { trCache[k].o.visible = trCache[k] === t; });
    g3.tr = t; render();
  }
  function setupTrainer(o) {
    var T = g3.T, B = {}, mats = [], pel = null;
    o.traverse(function (c) { if (c.isBone && /Pelvis$/.test(c.name)) pel = c; }); o.updateMatrixWorld(true);
    var TK = HIP_H / pel.getWorldPosition(new T.Vector3()).y; /* scale so the hips sit where the figure's do */
    o.scale.setScalar(TK); o.rotation.y = Math.PI / 2; g3.scene.add(o); o.updateMatrixWorld(true);
    o.traverse(function (c) {
      if (c.isBone) B[c.name] = c;
      if (c.isMesh) {
        c.castShadow = true; c.receiveShadow = true; c.frustumCulled = false;
        c.material = [].concat(c.material).map(function (m) {
          if (m.map) { m.map.colorSpace = T.SRGBColorSpace; m.map.anisotropy = 4; }
          var head = /head/i.test(m.name), op = /opacity/i.test(m.name), n = new T.MeshStandardMaterial({ map: m.map || null, normalMap: op ? null : m.normalMap || null, roughness: head ? .55 : op ? .8 : .68, metalness: 0 });
          if (op) { n.alphaTest = .45; n.side = T.DoubleSide; n.transparent = false; }
          if (n.normalMap) n.normalScale.set(.9, .9); mats.push(n); return n;
        });
        if (c.material.length === 1) c.material = c.material[0];
      }
    });
    var root = B.Bip01, rest = {};
    function wp(b) { return b.getWorldPosition(new T.Vector3()); }
    Object.keys(B).forEach(function (k) { var b = B[k]; rest[k] = { lq: b.quaternion.clone(), wq: b.getWorldQuaternion(new T.Quaternion()), p: wp(b) }; });
    function dirOf(a, b) { return rest[b].p.clone().sub(rest[a].p).normalize(); }
    var X = new T.Vector3(1, 0, 0), Z = new T.Vector3(0, 0, 1), U = new T.Vector3(0, 1, 0);
    /* rest frame of each driven bone: the direction it points and a side reference (both in world space) */
    var RF = {
      Bip01_Pelvis: [dirOf('Bip01_Pelvis', 'Bip01_Spine'), Z], Bip01_Spine: [dirOf('Bip01_Spine', 'Bip01_Spine1'), Z], Bip01_Spine1: [dirOf('Bip01_Spine1', 'Bip01_Spine2'), Z],
      Bip01_Spine2: [dirOf('Bip01_Spine2', 'Bip01_Neck'), Z], Bip01_Neck: [dirOf('Bip01_Neck', 'Bip01_Head'), Z], Bip01_Head: [U.clone(), Z]
    };
    [['R', 1], ['L', -1]].forEach(function (q) {
      var P = 'Bip01_' + q[0] + '_', hf = dirOf(P + 'Hand', P + 'Finger2'), th = rest[P + 'Finger1'].p.clone().sub(rest[P + 'Finger4'].p);
      /* the palm faces where the thumb-side x finger direction points (mirrored for the left hand) */
      var palm = q[1] > 0 ? new T.Vector3().crossVectors(th, hf) : new T.Vector3().crossVectors(hf, th); palm.normalize();
      if (palm.z * q[1] > 0) palm.negate(); /* at rest the palms face the thighs */
      RF[P + 'UpperArm'] = [dirOf(P + 'UpperArm', P + 'Forearm'), X]; RF[P + 'Forearm'] = [dirOf(P + 'Forearm', P + 'Hand'), X];
      RF[P + 'Hand'] = [hf, palm]; RF[P + 'palm'] = palm;
      RF[P + 'Thigh'] = [dirOf(P + 'Thigh', P + 'Calf'), X]; RF[P + 'Calf'] = [dirOf(P + 'Calf', P + 'Foot'), X]; RF[P + 'Foot'] = [dirOf(P + 'Foot', P + 'Toe0'), new T.Vector3(0, 0, q[1])];
    });
    /* hide the simple figure; the realistic one takes over */
    var F_ = g3.G.fig; (function hide(x) { if (!x) return; if (x.isObject3D) { x.visible = false; return; } if (Array.isArray(x)) x.forEach(hide); else if (typeof x === 'object') Object.keys(x).forEach(function (k) { hide(x[k]); }); })(F_);
    function len(a, b) { return rest[a].p.distanceTo(rest[b].p); }
    var footFwd = rest.Bip01_R_Toe0.p.clone().sub(rest.Bip01_R_Foot.p);
    return {
      o: o, K: TK, lift: Math.max(0, rest.Bip01_R_Foot.p.y - ANK_H), B: B, rest: rest, RF: RF, root: root, rootParentQ: root.parent.getWorldQuaternion(new T.Quaternion()),
      ua: len('Bip01_R_UpperArm', 'Bip01_R_Forearm'), fa: len('Bip01_R_Forearm', 'Bip01_R_Hand'), th: len('Bip01_R_Thigh', 'Bip01_R_Calf'), sh: len('Bip01_R_Calf', 'Bip01_R_Foot'),
      footDown: -footFwd.y, footFwd: Math.sqrt(footFwd.x * footFwd.x + footFwd.z * footFwd.z), aim: {}, curl: {}
    };
  }
  function poseTrainer(S, hipW, shW, hdW, ty) {
    var T = g3.T, tr = g3.tr, B = tr.B, rest = tr.rest, A = tr.aim, I = g3.I, Z = new T.Vector3(0, 0, 1);
    var m1 = new T.Matrix4(), m2 = new T.Matrix4(), q = new T.Quaternion();
    function basis(m, d, sd) { var x = d.clone().normalize(), y = sd.clone().addScaledVector(x, -sd.dot(x)); if (y.lengthSq() < 1e-6) y.set(-x.y, x.x, 0).add(new T.Vector3(0, 0, 1e-3)); y.normalize(); return m.makeBasis(x, y, new T.Vector3().crossVectors(x, y)); }
    function aimQ(name) { var a = A[name], rf = tr.RF[name]; basis(m1, a[0], a[1]); basis(m2, rf[0], rf[1]); m1.multiply(m2.transpose()); q.setFromRotationMatrix(m1); return q.clone().multiply(rest[name].wq); }
    function visit(b, pq) {
      var r = rest[b.name], wq;
      if (A[b.name]) wq = aimQ(b.name);
      else { wq = pq.clone().multiply(r.lq); var c = tr.curl[b.name]; if (c) wq.premultiply(new T.Quaternion().setFromAxisAngle(c[0], c[1])); }
      b.quaternion.copy(pq.clone().invert().multiply(wq));
      b.children.forEach(function (ch) { if (ch.isBone) visit(ch, wq); });
    }
    function solve() { visit(tr.root, tr.rootParentQ); tr.o.updateMatrixWorld(true); }
    function wp(n) { return B[n].getWorldPosition(new T.Vector3()); }
    function perp(v, d) { var r = v.clone().addScaledVector(d, -v.dot(d) / d.lengthSq()); return r; }
    function ik(S0, Tg, l1, l2, P) {
      var d = Tg.clone().sub(S0), dist = d.length() || .01, u = d.divideScalar(dist), dd = Math.min(Math.max(dist, Math.abs(l1 - l2) + .5), l1 + l2 - .01);
      var a = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), pp = perp(P, u); if (pp.lengthSq() < 1e-6) pp.set(-u.y, u.x, 0); pp.normalize();
      var E = S0.clone().addScaledVector(u, a).addScaledVector(pp, h); return [E, E.clone().add(Tg.clone().sub(E).normalize().multiplyScalar(l2))];
    }
    /* body: pelvis on the hip point, spine along the hip->shoulder line, neck and head toward the head point */
    var lat = Z.clone(), K = 1, LIFT = new T.Vector3(0, tr.lift, 0);
    tr.root.position.copy(tr.root.parent.worldToLocal(hipW.clone()));
    Object.keys(A).forEach(function (k) { delete A[k]; }); tr.curl = {};
    ['Bip01_Spine', 'Bip01_Spine1', 'Bip01_Spine2'].forEach(function (n) { A[n] = [ty.clone(), lat]; });
    /* deep hip bends (sitting, boat, child's pose): tip the pelvis back a little, as a real pelvis rolls, so the glute skin
       is not pulled into a point by the thigh bones alone */
    var dn = ty.clone().normalize().negate(), th = S.n.kn.clone().sub(S.n.hip).add(S.f.kn.clone().sub(S.f.hip)); th.z = 0;
    var pa = ty.clone();
    if (th.lengthSq() > 1) {
      th.normalize(); var fl = dn.angleTo(th), ex = fl - 1.05;
      if (ex > 0) { var tq = new T.Quaternion().setFromUnitVectors(dn, th), qq = new T.Quaternion().slerp(tq, Math.min(.6, ex * .55 / fl)); pa = dn.clone().applyQuaternion(qq).negate(); }
    }
    A.Bip01_Pelvis = [pa, lat];
    var nk = hdW.clone().sub(shW); A.Bip01_Neck = [nk.clone(), lat]; A.Bip01_Head = [nk.clone(), lat];
    solve();
    /* limbs */
    var exNow = byId(g3.exId) || {}, holds = (exNow.pr || []).some(function (p) { return p && (p.k === 'bar' || p.k === 'box' || p.k === 'wall' || p.k === 'wallR'); });
    [['n', 'R'], ['f', 'L']].forEach(function (pair) {
      var s_ = S[pair[0]], P = 'Bip01_' + pair[1] + '_', free = !s_.fixedHand && !holds;
      /* a hand that touches nothing (floor, bar, wall, chair) moves with this trainer's own shoulder; a hand on something stays put */
      var sh0 = wp(P + 'UpperArm'), tg = free ? sh0.clone().add(s_.tg.clone().sub(s_.sh)) : s_.tg;
      var arm = ik(sh0, tg, tr.ua * K, tr.fa * K, s_.pole), E = arm[0], Wr = arm[1];
      var crease = s_.pole.clone().negate(), ud = E.clone().sub(sh0).normalize();
      A[P + 'UpperArm'] = [ud.clone(), crease];
      /* forearm: first the plain elbow hinge (the upper arm's frame bent at the elbow), then turn it half way toward the
         palm direction; the hand takes the rest. Real forearms twist along their length, so neither elbow nor wrist wrings. */
      var fd = Wr.clone().sub(E).normalize(), pn = s_.pn.clone(), cu = perp(crease, ud).normalize();
      var cf = cu.clone().applyQuaternion(new T.Quaternion().setFromUnitVectors(ud, fd));
      basis(m1, fd, cf); basis(m2, tr.RF[P + 'Forearm'][0], tr.RF[P + 'Forearm'][1]); m1.multiply(m2.transpose());
      var pnat = perp(tr.RF[P + 'palm'].clone().applyMatrix4(m1), fd).normalize(), pw = perp(pn, fd).normalize();
      var tw = Math.atan2(fd.dot(new T.Vector3().crossVectors(pnat, pw)), pnat.dot(pw));
      A[P + 'Forearm'] = [fd.clone(), cf.clone().applyAxisAngle(fd, tw * .55)];
      var along = s_.fixedHand ? s_.along.clone() : fd.clone(); A[P + 'Hand'] = [along, pn];
      /* fingers: curl toward the palm; a fist round a handle, relaxed otherwise, flat on the floor */
      var ax = new T.Vector3().crossVectors(along, perp(pn, along).normalize()).normalize(), flat = s_.fixedHand;
      ['1', '2', '3', '4'].forEach(function (f) { [[P + 'Finger' + f, s_.gripOn ? 1.15 : flat ? .05 : .2], [P + 'Finger' + f + '1', s_.gripOn ? 1.35 : flat ? .05 : .25], [P + 'Finger' + f + '2', s_.gripOn ? .9 : flat ? .02 : .2]].forEach(function (c) { tr.curl[c[0]] = [ax, c[1]]; }); });
      tr.curl[P + 'Finger01'] = [ax, s_.gripOn ? .45 : .1]; tr.curl[P + 'Finger02'] = [ax, s_.gripOn ? .5 : .1];
      /* leg: hip to the ankle target, knee toward where the knee points in the exercise (or the toes) */
      var hp0 = wp(P + 'Thigh'), mid = s_.hip.clone().lerp(s_.an, .5), kf = s_.kn.clone().sub(mid); kf.z = 0;
      var toe = s_.toe.clone(), pole = kf.length() > 1.5 ? kf.normalize() : toe.clone();
      var leg = ik(hp0, s_.an.clone().add(LIFT), tr.th * K, tr.sh * K, pole), Kn = leg[0], An = leg[1];
      A[P + 'Thigh'] = [Kn.clone().sub(hp0), pole]; A[P + 'Calf'] = [An.clone().sub(Kn), toe];
      var up = new T.Vector3(-toe.y, toe.x, 0); A[P + 'Foot'] = [toe.clone().multiplyScalar(tr.footFwd).addScaledVector(up, -tr.footDown), new T.Vector3(0, 0, s_.sg)];
      s_.mE = E; s_.mW = Wr; s_.mK = Kn; s_.mA = An; s_.mH = hp0; s_.mS = sh0;
    });
    solve();
    /* hand the real joint positions to the muscle highlights and the props */
    [['n', 'R'], ['f', 'L']].forEach(function (pair) {
      var s_ = S[pair[0]], P = 'Bip01_' + pair[1] + '_', h = wp(P + 'Hand'), mb = wp(P + 'Finger2'), al = mb.clone().sub(h), pn = s_.pn.clone();
      s_.sh = s_.mS; s_.e = wp(P + 'Forearm'); s_.w = h; s_.hip = s_.mH; s_.kn = wp(P + 'Calf'); s_.an = wp(P + 'Foot');
      s_.grip = h.clone().addScaledVector(al, 1.1).addScaledVector(perp(pn, al).normalize(), s_.gripOn ? 2.6 : 0);
      s_.across = new T.Vector3().crossVectors(al, pn).normalize(); if (s_.across.lengthSq() < .5) s_.across.set(0, 0, 1);
    });
  }
  /* framing: the box the figure fills over the whole movement (correct and wrong form), so each camera can hold still and fit it */
  function frameEx(ex) {
    var T = g3.T, b = { x0: 1e9, x1: -1e9, y1: -1e9, z1: 0 }, ks = ex.poses.map(keyframe).concat(ex.wr ? ex.wr.poses.map(keyframe) : []);
    function add(v, r) { b.x0 = Math.min(b.x0, v.x - r); b.x1 = Math.max(b.x1, v.x + r); b.y1 = Math.max(b.y1, v.y + r); b.z1 = Math.max(b.z1, Math.abs(v.z) + r); }
    ks.forEach(function (k, i) {
      [0, .33, .66].forEach(function (u) {
        var J = solve(u ? mix(k, ks[(i + 1) % ks.length], u) : k), S = sides3(J, ex);
        [S.n, S.f].forEach(function (s_) {
          add(s_.sh, 8); add(s_.e, 5); add(s_.w, 9); add(s_.hip, 10); add(s_.kn, 6); add(s_.an, 5);
          var d = new T.Vector3(Math.cos(rad(s_.ff)), -Math.sin(rad(s_.ff)), 0); add(s_.an.clone().addScaledVector(d, 16), 5);
        });
        add(new T.Vector3(J.head[0], GROUND - J.head[1], 0), HR + 9);
      });
    });
    (ex.pr || []).forEach(function (p) { if (p && p.k === 'bar') b.y1 = Math.max(b.y1, GROUND - p.y + 8); if (p && p.k === 'box') { b.x0 = Math.min(b.x0, p.x); b.x1 = Math.max(b.x1, p.x + p.w); } });
    return b;
  }
  function update3D(J, ex, act) {
    var T = g3.T, I = g3.I, G = g3.G, F_ = G.fig, hasBar = (ex.pr || []).some(function (p) { return p && p.k === 'bar'; });
    function W(p, z) { return new T.Vector3(p[0], GROUND - p[1], z); }
    function lerpV(a, b, t) { return new T.Vector3().lerpVectors(a, b, t); }
    function place(o, A, B) { I.a.subVectors(B, A); var l = I.a.length() || .01; I.a.divideScalar(l); o.position.copy(A); o.quaternion.setFromUnitVectors(I.Y, I.a); o.scale.set(1, l, 1); }
    function at(o, P) { o.position.copy(P); }
    var grip = (ex.pr || []).some(function (p) { return p === 'db' || (p && (p.k === 'bar' || p.k === 'band')); }), S = sides3(J, ex);
    ['n', 'f'].forEach(function (k) {
      var s_ = S[k], f = F_[k];
      place(f.th, s_.hip, s_.kn); place(f.sh, s_.kn, s_.an); place(f.ua, s_.sh, s_.e); place(f.fa, s_.e, s_.w);
      place(f.shorts, s_.hip, lerpV(s_.hip, s_.kn, .5)); place(f.trim, s_.hip, lerpV(s_.hip, s_.kn, .5)); place(f.sleeve, s_.sh, s_.e);
      at(f.hip, s_.hip); at(f.kn, s_.kn); at(f.an, s_.an); at(f.sho, s_.sh); at(f.el, s_.e); at(f.wr, s_.w);
    });
    /* torso, neck, head */
    var hip = W(J.hip, 0), sh = W(J.sh, 0), hd = W(J.head, 0), ty = new T.Vector3().subVectors(sh, hip), tl = ty.length() || 1; ty.divideScalar(tl);
    var tn = new T.Vector3(ty.y, -ty.x, 0), tz = new T.Vector3().crossVectors(tn, ty);
    [F_.torso, F_.shirt, F_.band].forEach(function (o) { I.mx.makeBasis(tn, ty, tz); o.quaternion.setFromRotationMatrix(I.mx); o.position.copy(hip); o.scale.y = tl; });
    place(F_.neck, lerpV(hip, sh, .97), lerpV(sh, hd, .72));
    F_.crotch.position.copy(hip).addScaledVector(ty, -7); F_.crotch.quaternion.copy(F_.torso.quaternion); F_.crotch.scale.set(7.4, 7, 9.5);
    /* ellipsoid aligned to a direction: along = half-length, rw/rd = half-widths */
    function ell(o, C, dir, along, rw, rd, side) {
      I.y.copy(dir).normalize(); I.x.copy(side || I.v.set(0, 0, 1)).addScaledVector(I.y, -I.x.dot(I.y));
      if (I.x.lengthSq() < 1e-4) { I.x.crossVectors(I.y, I.v.set(0, 0, 1)); if (I.x.lengthSq() < 1e-4) I.x.set(1, 0, 0); }
      I.x.normalize(); I.z.crossVectors(I.x, I.y);
      I.mx.makeBasis(I.x, I.y, I.z); o.quaternion.setFromRotationMatrix(I.mx); o.position.copy(C); o.scale.set(rd, along, rw);
    }
    function perp(a, b, want) { var d = new T.Vector3().subVectors(b, a).normalize(), n = want.clone().addScaledVector(d, -want.dot(d)); return n.lengthSq() < 1e-6 ? new T.Vector3(-d.y, d.x, 0) : n.normalize(); }
    var faceDir = new T.Vector3(Math.sign(J.head[0] - J.hip[0]) || 1, 0, 0);
    ['n', 'f'].forEach(function (k) {
      var s_ = S[k], f = F_[k], mid = lerpV(s_.hip, s_.an, .5), jut = new T.Vector3().subVectors(s_.kn, mid); jut.z = 0;
      var kneeFront = jut.length() > 1.5 ? jut.normalize() : tn.clone();
      var legBack = perp(s_.kn, s_.an, kneeFront.clone().negate()), thighFront = perp(s_.hip, s_.kn, kneeFront);
      var shin = new T.Vector3().subVectors(s_.an, s_.kn), thigh = new T.Vector3().subVectors(s_.kn, s_.hip), lat = new T.Vector3(0, 0, s_.sg);
      ell(f.calf, lerpV(s_.kn, s_.an, .3).addScaledVector(legBack, 2.1), shin, 10.5, 4.6, 4, lat);
      ell(f.quad, lerpV(s_.hip, s_.kn, .55).addScaledVector(thighFront, 1.8), thigh, 15, 7.6, 6.6, lat);
      ell(f.vmo, lerpV(s_.hip, s_.kn, .84).addScaledVector(thighFront, 1.2).addScaledVector(lat, -2.2), thigh, 5.2, 4.2, 4.6, lat);
      /* arm: deltoid cap (under the sleeve), biceps belly toward the elbow crease, forearm muscle near the elbow */
      var ua = new T.Vector3().subVectors(s_.e, s_.sh), fd = new T.Vector3().subVectors(s_.w, s_.e).normalize();
      var bend = perp(s_.sh, s_.e, fd); /* elbow crease side */
      ell(f.delt, lerpV(s_.sh, s_.e, .1).addScaledVector(lat, .9), ua, 8.6, 7.4, 7.2);
      ell(f.bic, lerpV(s_.sh, s_.e, .56).addScaledVector(bend, 1.6), ua, 8.6, 4.4, 4.2);
      ell(f.fore, lerpV(s_.e, s_.w, .24).addScaledVector(bend, .8), fd, 7, 4.5, 4.1);
      /* hand: palm, four two-part fingers and a thumb. Flat on the floor in push-ups, curled into a fist round a handle. */
      var along = fd.clone(), nrm = s_.pn.clone();
      var onFloor = s_.w.y < 7, hfv = new T.Vector3(J.hf[0], -J.hf[1], s_.sg * J.hf[2]);
      if (hfv.lengthSq() > .1) { along.copy(hfv).normalize(); }
      else if (onFloor) { along.copy(faceDir); nrm.set(0, -1, 0); }
      nrm.addScaledVector(along, -nrm.dot(along)); if (nrm.lengthSq() < 1e-4) nrm.set(0, 0, -s_.sg).addScaledVector(along, -along.z * -s_.sg); nrm.normalize();
      var across = new T.Vector3().crossVectors(nrm, along).normalize(), thumbDir = across.clone().multiplyScalar(-s_.sg);
      var g_ = grip && !onFloor, curl = g_ ? 1.45 : .28, pc = s_.w.clone().addScaledVector(along, 4.3).addScaledVector(nrm, onFloor ? -.6 : 0);
      ell(f.palm, pc, along, 4.7, 4.1, 1.7, nrm);
      var offs = [-2.85, -.95, .95, 2.85], lens = [6.4, 7.4, 7, 5.6];
      offs.forEach(function (o_, i) {
        var off = -s_.sg * o_, base = pc.clone().addScaledVector(along, 4.2).addScaledVector(across, off), L1 = lens[i] * .55, L2 = lens[i] * .5;
        var d1 = along.clone().multiplyScalar(Math.cos(curl * .7)).addScaledVector(nrm, Math.sin(curl * .7)), d2 = along.clone().multiplyScalar(Math.cos(curl * 1.7)).addScaledVector(nrm, Math.sin(curl * 1.7));
        ell(f.fing[i * 2], base.clone().addScaledVector(d1, L1 / 2), d1, L1 / 2 + .5, .95, .85, nrm);
        var tip = base.clone().addScaledVector(d1, L1);
        ell(f.fing[i * 2 + 1], tip.addScaledVector(d2, L2 / 2), d2, L2 / 2 + .45, .85, .75, nrm);
      });
      var tb = pc.clone().addScaledVector(along, -1.6).addScaledVector(thumbDir, 3.4), t1 = along.clone().multiplyScalar(.75).addScaledVector(thumbDir, .55).addScaledVector(nrm, g_ ? .7 : .25).normalize();
      ell(f.thumb[0], tb.clone().addScaledVector(t1, 2), t1, 2.4, 1.25, 1.1, nrm);
      var t2 = along.clone().multiplyScalar(g_ ? .5 : .95).addScaledVector(nrm, g_ ? .85 : .15).normalize();
      ell(f.thumb[1], tb.clone().addScaledVector(t1, 4).addScaledVector(t2, 1.7), t2, 2, 1.05, .95, nrm);
      s_.grip = pc.clone().addScaledVector(nrm, g_ ? 1.6 : 0).addScaledVector(along, 2); s_.across = across;
      s_.along = along.clone(); s_.nrm = nrm.clone(); s_.fixedHand = onFloor || hfv.lengthSq() > .1; s_.gripOn = g_; s_.toe = new T.Vector3(Math.cos(rad(s_.ff)), -Math.sin(rad(s_.ff)), 0);
      /* trainers: heel-to-toe along the foot angle */
      var dd = new T.Vector3(Math.cos(rad(s_.ff)), -Math.sin(rad(s_.ff)), 0), up = new T.Vector3(-dd.y, dd.x, 0), C0 = s_.an.clone().addScaledVector(dd, 5.6).addScaledVector(up, -3.4);
      ell(f.shoe, C0, dd, 9.6, 5, 4.4, up); ell(f.toe, C0.clone().addScaledVector(dd, 6.2).addScaledVector(up, -.9), dd, 4.6, 4.6, 3, up);
      ell(f.mid, C0.clone().addScaledVector(up, -3.3).addScaledVector(dd, 1.2), dd, 11.6, 5.3, 1.3, up);
      ell(f.sole, C0.clone().addScaledVector(up, -4.4).addScaledVector(dd, 1.2), dd, 11.7, 5.35, .5, up);
    });
    if (g3.tr) poseTrainer(S, hip, sh, hd, ty);
    var hu = new T.Vector3().subVectors(hd, sh).normalize(), hf = new T.Vector3(hu.y, -hu.x, 0), hz = new T.Vector3().crossVectors(hf, hu);
    I.mx.makeBasis(hf, hu, hz); F_.head.quaternion.setFromRotationMatrix(I.mx); F_.head.position.copy(hd);
    /* props that follow the hands */
    var dbs = g3.dyn.db; if (dbs.length) [S.n, S.f].forEach(function (s_, i) { dbs[i].position.copy(s_.grip); dbs[i].quaternion.setFromUnitVectors(I.v.set(0, 0, 1), s_.across); });
    g3.dyn.band.forEach(function (b, i) { var A = new T.Vector3(g3.dyn.bandA[0], GROUND - g3.dyn.bandA[1], 0), Hn = (i ? S.f : S.n).grip; place(b, A, Hn); b.position.lerpVectors(A, Hn, .5); }); /* the cylinder is centred, so sit it between the anchor and the hand */
    /* muscles */
    function dep(t) { return tab(FW, t) * .72; }
    function Pt(t, front, lat) { return new T.Vector3(hip.x + (sh.x - hip.x) * t + tn.x * front, hip.y + (sh.y - hip.y) * t + tn.y * front, lat); }
    function nl(a, b) { var d = new T.Vector3().subVectors(b, a).normalize(); return new T.Vector3(-d.y, d.x, 0); }
    function blobAt(o, A, B, rw, rd) { /* ellipsoid from A to B; rd = depth radius, rw = width radius */
      I.y.subVectors(B, A); var l = I.y.length(); if (l < .01) { I.y.set(0, 1, 0); l = 0; } else I.y.divideScalar(l);
      I.x.crossVectors(I.y, I.v.set(0, 0, 1)); if (I.x.lengthSq() < 1e-4) I.x.set(1, 0, 0); I.x.normalize(); I.z.crossVectors(I.x, I.y);
      I.mx.makeBasis(I.x, I.y, I.z); o.quaternion.setFromRotationMatrix(I.mx); o.position.lerpVectors(A, B, .5); o.scale.set(rd, l / 2 + Math.max(rd, rw) * .9, rw); }
    function sphereAt(o, P, r) { o.position.copy(P); o.quaternion.identity(); o.scale.set(r, r, r); }
    function seg(m, a, b, t0, t1, nrm_, off, rw, rd, idx) { var o = m.n[idx] || m.build(); blobAt(o, lerpV(a, b, t0).addScaledVector(nrm_, off), lerpV(a, b, t1).addScaledVector(nrm_, off), rw, rd); }
    g3.mus3.forEach(function (m) {
      var hot = state.hot === m.key, i = 0;
      switch (m.key) {
        case 'delts': [S.n, S.f].forEach(function (s_) { var o = m.n[i] || m.build(); blobAt(o, s_.sh, lerpV(s_.sh, s_.e, .26), 7.1, 7); o.position.z += s_.sg * .9; i++; }); break;
        case 'chest': [-1, 1].forEach(function (s_) { var o = m.n[i] || m.build(); blobAt(o, Pt(.66, dep(.66) - 2.2, s_ * 6.8), Pt(.9, dep(.9) - 2.2, s_ * 6.8), 6.4, 4.2); i++; }); break;
        case 'abs': [-1, 1].forEach(function (s_) { var o = m.n[i] || m.build(); blobAt(o, Pt(.16, dep(.16) - 1.6, s_ * 3.4), Pt(.56, dep(.56) - 1.6, s_ * 3.4), 3.3, 3.4); i++; }); break;
        case 'obl': [-1, 1].forEach(function (s_) { var o = m.n[i] || m.build(); blobAt(o, Pt(.18, 0, s_ * (tab(FW, .18) - 2.4)), Pt(.52, 0, s_ * (tab(FW, .45) - 2.4)), 3.4, 5.2); i++; }); break;
        case 'lats': [-1, 1].forEach(function (s_) { var o = m.n[i] || m.build(); blobAt(o, Pt(.5, -dep(.5) * .55, s_ * (tab(FW, .5) - 3.6)), Pt(.84, -dep(.84) * .55, s_ * (tab(FW, .84) - 3.6)), 4, 5.6); i++; }); break;
        case 'traps': [-1, 1].forEach(function (s_) { var o = m.n[i] || m.build(); blobAt(o, Pt(.99, -dep(.95) + 1.4, s_ * 2.5), Pt(.9, -dep(.9) + 1.4, s_ * 11), 5.2, 3.6); i++; }); break;
        case 'lback': [-1, 1].forEach(function (s_) { var o = m.n[i] || m.build(); blobAt(o, Pt(.08, -dep(.08) + 1.4, s_ * 4.6), Pt(.42, -dep(.42) + 1.4, s_ * 4.6), 4, 3.3); i++; }); break;
        case 'glutes': [S.n, S.f].forEach(function (s_) { var o = m.n[i] || m.build(); sphereAt(o, new T.Vector3(s_.hip.x - tn.x * 6, s_.hip.y - tn.y * 6 - 1.5, s_.hip.z * .85), 8.4); i++; }); break;
        case 'hipf': [S.n, S.f].forEach(function (s_) { seg(m, s_.hip, s_.kn, .02, .3, nl(s_.hip, s_.kn), 5.4, 4.6, 4, i++); }); break;
        case 'quads': [S.n, S.f].forEach(function (s_) { seg(m, s_.hip, s_.kn, .14, .9, nl(s_.hip, s_.kn), 5.2, 6, 4, i++); }); break;
        case 'hams': [S.n, S.f].forEach(function (s_) { seg(m, s_.hip, s_.kn, .14, .9, nl(s_.hip, s_.kn), -5.2, 6, 4, i++); }); break;
        case 'calves': [S.n, S.f].forEach(function (s_) { seg(m, s_.kn, s_.an, .1, .62, nl(s_.kn, s_.an), -3.5, 4.6, 4.2, i++); }); break;
        case 'biceps': [S.n, S.f].forEach(function (s_) { seg(m, s_.sh, s_.e, .14, .86, nl(s_.sh, s_.e), 3, 3.6, 3.2, i++); }); break;
        case 'triceps': [S.n, S.f].forEach(function (s_) { seg(m, s_.sh, s_.e, .14, .86, nl(s_.sh, s_.e), -3, 3.6, 3.2, i++); }); break;
        case 'fore': [S.n, S.f].forEach(function (s_) { seg(m, s_.e, s_.w, .1, .92, nl(s_.e, s_.w), 0, 4.8, 4.8, i++); }); break;
      }
      m.mat.opacity = hot ? .85 : .28 + .4 * act; m.mat.emissiveIntensity = hot ? .8 : .18 + .35 * act;
    });
    G.mus.visible = !pv.on; /* the presentation shows the clean figure, like a coaching video */
    /* four fixed cameras: front, back, left side, right side. Each one fits the whole movement and holds still. */
    var vw = $('.mv-views'); pickGrid(vw); var w = vw.clientWidth, h = vw.clientHeight; if (!w || !h) return;
    var dpr = g3.r.getPixelRatio(); if (g3.w !== w || g3.h !== h) { g3.r.setSize(w, h, false); g3.w = w; g3.h = h; }
    var vr = vw.getBoundingClientRect(), B = g3.box, cy = Math.max(B.y1, 120) / 2, ext = Math.max(B.y1, 120) * 1.12 + 10;
    var DIRS = [[1, 0, 0], [-1, 0, 0], [0, 0, -1], [0, 0, 1]], cx = (B.x0 + B.x1) / 2, half = Math.tan(rad(19) / 2);
    g3.r.setScissorTest(true); g3.r.shadowMap.needsUpdate = true;
    vw.querySelectorAll('.mv-v').forEach(function (v, i) {
      if (i > 3) return; var rc = v.getBoundingClientRect(), pw = rc.width, ph = rc.height; if (!pw || !ph) return;
      var cam = g3.cams[i], d = DIRS[i], side = i > 1, across = side ? (B.x1 - B.x0) * 1.12 + 10 : B.z1 * 2 * 1.15 + 10, asp = pw / ph;
      var dist = Math.max(ext, across / asp) / (2 * half) + (side ? B.z1 : (B.x1 - B.x0) / 2), C = new T.Vector3(side ? cx : cx, cy, 0);
      /* a wall between this camera and the trainer turns to clear glass, so the body stays visible */
      G.props.children.forEach(function (o) { if (o.userData.occ) o.material = o.userData.occ === d[0] ? g3.mat.glass : g3.mat.wall; });
      cam.aspect = asp; cam.position.set(C.x + d[0] * dist, cy + dist * .06, d[2] * dist); cam.lookAt(C); cam.updateProjectionMatrix();
      /* whole-pixel edges that meet: fractional widths would be rounded down and leave a thin unpainted strip */
      var x0 = Math.floor(rc.left - vr.left), y0 = Math.floor(vr.bottom - rc.bottom), vwid = Math.ceil(rc.right - vr.left) - x0, vht = Math.ceil(vr.bottom - rc.top) - y0;
      g3.r.setViewport(x0, y0, vwid, vht); g3.r.setScissor(x0, y0, vwid, vht); g3.r.render(g3.scene, cam);
    });
  }

  /* four views in a row suit standing moves; a 2 x 2 grid suits wide ones (planks, push-ups). Pick whichever shows the trainer bigger. */
  function pickGrid(vw) {
    var B = g3 && g3.box, W = vw.clientWidth, H = vw.clientHeight; if (!B || !W || !H) return;
    var h = Math.max(B.y1, 120) * 1.12 + 10, fw = B.z1 * 2 * 1.15 + 10, sw = (B.x1 - B.x0) * 1.12 + 10;
    var s4 = Math.min(W / 4 / fw, W / 4 / sw, H / h), s2 = Math.min(W / 2 / fw, W / 2 / sw, H / 2 / h), q2 = vw.classList.contains('q2');
    if (q2 ? s2 < s4 * .95 : s2 > s4 * 1.05) vw.classList.toggle('q2', !q2);
  }
  /* ------------------------------------------------------------------ player */
  var state = { c: 'shoulders', id: 'press', playing: true, speed: 1, tempo: 1, wrong: false, u: 0, hot: null, reps: 0, lastBucket: -1 };
  var raf = 0, last = 0, keys = null, wkeys = null, cur = null;
  function build(ex) { apply3(ex); keys = ex.poses.map(keyframe); wkeys = ex.wr ? ex.wr.poses.map(keyframe) : null; }
  function apply3(ex) {
    var add = P3[ex.id]; if (!add || ex._3) return; ex._3 = 1;
    [ex.poses, ex.wr && ex.wr.poses].forEach(function (ps) { if (ps) ps.forEach(function (p, i) { var a = add[i]; if (a) for (var k in a) if (p[k] == null) p[k] = a[k]; }); });
  }
  function byId(id) { return EX.filter(function (e) { return e.id === id; })[0]; }
  function uToPose(u, n, mode) { // u in [0, period): returns [floatIndex]
    if (mode === 'seq') return u % n;
    var per = 2 * (n - 1), x = u % per; return x <= n - 1 ? x : per - x;
  }
  function frame(ex, idx) {
    var ks = state.wrong && wkeys ? wkeys : keys, i = Math.min(Math.floor(idx), ks.length - 1), f = idx - i, nx = ex.mode === 'seq' ? (i + 1) % ks.length : Math.min(i + 1, ks.length - 1);
    var e = f * f * f * (f * (6 * f - 15) + 10);
    return mix(ks[i], ks[nx], e);
  }
  function holdMap(x) { /* pause a little at each key pose */ var i = Math.floor(x), f = x - i, h = .36; return i + Math.max(0, Math.min(1, (f - h / 2) / (1 - h))); }
  function render() {
    var ex = cur, stage = $('#mvSvg'); if (!ex || !stage) return;
    var n = ex.poses.length, per = ex.mode === 'seq' ? n : 2 * (n - 1);
    var pos = uToPose(state.u, n, ex.mode), idx = holdMap(pos);
    if (ex.mode !== 'seq' && idx > n - 1) idx = n - 1;
    var J = solve(frame(ex, idx)), pk = ex.pk == null ? n - 1 : ex.pk;
    var act = Math.max(0, 1 - Math.abs(pos - pk) / 1);
    var M = { p: ex.p, s: ex.s };
    if (g3) { if (g3.exId !== ex.id) build3D(ex); update3D(J, ex, act); }
    else {
      $('#mvFig').innerHTML = '<g class="mv-act" style="--act:' + (.35 + .6 * act).toFixed(2) + '">' + drawFigure(J, M, ex.pr, state.hot) + '</g>';
      $('#mvFigF').innerHTML = '<g class="mv-act" style="--act:' + (.35 + .6 * act).toFixed(2) + '">' + drawFront(J, M, ex.pr, state.hot) + '</g>';
    }
    var near = Math.round(pos) % n, lab = (state.wrong && ex.wr && ex.wr.n) ? ex.wr.n : (ex.poses[near].l || ['', '']);
    $('#mvPh').innerHTML = bi(esc(lab[0]), esc(lab[1]));
    var bucket = Math.floor(state.u / per); if (bucket !== state.lastBucket) { state.lastBucket = bucket; state.reps = bucket; }
    $('#mvRp').textContent = '× ' + (state.reps + 1);
    var sl = $('#mvScrub'); if (sl && !sl.dataset.drag) sl.value = Math.round((state.u % per) / per * 1000);
  }
  function tick(ts) {
    raf = requestAnimationFrame(tick);
    var dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts;
    var root = $('#movesRoot'); if (!root || !root.offsetParent) return;
    pvTick(dt);
    if (state.playing) state.u += dt * state.speed * state.tempo * .3;
    if (state.playing) render();
  }
  function setEx(id) {
    cur = byId(id); state.id = id; state.u = 0; state.wrong = false; state.hot = null; state.lastBucket = -1; state.reps = 0; build(cur); paint();
  }
  function paintList() {
    $('#mvList').innerHTML = EX.filter(function (e) { return e.c === state.c; }).map(function (e) {
      return '<button type="button" class="mv-li' + (e.id === state.id ? ' on' : '') + '" data-id="' + e.id + '"><span>' + (CATS.filter(function (c) { return c[0] === e.c; })[0][1]) + '</span><span><b>' + bi(esc(e.n[0]), esc(e.n[1])) + '</b><small>' + bi(esc(e.d[0]), esc(e.d[1])) + '</small></span><span class="lv">' + bi(LV[e.lv][0], LV[e.lv][1]) + '</span></button>';
    }).join('');
    $('#mvCats').innerHTML = CATS.map(function (c) { return '<button type="button" class="st-chip' + (c[0] === state.c ? ' on' : '') + '" data-c="' + c[0] + '">' + c[1] + ' ' + bi(c[2], c[3]) + '</button>'; }).join('');
  }
  function paint() {
    var ex = cur;
    $('#mvTitle').innerHTML = '<div><h2>' + bi(esc(ex.n[0]), esc(ex.n[1])) + '</h2></div><span class="mv-dose">' + bi(esc(ex.d[0]), esc(ex.d[1])) + ' · ' + bi(LV[ex.lv][0], LV[ex.lv][1]) + '</span>';
    $('#mvLeg').innerHTML = ex.p.map(function (k) { return '<button type="button" class="mv-m p" data-m="' + k + '"><i></i>' + bi(MU[k][0], MU[k][1]) + '</button>'; }).join('') + ex.s.map(function (k) { return '<button type="button" class="mv-m s" data-m="' + k + '"><i></i>' + bi(MU[k][0], MU[k][1]) + '</button>'; }).join('') +
      '<span class="mv-key">' + bi('<b style="color:#ef4444">●</b> main muscle <b style="color:#f59e0b">●</b> helper muscle', '<b style="color:#ef4444">●</b> मुख्य मांसपेशी <b style="color:#f59e0b">●</b> सहायक') + '</span>';
    $('#mvSteps').innerHTML = ex.st.map(function (x) { return '<li>' + bi(esc(x[0]), esc(x[1])) + '</li>'; }).join('');
    $('#mvMist').innerHTML = ex.mk.map(function (x) { return '<li>' + bi(esc(x[0]), esc(x[1])) + '</li>'; }).join('');
    var wb = $('#mvWrong'); wb.hidden = !ex.wr; $('#mvStage').classList.toggle('wrong', state.wrong);
    wb.setAttribute('aria-pressed', state.wrong); wb.innerHTML = state.wrong ? bi('Show correct form', 'सही तरीका दिखाएं') : bi('Show the common mistake', 'आम गलती दिखाएं');
    if (ex.wr) $('#mvBad').innerHTML = '✕ ' + bi(esc(ex.wr.n[0]), esc(ex.wr.n[1]));
    paintList(); render();
  }

  /* ------------------------------------------------------------------ weekly plan
     Each item: [exercise id, sets, reps (0 for a timed hold), seconds per set, per side?, rest seconds]. */
  var PLAN = [
    { d: L('Monday', 'सोमवार'), s: L('Mon', 'सोम'), f: L('Shoulders and triceps', 'कंधे और ट्राइसेप्स'), x: [['press', 3, 10], ['fraise', 3, 12], ['wallpush', 3, 15], ['dips', 3, 10], ['ohext', 3, 12], ['plank', 3, 0, 30]] },
    { d: L('Tuesday', 'मंगलवार'), s: L('Tue', 'मंगल'), f: L('Legs and glutes', 'पैर और कूल्हे'), x: [['squat', 3, 15], ['lunge', 3, 10, 0, 1], ['bridge', 3, 15], ['wallsit', 3, 0, 30], ['calf', 3, 20], ['stepup', 3, 10, 0, 1]] },
    { d: L('Wednesday', 'बुधवार'), s: L('Wed', 'बुध'), f: L('Yoga and mobility', 'योग और लचीलापन'), x: [['surya', 5, 0, 45, 0, 15], ['bhujang', 3, 0, 20, 0, 20], ['downdog', 3, 0, 30, 0, 20], ['vriksha', 2, 0, 20, 1, 15], ['setu', 3, 0, 20, 0, 20], ['balasana', 1, 0, 60]] },
    { d: L('Thursday', 'गुरुवार'), s: L('Thu', 'गुरु'), f: L('Back and biceps', 'पीठ और बाइसेप्स'), x: [['row', 3, 10], ['oarow', 3, 10, 0, 1], ['pulldown', 3, 12], ['superman', 3, 12], ['curl', 3, 12], ['hammer', 3, 12]] },
    { d: L('Friday', 'शुक्रवार'), s: L('Fri', 'शुक्र'), f: L('Core', 'कोर (पेट)'), x: [['plank', 3, 0, 30], ['crunch', 3, 15], ['deadbug', 3, 8, 0, 1], ['birddog', 3, 8, 0, 1], ['legraise', 3, 12], ['climber', 3, 0, 30]] },
    { d: L('Saturday', 'शनिवार'), s: L('Sat', 'शनि'), f: L('Full body', 'पूरा शरीर'), x: [['squat', 3, 15], ['curlpress', 3, 10], ['row', 3, 10], ['rdl', 3, 10], ['closepush', 3, 8], ['climber', 3, 0, 30]] },
    { d: L('Sunday', 'रविवार'), s: L('Sun', 'रवि'), f: L('Active rest', 'हल्का आराम'), rest: 1, x: [['circles', 2, 20, 0, 0, 20], ['setu', 2, 0, 20, 0, 20], ['balasana', 1, 0, 60]] }
  ];
  /* the same week with nothing but body weight, a wall and a chair */
  var PLAN_BW = [
    { d: L('Monday', 'सोमवार'), s: L('Mon', 'सोम'), f: L('Chest, shoulders and triceps', 'सीना, कंधे और ट्राइसेप्स'), x: [['pushup', 3, 10], ['pike', 3, 8], ['wallpush', 3, 15], ['dips', 3, 10], ['circles', 2, 20, 0, 0, 20], ['plank', 3, 0, 30]] },
    { d: L('Tuesday', 'मंगलवार'), s: L('Tue', 'मंगल'), f: L('Legs and glutes', 'पैर और कूल्हे'), x: [['squat', 3, 15], ['lunge', 3, 10, 0, 1], ['bridge', 3, 15], ['wallsit', 3, 0, 30], ['calf', 3, 20], ['march', 3, 0, 40]] },
    PLAN[2],
    { d: L('Thursday', 'गुरुवार'), s: L('Thu', 'गुरु'), f: L('Back, glutes and posture', 'पीठ, कूल्हे और पोस्चर'), x: [['superman', 3, 12], ['birddog', 3, 8, 0, 1], ['donkey', 3, 12, 0, 1], ['goodmorning', 3, 12], ['kneepush', 3, 12], ['plank', 3, 0, 30]] },
    PLAN[4],
    { d: L('Saturday', 'शनिवार'), s: L('Sat', 'शनि'), f: L('Full body', 'पूरा शरीर'), x: [['squat', 3, 15], ['pushup', 3, 10], ['lunge', 3, 10, 0, 1], ['superman', 3, 12], ['bridge', 3, 15], ['climber', 3, 0, 30]] },
    PLAN[6]
  ];
  var KIT_NAMES = { db: ['Dumbbells', 'डंबल'], mat: ['Exercise mat or rug', 'मैट या दरी'], bar: ['Pull-up bar', 'पुल-अप बार'], band: ['Resistance band', 'रेज़िस्टेंस बैंड'], box: ['Sturdy chair or bench', 'मज़बूत कुर्सी या बेंच'], step: ['A step or stair', 'सीढ़ी या स्टेप'], wall: ['A wall', 'दीवार'] };
  function curPlan() { return plan.kit === 'none' ? PLAN_BW : PLAN; }
  function kitFor(day) {
    var need = [];
    day.x.forEach(function (a) { (byId(a[0]).pr || []).forEach(function (p) { var k = typeof p === 'string' ? p : p.k === 'wallR' ? 'wall' : a[0] === 'stepup' && p.k === 'box' ? 'step' : p.k; if (KIT_NAMES[k] && need.indexOf(k) < 0) need.push(k); }); });
    return need;
  }
  var REP_SEC = 3, WARM = 300, COOL = 300, SWITCH = 60;
  function item(a) { return { id: a[0], sets: a[1], reps: a[2], sec: a[3] || 0, side: !!a[4], rest: a[5] || 45 }; }
  function workSec(it) { return it.reps ? it.reps * REP_SEC * (it.side ? 2 : 1) : it.sec * (it.side ? 2 : 1); }
  function dayStats(day) {
    var its = day.x.map(item), sets = 0, t = WARM + COOL;
    its.forEach(function (it, i) { sets += it.sets; t += it.sets * workSec(it) + (it.sets - 1) * it.rest + (i ? SWITCH : 0); });
    return { n: its.length, sets: sets, min: Math.round(t / 60), its: its };
  }
  function doseTxt(it) {
    var per = it.side ? (it.id === 'vriksha' ? ['each leg', 'हर पैर'] : ['each side', 'हर तरफ़']) : null;
    var en = it.sets + (it.reps ? ' × ' + it.reps : ' × ' + it.sec + ' sec') + (per ? ' ' + per[0] : ''), hi = it.sets + (it.reps ? ' × ' + it.reps : ' × ' + it.sec + ' सेकंड') + (per ? ' ' + per[1] : '');
    return [en, hi];
  }
  function mmss(t) { t = Math.max(0, Math.ceil(t)); return (t >= 600 ? '' : '0') + Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); }
  var plan = { day: (new Date().getDay() + 6) % 7, kit: (function () { try { return localStorage.getItem('vwKit') === 'none' ? 'none' : 'db'; } catch (e) { return 'db'; } })() };
  function planFirst() {
    var D = curPlan()[plan.day], f = D && D.x && D.x[0] && byId(D.x[0][0]);
    if (f && (!cur || cur.id !== f.id)) { state.c = f.c; setEx(f.id); }
  }
  function paintPlan() {
    var box = $('#wkBox'); if (!box) return;
    var today = (new Date().getDay() + 6) % 7, D = curPlan()[plan.day], st = dayStats(D), kit = kitFor(D);
    document.querySelectorAll('[data-kit]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.kit === plan.kit); });
    $('#wkDays').innerHTML = curPlan().map(function (d, i) {
      return '<button type="button" role="tab" class="wk-d' + (i === plan.day ? ' on' : '') + (d.rest ? ' rest' : '') + '" data-day="' + i + '" aria-selected="' + (i === plan.day) + '"><b>' + bi(d.s[0], d.s[1]) + '</b><small>' + bi(esc(d.f[0]), esc(d.f[1])) + '</small>' + (i === today ? '<em>' + bi('Today', 'आज') + '</em>' : '') + '</button>';
    }).join('');
    box.innerHTML = '<div class="wk-top"><div><h3>' + bi(D.d[0], D.d[1]) + ' · ' + bi(esc(D.f[0]), esc(D.f[1])) + '</h3></div></div>' +
      '<div class="wk-stats">' +
      '<div><b>' + st.n + '</b><span>' + bi('exercises', 'एक्सरसाइज़') + '</span></div>' +
      '<div><b>' + st.sets + '</b><span>' + bi('sets in total', 'कुल सेट') + '</span></div>' +
      '<div><b>~' + st.min + '</b><span>' + bi('minutes', 'मिनट') + '</span></div>' +
      '<div><b>' + (D.rest ? bi('Easy', 'हल्का') : bi('Moderate', 'मध्यम')) + '</b><span>' + bi('effort', 'मेहनत') + '</span></div></div>' +
      '<ol class="wk-list">' + st.its.map(function (it, i) {
        var e = byId(it.id), dz = doseTxt(it);
        return '<li><span class="wk-n">' + (i + 1) + '</span><span class="wk-t"><b>' + bi(esc(e.n[0]), esc(e.n[1])) + '</b><small>' + bi(dz[0], dz[1]) + ' · ' + bi('rest ' + it.rest + ' sec', 'आराम ' + it.rest + ' सेकंड') + '</small></span><button type="button" class="st-btn sm wk-watch" data-watch="' + it.id + '">' + bi('Watch', 'देखें') + '</button></li>';
      }).join('') + '</ol>' +
      '<p class="wk-kit"><b>' + bi('You need: ', 'आपको चाहिए: ') + '</b>' + (kit.length ? kit.map(function (k) { return '<span>' + bi(KIT_NAMES[k][0], KIT_NAMES[k][1]) + '</span>'; }).join('') : '<span>' + bi('Nothing, just some space', 'कुछ नहीं, बस थोड़ी जगह') + '</span>') + '</p>' +
      '<p class="wk-note">' + (D.rest ? bi('Also take a 30-minute brisk walk today. ', 'आज 30 मिनट तेज़ चाल से भी टहलें। ') : '') + bi('The time includes 5 minutes of warm-up and 5 minutes of cool-down stretches, about ' + REP_SEC + ' seconds per rep, and the rests.', 'समय में 5 मिनट वार्म-अप, 5 मिनट कूल-डाउन स्ट्रेच, हर रेप के लगभग ' + REP_SEC + ' सेकंड और आराम शामिल है।') + '</p>';
  }

  /* ------------------------------------------------------------------ present mode: only the day, the exercise and the moving figure */
  var pv = { on: false, ph: [], i: 0, left: 0, run: true, el: 0, sound: true, home: null };
  function phases(day) {
    var st = dayStats(day), P = [{ k: 'warm', dur: 20, x: 0 }];
    st.its.forEach(function (it, i) {
      if (i) P.push({ k: 'switch', dur: 20, x: i });
      for (var j = 0; j < it.sets; j++) { P.push({ k: 'work', dur: workSec(it), x: i, set: j }); if (j < it.sets - 1) P.push({ k: 'rest', dur: it.rest, x: i, set: j + 1 }); }
    });
    P.push({ k: 'done', dur: 0, x: st.its.length - 1 }); return { P: P, st: st };
  }
  var ac = null;
  function beep(f, d) {
    if (!pv.sound) return;
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); var o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; o.connect(g); g.connect(ac.destination); g.gain.setValueAtTime(.12, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + d); o.start(); o.stop(ac.currentTime + d); } catch (e) { }
  }
  /* Original workout music, made live with WebAudio (no recording, so nothing to license).
     124 BPM: kick on every beat, claps on 2 and 4, off-beat hats, a driving bass line and a bright
     arpeggio over Am - F - C - G. It plays softer during rests. */
  var mu = { on: true, t: null, next: 0, step: 0, out: null, nb: null };
  function muCtx() { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; }
  function muNoise(c) {
    if (mu.nb) return mu.nb; var b = c.createBuffer(1, c.sampleRate * .5, c.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return (mu.nb = b);
  }
  function muNote(c, t, f, d, type, v, cut) {
    var o = c.createOscillator(), g = c.createGain(), fl = c.createBiquadFilter();
    o.type = type; o.frequency.value = f; fl.type = 'lowpass'; fl.frequency.setValueAtTime(cut, t); fl.frequency.exponentialRampToValueAtTime(Math.max(200, cut / 4), t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .005); g.gain.exponentialRampToValueAtTime(.001, t + d);
    o.connect(fl); fl.connect(g); g.connect(mu.out); o.start(t); o.stop(t + d + .02);
  }
  function muHit(c, t, kind) {
    var g = c.createGain();
    if (kind === 'k') {
      var o = c.createOscillator(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + .12);
      g.gain.setValueAtTime(.9, t); g.gain.exponentialRampToValueAtTime(.001, t + .28); o.connect(g); g.connect(mu.out); o.start(t); o.stop(t + .3); return;
    }
    var n = c.createBufferSource(), f = c.createBiquadFilter(); n.buffer = muNoise(c);
    f.type = kind === 'h' ? 'highpass' : 'bandpass'; f.frequency.value = kind === 'h' ? 7000 : 1500;
    var dur = kind === 'h' ? .05 : .16, v = kind === 'h' ? .18 : .42;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    n.connect(f); f.connect(g); g.connect(mu.out); n.start(t); n.stop(t + dur + .02);
  }
  var MU_CH = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]];
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function muStep(c, t, s) {
    var beat = s % 4, bar = Math.floor(s / 16) % 4, ch = MU_CH[bar], sx = s % 16;
    if (s % 4 === 0) muHit(c, t, 'k');
    if (s % 8 === 4) muHit(c, t, 'c');
    if (beat === 2) muHit(c, t, 'h'); else if (s % 2 && Math.floor(s / 64) % 2) muHit(c, t, 'h');
    if (s % 2 === 0 && beat !== 0) muNote(c, t, hz(ch[0] - 24), .2, 'sawtooth', .22, 900);
    if (beat === 0 && sx === 0) [0, 1, 2].forEach(function (j) { muNote(c, t, hz(ch[j]), 1.7, 'triangle', .05, 2400); });
    var arp = [0, 1, 2, 1, 2, 0, 1, 2][s % 8], oct = (s % 16) > 7 ? 12 : 0;
    if (Math.floor(s / 32) % 2 || s % 2 === 0) muNote(c, t, hz(ch[arp] + 12 + oct), .16, 'square', .045, 3200);
  }
  function muLevel() {
    if (!mu.out) return; var q = pv.ph[pv.i], v = !mu.on || !pv.run || !q || q.k === 'done' ? 0 : q.k === 'work' ? .32 : .16;
    mu.out.gain.setTargetAtTime(v, ac.currentTime, .4);
  }
  function muStart() {
    if (!mu.on) return; try {
      var c = muCtx(); if (!mu.out) { mu.out = c.createGain(); mu.out.gain.value = 0; mu.out.connect(c.destination); }
      muLevel(); if (mu.t) return; mu.next = c.currentTime + .1;
      mu.t = setInterval(function () { var sp = 60 / 124 / 4; while (mu.next < c.currentTime + .25) { muStep(c, mu.next, mu.step++); mu.next += sp; } }, 60);
    } catch (e) { }
  }
  function muStop() { if (mu.t) { clearInterval(mu.t); mu.t = null; } if (mu.out) mu.out.gain.setTargetAtTime(0, ac.currentTime, .05); }
  function pvGo(i) {
    var P = pv.ph; pv.i = Math.max(0, Math.min(P.length - 1, i)); var q = P[pv.i], it = pv.st.its[q.x];
    pv.left = q.k === 'work' && it.reps ? q.dur / state.tempo : q.dur;
    if (!cur || cur.id !== it.id) { state.c = byId(it.id).c; setEx(it.id); }
    var ex = cur, n = ex.poses.length, per = ex.mode === 'seq' ? n : 2 * (n - 1);
    state.speed = it.reps ? per / (.3 * REP_SEC) : 1;
    state.playing = q.k === 'work' || q.k === 'warm' || q.k === 'switch';
    if (q.k === 'work') { state.u = 0; state.lastBucket = -1; state.reps = 0; }
    $('#mvPlay').innerHTML = state.playing ? bi('Pause', 'रोकें') : bi('Play', 'चलाएं');
    pvPaint(); render(); muLevel();
  }
  function pvPaint() {
    var q = pv.ph[pv.i], it = pv.st.its[q.x], e = byId(it.id), dz = doseTxt(it), D = curPlan()[plan.day];
    var lab = { warm: ['Get ready', 'तैयार हो जाएं'], switch: ['Rest · next exercise', 'आराम · अगली एक्सरसाइज़'], rest: ['Rest', 'आराम'], done: ['Workout complete!', 'वर्कआउट पूरा!'] }[q.k];
    var phase = q.k === 'work' ? bi('Set ' + (q.set + 1) + ' of ' + it.sets, 'सेट ' + (q.set + 1) + ' / ' + it.sets) + (it.reps ? ' · ' + bi(it.reps + (it.side ? ' each side' : ' reps'), it.reps + (it.side ? ' हर तरफ़' : ' रेप')) : '') : bi(lab[0], lab[1]);
    $('#pvDay').innerHTML = '<b>' + bi(D.d[0], D.d[1]) + '</b> · ' + bi(esc(D.f[0]), esc(D.f[1]));
    $('#pvStats').innerHTML = bi(pv.st.n + ' exercises · ' + pv.st.sets + ' sets · about ' + pv.st.min + ' min', pv.st.n + ' एक्सरसाइज़ · ' + pv.st.sets + ' सेट · लगभग ' + pv.st.min + ' मिनट');
    $('#pvK').innerHTML = bi('Exercise ' + (q.x + 1) + ' of ' + pv.st.n, 'एक्सरसाइज़ ' + (q.x + 1) + ' / ' + pv.st.n);
    $('#pvName').innerHTML = bi(esc(e.n[0]), esc(e.n[1]));
    $('#pvDose').innerHTML = bi(dz[0], dz[1]);
    var ph = $('#pvPhase'); ph.innerHTML = phase; ph.className = 'pv-phase ' + q.k;
    $('#pvTip').innerHTML = q.k === 'done' ? bi('Great work. Cool down with 5 minutes of gentle stretching and drink some water.', 'बहुत बढ़िया। 5 मिनट हल्की स्ट्रेचिंग करें और पानी पिएं।') : bi(esc(e.st[0][0]), esc(e.st[0][1]));
    var nx = pv.st.its[q.x + 1]; $('#pvNext').innerHTML = nx ? bi('Next: ', 'अगली: ') + bi(esc(byId(nx.id).n[0]), esc(byId(nx.id).n[1])) : bi('Last exercise', 'आख़िरी एक्सरसाइज़');
    $('#pvList').innerHTML = pv.st.its.map(function (x, i) { return '<li class="' + (i < q.x || q.k === 'done' ? 'dn' : i === q.x ? 'on' : '') + '">' + bi(esc(byId(x.id).n[0]), esc(byId(x.id).n[1])) + '</li>'; }).join('');
    $('#pvRun').innerHTML = pv.run ? bi('Pause', 'रोकें') : bi('Resume', 'जारी रखें');
    pvTime();
  }
  function pvTime() {
    var q = pv.ph[pv.i]; $('#pvTime').textContent = q.k === 'done' ? '✓' : mmss(pv.left);
    var tot = 0, done = 0; pv.ph.forEach(function (p, i) { tot += p.dur; if (i < pv.i) done += p.dur; }); done += (pv.ph[pv.i].dur - pv.left);
    $('#pvBar').style.width = (tot ? done / tot * 100 : 100).toFixed(1) + '%';
    $('#pvEl').textContent = mmss(pv.el);
  }
  function pvTick(dt) {
    if (!pv.on || !pv.run) return; var q = pv.ph[pv.i]; if (q.k === 'done') return;
    pv.el += dt; var before = Math.ceil(pv.left); pv.left -= dt; var now = Math.ceil(pv.left);
    if (now !== before && now <= 3 && now > 0) beep(660, .12);
    if (pv.left <= 0) { beep(990, .3); pvGo(pv.i + 1); } else pvTime();
  }
  function present() {
    var ov = $('#pv'), stage = $('#mvStage'); if (!ov || !stage) return;
    var r = phases(curPlan()[plan.day]); pv.ph = r.P; pv.st = r.st; pv.on = true; pv.run = true; pv.el = 0;
    pv.home = document.createComment('stage'); stage.parentNode.insertBefore(pv.home, stage); $('#pvStage').appendChild(stage);
    ov.hidden = false; document.documentElement.classList.add('pv-lock');
    if (ov.requestFullscreen) ov.requestFullscreen().catch(function () { });
    muStart(); pvGo(0); $('#pvRun').focus();
  }
  function unpresent() {
    if (!pv.on) return; pv.on = false; muStop(); var ov = $('#pv'), stage = $('#mvStage');
    if (pv.home && stage) { pv.home.parentNode.insertBefore(stage, pv.home); pv.home.remove(); }
    ov.hidden = true; document.documentElement.classList.remove('pv-lock'); state.speed = 1;
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () { });
    render(); var b = $('#wkPresent'); if (b) b.focus();
  }
  /* speed: slower or faster reps. In the presentation a set of reps then takes less or more time. */
  var TEMPOS = [.5, .75, 1, 1.25, 1.5, 2];
  function speedUI(p) {
    return '<span class="mv-sp" role="group" aria-label="Speed"><button type="button" class="st-btn sm" data-sp="-1" aria-label="Slower">−</button><output class="' + p + '-spv">1×</output><button type="button" class="st-btn sm" data-sp="1" aria-label="Faster">+</button></span>';
  }
  function setTempo(d) {
    var i = TEMPOS.indexOf(state.tempo), n = TEMPOS[Math.max(0, Math.min(TEMPOS.length - 1, i + (+d)))], old = state.tempo; if (n === old) return;
    state.tempo = n;
    if (pv.on) { var q = pv.ph[pv.i], it = pv.st.its[q.x]; if (q.k === 'work' && it.reps) { pv.left *= old / n; pvTime(); } }
    document.querySelectorAll('.mv-spv,.pv-spv').forEach(function (o) { o.textContent = (n === .75 ? '¾' : n === .5 ? '½' : n) + '×'; });
  }
  function trainerUI() {
    return '<span class="mv-tr" role="group" aria-label="Trainer"><button type="button" data-tr="m" aria-pressed="' + (trSex === 'm') + '">' + bi('Male', 'पुरुष') + '</button><button type="button" data-tr="f" aria-pressed="' + (trSex === 'f') + '">' + bi('Female', 'महिला') + '</button></span>';
  }
  function setTrainer(x) {
    trSex = x === 'f' ? 'f' : 'm'; try { localStorage.setItem('vwTrainer', trSex); } catch (e) { }
    document.querySelectorAll('[data-tr]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.tr === trSex); });
    if (g3) loadTrainer(trSex);
  }
  function planUI() {
    return '<section class="st-card wk" aria-labelledby="wkH"><div class="wk-h"><div><h2 id="wkH">' + bi('Weekly workout plan', 'साप्ताहिक वर्कआउट प्लान') + '</h2><p>' + bi('A simple home plan for every day of the week. Pick a day to see what to do, then press Present to follow along with the trainer.', 'हफ़्ते के हर दिन का आसान घरेलू प्लान। दिन चुनें, फिर ट्रेनर के साथ करने के लिए प्रेज़ेंट दबाएं।') + '</p></div>' +
      '<div class="wk-act"><span class="mv-tr wk-kitsw" role="group" aria-label="Equipment"><button type="button" data-kit="db" aria-pressed="' + (plan.kit === 'db') + '">🏋️ ' + bi('With dumbbells', 'डंबल के साथ') + '</button><button type="button" data-kit="none" aria-pressed="' + (plan.kit === 'none') + '">🙌 ' + bi('No equipment', 'बिना उपकरण') + '</button></span>' +
      '<button type="button" class="st-btn primary wk-present" id="wkPresent"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="m10 8 5 2.5-5 2.5zM8 21h8M12 17v4"/></svg><span>' + bi('Present', 'प्रेज़ेंट') + '</span></button></div></div>' +
      '<div class="wk-days" id="wkDays" role="tablist" aria-label="Day of the week"></div><div id="wkBox"></div></section>' +
      '<div class="pv" id="pv" role="dialog" aria-modal="true" aria-label="Workout presentation" hidden>' +
      '<div class="pv-top"><div class="pv-day" id="pvDay"></div><div class="pv-stats" id="pvStats"></div><div class="pv-el"><span>' + bi('Time', 'समय') + '</span> <b id="pvEl">0:00</b></div>' +
      '<button type="button" class="pv-snd pv-mu" id="pvMu" aria-pressed="true" title="Music">🎵</button><button type="button" class="pv-snd" id="pvSnd" aria-pressed="true" title="Beeps">🔊</button><button type="button" class="pv-x" id="pvX" aria-label="Exit presentation">✕</button></div>' +
      '<div class="pv-prog"><i id="pvBar"></i></div>' +
      '<div class="pv-main"><div class="pv-stage" id="pvStage"></div><aside class="pv-side"><div class="pv-k" id="pvK"></div><h2 class="pv-name" id="pvName"></h2><div class="pv-dose" id="pvDose"></div>' +
      '<div class="pv-phase" id="pvPhase"></div><div class="pv-time" id="pvTime" aria-live="polite"></div><p class="pv-tip" id="pvTip"></p><div class="pv-next" id="pvNext"></div><ol class="pv-list" id="pvList"></ol></aside></div>' +
      '<div class="pv-ctl">' + trainerUI() + '<button type="button" class="st-btn" id="pvPrev">⏮ ' + bi('Back', 'पीछे') + '</button><button type="button" class="st-btn primary" id="pvRun"></button><button type="button" class="st-btn" id="pvNextB">' + bi('Skip', 'आगे') + ' ⏭</button>' + speedUI('pv') + '</div></div>';
  }
  function build_ui(root) {
    root.innerHTML = planUI() + '<div class="mv-wrap">' +
      '<div class="st-card" id="mvMain"><div class="mv-title" id="mvTitle"></div>' +
      '<div class="mv-stage" id="mvStage"><div class="mv-views">' +
      '<div class="mv-v"><svg class="mv-svg" id="mvSvgF" viewBox="0 24 200 262" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Animated exercise figure, front view"><g id="mvFigF"></g></svg><span class="mv-vl">' + bi('Front', 'सामने से') + '</span></div>' +
      '<div class="mv-v"><svg class="mv-svg" viewBox="0 24 200 262" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><use href="#mvFigF" transform="translate(200 0) scale(-1 1)"/></svg><span class="mv-vl">' + bi('Back', 'पीछे से') + '</span></div>' +
      '<div class="mv-v"><svg class="mv-svg" viewBox="30 24 370 262" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><use href="#mvFig" transform="translate(430 0) scale(-1 1)"/></svg><span class="mv-vl">' + bi('Left side', 'बाईं ओर से') + '</span></div>' +
      '<div class="mv-v"><svg class="mv-svg" id="mvSvg" viewBox="30 24 370 262" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Animated exercise figure, side view"><g id="mvFig"></g></svg><span class="mv-vl">' + bi('Right side', 'दाईं ओर से') + '</span></div></div>' +
      '<div class="mv-cap"><span class="ph" id="mvPh"></span><span class="rp" id="mvRp"></span></div><div class="mv-bad" id="mvBad"></div></div>' +
      '<div class="mv-ctl"><button class="st-btn sm" type="button" id="mvPlay">' + bi('Pause', 'रोकें') + '</button><input type="range" id="mvScrub" min="0" max="1000" value="0" aria-label="Scrub through the movement">' + speedUI('mv') + '<button class="st-btn sm" type="button" id="mvWrong" hidden></button>' + trainerUI() + '<span class="mv-trst" id="mvTrSt" hidden>' + bi('Loading trainer…', 'ट्रेनर लोड हो रहा है…') + '</span></div>' +
      '<div class="mv-leg" id="mvLeg"></div>' +
      '<div class="mv-info"><div><h3>' + bi('How to do it', 'कैसे करें') + '</h3><ol id="mvSteps"></ol></div><div><h3>' + bi('Common mistakes', 'आम गलतियां') + '</h3><ul class="bad" id="mvMist"></ul></div></div>' +
      '<p class="tl-note">' + bi('The same movement is shown from the front, back, left and right so you can check your form from every side. Start light, keep the movement slow, and stop if you feel sharp pain. Not medical advice.', 'एक ही मूवमेंट सामने, पीछे, बाएं और दाएं से दिखाया गया है ताकि आप हर तरफ़ से अपना तरीका जांच सकें। हल्के से शुरू करें, धीरे करें और तेज़ दर्द हो तो रुकें। यह चिकित्सीय सलाह नहीं है।') + '</p><p class="tl-note mv-credit">' + bi('3D trainers: Microsoft Rocketbox avatars (MIT licence). Workout music in Present mode is generated live in your browser.', '3D ट्रेनर: Microsoft Rocketbox अवतार (MIT लाइसेंस)। प्रेज़ेंट मोड का संगीत आपके ब्राउज़र में ही बनता है।') + '</p></div>' +
      '<div class="mv-side"><section class="st-card"><div class="st-card-h"><h2>' + bi('Pick a muscle group', 'मांसपेशी समूह चुनें') + '</h2><p>' + bi('Tap an exercise to see the moving figure, the muscles it works, the steps and the common mistakes.', 'एक्सरसाइज़ चुनकर चलती आकृति, काम करने वाली मांसपेशियां, तरीका और आम गलतियां देखें।') + '</p></div><div class="mv-cats" id="mvCats"></div></section>' +
      '<section class="st-card"><div class="mv-list" id="mvList"></div></section></div>' + '</div>';
    root.addEventListener('click', function (e) {
      var kt = e.target.closest('[data-kit]'); if (kt) { plan.kit = kt.dataset.kit; try { localStorage.setItem('vwKit', plan.kit); } catch (er) { } paintPlan(); planFirst(); return; }
      var dy = e.target.closest('[data-day]'); if (dy) { plan.day = +dy.dataset.day; paintPlan(); planFirst(); return; }
      var wt = e.target.closest('[data-watch]'); if (wt) { state.c = byId(wt.dataset.watch).c; setEx(wt.dataset.watch); var mm = $('#mvMain'); if (mm) mm.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      if (e.target.closest('#wkPresent')) { present(); return; }
      if (e.target.closest('#pvX')) { unpresent(); return; }
      if (e.target.closest('#pvRun')) { if (pv.ph[pv.i].k === 'done') { pvGo(0); pv.el = 0; } else pv.run = !pv.run; pvPaint(); muLevel(); return; }
      if (e.target.closest('#pvPrev')) { pvGo(pv.i - 1); return; }
      if (e.target.closest('#pvNextB')) { pvGo(pv.i + 1); return; }
      if (e.target.closest('#pvMu')) { mu.on = !mu.on; var mb = $('#pvMu'); mb.classList.toggle('off', !mu.on); mb.setAttribute('aria-pressed', mu.on); if (mu.on) muStart(); else muLevel(); return; }
      if (e.target.closest('#pvSnd')) { pv.sound = !pv.sound; var sb = $('#pvSnd'); sb.textContent = pv.sound ? '🔊' : '🔇'; sb.setAttribute('aria-pressed', pv.sound); return; }
      var c = e.target.closest('[data-c]'); if (c) { state.c = c.dataset.c; var f = EX.filter(function (x) { return x.c === state.c; })[0]; setEx(f.id); return; }
      var li = e.target.closest('.mv-li'); if (li) { setEx(li.dataset.id); var mm2 = $('#mvMain'); if (mm2) mm2.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      var m = e.target.closest('[data-m]'); if (m) { state.hot = state.hot === m.dataset.m ? null : m.dataset.m; root.querySelectorAll('.mv-m').forEach(function (b) { b.classList.toggle('hot', b.dataset.m === state.hot); }); render(); return; }
      if (e.target.closest('#mvPlay')) { state.playing = !state.playing; $('#mvPlay').innerHTML = state.playing ? bi('Pause', 'रोकें') : bi('Play', 'चलाएं'); return; }
      var sp = e.target.closest('[data-sp]'); if (sp) { setTempo(sp.dataset.sp); return; }
      var tb = e.target.closest('[data-tr]'); if (tb) { setTrainer(tb.dataset.tr); return; }
      if (e.target.closest('#mvWrong')) { state.wrong = !state.wrong; state.u = 0; paint(); }
    });
    document.addEventListener('keydown', function (e) {
      if (!pv.on) return;
      if (e.key === 'Escape') { e.preventDefault(); unpresent(); }
      else if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); pv.run = !pv.run; pvPaint(); muLevel(); }
      else if (e.key === 'ArrowRight') pvGo(pv.i + 1); else if (e.key === 'ArrowLeft') pvGo(pv.i - 1);
      else if (e.key === '+' || e.key === '=') setTempo(1); else if (e.key === '-' || e.key === '_') setTempo(-1);
    });
    document.addEventListener('fullscreenchange', function () { if (pv.on && !document.fullscreenElement) { /* keep presenting in the page; Esc again closes */ } render(); });
    window.addEventListener('resize', function () { render(); });
    var sl = $('#mvScrub');
    sl.addEventListener('input', function () { var ex = cur, n = ex.poses.length, per = ex.mode === 'seq' ? n : 2 * (n - 1); sl.dataset.drag = '1'; state.playing = false; $('#mvPlay').innerHTML = bi('Play', 'चलाएं'); state.u = sl.value / 1000 * per; render(); });
    sl.addEventListener('change', function () { delete sl.dataset.drag; });
  }
  function init() {
    var root = $('#movesRoot'); if (!root) return;
    var st = document.createElement('style');
    st.textContent = '.mv-views{display:grid;grid-template-columns:repeat(4,minmax(0,1fr))}.mv-views{height:clamp(340px,64vh,700px);grid-template-rows:minmax(0,1fr)}.mv-views.q2{grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr))}.mv-v{position:relative;min-width:0;min-height:0}.q2 .mv-v:nth-child(n+3){box-shadow:inset 0 1px 0 rgba(255,255,255,.9)}.q2 .mv-v:nth-child(4){box-shadow:inset 1px 1px 0 rgba(255,255,255,.9)}.mv-tr{display:inline-flex;border:1px solid var(--st-line,#d5ddd7);border-radius:99px;overflow:hidden}.mv-tr button{border:0;background:none;padding:.32rem .75rem;font:800 .78rem Nunito,sans-serif;color:inherit;cursor:pointer}.mv-tr button[aria-pressed=true]{background:var(--st-brand,#1f6b45);color:#fff}.mv-sp{display:inline-flex;align-items:center;gap:.2rem}.mv-sp .st-btn{min-width:2.1rem;padding-left:.5rem;padding-right:.5rem}.mv-sp output{min-width:3.4rem;text-align:center;font-weight:800;font-variant-numeric:tabular-nums}.mv-trst{font-size:.75rem;font-weight:700;opacity:.7}.mv-v .mv-svg{position:absolute;inset:0;width:100%;height:100%}.is3d .mv-v{background:none}@media(max-width:700px){.mv-views{height:min(118vw,72vh)}}.mv-v+.mv-v{box-shadow:inset 1px 0 0 rgba(60,90,60,.25)}.mv-vl{position:absolute;left:.6rem;bottom:.45rem;font:800 .66rem Nunito,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#3f5a47;background:rgba(255,255,255,.78);padding:.12rem .55rem;border-radius:99px}:root[data-theme=dark] .mv-vl{background:rgba(0,0,0,.5);color:#d6e8d9}.mv-views{position:relative}.mv-3dc{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}.is3d .mv-svg{visibility:hidden}.is3d .mv-vl{z-index:2}.mv-v .mv-vl{top:.45rem;bottom:auto}.mv-stage{display:flex;flex-direction:column;background:#f2efea}.mv-stage .mv-cap{position:static;order:-1;max-width:none;padding:.55rem .7rem;border-bottom:1px solid rgba(60,70,60,.14);background:var(--st-card)}.mv-stage .mv-bad{top:.55rem}.is3d .mv-v+.mv-v{box-shadow:inset 1px 0 0 rgba(255,255,255,.9)}.mv-cap{flex-wrap:wrap}@media(max-width:560px){.mv-cap{font-size:.7rem}.mv-vl{font-size:.58rem;left:.4rem}}';
    document.head.appendChild(st);
    build_ui(root); setEx('press'); paintPlan(); planFirst();
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { state.playing = false; $('#mvPlay').innerHTML = bi('Play', 'चलाएं'); }
    raf = requestAnimationFrame(tick);
    load3D();
  }
  window.VWMoves = { EX: EX, solve: solve, keyframe: keyframe, drawFigure: drawFigure, drawFront: drawFront, MU: MU };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
