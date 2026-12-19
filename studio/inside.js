/* Wellness Studio: What's Inside. One side the drink as it is sold, the other side the same bottle with every ingredient
   separated out and measured. Runs in the browser; nothing is sent anywhere. */
(function () {
  'use strict';
  function bi(en, hi) { return '<span class="en">' + en + '</span><span class="hi" lang="hi">' + hi + '</span>'; }
  function $(s, r) { return (r || document).querySelector(s); }
  function r1(x) { return Math.round(x * 10) / 10; }
  function fmtG(g) { return g >= 10 ? Math.round(g) + ' g' : g >= 1 ? r1(g) + ' g' : Math.round(g * 1000) + ' mg'; }

  /* Amounts are per 100 ml of the drink. "g" is grams by weight in the drink, "bulk" turns grams into the space the
     ingredient takes up when you pour it out on its own (sugar crystals are lighter than water, pulp is about the same).
     est: the label does not print this amount; we show a typical value and mark it with ~ */
  var P = {
    coke: {
      name: ['Coke', 'कोक'], kind: ['Carbonated soft drink', 'कार्बोनेटेड सॉफ्ट ड्रिंक'], packs: [250, 300, 750], def: 300,
      look: { liquid: '#3a1c10', liquid2: '#5b2a14', label: '#d4202a', labelInk: '#fff', cap: '#c8102e', fizz: true },
      label: 'Carbonated water, sugar, acidity regulator (338), caffeine, natural colour (150d), added flavours (natural flavouring substances)',
      labelHi: 'कार्बोनेटेड पानी, चीनी, अम्लता नियामक (338), कैफ़ीन, प्राकृतिक रंग (150d), मिलाए गए फ्लेवर (प्राकृतिक फ्लेवरिंग पदार्थ)',
      kcal: 42, sugar: 10.6, added: 10.6,
      ing: [
        { k: 'water', c: '#bfe3f5', g: 93.3, bulk: 1, n: ['Water', 'पानी'], w: ['Most of the bottle. Filtered water, made fizzy with gas.', 'बोतल का ज़्यादातर हिस्सा। साफ़ पानी, जिसमें गैस मिलाई जाती है।'] },
        { k: 'sugar', c: '#ffffff', g: 10.6, bulk: 1 / .85, n: ['Sugar', 'चीनी'], w: ['Plain table sugar. All of it is added sugar.', 'सादी चीनी। यह पूरी की पूरी ऊपर से मिलाई गई चीनी है।'] },
        { k: 'co2', c: '#e9f6fb', g: .6, est: 1, gas: 1, n: ['Carbon dioxide gas', 'कार्बन डाइऑक्साइड गैस'], w: ['The fizz. Pressed into the water at the factory.', 'झाग और बुलबुले। फैक्ट्री में पानी में दबाकर भरी जाती है।'] },
        { k: 'acid', c: '#f4d35e', g: .03, est: 1, n: ['Phosphoric acid (338)', 'फॉस्फोरिक एसिड (338)'], w: ['Gives the sharp bite. It is why cola is as acidic as lemon juice.', 'तीखा स्वाद देता है। इसी से कोला नींबू के रस जितना खट्टा (एसिडिक) होता है।'] },
        { k: 'colour', c: '#6b3415', g: .1, est: 1, n: ['Caramel colour (150d)', 'कैरमल रंग (150d)'], w: ['Makes it dark brown. Made by heating sugar with other chemicals.', 'गहरा भूरा रंग देता है। चीनी को दूसरे रसायनों के साथ गर्म करके बनता है।'] },
        { k: 'caff', c: '#b5838d', g: .0087, n: ['Caffeine', 'कैफ़ीन'], w: ['A mild stimulant, the same one in tea and coffee.', 'हल्का उत्तेजक, वही जो चाय और कॉफ़ी में होता है।'] },
        { k: 'flav', c: '#e5989b', g: .01, est: 1, n: ['Flavours', 'फ्लेवर'], w: ['A secret mix of plant extracts and oils in tiny amounts.', 'पौधों के अर्क और तेलों का गुप्त मिश्रण, बहुत थोड़ी मात्रा में।'] }
      ]
    },
    frooti: {
      name: ['Frooti', 'फ्रूटी'], kind: ['Mango drink (not juice)', 'मैंगो ड्रिंक (जूस नहीं)'], packs: [160, 300, 600], def: 300,
      look: { liquid: '#f6a21a', liquid2: '#fbbf3c', label: '#2f9e44', labelInk: '#fff', cap: '#f08c00', fizz: false },
      label: 'Water, sugar, mango pulp (19.5%), acidity regulator (330), antioxidant (300), preservative (211), added flavours',
      labelHi: 'पानी, चीनी, आम का गूदा (19.5%), अम्लता नियामक (330), एंटीऑक्सिडेंट (300), प्रिज़र्वेटिव (211), मिलाए गए फ्लेवर',
      kcal: 65, sugar: 15.5, added: 13.3,
      ing: [
        { k: 'water', c: '#bfe3f5', g: 72.9, bulk: 1, n: ['Water', 'पानी'], w: ['The biggest ingredient, more than the mango.', 'सबसे बड़ा हिस्सा, आम से भी ज़्यादा।'] },
        { k: 'pulp', c: '#f59f00', g: 19.5, bulk: 1 / 1.05, n: ['Mango pulp', 'आम का गूदा'], w: ['The real fruit part: about one fifth of the drink. It also brings about 2 g of natural sugar per 100 ml.', 'असली फल वाला हिस्सा: ड्रिंक का लगभग पांचवां भाग। इसमें प्रति 100 ml लगभग 2 g प्राकृतिक चीनी भी होती है।'] },
        { k: 'sugar', c: '#ffffff', g: 13.3, bulk: 1 / .85, n: ['Added sugar', 'ऊपर से मिलाई चीनी'], w: ['Sugar added on top of the mango\'s own sugar.', 'आम की अपनी मिठास के ऊपर से डाली गई चीनी।'] },
        { k: 'acid', c: '#f4d35e', g: .2, est: 1, n: ['Citric acid (330)', 'साइट्रिक एसिड (330)'], w: ['Adds tang and helps it keep. Found naturally in lemons.', 'खट्टापन देता है और ड्रिंक को टिकाता है। नींबू में अपने आप होता है।'] },
        { k: 'vitc', c: '#ffd8a8', g: .02, est: 1, n: ['Vitamin C (300)', 'विटामिन C (300)'], w: ['Added as an antioxidant so the colour and taste do not spoil.', 'एंटीऑक्सिडेंट के रूप में, ताकि रंग और स्वाद खराब न हो।'] },
        { k: 'pres', c: '#a5d8ff', g: .012, est: 1, n: ['Sodium benzoate (211)', 'सोडियम बेंज़ोएट (211)'], w: ['A preservative that stops mould and yeast. The legal limit is shown.', 'फफूंद और खमीर रोकने वाला प्रिज़र्वेटिव। कानूनी सीमा दिखाई गई है।'] },
        { k: 'flav', c: '#e5989b', g: .01, est: 1, n: ['Flavours', 'फ्लेवर'], w: ['Mango flavouring to make it taste stronger than the pulp alone.', 'आम का फ्लेवर, ताकि स्वाद सिर्फ़ गूदे से ज़्यादा तेज़ लगे।'] }
      ]
    }
  };
  var ORDER = ['coke', 'frooti'];
  var st = { p: 'coke', ml: {}, sep: 1 };
  try { var sv = JSON.parse(localStorage.getItem('vw-inside')); if (sv && P[sv.p]) st.p = sv.p; } catch (e) { }
  ORDER.forEach(function (k) { st.ml[k] = P[k].def; });
  function save() { try { localStorage.setItem('vw-inside', JSON.stringify({ p: st.p })); } catch (e) { } }

  /* ---- bottle drawing (viewBox 0 0 140 320) ---- */
  var BOT = 'M58 24 H82 V44 C82 54 86 60 96 68 C112 80 118 92 118 110 V280 C118 296 108 304 92 304 H48 C32 304 22 296 22 280 V110 C22 92 28 80 44 68 C54 60 58 54 58 44 Z';
  var TOP = 70, BOT_Y = 302; /* drink fills from TOP down to the base */
  function bottle(id, p, clear) {
    var L = p.look, s = '<svg class="in-svg" viewBox="0 0 140 320" role="img" aria-label="' + (clear ? 'Separated ingredients' : 'Bottle as sold') + '">' +
      '<defs><clipPath id="cp' + id + '"><path d="' + BOT + '"/></clipPath>' +
      '<linearGradient id="gl' + id + '" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset=".18" stop-color="#fff" stop-opacity=".55"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".85" stop-color="#fff" stop-opacity="0"/><stop offset=".93" stop-color="#fff" stop-opacity=".25"/></linearGradient>' +
      '<linearGradient id="lq' + id + '" x1="0" x2="1"><stop offset="0" stop-color="' + L.liquid2 + '"/><stop offset=".5" stop-color="' + L.liquid + '"/><stop offset="1" stop-color="' + L.liquid2 + '"/></linearGradient>' +
      '<pattern id="su' + id + '" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#fdfdfb"/><rect x="1" y="1" width="2" height="2" fill="#e6e2d8"/><rect x="4" y="3.5" width="1.6" height="1.6" fill="#ebe7de"/></pattern></defs>' +
      '<rect x="56" y="6" width="28" height="18" rx="3" fill="' + L.cap + '"/><path d="M56 10h28M56 14h28M56 18h28" stroke="rgba(0,0,0,.18)"/>' +
      '<g clip-path="url(#cp' + id + ')" class="in-fill">';
    if (!clear) {
      s += '<rect x="0" y="' + TOP + '" width="140" height="' + (BOT_Y - TOP + 4) + '" fill="url(#lq' + id + ')"/>';
      if (L.fizz) for (var i = 0; i < 14; i++) s += '<circle class="in-bub" cx="' + (30 + (i * 37) % 80) + '" cy="' + (290 - (i * 53) % 200) + '" r="' + (1 + i % 3 * .6) + '" style="animation-delay:-' + (i * .37) + 's"/>';
      s += '<rect x="20" y="150" width="100" height="70" fill="' + L.label + '"/><rect x="20" y="150" width="100" height="5" fill="rgba(255,255,255,.35)"/><rect x="20" y="215" width="100" height="5" fill="rgba(0,0,0,.15)"/>' +
        '<text x="70" y="191" text-anchor="middle" fill="' + L.labelInk + '" font-family="Poppins,sans-serif" font-weight="700" font-size="22">' + p.name[0] + '</text>' +
        '<text x="70" y="210" text-anchor="middle" fill="' + L.labelInk + '" font-family="Nunito,sans-serif" font-weight="800" font-size="10" class="in-mlt"></text>';
    } else s += '<g class="in-layers"></g>';
    s += '</g><path d="' + BOT + '" fill="url(#gl' + id + ')" stroke="' + (clear ? '#9fb3bf' : 'rgba(0,0,0,.25)') + '" stroke-width="2"/></svg>';
    return s;
  }

  function render() {
    var root = $('#insideRoot'); if (!root) return;
    root.innerHTML =
      '<section class="st-card in-card"><div class="in-top">' +
      '<div class="in-tabs" role="tablist" aria-label="Product">' + ORDER.map(function (k) { return '<button type="button" role="tab" data-p="' + k + '"><b>' + bi(P[k].name[0], P[k].name[1]) + '</b><small>' + bi(P[k].kind[0], P[k].kind[1]) + '</small></button>'; }).join('') + '</div>' +
      '<div class="in-packs" role="group" aria-label="Pack size"></div></div>' +
      '<div class="in-stage"><figure class="in-fig"><div class="in-b" id="inA"></div><figcaption>' + bi('As you buy it', 'जैसा आप खरीदते हैं') + '</figcaption></figure>' +
      '<div class="in-arrow" aria-hidden="true">→</div>' +
      '<figure class="in-fig"><div class="in-b in-clear" id="inB"></div><figcaption>' + bi('What is actually inside', 'असल में अंदर क्या है') + ' <button type="button" class="in-mix" id="inMix"></button></figcaption></figure></div>' +
      '<div class="in-kpis" id="inKpis"></div></section>' +
      '<div class="st-cols in-cols"><section class="st-card"><div class="st-card-h"><h2>' + bi('Ingredients, measured', 'सामग्री, नाप के साथ') + '</h2><p>' + bi('Amounts for the pack size you picked. Labels list ingredients from most to least by weight.', 'आपके चुने पैक के हिसाब से मात्रा। लेबल पर सामग्री सबसे ज़्यादा से सबसे कम वज़न के क्रम में लिखी होती है।') + '</p></div><div class="in-list" id="inList"></div></section>' +
      '<section class="st-card"><div class="st-card-h"><h2>' + bi('What the label says', 'लेबल पर क्या लिखा है') + '</h2></div><p class="in-label" id="inLabel"></p>' +
      '<div class="in-codes">' + bi('<b>Numbers like 338 or 330</b> are INS codes, the international ID for a food additive. They are allowed in India by FSSAI in set limits.', '<b>338 या 330 जैसे नंबर</b> INS कोड हैं, यानी खाने में मिलाए जाने वाले पदार्थ की अंतरराष्ट्रीय पहचान। FSSAI तय सीमा में इनकी अनुमति देता है।') + '</div>' +
      '<p class="in-src">' + bi('Sugar, energy and caffeine are from the pack\'s per 100 ml nutrition table. Amounts marked ~ are not printed on the label; they are typical values or the legal limit. Recipes change, so check the pack in your hand.', 'चीनी, ऊर्जा और कैफ़ीन पैक की प्रति 100 ml पोषण तालिका से हैं। ~ वाली मात्रा लेबल पर नहीं छपती; ये सामान्य मात्रा या कानूनी सीमा हैं। रेसिपी बदल सकती है, इसलिए अपने हाथ के पैक को देखें।') + '</p></section></div>';
    root.addEventListener('click', function (e) {
      var t = e.target.closest('[data-p]'); if (t) { st.p = t.dataset.p; save(); paint(true); return; }
      var m = e.target.closest('[data-ml]'); if (m) { st.ml[st.p] = +m.dataset.ml; paint(true); return; }
      if (e.target.closest('#inMix')) { st.sep = st.sep ? 0 : 1; tween(); }
    });
    paint(false);
  }

  /* separated layers: heavy and solid things settle to the bottom, the gas sits on top */
  function layers(p) {
    var big = p.ing.filter(function (x) { return x.bulk; });
    var tot = big.reduce(function (a, x) { return a + x.g * x.bulk; }, 0), H = BOT_Y - TOP, y = BOT_Y, out = [];
    var order = ['sugar', 'pulp', 'water'];
    order.forEach(function (k) { var x = big.filter(function (i) { return i.k === k; })[0]; if (!x) return; var h = x.g * x.bulk / tot * H; y -= h; out.push({ x: x, y: y, h: h }); });
    return out;
  }
  var anim = { u: 1, raf: 0 };
  function drawLayers() {
    var p = P[st.p], g = $('#inB .in-layers'); if (!g) return;
    var L = layers(p), u = anim.u, H = BOT_Y - TOP, s = '', ml = st.ml[st.p];
    /* u = 0: one mixed drink colour; u = 1: settled layers */
    s += '<rect x="0" y="' + TOP + '" width="140" height="' + (H + 4) + '" fill="' + p.look.liquid + '" opacity="' + (1 - u) * .9 + '"/>';
    L.forEach(function (l) {
      var fill = l.x.k === 'sugar' ? 'url(#suinB)' : l.x.c, op = l.x.k === 'water' ? .55 : 1;
      s += '<rect x="0" y="' + r1(l.y) + '" width="140" height="' + r1(l.h + .6) + '" fill="' + fill + '" opacity="' + r1(op * u * 100) / 100 + '"/>';
      if (l.x.k !== 'water') s += '<path d="M0 ' + r1(l.y) + ' H140" stroke="rgba(0,0,0,.18)" stroke-dasharray="3 3" opacity="' + u + '"/>';
    });
    if (p.look.fizz) for (var i = 0; i < 10; i++) s += '<circle class="in-bub" cx="' + (34 + (i * 29) % 72) + '" cy="' + (TOP + 10 + (i * 41) % 120) + '" r="1.6" style="animation-delay:-' + (i * .5) + 's" opacity="' + u + '"/>';
    /* labels inside the layers that are tall enough */
    L.forEach(function (l) {
      if (l.h < 15) return; var amt = l.x.g * ml / 100;
      s += '<g opacity="' + u + '"><text x="70" y="' + r1(l.y + l.h / 2 + 1) + '" text-anchor="middle" class="in-lt">' + (l.x.k === 'water' ? Math.round(amt) + ' ml' : fmtG(amt)) + '</text>' +
        '<text x="70" y="' + r1(l.y + l.h / 2 + 12) + '" text-anchor="middle" class="in-ls">' + l.x.n[0].toLowerCase() + '</text></g>';
    });
    g.innerHTML = s;
  }
  function tween() {
    cancelAnimationFrame(anim.raf); var a = anim.u, b = st.sep, t0 = performance.now();
    $('#inMix').innerHTML = st.sep ? bi('Mix it back', 'फिर से मिलाएं') : bi('Separate it', 'अलग करें');
    (function step(t) { var k = Math.min(1, (t - t0) / 900), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; anim.u = a + (b - a) * e; drawLayers(); if (k < 1) anim.raf = requestAnimationFrame(step); })(t0);
  }

  function paint(again) {
    var p = P[st.p], ml = st.ml[st.p], f = ml / 100;
    document.querySelectorAll('[data-p]').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.p === st.p); });
    $('.in-packs').innerHTML = p.packs.map(function (m) { return '<button type="button" data-ml="' + m + '" aria-pressed="' + (m === ml) + '">' + m + ' ml</button>'; }).join('');
    $('#inA').innerHTML = bottle('inA', p, false); $('#inB').innerHTML = bottle('inB', p, true);
    $('#inA .in-mlt').textContent = ml + ' ml';
    var sug = p.sugar * f, add = p.added * f, tsp = add / 4, kcal = p.kcal * f, walk = Math.round(kcal / 4.5);
    var who = Math.round(add / 25 * 100);
    $('#inKpis').innerHTML =
      '<div class="in-k sug"><b>' + r1(tsp) + '</b><span>' + bi('teaspoons of added sugar', 'चम्मच ऊपर से मिली चीनी') + '</span><i class="in-tsp">' + new Array(Math.min(30, Math.round(tsp)) + 1).join('<em></em>') + '</i></div>' +
      '<div class="in-k"><b>' + who + '%</b><span>' + bi('of the WHO daily ideal (25 g)', 'WHO की रोज़ की आदर्श सीमा (25 g) का') + '</span></div>' +
      '<div class="in-k"><b>' + Math.round(kcal) + '</b><span>' + bi('kcal, about ' + walk + ' min of brisk walking', 'kcal, लगभग ' + walk + ' मिनट तेज़ चलना') + '</span></div>' +
      '<div class="in-k"><b>' + fmtG(sug) + '</b><span>' + bi('total sugar in the pack', 'पैक में कुल चीनी') + '</span></div>';
    $('#inLabel').innerHTML = bi(p.label, p.labelHi);
    var tiny = p.ing.filter(function (x) { return !x.bulk; }).reduce(function (a, x) { return a + x.g; }, 0) * f;
    $('#inList').innerHTML = p.ing.map(function (x) {
      var amt = x.g * f, show = x.k === 'water' ? Math.round(amt) + ' ml' : (x.est ? '~' : '') + fmtG(amt), extra = '';
      if (x.k === 'sugar') extra = bi(r1(amt / 4) + ' tsp', r1(amt / 4) + ' चम्मच');
      if (x.k === 'caff') extra = bi('a cup of chai has ~40 mg', 'एक कप चाय में ~40 mg');
      if (x.k === 'pulp') { var mg = amt / 120, me = mg < .35 ? 'a quarter of a small mango' : mg < .75 ? 'half a small mango' : r1(mg) + ' small mango' + (mg >= 1.5 ? 'es' : ''), mh = mg < .35 ? 'एक छोटे आम का चौथाई' : mg < .75 ? 'आधा छोटा आम' : r1(mg) + ' छोटे आम'; extra = bi('≈ ' + me, '≈ ' + mh); }
      return '<div class="in-row"><i style="background:' + x.c + '"></i><div><b>' + bi(x.n[0], x.n[1]) + '</b><small>' + bi(x.w[0], x.w[1]) + '</small></div><span><b>' + show + '</b>' + (extra ? '<small>' + extra + '</small>' : '') + '</span></div>';
    }).join('') + '<p class="in-tiny">' + bi('Everything except water, sugar' + (p.ing.some(function (x) { return x.k === 'pulp'; }) ? ', mango' : '') + ' and gas together weighs only about ' + fmtG(tiny) + ', under a quarter teaspoon.', 'पानी, चीनी' + (p.ing.some(function (x) { return x.k === 'pulp'; }) ? ', आम' : '') + ' और गैस को छोड़कर बाकी सब मिलकर सिर्फ़ लगभग ' + fmtG(tiny) + ' है, चौथाई चम्मच से भी कम।') + '</p>';
    anim.u = 0; st.sep = 1; tween();
  }

  function init() { render(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
