/* Good Morning Poster Maker. Draws on a <canvas> in the visitor's browser; nothing is uploaded. */
(function () {
  'use strict';
  var D = window.PM_DATA, PHOTOS = window.PM_PHOTOS || [];
  var $ = function (id) { return document.getElementById(id); };
  var cv = $('pmCanvas'), ctx = cv.getContext('2d');
  var KEY = 'vw-poster-v2';
  var SIZES = { portrait: [1080, 1350], square: [1080, 1080], story: [1080, 1920], wide: [1200, 630] };
  var DEF_FONT = { hi: ['Noto Sans Devanagari', 'Hind'], en: ['Poppins', 'Nunito'] };
  var BRAND = 'Vedika Health and Wellness  ·  vedikawellness.com  ·  +91 98975 04931';

  var DEFAULTS = {
    lang: 'hi', size: 'portrait', bg: 'gradient', grad: 'sunrise', solid: '#fff3cd', photo: '', deco: 'rays', overlay: 30,
    layout: 'center', card: 'none', frame: false, shadow: true,
    greeting: D.greetings.hi[0], gFont: 'Noto Sans Devanagari', gSize: 100, gColor: 'auto',
    quote: D.quotes.hi.motivation[0][0], author: '', qFont: 'Hind', qSize: 100, qColor: 'auto', cat: 'motivation', qi: 0,
    emoji: '🌅', date: false, brand: true
  };
  var S = clone(DEFAULTS), upload = null, photoImg = null, photoMeta = null;
  try { var saved = JSON.parse(localStorage.getItem(KEY) || 'null'); if (saved) { S = Object.assign(clone(DEFAULTS), saved); if (S.bg === 'upload') S.bg = 'gradient'; } } catch (e) {}
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  var logo = new Image(); logo.src = '/img/logo-badge.webp'; logo.onload = function () { draw(); };

  /* ---------- helpers ---------- */
  function rnd(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function lum(hex) { var n = parseInt(hex.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255; }
  function wrap(text, maxW, font) {
    ctx.font = font; var out = [];
    String(text).split('\n').forEach(function (para) {
      if (!para.trim()) return;
      var line = '';
      para.split(/\s+/).forEach(function (w) {
        var t = line ? line + ' ' + w : w;
        if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t;
      });
      if (line) out.push(line);
    });
    return out;
  }
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function cover(img, W, H) { var r = Math.max(W / img.width, H / img.height), iw = img.width * r, ih = img.height * r; ctx.drawImage(img, (W - iw) / 2, (H - ih) / 2, iw, ih); }
  function gradOf(id) { return D.gradients.filter(function (g) { return g[0] === id; })[0] || D.gradients[0]; }
  function fam(f) { return "'" + f + "'," + (/Devanagari|Hind|Mukta|Baloo|Kalam|Yatra|Rozha|Tiro|Amita|Khand|Laila|Eczar|Sahitya/.test(f) ? "'Noto Sans Devanagari'," : "'Noto Sans Devanagari',") + 'sans-serif'; }

  /* ---------- backgrounds ---------- */
  function drawBase(W, H) {
    var img = S.bg === 'upload' ? upload : S.bg === 'photo' ? photoImg : null;
    if (img && img.complete && img.naturalWidth) { cover(img, W, H); ctx.fillStyle = 'rgba(0,0,0,' + S.overlay / 100 + ')'; ctx.fillRect(0, 0, W, H); return { photo: true }; }
    if (S.bg === 'solid') { ctx.fillStyle = S.solid; ctx.fillRect(0, 0, W, H); return { light: lum(S.solid) > 0.62 }; }
    var g = gradOf(S.grad), gr = ctx.createLinearGradient(0, 0, W * 0.6, H);
    gr.addColorStop(0, g[2]); gr.addColorStop(1, g[3] && g[4] ? g[3] : g[3] || g[2]);
    if (g[4]) { gr = ctx.createLinearGradient(0, 0, W * 0.5, H); gr.addColorStop(0, g[2]); gr.addColorStop(0.5, g[3]); gr.addColorStop(1, g[4]); }
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    var avg = (lum(g[2]) + lum(g[3])) / 2;
    return { light: avg > 0.66 };
  }
  function decorate(W, H, u, light) {
    var R = rnd(7), i, col = light ? '#b45309' : '#ffffff';
    ctx.save();
    if (S.deco === 'rays') {
      var cx = W / 2, cy = H * 0.12, n = 24; ctx.globalAlpha = light ? 0.5 : 0.14; ctx.fillStyle = '#ffffff';
      for (i = 0; i < n; i += 2) { var a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, Math.hypot(W, H), a0, a1); ctx.closePath(); ctx.fill(); }
      var rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, 300 * u); rg.addColorStop(0, 'rgba(255,255,255,.55)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.globalAlpha = 1; ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    } else if (S.deco === 'bokeh') {
      for (i = 0; i < 38; i++) { var r = (14 + R() * 70) * u, x = R() * W, y = R() * H; var bg = ctx.createRadialGradient(x, y, 0, x, y, r); bg.addColorStop(0, 'rgba(255,240,190,' + (0.1 + R() * 0.22) + ')'); bg.addColorStop(1, 'rgba(255,240,190,0)'); ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
    } else if (S.deco === 'circles') {
      ctx.fillStyle = col; ctx.globalAlpha = 0.1;
      [[0.92, 0.06, 300], [0.04, 0.96, 240], [0.1, 0.3, 90], [0.88, 0.7, 120]].forEach(function (c) { ctx.beginPath(); ctx.arc(W * c[0], H * c[1], c[2] * u, 0, 7); ctx.fill(); });
    } else if (S.deco === 'waves') {
      for (i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(0, H); for (var x2 = 0; x2 <= W; x2 += 12) ctx.lineTo(x2, H * (0.82 + i * 0.045) + Math.sin(x2 / (110 * u) + i * 1.7) * 26 * u); ctx.lineTo(W, H); ctx.closePath(); ctx.globalAlpha = 0.09 + i * 0.03; ctx.fillStyle = col; ctx.fill(); }
    } else if (S.deco === 'mandala') {
      ctx.translate(W / 2, H * 0.5); ctx.strokeStyle = col; ctx.lineWidth = 2.5 * u;
      for (var L = 0; L < 4; L++) { var pr = (200 + L * 130) * u, pn = 12 + L * 4; ctx.globalAlpha = 0.17 - L * 0.025; for (i = 0; i < pn; i++) { ctx.save(); ctx.rotate(i / pn * Math.PI * 2); ctx.beginPath(); ctx.ellipse(0, -pr * 0.78, pr * 0.11, pr * 0.3, 0, 0, 7); ctx.stroke(); ctx.restore(); } ctx.beginPath(); ctx.arc(0, 0, pr, 0, 7); ctx.stroke(); }
    } else if (S.deco === 'petals') {
      for (i = 0; i < 26; i++) { ctx.save(); ctx.translate(R() * W, R() * H); ctx.rotate(R() * 6.3); var ps = (14 + R() * 26) * u; ctx.globalAlpha = 0.35 + R() * 0.4; ctx.fillStyle = ['#ffd1dc', '#ffffff', '#ffb3c6', '#ffe4a8'][i % 4]; ctx.beginPath(); ctx.ellipse(0, 0, ps * 0.55, ps, 0, 0, 7); ctx.fill(); ctx.restore(); }
    }
    ctx.restore();
  }

  /* ---------- main draw ---------- */
  var drawToken = 0;
  function draw() {
    var d = SIZES[S.size], W = d[0], H = d[1], u = Math.min(W, H) / 1080, wide = S.size === 'wide';
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    ctx.clearRect(0, 0, W, H); ctx.textBaseline = 'top';
    var base = drawBase(W, H);
    if (S.deco && S.deco !== 'none') decorate(W, H, u, base.light);

    // text colours
    var dark = base.light, auto = dark ? '#1f2937' : '#ffffff';
    var cardDark = S.card === 'dark', cardLight = S.card === 'light' || S.card === 'white';
    if (cardLight) auto = '#1f2937'; else if (cardDark) auto = '#ffffff';
    var gCol = S.gColor === 'auto' ? auto : S.gColor, qCol = S.qColor === 'auto' ? auto : S.qColor;
    var accent = cardLight || dark ? '#b45309' : '#ffe082';

    var pad = 70 * u, brandH = S.brand ? 64 * u : 0, cardPad = S.card === 'none' ? 0 : 46 * u;
    var left = S.layout === 'left', al = left ? 'left' : 'center';
    var colX0 = pad + cardPad, colX1 = W - pad - cardPad, colW = colX1 - colX0;
    var topY = pad + (S.frame ? 24 * u : 0), botY = H - pad - brandH - (S.frame ? 18 * u : 0), free = botY - topY;

    var baseG = (wide ? 84 : 118) * u * S.gSize / 100, baseQ = (wide ? 30 : 46) * u * S.qSize / 100, baseE = (wide ? 56 : 96) * u;
    var hi = S.lang === 'hi', lhG = hi ? 1.28 : 1.12, lhQ = hi ? 1.42 : 1.34;
    var items, groups;
    function build(k) {
      items = [];
      function add(g, text, font, size, color, gap, lh, o) {
        if (!String(text || '').trim()) return;
        size *= k; gap *= k;
        var f = (o && o.italic ? 'italic ' : '') + (o && o.weight || 700) + ' ' + size + 'px ' + fam(font);
        var lines = o && o.emoji ? [text] : wrap(text, colW, f);
        items.push({ g: g, lines: lines, font: f, size: size, color: color, gap: gap, lh: lh, h: lines.length * size * lh, o: o || {} });
      }
      add(0, S.emoji, 'Noto Sans Devanagari', baseE, gCol, 14 * u, 1.15, { emoji: 1 });
      if (S.date) add(0, new Date().toLocaleDateString(hi ? 'hi-IN' : 'en-IN', { weekday: 'long', day: 'numeric', month: 'long' }), S.qFont, (wide ? 22 : 30) * u, accent, 18 * u, 1.3, { weight: 600 });
      add(0, S.greeting, S.gFont, baseG, gCol, 30 * u, lhG, { shadow: 1 });
      items.push({ g: 0, divider: 1, h: 6 * u * k, gap: 34 * u * k, color: accent, size: 0, lines: [] });
      add(1, S.quote, S.qFont, baseQ, qCol, 22 * u, lhQ, { weight: 600, shadow: 1 });
      add(1, S.author ? '— ' + S.author : '', S.qFont, baseQ * 0.72, accent, 0, 1.3, { weight: 700 });
      if (!S.greeting.trim() || !S.quote.trim()) items = items.filter(function (i) { return !i.divider; });
      var split = S.layout === 'split';
      groups = split ? [items.filter(function (i) { return i.g === 0 && !i.divider; }), items.filter(function (i) { return i.g === 1; })] : [items];
      groups = groups.filter(function (g) { return g.length; });
      groups.forEach(function (g) { g.total = g.reduce(function (s, i) { return s + i.h + i.gap; }, 0) - (g.length ? g[g.length - 1].gap : 0); });
    }
    var k = 1; build(k);
    function need() { return groups.reduce(function (s, g) { return s + g.total + 2 * cardPad; }, 0) + (groups.length - 1) * 30 * u; }
    while (need() > free && k > 0.35) { k -= 0.04; build(k); }

    // vertical placement
    var tot = need(), y0;
    if (S.layout === 'top' || S.layout === 'split') y0 = topY; else if (S.layout === 'bottom') y0 = botY - tot; else y0 = topY + (free - tot) / 2;
    var gaps = 0;
    if (S.layout === 'split' && groups.length === 2) { gaps = free - tot; }
    var y = y0;
    groups.forEach(function (g, gi) {
      var boxH = g.total + 2 * cardPad, boxY = y;
      if (S.card !== 'none') {
        ctx.save(); rr(pad, boxY, W - 2 * pad, boxH, 34 * u);
        ctx.fillStyle = S.card === 'dark' ? 'rgba(0,0,0,.42)' : S.card === 'light' ? 'rgba(255,255,255,.72)' : '#ffffff'; ctx.fill(); ctx.restore();
      }
      var yy = boxY + cardPad;
      g.forEach(function (it) {
        if (it.divider) { ctx.fillStyle = it.color; var dw = 120 * u * k; ctx.fillRect(left ? colX0 : W / 2 - dw / 2, yy, dw, it.h); yy += it.h + it.gap; return; }
        ctx.font = it.font; ctx.fillStyle = it.color; ctx.textAlign = al;
        ctx.save();
        if (S.shadow && it.o.shadow && S.card === 'none' && !dark) { ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 10 * u; ctx.shadowOffsetY = 3 * u; }
        it.lines.forEach(function (l, li) { ctx.fillText(l, left ? colX0 : W / 2, yy + li * it.size * it.lh + (it.o.emoji ? 0 : (it.lh - 1) * it.size * 0.15)); });
        ctx.restore();
        yy += it.h + it.gap;
      });
      y = boxY + boxH + (S.layout === 'split' ? gaps : 30 * u);
    });

    // frame
    if (S.frame) { ctx.save(); ctx.strokeStyle = base.light && S.card === 'none' ? '#7c4a03' : '#ffffff'; ctx.globalAlpha = 0.85; ctx.lineWidth = 5 * u; rr(30 * u, 30 * u, W - 60 * u, H - 60 * u, 26 * u); ctx.stroke(); ctx.lineWidth = 1.5 * u; rr(46 * u, 46 * u, W - 92 * u, H - 92 * u, 18 * u); ctx.stroke(); ctx.restore(); }

    // branding (tiny) + photo credit
    var onLight = base.light && !base.photo;
    if (S.brand) {
      var bs = (wide ? 17 : 21) * u, by = H - pad * 0.62 - (S.frame ? 16 * u : 0);
      ctx.font = '600 ' + bs + 'px ' + fam('Poppins'); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      var bw = ctx.measureText(BRAND).width, lsz = bs * 1.9, total = bw + lsz + 10 * u, bx = W / 2 - total / 2;
      ctx.globalAlpha = 0.9; ctx.fillStyle = onLight ? '#3b2a0a' : '#fff';
      if (!onLight) { ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 6 * u; }
      ctx.textAlign = 'left'; ctx.fillText(BRAND, bx + lsz + 10 * u, by);
      ctx.shadowBlur = 0;
      if (logo.complete && logo.naturalWidth) { ctx.globalAlpha = 1; ctx.save(); ctx.beginPath(); ctx.arc(bx + lsz / 2, by - bs * 0.35, lsz / 2, 0, 7); ctx.clip(); ctx.drawImage(logo, bx, by - bs * 0.35 - lsz / 2, lsz, lsz); ctx.restore(); }
      ctx.globalAlpha = 1; ctx.textBaseline = 'top';
    }
    if (S.bg === 'photo' && photoMeta && photoMeta.attr) {
      var cs = (wide ? 12 : 14) * u; ctx.font = '500 ' + cs + 'px ' + fam('Nunito'); ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
      ctx.globalAlpha = 0.8; ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 4 * u;
      ctx.fillText(photoMeta.attr, W - 16 * u, H - 12 * u); ctx.shadowBlur = 0; ctx.globalAlpha = 1; ctx.textBaseline = 'top';
    }
    $('pm-credit').textContent = S.bg === 'photo' && photoMeta ? (photoMeta.attr || '') : '';
  }

  /* ---------- fonts ---------- */
  function ensureFonts() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var jobs = [S.gFont, S.qFont, 'Poppins'].map(function (f) {
      return Promise.all([document.fonts.load('700 40px "' + f + '"', S.greeting + S.quote + 'Ab'), document.fonts.load('600 40px "' + f + '"', S.quote + 'Ab')]).catch(function () {});
    });
    return Promise.all(jobs);
  }
  var tmr;
  function redraw(quick) { save(); draw(); clearTimeout(tmr); tmr = setTimeout(function () { ensureFonts().then(draw); }, quick ? 0 : 60); }

  /* ---------- background photo ---------- */
  function setPhoto(id) {
    var m = PHOTOS.filter(function (p) { return p.id === id; })[0]; if (!m) return;
    S.photo = id; photoMeta = m; var im = new Image();
    im.onload = function () { photoImg = im; redraw(); };
    im.src = '/poster/bg/' + m.id + '.webp';
    [].forEach.call($('pm-photos').children, function (b) { b.setAttribute('aria-pressed', b.dataset.id === id ? 'true' : 'false'); });
  }

  /* ---------- controls ---------- */
  function fillSelect(sel, items, cur) { sel.innerHTML = ''; items.forEach(function (it) { var o = document.createElement('option'); o.value = it[0]; o.textContent = it[1]; sel.appendChild(o); }); sel.value = cur; }
  function setPressed(groupId, v, attr) { [].forEach.call($(groupId).children, function (c) { c.setAttribute('aria-pressed', c.dataset[attr || 'v'] === v ? 'true' : 'false'); }); }
  function fontsFor(hiOnly) { return D.fonts.filter(function (f) { return !hiOnly || f[2]; }).map(function (f) { return [f[0], f[1]]; }); }
  function fillFonts() { var all = D.fonts.map(function (f) { return [f[0], f[1]]; }); fillSelect($('pm-gFont'), all, S.gFont); fillSelect($('pm-qFont'), all, S.qFont); }

  function quoteList() { return D.quotes[S.lang][S.cat]; }
  function setQuote(i) { var q = quoteList(); S.qi = (i + q.length) % q.length; S.quote = q[S.qi][0]; S.author = q[S.qi][1]; $('pm-quote').value = S.quote; $('pm-author').value = S.author; redraw(); }
  function buildQuoteList() {
    var box = $('pm-qlist'); box.innerHTML = '';
    quoteList().forEach(function (q, i) { var b = document.createElement('button'); b.type = 'button'; b.className = 'pm-q'; b.textContent = q[0]; b.dataset.i = i; box.appendChild(b); });
  }
  function buildGreetings() { fillSelect($('pm-gpick'), D.greetings[S.lang].map(function (g) { return [g, g]; }), S.greeting); if (D.greetings[S.lang].indexOf(S.greeting) < 0) $('pm-gpick').selectedIndex = -1; }

  function setLang(l, keepText) {
    S.lang = l; setPressed('pm-lang', l);
    if (!keepText) {
      S.greeting = D.greetings[l][0]; S.gFont = DEF_FONT[l][0]; S.qFont = DEF_FONT[l][1];
      $('pm-gFont').value = S.gFont; $('pm-qFont').value = S.qFont; $('pm-greeting').value = S.greeting;
      buildQuoteList(); buildGreetings(); setQuote(Math.floor(Math.random() * quoteList().length));
    } else { buildQuoteList(); buildGreetings(); }
  }

  function build() {
    // static pickers
    var g = $('pm-grads'); D.gradients.forEach(function (x) { var b = document.createElement('button'); b.type = 'button'; b.className = 'pm-sw'; b.dataset.v = x[0]; b.title = x[1]; b.setAttribute('aria-label', x[1]); b.style.background = 'linear-gradient(135deg,' + x[2] + ',' + (x[4] || x[3]) + ')'; g.appendChild(b); });
    var s = $('pm-solids'); D.solids.forEach(function (c) { var b = document.createElement('button'); b.type = 'button'; b.className = 'pm-sw'; b.dataset.v = c; b.style.background = c; b.setAttribute('aria-label', c); s.appendChild(b); });
    var p = $('pm-photos'); PHOTOS.forEach(function (x) { var b = document.createElement('button'); b.type = 'button'; b.className = 'pm-ph'; b.dataset.id = x.id; b.dataset.cat = x.cat; b.title = x.n; var im = document.createElement('img'); im.src = '/poster/bg/t-' + x.id + '.webp'; im.alt = x.n; im.loading = 'lazy'; im.width = 120; im.height = 120; b.appendChild(im); p.appendChild(b); });
    var cats = [['all', 'All', 'सभी']].concat(Array.from(new Set(PHOTOS.map(function (x) { return x.cat; }))).map(function (c) { return [c, c, c]; }));
    var pc = $('pm-photocats'); cats.forEach(function (c) { var b = document.createElement('button'); b.type = 'button'; b.className = 'pm-chip'; b.dataset.c = c[0]; b.textContent = c[1]; b.setAttribute('aria-pressed', c[0] === 'all' ? 'true' : 'false'); pc.appendChild(b); });
    var d = $('pm-deco'); [['none', 'None']].concat(D.patterns).forEach(function (x) { var b = document.createElement('button'); b.type = 'button'; b.className = 'pm-chip'; b.dataset.v = x[0]; b.textContent = x[1]; d.appendChild(b); });
    var e = $('pm-emojis'); ['', ].concat(D.emojis).forEach(function (x) { var b = document.createElement('button'); b.type = 'button'; b.className = 'pm-emo'; b.dataset.v = x; b.textContent = x || '✕'; b.setAttribute('aria-label', x || 'No emoji'); e.appendChild(b); });
    var c = $('pm-qcats'); D.quoteCats.forEach(function (x) { var b = document.createElement('button'); b.type = 'button'; b.className = 'pm-chip'; b.dataset.v = x[0]; b.innerHTML = '<span class="en">' + x[1] + '</span><span class="hi" lang="hi">' + x[2] + '</span>'; c.appendChild(b); });
    fillFonts();
  }
  function syncUI() {
    ['greeting', 'quote', 'author'].forEach(function (k) { $('pm-' + k).value = S[k]; });
    $('pm-gFont').value = S.gFont; $('pm-qFont').value = S.qFont; $('pm-gSize').value = S.gSize; $('pm-qSize').value = S.qSize; $('pm-overlay').value = S.overlay;
    $('pm-size').value = S.size; $('pm-layout').value = S.layout; $('pm-card').value = S.card;
    $('pm-date').checked = S.date; $('pm-brand').checked = S.brand; $('pm-frame').checked = S.frame; $('pm-shadow').checked = S.shadow;
    setPressed('pm-lang', S.lang); setPressed('pm-grads', S.grad); setPressed('pm-solids', S.solid); setPressed('pm-deco', S.deco); setPressed('pm-emojis', S.emoji);
    setPressed('pm-qcats', S.cat); setPressed('pm-bgtype', S.bg); setPressed('pm-gcol', S.gColor); setPressed('pm-qcol', S.qColor);
    showBgPanel();
  }
  function showBgPanel() { ['gradient', 'solid', 'photo', 'upload'].forEach(function (t) { $('pm-bg-' + t).hidden = S.bg !== t; }); $('pm-overlay-wrap').hidden = !(S.bg === 'photo' || S.bg === 'upload'); }

  function wire() {
    function on(id, ev, fn) { $(id).addEventListener(ev, fn); }
    function pick(id, fn, attr) { on(id, 'click', function (e) { var b = e.target.closest('button'); if (!b || !$(id).contains(b)) return; fn(b.dataset[attr || 'v'], b); }); }
    pick('pm-lang', function (v) { if (v !== S.lang) setLang(v); });
    on('pm-greeting', 'input', function (e) { S.greeting = e.target.value; redraw(); });
    on('pm-gpick', 'change', function (e) { S.greeting = e.target.value; $('pm-greeting').value = S.greeting; redraw(); });
    on('pm-quote', 'input', function (e) { S.quote = e.target.value; redraw(); });
    on('pm-author', 'input', function (e) { S.author = e.target.value; redraw(); });
    pick('pm-qcats', function (v) { S.cat = v; setPressed('pm-qcats', v); buildQuoteList(); setQuote(0); });
    pick('pm-qlist', function (v) { setQuote(+v); }, 'i');
    on('pm-qnext', 'click', function () { setQuote(S.qi + 1); });
    on('pm-qprev', 'click', function () { setQuote(S.qi - 1); });
    on('pm-qrand', 'click', function () { setQuote(Math.floor(Math.random() * quoteList().length)); });
    on('pm-grand', 'click', function () { var l = D.greetings[S.lang]; S.greeting = l[Math.floor(Math.random() * l.length)]; $('pm-greeting').value = S.greeting; $('pm-gpick').value = S.greeting; redraw(); });
    on('pm-gFont', 'change', function (e) { S.gFont = e.target.value; redraw(); });
    on('pm-qFont', 'change', function (e) { S.qFont = e.target.value; redraw(); });
    on('pm-gSize', 'input', function (e) { S.gSize = +e.target.value; redraw(true); });
    on('pm-qSize', 'input', function (e) { S.qSize = +e.target.value; redraw(true); });
    pick('pm-gcol', function (v, b) { if (v) { S.gColor = v; setPressed('pm-gcol', v); redraw(); } });
    pick('pm-qcol', function (v, b) { if (v) { S.qColor = v; setPressed('pm-qcol', v); redraw(); } });
    on('pm-gcustom', 'input', function (e) { S.gColor = e.target.value; setPressed('pm-gcol', ''); redraw(); });
    on('pm-qcustom', 'input', function (e) { S.qColor = e.target.value; setPressed('pm-qcol', ''); redraw(); });
    pick('pm-bgtype', function (v) { S.bg = v; setPressed('pm-bgtype', v); showBgPanel(); if (v === 'photo' && !photoImg) setPhoto(S.photo || (PHOTOS[0] && PHOTOS[0].id)); redraw(); });
    pick('pm-grads', function (v) { S.grad = v; setPressed('pm-grads', v); redraw(); });
    pick('pm-solids', function (v) { S.solid = v; setPressed('pm-solids', v); redraw(); });
    on('pm-solidcustom', 'input', function (e) { S.solid = e.target.value; setPressed('pm-solids', ''); redraw(); });
    pick('pm-deco', function (v) { S.deco = v; setPressed('pm-deco', v); redraw(); });
    pick('pm-photos', function (v) { setPhoto(v); }, 'id');
    pick('pm-photocats', function (v) { setPressed('pm-photocats', v, 'c'); [].forEach.call($('pm-photos').children, function (b) { b.hidden = !(v === 'all' || b.dataset.cat === v); }); }, 'c');
    on('pm-overlay', 'input', function (e) { S.overlay = +e.target.value; redraw(true); });
    on('pm-upload', 'change', function (e) {
      var f = e.target.files && e.target.files[0]; if (!f) return; var im = new Image();
      im.onload = function () { upload = im; S.bg = 'upload'; setPressed('pm-bgtype', 'upload'); showBgPanel(); redraw(); };
      im.src = URL.createObjectURL(f);
    });
    on('pm-size', 'change', function (e) { S.size = e.target.value; redraw(); });
    on('pm-layout', 'change', function (e) { S.layout = e.target.value; redraw(); });
    on('pm-card', 'change', function (e) { S.card = e.target.value; redraw(); });
    on('pm-frame', 'change', function (e) { S.frame = e.target.checked; redraw(); });
    on('pm-shadow', 'change', function (e) { S.shadow = e.target.checked; redraw(); });
    on('pm-date', 'change', function (e) { S.date = e.target.checked; redraw(); });
    on('pm-brand', 'change', function (e) { S.brand = e.target.checked; redraw(); });
    pick('pm-emojis', function (v) { S.emoji = v; setPressed('pm-emojis', v); redraw(); });

    on('pm-surprise', 'click', function () {
      var R = function (a) { return a[Math.floor(Math.random() * a.length)]; };
      var kinds = PHOTOS.length ? ['photo', 'photo', 'gradient', 'gradient', 'solid'] : ['gradient', 'solid'];
      S.bg = R(kinds); S.grad = R(D.gradients)[0]; S.solid = R(D.solids.slice(0, 6)); S.deco = R(['none', 'rays', 'bokeh', 'circles', 'waves', 'mandala', 'petals']);
      S.layout = R(['center', 'center', 'top', 'bottom', 'left', 'split']); S.card = S.bg === 'photo' ? R(['none', 'none', 'dark', 'light']) : R(['none', 'none', 'light']);
      S.frame = Math.random() < 0.3; S.emoji = R(D.emojis); S.cat = R(D.quoteCats)[0];
      var fl = D.fonts.filter(function (f) { return S.lang === 'hi' ? f[2] : true; }); S.gFont = R(fl)[0]; S.qFont = S.lang === 'hi' ? R(D.fonts.filter(function (f) { return f[2]; }))[0] : R(['Poppins', 'Nunito', 'Merriweather', 'Raleway', 'Montserrat', 'Caveat']);
      var gl = D.greetings[S.lang]; S.greeting = R(gl); S.gColor = 'auto'; S.qColor = 'auto'; S.gSize = 100;
      if (S.bg === 'photo') setPhoto(R(PHOTOS).id);
      buildQuoteList(); syncUI(); setQuote(Math.floor(Math.random() * quoteList().length)); $('pm-gpick').value = S.greeting;
    });
    on('pm-reset', 'click', function () { S = clone(DEFAULTS); upload = null; photoImg = null; photoMeta = null; syncUI(); setLang('hi'); buildQuoteList(); redraw(); });

    function fileName() { return 'good-morning-' + new Date().toISOString().slice(0, 10) + '.png'; }
    function toBlob() { return new Promise(function (res) { ensureFonts().then(function () { draw(); cv.toBlob(res, 'image/png'); }); }); }
    on('pm-download', 'click', function () {
      toBlob().then(function (blob) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fileName(); document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000); });
    });
    var canShare = false;
    try { canShare = !!(navigator.canShare && navigator.canShare({ files: [new File([''], 'a.png', { type: 'image/png' })] })); } catch (e) {}
    $('pm-share').hidden = !canShare;
    on('pm-share', 'click', function () { toBlob().then(function (blob) { var f = new File([blob], fileName(), { type: 'image/png' }); navigator.share({ files: [f] }).catch(function () {}); }); });
  }

  var cl = $('pm-credits-list'); PHOTOS.forEach(function (p) { var li = document.createElement('li'); li.textContent = p.n + ': ' + p.credit; cl.appendChild(li); });
  build(); wire(); buildQuoteList(); buildGreetings();
  if (S.bg === 'photo' && S.photo) setPhoto(S.photo); else if (S.bg === 'photo') S.bg = 'gradient';
  syncUI(); draw(); ensureFonts().then(draw);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
})();
