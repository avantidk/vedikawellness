/* Wellness Studio extra tools: Sugar in drinks, Salt & BP tracker, Workout calorie burn.
   All calculations run in the browser. Nothing is sent anywhere. */
(function () {
  'use strict';
  function bi(en, hi) { return '<span class="en">' + en + '</span><span class="hi" lang="hi">' + hi + '</span>'; }
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function num(x) { return Math.round(x * 10) / 10; }

  /* =============================== 1. SUGAR IN DRINKS =============================== */
  var DRINKS = [
    ['chai2', '☕', 'Masala chai, 1 cup (2 tsp sugar)', 'मसाला चाय, 1 कप (2 चम्मच चीनी)', 8],
    ['chai3', '🫖', 'Extra-sweet chai, 1 cup (3 tsp)', 'ज़्यादा मीठी चाय, 1 कप (3 चम्मच)', 12],
    ['cola', '🥤', 'Cold drink / cola, 300 ml', 'कोल्ड ड्रिंक, 300 ml', 32],
    ['energy', '⚡', 'Energy drink, 250 ml', 'एनर्जी ड्रिंक, 250 ml', 27],
    ['pjuice', '🧃', 'Packaged fruit juice, 200 ml', 'पैक्ड फलों का जूस, 200 ml', 22],
    ['ojuice', '🍊', 'Fresh orange / mosambi juice, 250 ml', 'ताज़ा संतरा / मौसमी जूस, 250 ml', 20],
    ['cane', '🎋', 'Sugarcane juice, 250 ml', 'गन्ने का रस, 250 ml', 40],
    ['lassi', '🥛', 'Sweet lassi, 250 ml', 'मीठी लस्सी, 250 ml', 30],
    ['mango', '🥭', 'Mango shake, 300 ml', 'मैंगो शेक, 300 ml', 40],
    ['coffee', '🧋', 'Cafe cold coffee, 300 ml', 'कैफ़े कोल्ड कॉफ़ी, 300 ml', 30],
    ['sharbat', '🌹', 'Rose / Rooh Afza sharbat, 250 ml', 'रूह अफ़ज़ा शरबत, 250 ml', 30],
    ['nimbu', '🍋', 'Sweet nimbu pani, 250 ml', 'मीठा नींबू पानी, 250 ml', 20],
    ['icedtea', '🧊', 'Packaged iced tea, 300 ml', 'पैक्ड आइस टी, 300 ml', 25],
    ['fmilk', '🍫', 'Flavoured milk, 200 ml', 'फ्लेवर्ड दूध, 200 ml', 20],
    ['coco', '🥥', 'Coconut water, 250 ml', 'नारियल पानी, 250 ml', 9],
    ['chaas', '🥣', 'Salted chaas, 250 ml', 'नमकीन छाछ, 250 ml', 4]
  ];
  var sugar = store('vw-sugar') || {};
  function sugarTotal() { var g = 0; DRINKS.forEach(function (d) { g += (sugar[d[0]] || 0) * d[4]; }); return g; }

  function renderSugar() {
    var root = $('#sugarRoot'); if (!root) return;
    root.innerHTML =
      '<div class="st-cols st-cols-tool">' +
      '<section class="st-card"><div class="st-card-h row"><div><h2>' + bi('What did you drink today?', 'आज आपने क्या पिया?') + '</h2><p>' + bi('Tap + for every glass or cup. Numbers are typical averages.', 'हर गिलास या कप के लिए + दबाएं। संख्याएं औसत हैं।') + '</p></div><button class="st-btn sm" type="button" id="sugarReset">' + bi('Reset', 'रीसेट') + '</button></div>' +
      '<div class="tl-grid" id="sugarList"></div></section>' +
      '<section class="st-card tl-sticky" id="sugarOut" aria-live="polite"></section></div>';
    var list = $('#sugarList');
    list.innerHTML = DRINKS.map(function (d) {
      return '<div class="tl-item" data-id="' + d[0] + '"><span class="tl-emo" aria-hidden="true">' + d[1] + '</span><div class="tl-name"><b>' + bi(esc(d[2]), esc(d[3])) + '</b><small>' + d[4] + ' g · ' + num(d[4] / 4) + ' ' + bi('tsp', 'चम्मच') + '</small></div>' +
        '<div class="tl-step"><button type="button" data-d="-1" aria-label="Less">−</button><output>0</output><button type="button" data-d="1" aria-label="More">+</button></div></div>';
    }).join('');
    list.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-d]'); if (!b) return;
      var id = b.closest('.tl-item').dataset.id; sugar[id] = Math.max(0, Math.min(9, (sugar[id] || 0) + +b.dataset.d)); store('vw-sugar', sugar); drawSugar();
    });
    $('#sugarReset').addEventListener('click', function () { sugar = {}; store('vw-sugar', sugar); drawSugar(); });
    drawSugar();
  }
  function drawSugar() {
    DRINKS.forEach(function (d) { var it = $('.tl-item[data-id="' + d[0] + '"]'); if (!it) return; var n = sugar[d[0]] || 0; it.querySelector('output').textContent = n; it.classList.toggle('on', n > 0); });
    var g = sugarTotal(), tsp = g / 4, out = $('#sugarOut');
    var tone = g <= 25 ? 'good' : g <= 50 ? 'warn' : 'alert';
    var cubes = '', n = Math.min(Math.round(tsp), 36);
    for (var i = 0; i < n; i++) cubes += '<i class="cube ' + (i < 6 ? 'c1' : i < 12 ? 'c2' : 'c3') + '" style="animation-delay:' + (i * 25) + 'ms"></i>';
    var verdictEn = g === 0 ? 'Add your drinks to see the hidden sugar.' : g <= 25 ? 'Great. You are inside the ideal limit of 25 g (6 tsp).' : g <= 50 ? 'Above the ideal 25 g. Try to swap one drink.' : 'Very high. This is more than the 50 g upper limit.';
    var verdictHi = g === 0 ? 'छिपी हुई चीनी देखने के लिए अपने पेय जोड़ें।' : g <= 25 ? 'बहुत अच्छा। आप 25 g (6 चम्मच) की आदर्श सीमा के अंदर हैं।' : g <= 50 ? 'आदर्श 25 g से ज़्यादा है। एक पेय बदलकर देखें।' : 'बहुत ज़्यादा। यह 50 g की ऊपरी सीमा से भी अधिक है।';
    var top = null; DRINKS.forEach(function (d) { var s = (sugar[d[0]] || 0) * d[4]; if (s > 0 && (!top || s > top[1])) top = [d, s]; });
    var swap = '';
    if (top && g > 25 && top[0][4] > 10) swap = '<div class="tl-tip">💡 ' + bi('Your biggest source is <b>' + esc(top[0][2]) + '</b> (' + top[1] + ' g). Swapping it for chaas, coconut water or unsweetened chai saves about ' + Math.round(top[1] - 6) + ' g a day.', 'आपका सबसे बड़ा स्रोत <b>' + esc(top[0][3]) + '</b> (' + top[1] + ' g) है। इसकी जगह छाछ, नारियल पानी या बिना चीनी की चाय लेने से रोज़ लगभग ' + Math.round(top[1] - 6) + ' g चीनी बचेगी।') + '</div>';
    var pct = Math.min(100, g / 50 * 100);
    out.innerHTML = '<div class="tl-big ' + tone + '"><b>' + num(g) + '</b><span>g ' + bi('sugar today', 'आज की चीनी') + '</span></div>' +
      '<div class="tl-meter" role="img" aria-label="' + num(g) + ' grams of sugar"><i style="width:' + pct + '%" class="' + tone + '"></i><u style="left:50%"></u></div>' +
      '<div class="tl-scale"><span>0</span><span>' + bi('Ideal 25 g', 'आदर्श 25 g') + '</span><span>' + bi('Limit 50 g', 'सीमा 50 g') + '</span></div>' +
      '<div class="tl-cubes" aria-hidden="true">' + (cubes || '<span class="tl-empty">🧊</span>') + '</div>' +
      '<p class="tl-cap">' + bi('Each cube is 1 teaspoon (4 g) of sugar.', 'हर क्यूब 1 चम्मच (4 g) चीनी है।') + '</p>' +
      '<div class="tl-kpis"><div><b>' + num(tsp) + '</b><small>' + bi('teaspoons', 'चम्मच') + '</small></div><div><b>' + Math.round(g * 4) + '</b><small>kcal</small></div><div><b>' + num(g * 365 / 1000) + '</b><small>' + bi('kg sugar / year', 'किलो चीनी / साल') + '</small></div></div>' +
      '<p class="tl-verdict ' + tone + '">' + bi(verdictEn, verdictHi) + '</p>' + swap +
      '<p class="tl-note">' + bi('WHO advises keeping free sugars below 10% of calories, and ideally below 5% (about 25 g). Values are typical estimates; labels differ by brand.', 'WHO के अनुसार मुक्त चीनी कैलोरी के 10% से कम और बेहतर है 5% (लगभग 25 g) से कम रहे। मान औसत अनुमान हैं; ब्रांड के अनुसार अलग हो सकते हैं।') + '</p>';
  }

  /* =============================== 2. SALT & BP =============================== */
  var SALTS = [
    ['salt', '🧂', 'Extra salt at the table, ¼ tsp', 'ऊपर से नमक, ¼ चम्मच', 580],
    ['dal', '🍲', 'Dal, 1 katori', 'दाल, 1 कटोरी', 350],
    ['sabzi', '🥘', 'Sabzi, 1 katori', 'सब्ज़ी, 1 कटोरी', 300],
    ['roti', '🫓', 'Roti, 2 pieces', 'रोटी, 2', 100],
    ['raita', '🥣', 'Raita, 1 katori', 'रायता, 1 कटोरी', 200],
    ['pickle', '🥒', 'Pickle (achar), 1 tbsp', 'अचार, 1 चम्मच', 350],
    ['papad', '🍘', 'Papad, 1 piece', 'पापड़, 1', 250],
    ['namkeen', '🥜', 'Namkeen / bhujia, 30 g', 'नमकीन / भुजिया, 30 g', 300],
    ['chips', '🥔', 'Chips, small packet', 'चिप्स, छोटा पैकेट', 180],
    ['noodles', '🍜', 'Instant noodles, 1 pack', 'इंस्टेंट नूडल्स, 1 पैक', 1200],
    ['soup', '🥫', 'Packet soup, 1 cup', 'पैकेट सूप, 1 कप', 900],
    ['samosa', '🥟', 'Samosa, 1 piece', 'समोसा, 1', 400],
    ['pizza', '🍕', 'Pizza, 1 slice', 'पिज़्ज़ा, 1 स्लाइस', 600],
    ['bread', '🍞', 'Bread, 2 slices', 'ब्रेड, 2 स्लाइस', 300],
    ['cheese', '🧀', 'Cheese slice, 1', 'चीज़ स्लाइस, 1', 250],
    ['ketchup', '🍅', 'Ketchup / sauce, 1 tbsp', 'केचप / सॉस, 1 चम्मच', 160],
    ['restdal', '🍛', 'Restaurant curry, 1 bowl', 'रेस्टोरेंट की सब्ज़ी / करी, 1 कटोरी', 700],
    ['chaas', '🥛', 'Salted chaas, 1 glass', 'नमकीन छाछ, 1 गिलास', 250]
  ];
  var salt = store('vw-salt') || {}, hbp = !!store('vw-salt-hbp');
  var bpLog = store('vw-bp-log') || [];
  function bpCat(s, d) {
    if (s >= 180 || d >= 120) return ['crisis', 'Very high: see a doctor now', 'बहुत ज़्यादा: तुरंत डॉक्टर को दिखाएं'];
    if (s >= 140 || d >= 90) return ['s2', 'High (stage 2)', 'हाई (स्टेज 2)'];
    if (s >= 130 || d >= 80) return ['s1', 'High (stage 1)', 'हाई (स्टेज 1)'];
    if (s >= 120) return ['elev', 'Elevated', 'थोड़ा बढ़ा हुआ'];
    return ['ok', 'Normal', 'सामान्य'];
  }
  function renderSalt() {
    var root = $('#saltRoot'); if (!root) return;
    root.innerHTML =
      '<div class="st-cols st-cols-tool"><section class="st-card"><div class="st-card-h row"><div><h2>' + bi('What did you eat today?', 'आज आपने क्या खाया?') + '</h2><p>' + bi('Tap + for each serving. Hidden salt is in pickles, papad, snacks and packets.', 'हर सर्विंग के लिए + दबाएं। अचार, पापड़, स्नैक्स और पैकेट वाले खाने में नमक छिपा होता है।') + '</p></div><button class="st-btn sm" type="button" id="saltReset">' + bi('Reset', 'रीसेट') + '</button></div>' +
      '<label class="tl-check"><input type="checkbox" id="saltHbp"> ' + bi('I have high BP / heart or kidney condition (use the stricter limit)', 'मुझे हाई BP / हृदय या किडनी की समस्या है (सख्त सीमा लें)') + '</label>' +
      '<div class="tl-grid" id="saltList"></div></section>' +
      '<section class="st-card tl-sticky" id="saltOut" aria-live="polite"></section></div>' +
      '<section class="st-card tl-bp"><div class="st-card-h row"><div><h2>' + bi('My BP log', 'मेरा BP लॉग') + '</h2><p>' + bi('Saved only in this browser. Measure seated, after 5 minutes of rest.', 'सिर्फ़ इसी ब्राउज़र में सेव होता है। 5 मिनट आराम के बाद बैठकर नापें।') + '</p></div><button class="st-btn sm" type="button" id="bpClear">' + bi('Clear all', 'सब हटाएं') + '</button></div>' +
      '<form class="tl-bpform" id="bpForm" novalidate><label class="st-f"><span>' + bi('Upper (SYS)', 'ऊपर (SYS)') + '</span><input name="s" type="number" inputmode="numeric" min="70" max="250" placeholder="120"></label>' +
      '<label class="st-f"><span>' + bi('Lower (DIA)', 'नीचे (DIA)') + '</span><input name="d" type="number" inputmode="numeric" min="40" max="150" placeholder="80"></label>' +
      '<label class="st-f"><span>' + bi('Pulse', 'नब्ज़') + '</span><input name="p" type="number" inputmode="numeric" min="30" max="220" placeholder="72"></label>' +
      '<label class="st-f"><span>' + bi('When', 'कब') + '</span><select name="t"><option value="am">' + '🌅 Morning / सुबह' + '</option><option value="pm">' + '🌇 Evening / शाम' + '</option></select></label>' +
      '<button class="st-btn primary" type="submit">' + bi('Add reading', 'रीडिंग जोड़ें') + '</button></form><p class="st-msg" id="bpMsg" role="status"></p>' +
      '<div id="bpOut"></div></section>';
    $('#saltHbp').checked = hbp;
    $('#saltList').innerHTML = SALTS.map(function (d) {
      return '<div class="tl-item" data-id="' + d[0] + '"><span class="tl-emo" aria-hidden="true">' + d[1] + '</span><div class="tl-name"><b>' + bi(esc(d[2]), esc(d[3])) + '</b><small>' + d[4] + ' mg ' + bi('sodium', 'सोडियम') + '</small></div>' +
        '<div class="tl-step"><button type="button" data-d="-1" aria-label="Less">−</button><output>0</output><button type="button" data-d="1" aria-label="More">+</button></div></div>';
    }).join('');
    $('#saltList').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-d]'); if (!b) return;
      var id = b.closest('.tl-item').dataset.id; salt[id] = Math.max(0, Math.min(9, (salt[id] || 0) + +b.dataset.d)); store('vw-salt', salt); drawSalt();
    });
    $('#saltReset').addEventListener('click', function () { salt = {}; store('vw-salt', salt); drawSalt(); });
    $('#saltHbp').addEventListener('change', function (e) { hbp = e.target.checked; store('vw-salt-hbp', hbp); drawSalt(); });
    $('#bpForm').addEventListener('submit', function (e) {
      e.preventDefault(); var f = e.target, s = +f.s.value, d = +f.d.value, msg = $('#bpMsg');
      if (!(s >= 70 && s <= 250 && d >= 40 && d <= 150 && s > d)) { msg.textContent = (document.documentElement.dataset.lang === 'hi') ? 'कृपया सही SYS और DIA भरें (SYS, DIA से बड़ा हो)।' : 'Please enter valid upper and lower numbers (upper must be bigger).'; return; }
      msg.textContent = ''; bpLog.push({ t: Date.now(), s: s, d: d, p: +f.p.value || null, w: f.t.value }); bpLog = bpLog.slice(-60); store('vw-bp-log', bpLog);
      f.s.value = f.d.value = f.p.value = ''; drawBP();
    });
    $('#bpClear').addEventListener('click', function () { if (bpLog.length && confirm(document.documentElement.dataset.lang === 'hi' ? 'सभी रीडिंग हटाएं?' : 'Delete all readings?')) { bpLog = []; store('vw-bp-log', bpLog); drawBP(); } });
    $('#bpOut').addEventListener('click', function (e) { var b = e.target.closest('button[data-del]'); if (b) { bpLog.splice(+b.dataset.del, 1); store('vw-bp-log', bpLog); drawBP(); } });
    drawSalt(); drawBP();
  }
  function drawSalt() {
    var mg = 0, parts = [];
    SALTS.forEach(function (d) { var n = salt[d[0]] || 0, it = $('#saltList .tl-item[data-id="' + d[0] + '"]'); if (it) { it.querySelector('output').textContent = n; it.classList.toggle('on', n > 0); } if (n) { mg += n * d[4]; parts.push([d, n * d[4]]); } });
    var limit = hbp ? 1500 : 2000, saltG = mg * 2.5 / 1000, pct = Math.min(100, mg / (limit * 1.5) * 100), tone = mg <= limit * .75 ? 'good' : mg <= limit ? 'warn' : 'alert';
    parts.sort(function (a, b) { return b[1] - a[1]; });
    var bars = parts.slice(0, 4).map(function (p) { return '<div class="tl-bar"><span>' + p[0][1] + ' ' + bi(esc(p[0][2].split(',')[0]), esc(p[0][3].split(',')[0])) + '</span><i style="width:' + Math.round(p[1] / mg * 100) + '%"></i><em>' + p[1] + ' mg</em></div>'; }).join('');
    var vEn = mg === 0 ? 'Add what you ate to see your salt for the day.' : tone === 'good' ? 'Nicely low. Your day is within the limit.' : tone === 'warn' ? 'Close to the limit. Skip the pickle or papad.' : 'Over the limit. Cut packet foods and extra salt tomorrow.';
    var vHi = mg === 0 ? 'दिन का नमक देखने के लिए अपना खाना जोड़ें।' : tone === 'good' ? 'बहुत अच्छा। आपका दिन सीमा के अंदर है।' : tone === 'warn' ? 'सीमा के पास हैं। अचार या पापड़ छोड़ दें।' : 'सीमा से ज़्यादा। कल पैकेट वाला खाना और ऊपर से नमक कम करें।';
    var cut = Math.max(0, mg - limit), bpDrop = cut ? '<div class="tl-tip">💡 ' + bi('In studies, cutting about 2.5 g of salt a day lowers the upper BP number by roughly 2 to 5 points on average. Your personal change may differ.', 'अध्ययनों में रोज़ लगभग 2.5 g नमक कम करने से ऊपर वाला BP औसतन 2 से 5 अंक घटता है। आपके लिए यह अलग हो सकता है।') + '</div>' : '';
    $('#saltOut').innerHTML = '<div class="tl-big ' + tone + '"><b>' + mg + '</b><span>mg ' + bi('sodium', 'सोडियम') + '</span></div>' +
      '<div class="tl-meter"><i class="' + tone + '" style="width:' + pct + '%"></i><u style="left:' + (limit / (limit * 1.5) * 100) + '%"></u></div>' +
      '<div class="tl-scale"><span>0</span><span>' + bi('Limit', 'सीमा') + ' ' + limit + ' mg</span><span>' + Math.round(limit * 1.5) + '+</span></div>' +
      '<div class="tl-kpis"><div><b>' + num(saltG) + ' g</b><small>' + bi('salt equivalent', 'नमक के बराबर') + '</small></div><div><b>' + num(saltG / 6) + '</b><small>' + bi('teaspoons', 'चम्मच') + '</small></div><div><b>' + (mg ? Math.round(mg / limit * 100) : 0) + '%</b><small>' + bi('of daily limit', 'दैनिक सीमा का') + '</small></div></div>' +
      (bars ? '<h3 class="tl-h3">' + bi('Biggest sources', 'सबसे बड़े स्रोत') + '</h3>' + bars : '') +
      '<p class="tl-verdict ' + tone + '">' + bi(vEn, vHi) + '</p>' + bpDrop +
      '<p class="tl-note">' + bi('WHO limit: under 5 g salt (2000 mg sodium) a day. People with high BP are often advised about 1500 mg. Salt (g) = sodium (mg) × 2.5 ÷ 1000.', 'WHO सीमा: रोज़ 5 g से कम नमक (2000 mg सोडियम)। हाई BP वालों को अक्सर लगभग 1500 mg की सलाह दी जाती है। नमक (g) = सोडियम (mg) × 2.5 ÷ 1000।') + '</p>';
  }
  function drawBP() {
    var out = $('#bpOut'), isHi = document.documentElement.dataset.lang === 'hi';
    if (!bpLog.length) { out.innerHTML = '<p class="tl-empty-line">' + bi('No readings yet. Add your first one above.', 'अभी कोई रीडिंग नहीं। ऊपर पहली रीडिंग जोड़ें।') + '</p>'; return; }
    var last7 = bpLog.slice(-7), avgS = Math.round(last7.reduce(function (a, r) { return a + r.s; }, 0) / last7.length), avgD = Math.round(last7.reduce(function (a, r) { return a + r.d; }, 0) / last7.length), c = bpCat(avgS, avgD);
    var w = 560, h = 190, padL = 30, padB = 20, n = bpLog.length, xs = function (i) { return padL + (n === 1 ? (w - padL) / 2 : i * (w - padL - 10) / (n - 1)); }, lo = 40, hi = 200, ys = function (v) { return 10 + (hi - v) / (hi - lo) * (h - 10 - padB); };
    var ps = bpLog.map(function (r, i) { return xs(i) + ',' + ys(r.s); }).join(' '), pd = bpLog.map(function (r, i) { return xs(i) + ',' + ys(r.d); }).join(' ');
    var svg = '<svg viewBox="0 0 ' + w + ' ' + h + '" class="tl-chart" role="img" aria-label="BP chart"><rect x="' + padL + '" y="' + ys(140) + '" width="' + (w - padL) + '" height="' + (ys(120) - ys(140)) + '" class="z-warn"/><rect x="' + padL + '" y="' + ys(80) + '" width="' + (w - padL) + '" height="' + (ys(60) - ys(80)) + '" class="z-ok"/>' +
      [200, 160, 120, 80, 40].map(function (v) { return '<text x="2" y="' + (ys(v) + 4) + '">' + v + '</text><line x1="' + padL + '" x2="' + w + '" y1="' + ys(v) + '" y2="' + ys(v) + '"/>'; }).join('') +
      '<polyline points="' + ps + '" class="l-s"/><polyline points="' + pd + '" class="l-d"/>' +
      bpLog.map(function (r, i) { return '<circle cx="' + xs(i) + '" cy="' + ys(r.s) + '" r="3.5" class="p-s"/><circle cx="' + xs(i) + '" cy="' + ys(r.d) + '" r="3.5" class="p-d"/>'; }).join('') + '</svg>';
    var rows = bpLog.slice().reverse().slice(0, 10).map(function (r, k) {
      var i = bpLog.length - 1 - k, cat = bpCat(r.s, r.d), dt = new Date(r.t);
      return '<div class="tl-bprow"><span>' + dt.toLocaleDateString(isHi ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short' }) + ' ' + (r.w === 'pm' ? '🌇' : '🌅') + '</span><b>' + r.s + '/' + r.d + '</b><span>' + (r.p ? '♥ ' + r.p : '') + '</span><em class="c-' + cat[0] + '">' + bi(cat[1], cat[2]) + '</em><button type="button" data-del="' + i + '" aria-label="Delete">×</button></div>';
    }).join('');
    out.innerHTML = '<div class="tl-bpsum"><div><small>' + bi('Average of last ' + last7.length, 'पिछली ' + last7.length + ' का औसत') + '</small><b>' + avgS + '/' + avgD + '</b></div><em class="c-' + c[0] + '">' + bi(c[1], c[2]) + '</em></div>' + svg +
      '<div class="tl-legend"><span><i class="ls"></i>' + bi('Upper', 'ऊपर') + '</span><span><i class="ld"></i>' + bi('Lower', 'नीचे') + '</span><span><i class="lz"></i>' + bi('Target zone', 'लक्ष्य क्षेत्र') + '</span></div>' + rows +
      '<p class="tl-note">' + bi('Normal is below 120/80. Readings of 130/80 or more on several days are worth a doctor visit. 180/120 or more with chest pain, severe headache or breathlessness is an emergency.', 'सामान्य BP 120/80 से कम है। कई दिन 130/80 या ज़्यादा आए तो डॉक्टर को दिखाएं। 180/120 या ज़्यादा के साथ सीने में दर्द, तेज़ सिरदर्द या सांस फूलना आपातकाल है।') + '</p>';
  }

  /* =============================== 3. WORKOUT CALORIE BURN =============================== */
  // [id, group, emoji, en, hi, MET, seconds per rep (0 = timed), unit]
  var EX = [
    ['pushup', 'body', '💪', 'Push-ups', 'पुश-अप्स', 8, 3, 'reps'], ['squat', 'body', '🦵', 'Squats', 'स्क्वाट्स', 5, 3, 'reps'], ['lunge', 'body', '🚶', 'Lunges (each leg counts)', 'लंजेस (हर पैर गिनें)', 4, 3.5, 'reps'],
    ['crunch', 'body', '🧘', 'Crunches / sit-ups', 'क्रंचेस / सिट-अप्स', 3.8, 3, 'reps'], ['plank', 'body', '🧱', 'Plank', 'प्लैंक', 3.8, 0, 'min'], ['burpee', 'body', '🔥', 'Burpees', 'बर्पीज़', 10, 4, 'reps'],
    ['jj', 'body', '🤸', 'Jumping jacks', 'जंपिंग जैक्स', 8, 1.2, 'reps'], ['mc', 'body', '🧗', 'Mountain climbers (each leg counts)', 'माउंटेन क्लाइंबर्स (हर पैर गिनें)', 8, 1, 'reps'], ['bridge', 'body', '🌉', 'Glute bridges', 'ग्लूट ब्रिज', 3.5, 3, 'reps'],
    ['pullup', 'body', '🏋️', 'Pull-ups / chin-ups', 'पुल-अप्स / चिन-अप्स', 8, 4, 'reps'], ['dips', 'body', '🪑', 'Chair dips', 'चेयर डिप्स', 3.8, 3, 'reps'], ['legraise', 'body', '🦿', 'Leg raises', 'लेग रेज़ेज़', 3.8, 3, 'reps'],
    ['wallsit', 'body', '🧱', 'Wall sit', 'वॉल सिट', 3.5, 0, 'min'], ['highknee', 'body', '🏃', 'High knees', 'हाई नीज़', 8, 0, 'min'],
    ['press', 'weights', '🏋️', 'Dumbbell shoulder press', 'डंबल शोल्डर प्रेस', 4.5, 4, 'reps'], ['curl', 'weights', '💪', 'Biceps curls', 'बाइसेप्स कर्ल', 3.5, 4, 'reps'], ['lat', 'weights', '🕊️', 'Lateral raises', 'लेटरल रेज़ेज़', 3.5, 3.5, 'reps'],
    ['tri', 'weights', '🦾', 'Triceps extensions', 'ट्राइसेप्स एक्सटेंशन', 3.5, 4, 'reps'], ['row', 'weights', '🚣', 'Bent-over rows', 'बेंट-ओवर रो', 5, 4, 'reps'], ['dead', 'weights', '🏗️', 'Deadlifts', 'डेडलिफ्ट', 6, 4, 'reps'], ['kb', 'weights', '🔔', 'Kettlebell swings', 'केटलबेल स्विंग', 9.8, 2.5, 'reps'],
    ['walk', 'cardio', '🚶', 'Brisk walking', 'तेज़ चलना', 4.3, 0, 'min'], ['jog', 'cardio', '🏃', 'Jogging', 'जॉगिंग', 7, 0, 'min'], ['run', 'cardio', '💨', 'Running (10 km/h)', 'दौड़ना (10 km/h)', 9.8, 0, 'min'], ['cycle', 'cardio', '🚴', 'Cycling (moderate)', 'साइकिलिंग (मध्यम)', 8, 0, 'min'],
    ['swim', 'cardio', '🏊', 'Swimming', 'तैराकी', 6, 0, 'min'], ['rope', 'cardio', '🪢', 'Skipping rope', 'रस्सी कूदना', 11, 0, 'min'], ['stairs', 'cardio', '🪜', 'Climbing stairs', 'सीढ़ियां चढ़ना', 8.8, 0, 'min'], ['dance', 'cardio', '💃', 'Dance / Zumba', 'डांस / ज़ुम्बा', 5.5, 0, 'min'], ['badm', 'cardio', '🏸', 'Badminton', 'बैडमिंटन', 5.5, 0, 'min'], ['foot', 'cardio', '⚽', 'Football', 'फुटबॉल', 7, 0, 'min'],
    ['sn', 'yoga', '🌞', 'Surya Namaskar (1 round)', 'सूर्य नमस्कार (1 राउंड)', 3.3, 60, 'rounds'], ['hatha', 'yoga', '🧘', 'Hatha yoga', 'हठ योग', 2.5, 0, 'min'], ['power', 'yoga', '🔥', 'Power yoga', 'पावर योग', 4, 0, 'min'], ['stretch', 'yoga', '🤲', 'Stretching', 'स्ट्रेचिंग', 2.3, 0, 'min'],
    ['house', 'daily', '🧹', 'Housework (sweeping, mopping)', 'घर का काम (झाड़ू, पोछा)', 3.3, 0, 'min'], ['garden', 'daily', '🌱', 'Gardening', 'बागवानी', 3.8, 0, 'min']
  ];
  var GROUPS = [['all', 'All', 'सभी'], ['body', 'Bodyweight', 'बॉडीवेट'], ['weights', 'Weights', 'वेट्स'], ['cardio', 'Cardio & sports', 'कार्डियो और खेल'], ['yoga', 'Yoga', 'योग'], ['daily', 'Daily life', 'रोज़ का काम']];
  var EQUIV = [['🫓', 'roti', 'रोटी', 85], ['🍌', 'banana', 'केला', 105], ['☕', 'cup of sweet chai', 'कप मीठी चाय', 90], ['🥟', 'samosa', 'समोसा', 260]];
  var burn = { w: +store('vw-burn-w') || 70, g: 'all', id: 'pushup', list: store('vw-burn-list') || [] };
  function exById(id) { return EX.filter(function (e) { return e[0] === id; })[0]; }
  function kcal(e, w, amt) { var mins = e[6] ? amt * e[6] / 60 : amt; return { k: e[5] * 3.5 * w / 200 * mins, m: mins }; }

  function renderBurn() {
    var root = $('#burnRoot'); if (!root) return;
    root.innerHTML = '<div class="st-cols st-cols-tool"><section class="st-card"><div class="st-card-h"><h2>' + bi('Build your workout', 'अपना वर्कआउट बनाएं') + '</h2><p>' + bi('Pick an exercise, enter reps or minutes, and see the calories. Add several to get a total.', 'एक्सरसाइज़ चुनें, रेप्स या मिनट भरें और कैलोरी देखें। कई जोड़कर कुल देखें।') + '</p></div>' +
      '<label class="st-f"><span>' + bi('Your weight (kg)', 'आपका वजन (kg)') + '</span><input id="bnW" type="number" inputmode="decimal" min="25" max="250" step="0.5" value="' + burn.w + '"></label>' +
      '<div class="st-chips" id="bnGroups"></div><div class="tl-exlist" id="bnEx"></div>' +
      '<div class="tl-bnrow" id="bnInputs"></div><div class="tl-live" id="bnLive" aria-live="polite"></div>' +
      '<button class="st-btn primary lg block" type="button" id="bnAdd">' + bi('Add to my workout', 'मेरे वर्कआउट में जोड़ें') + '</button></section>' +
      '<section class="st-card tl-sticky" id="bnOut" aria-live="polite"></section></div>' +
      '<section class="st-card"><div class="st-card-h"><h2>' + bi('Quick reference', 'त्वरित तालिका') + '</h2><p id="bnRefNote"></p></div><div class="st-table-wrap"><table class="st-table" id="bnTable"></table></div></section>';
    $('#bnGroups').innerHTML = GROUPS.map(function (g) { return '<button type="button" class="st-chip' + (g[0] === burn.g ? ' on' : '') + '" data-g="' + g[0] + '">' + bi(g[1], g[2]) + '</button>'; }).join('');
    $('#bnGroups').addEventListener('click', function (e) { var b = e.target.closest('[data-g]'); if (b) { burn.g = b.dataset.g; renderBurn(); } });
    $('#bnEx').innerHTML = EX.filter(function (e) { return burn.g === 'all' || e[1] === burn.g; }).map(function (e) { return '<button type="button" class="tl-ex' + (e[0] === burn.id ? ' on' : '') + '" data-id="' + e[0] + '"><i>' + e[2] + '</i>' + bi(esc(e[3]), esc(e[4])) + '</button>'; }).join('');
    $('#bnEx').addEventListener('click', function (ev) { var b = ev.target.closest('[data-id]'); if (!b) return; burn.id = b.dataset.id; $$('.tl-ex').forEach(function (x) { x.classList.toggle('on', x === b); }); drawInputs(); });
    $('#bnW').addEventListener('input', function (e) { var v = +e.target.value; if (v >= 25 && v <= 250) { burn.w = v; store('vw-burn-w', v); drawInputs(true); drawList(); drawTable(); } });
    $('#bnAdd').addEventListener('click', function () {
      var e = exById(burn.id), a = +$('#bnAmt').value, s = e[6] ? Math.max(1, +$('#bnSets').value || 1) : 1; if (!(a > 0)) return;
      burn.list.push({ id: burn.id, a: a, s: s }); store('vw-burn-list', burn.list); drawList();
    });
    $('#bnOut').addEventListener('click', function (ev) { var b = ev.target.closest('[data-rm]'); if (b) { burn.list.splice(+b.dataset.rm, 1); store('vw-burn-list', burn.list); drawList(); } if (ev.target.closest('#bnClr')) { burn.list = []; store('vw-burn-list', burn.list); drawList(); } });
    drawInputs(); drawList(); drawTable();
  }
  function $$(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
  function drawInputs(keep) {
    var e = exById(burn.id), box = $('#bnInputs'); if (!e) return;
    if (!keep || !$('#bnAmt')) {
      var unitHi = { reps: 'रेप्स', min: 'मिनट', rounds: 'राउंड' }[e[7]];
      box.innerHTML = '<label class="st-f"><span>' + bi({ reps: 'Reps per set', min: 'Minutes', rounds: 'Rounds per set' }[e[7]], { reps: 'हर सेट में रेप्स', min: 'मिनट', rounds: 'हर सेट में राउंड' }[e[7]]) + '</span><input id="bnAmt" type="number" inputmode="numeric" min="1" max="999" value="' + (e[7] === 'min' ? 10 : e[7] === 'rounds' ? 5 : 20) + '"></label>' +
        (e[6] ? '<label class="st-f"><span>' + bi('Sets', 'सेट्स') + '</span><input id="bnSets" type="number" inputmode="numeric" min="1" max="20" value="1"></label>' : '');
      box.querySelectorAll('input').forEach(function (i) { i.addEventListener('input', drawInputs.bind(null, true)); });
    }
    var a = +$('#bnAmt').value || 0, s = e[6] ? (+$('#bnSets').value || 1) : 1, r = kcal(e, burn.w, a * s);
    var unit = { reps: ['reps', 'रेप्स'], min: ['min', 'मिनट'], rounds: ['rounds', 'राउंड'] }[e[7]];
    $('#bnLive').innerHTML = '<span class="tl-emo">' + e[2] + '</span><div><b>' + bi(esc(e[3]), esc(e[4])) + '</b><small>' + (s > 1 ? s + ' × ' : '') + a + ' ' + bi(unit[0], unit[1]) + ' · ' + bi('about', 'लगभग') + ' ' + num(r.m) + ' ' + bi('min', 'मिनट') + '</small></div><strong>' + Math.round(r.k) + ' kcal</strong>';
  }
  function drawList() {
    var tk = 0, tm = 0, rows = burn.list.map(function (x, i) {
      var e = exById(x.id), r = kcal(e, burn.w, x.a * x.s); tk += r.k; tm += r.m;
      return '<div class="tl-wrow"><i>' + e[2] + '</i><div><b>' + bi(esc(e[3]), esc(e[4])) + '</b><small>' + (x.s > 1 ? x.s + ' × ' : '') + x.a + ' ' + bi(e[7], { reps: 'रेप्स', min: 'मिनट', rounds: 'राउंड' }[e[7]]) + '</small></div><strong>' + Math.round(r.k) + '</strong><button type="button" data-rm="' + i + '" aria-label="Remove">×</button></div>';
    }).join('');
    var eq = EQUIV.map(function (q) { var n = tk / q[3]; return '<div><i>' + q[0] + '</i><b>' + num(n) + '</b><small>' + bi(q[1], q[2]) + '</small></div>'; }).join('');
    $('#bnOut').innerHTML = '<div class="tl-big good"><b>' + Math.round(tk) + '</b><span>kcal ' + bi('burned', 'बर्न') + '</span></div>' +
      '<p class="tl-cap">' + (burn.list.length ? Math.round(tm) + ' ' + bi('min of exercise', 'मिनट की एक्सरसाइज़') : bi('Add exercises to build your total.', 'कुल देखने के लिए एक्सरसाइज़ जोड़ें।')) + '</p>' +
      (rows ? '<div class="tl-wlist">' + rows + '</div><button class="st-btn sm" type="button" id="bnClr">' + bi('Clear workout', 'वर्कआउट साफ़ करें') + '</button>' : '<div class="tl-cubes"><span class="tl-empty">🏋️</span></div>') +
      (tk ? '<h3 class="tl-h3">' + bi('That equals about', 'यह लगभग बराबर है') + '</h3><div class="tl-equiv">' + eq + '</div>' : '') +
      '<p class="tl-note">' + bi('Calories = MET × 3.5 × weight (kg) ÷ 200 × minutes. Reps are converted to time using a typical pace. Real burn varies with intensity, fitness and rest between sets.', 'कैलोरी = MET × 3.5 × वजन (kg) ÷ 200 × मिनट। रेप्स को सामान्य गति से समय में बदला गया है। असली बर्न तीव्रता, फिटनेस और सेट के बीच आराम से बदलता है।') + '</p>';
  }
  function drawTable() {
    var head = '<thead><tr><th>' + bi('Exercise', 'एक्सरसाइज़') + '</th><th>MET</th><th>' + bi('Amount', 'मात्रा') + '</th><th>kcal</th></tr></thead>';
    $('#bnRefNote').innerHTML = bi('For ' + burn.w + ' kg. Rep-based exercises show 20 reps (Surya Namaskar 5 rounds); the rest show 10 minutes.', burn.w + ' kg के लिए। रेप वाली एक्सरसाइज़ में 20 रेप्स (सूर्य नमस्कार 5 राउंड); बाकी में 10 मिनट।');
    $('#bnTable').innerHTML = head + '<tbody>' + EX.map(function (e) { var a = e[6] ? (e[7] === 'rounds' ? 5 : 20) : 10, r = kcal(e, burn.w, a); return '<tr><td>' + e[2] + ' ' + bi(esc(e[3]), esc(e[4])) + '</td><td>' + e[5] + '</td><td>' + a + ' ' + bi(e[7], { reps: 'रेप्स', min: 'मिनट', rounds: 'राउंड' }[e[7]]) + '</td><td><b>' + Math.round(r.k) + '</b></td></tr>'; }).join('') + '</tbody>';
  }

  function init() { renderSugar(); renderSalt(); renderBurn(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  document.addEventListener('vw-langchange', function () { drawBP(); });
})();
