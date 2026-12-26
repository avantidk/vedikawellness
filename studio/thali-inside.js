/* Wellness Studio, Thali Calculator: "What's inside your thali". Everything on the plate, taken apart into water, carbs,
   fibre, protein, fat and alcohol, each shown at its true share of the weight in one clear jar. Runs in the browser. */
(function () {
  'use strict';
  var VW = window.VWStudio, root = document.getElementById('insideThali'); if (!VW || !root) return;
  function bi(en, hi) { return '<span class="en">' + en + '</span><span class="hi" lang="hi">' + hi + '</span>'; }
  function r1(x) { return Math.round(x * 10) / 10; }
  function g(x) { return (x >= 10 ? Math.round(x) : r1(x)) + ' g'; }
  /* weight as served in grams, for foods whose serving text does not give it (typical home portions) */
  var W = { 'soya-chunks': 170, 'idli-sambar': 260, 'boiled-eggs': 100, 'chole-bhature': 330, 'chia-seeds': 15, 'cold-drink': 311 };
  /* alcohol in grams (typical strength: beer 5%, whisky 42.8%, wine 12%) */
  var ALC = { 'beer-pint': 13, 'whisky-peg': 20, 'wine-glass': 14 };
  function weight(f) { if (W[f.id]) return W[f.id]; var m = f.s.match(/(\d+(?:\.\d+)?)\s*(?:g|ml)\b/); return m ? +m[1] : 0; }
  /* bottom to top in the jar. day: a day's need or limit for an adult, 2,000 kcal */
  var N = [
    { k: 'fibre', c: '#b9772c', n: ['Fibre', 'फाइबर'], day: 30, goal: 1, w: ['The part of plants your body does not digest. In the peel, dal, sabji and whole grain.', 'पौधों का वह हिस्सा जो शरीर पचाता नहीं। छिलके, दाल, सब्ज़ी और साबुत अनाज में।'] },
    { k: 'carb', c: '#ecd9ae', n: ['Carbs (starch and sugar)', 'कार्ब (स्टार्च और चीनी)'], s: ['Carbs', 'कार्ब'], day: 270, info: 'starch', w: ['From roti, rice, poha, potato and anything sweet. The body turns all of it into glucose.', 'रोटी, चावल, पोहा, आलू और हर मीठी चीज़ से। शरीर इसे ग्लूकोज़ में बदलता है।'] },
    { k: 'protein', c: '#e08a5b', n: ['Protein', 'प्रोटीन'], day: 50, goal: 1, w: ['From dal, paneer, curd, soya, eggs and sprouts.', 'दाल, पनीर, दही, सोया, अंडे और स्प्राउट्स से।'] },
    { k: 'fat', c: '#ffcf33', n: ['Fat', 'वसा'], day: 67, w: ['Oil and ghee used in cooking, plus the fat in milk, paneer, nuts and seeds.', 'पकाने का तेल और घी, साथ में दूध, पनीर, मेवे और बीजों की वसा।'] },
    { k: 'alcohol', c: '#c084d8', n: ['Alcohol', 'अल्कोहल'], w: ['From the drink beside your thali.', 'थाली के साथ रखे पेय से।'] },
    { k: 'water', c: '#a9d8f0', n: ['Water', 'पानी'], w: ['The water inside cooked food and drinks. Cooked rice is about two thirds water, and dal and sabji even more.', 'पके खाने और पेय के अंदर का पानी। पके चावल में लगभग दो-तिहाई पानी होता है, दाल और सब्ज़ी में और ज़्यादा।'] }
  ];
  var by = {}; N.forEach(function (n) { by[n.k] = n; });
  /* one serving of a food split into parts; carbs in the food table include the fibre */
  function parts(f) {
    var al = ALC[f.id] || 0, dry = f.p + f.cb + f.f + al, w = Math.max(weight(f), dry);
    return { fibre: f.fi, carb: Math.max(0, f.cb - f.fi), protein: f.p, fat: f.f, alcohol: al, water: Math.max(0, w - dry), all: w };
  }
  var tot = {}, items = [], pick = 'protein';
  function sum() {
    items = window.VWPlate || []; tot = { fibre: 0, carb: 0, protein: 0, fat: 0, alcohol: 0, water: 0, all: 0, kcal: 0 };
    items.forEach(function (x) { var p = parts(x.f); Object.keys(p).forEach(function (k) { tot[k] += p[k] * x.q; }); tot.kcal += x.f.k * x.q; });
  }
  var TOP = 62, BASE = 300, JAR = 'M30 40 H110 V50 C122 54 128 62 128 74 V282 C128 296 118 304 104 304 H36 C22 304 12 296 12 282 V74 C12 62 18 54 30 50 Z';
  function jar(L) {
    var s = '<svg class="ti-svg" viewBox="-30 20 196 292" role="img" aria-label="Your thali in a clear jar, split into its parts"><defs><clipPath id="tiC"><path d="' + JAR + '"/></clipPath><linearGradient id="tiG" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".15" stop-color="#fff" stop-opacity=".55"/><stop offset=".28" stop-color="#fff" stop-opacity="0"/><stop offset=".9" stop-color="#fff" stop-opacity=".2"/></linearGradient>' +
      '<filter id="tiN" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="5" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 .4  0 0 0 0 .25  0 0 0 0 .1  0 0 0 -2 1.15" result="p"/><feComposite in="p" in2="SourceGraphic" operator="in" result="q"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="q"/></feMerge></filter></defs>' +
      '<rect x="26" y="24" width="88" height="18" rx="5" fill="#b9c4c1"/><path d="M30 30h80M30 36h80" stroke="#96a4a0"/><g clip-path="url(#tiC)"><rect x="0" y="40" width="140" height="270" fill="#fff" opacity=".5"/>';
    L.forEach(function (l) { s += '<rect x="0" y="' + r1(l.y) + '" width="140" height="' + r1(l.h + (l.y + l.h >= BASE - .1 ? 8 : .6)) + '" fill="' + l.n.c + '"' + (l.n.k === 'water' ? ' opacity=".75"' : l.n.k === 'fat' || l.n.k === 'alcohol' ? '' : ' filter="url(#tiN)"') + '/><path d="M0 ' + r1(l.y) + 'H140" stroke="#fff" stroke-width="1.2" opacity=".8"/>'; });
    s += '</g><path d="' + JAR + '" fill="url(#tiG)" stroke="#9fb3bf" stroke-width="2"/>';
    L.forEach(function (l) { s += '<path d="M128 ' + r1(l.y + l.h / 2) + 'H134L150 ' + r1(l.ty) + 'H164" fill="none" stroke="#7b8f9b" stroke-width=".8"/><circle cx="128" cy="' + r1(l.y + l.h / 2) + '" r="1.8" fill="' + l.n.c + '" stroke="#55687a" stroke-width=".6"/>'; });
    s += '<path d="M2 ' + TOP + 'V' + BASE + '" stroke="#8aa0ad" stroke-width=".8"/>';
    [0, .5, 1].forEach(function (f) { var y = BASE - f * (BASE - TOP); s += '<path d="M-2 ' + y + 'H5" stroke="#8aa0ad" stroke-width=".8"/><text x="-4" y="' + (y + 3) + '" text-anchor="end" class="in-sc">' + Math.round(tot.all * f) + ' g</text>'; });
    return s + '</svg>';
  }
  /* true share of the height, but never thinner than 3 units so every part can be seen */
  function layers() {
    var on = N.filter(function (n) { return tot[n.k] > .05; }), H = BASE - TOP, MIN = 3, y = BASE;
    var small = on.filter(function (n) { return tot[n.k] / tot.all * H < MIN; }), room = H - MIN * small.length, rest = tot.all - small.reduce(function (a, n) { return a + tot[n.k]; }, 0);
    var L = on.map(function (n) { var h = small.indexOf(n) >= 0 ? MIN : tot[n.k] / rest * room; y -= h; return { n: n, y: y, h: h }; });
    var T = L.slice().sort(function (a, b) { return a.y - b.y; }), GAP = 20; /* labels must not touch */
    T.forEach(function (l, i) { l.ty = Math.max(l.y + l.h / 2, i ? T[i - 1].ty + GAP : 60); });
    for (var q = T.length - 1; q >= 0; q--) { var cap = q === T.length - 1 ? 300 : T[q + 1].ty - GAP; if (T[q].ty > cap) T[q].ty = cap; }
    return L;
  }
  function pc(x) { var v = x / tot.all * 100; return (v < 1 ? '<1' : Math.round(v)) + '%'; }
  function bar(n) {
    var v = tot[n.k] / n.day * 100, t = n.goal ? (v >= 30 ? 'ok' : 'warn') : v > 60 ? 'over' : v > 40 ? 'warn' : 'ok';
    return '<div class="in-u ' + t + '" data-nu="' + n.k + '" tabindex="0" role="button"><span><i class="ti-dot" style="background:' + n.c + '"></i></span><div><p><b>' + bi((n.s || n.n)[0], (n.s || n.n)[1]) + '</b><small>' + g(tot[n.k]) + ' / ' + n.day + ' g</small></p><i><u style="width:' + Math.max(1.5, Math.min(100, v)) + '%"></u></i></div><strong>' + Math.round(v) + '%</strong></div>';
  }
  function from() {
    var L = items.map(function (x) { return { f: x.f, v: parts(x.f)[pick] * x.q }; }).filter(function (x) { return x.v > .05; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 5), mx = L.length ? L[0].v : 1;
    return '<div class="ti-pick">' + N.filter(function (n) { return tot[n.k] > .05; }).map(function (n) { return '<button type="button" class="st-chip' + (n.k === pick ? ' on' : '') + '" data-tipick="' + n.k + '">' + bi((n.s || n.n)[0], (n.s || n.n)[1]) + '</button>'; }).join('') + '</div>' +
      L.map(function (x) { return '<div class="ti-src"><span>' + bi(x.f.n.split('(')[0], x.f.h.split('(')[0]) + '</span><i><u style="width:' + r1(x.v / mx * 100) + '%;background:' + by[pick].c + '"></u></i><b>' + g(x.v) + '</b></div>'; }).join('');
  }
  root.innerHTML = '<div class="st-card-h row"><div><h2>' + bi("What's inside your thali", 'आपकी थाली के अंदर क्या है') + '</h2><p>' + bi('The whole plate taken apart, by weight. Point at or tap a part to learn about it.', 'पूरी थाली, वज़न के हिसाब से अलग की हुई। किसी भी हिस्से पर माउस ले जाएं या टैप करें।') + '</p></div>' + VW.fullBtn() + '</div><div id="tiBody"></div>';
  function paint() {
    sum(); var b = root.querySelector('#tiBody');
    if (!items.length) { b.innerHTML = '<p class="ti-empty">' + bi('Add food to your thali and it will appear here, split into water, carbs, protein, fat and fibre.', 'थाली में भोजन जोड़ें। वह यहां पानी, कार्ब, प्रोटीन, वसा और फाइबर में बंटा दिखेगा।') + '</p>'; return; }
    if (!(tot[pick] > .05)) pick = N.filter(function (n) { return tot[n.k] > .05; })[0].k;
    var L = layers();
    b.innerHTML = '<div class="ti-main"><div class="ti-stage">' + jar(L) + '<div class="ti-tags">' + L.slice().sort(function (a, c) { return a.ty - c.ty; }).map(function (l) {
      var s = l.n.s || l.n.n; return '<div class="ti-tag" data-nu="' + l.n.k + '" tabindex="0" role="button" style="top:' + r1((l.ty - 20) / 292 * 100) + '%"><i style="background:' + l.n.c + '"></i><span><b>' + bi(s[0], s[1]) + '</b> <em>' + (l.n.k === 'water' ? '~' : '') + g(tot[l.n.k]) + ' · ' + pc(tot[l.n.k]) + '</em></span></div>';
    }).join('') + '</div></div><div class="ti-side"><h3>' + bi('Share of one day\'s need', 'एक दिन की ज़रूरत का हिस्सा') + ' <small>(' + Math.round(tot.kcal) + ' kcal)</small></h3>' + ['protein', 'fibre', 'carb', 'fat'].map(function (k) { return bar(by[k]); }).join('') +
      '<h3>' + bi('Which food gives it?', 'यह किस चीज़ से आ रहा है?') + '</h3><div id="tiFrom">' + from() + '</div></div></div>' +
      '<p class="ti-note">' + bi('Day values are for an adult eating about 2,000 kcal: protein 50 g (60 kg person), fibre 30 g, carbs 270 g, fat 67 g. Water is an estimate: the weight of the serving minus everything else in it, so it includes a little salt and minerals.', 'दिन के मान लगभग 2,000 kcal खाने वाले बड़े व्यक्ति के हैं: प्रोटीन 50 g (60 kg पर), फाइबर 30 g, कार्ब 270 g, वसा 67 g। पानी अनुमान है: सर्विंग का वज़न घटा बाकी सब, इसलिए इसमें थोड़ा नमक और खनिज भी शामिल है।') + '</p>';
  }
  root.addEventListener('click', function (e) { var c = e.target.closest('[data-tipick]'); if (c) { pick = c.dataset.tipick; root.querySelector('#tiFrom').innerHTML = from(); } });
  VW.bind(root, '[data-nu]', function (el) {
    var n = by[el.dataset.nu]; return VW.html([n.info || n.k], { name: n.n, what: n.w, amt: (n.k === 'water' ? '~' : '') + g(tot[n.k]), mg: tot[n.k] * 1000, size: ['this thali', 'इस थाली'] });
  });
  VW.full(root);
  document.addEventListener('vw-plate', paint); paint();
})();
