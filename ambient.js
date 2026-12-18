/* Ambient themes: light, optional motion layer for the whole website.
   Modes: leaves, petals, clouds, sunlight, aroma (rising scent wisps), off.
   One transparent canvas, pointer-events none, paused when the tab is hidden. */
(function () {
  'use strict';
  var KEY = 'vw-ambient';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MODES = [
    { k: 'leaves', e: '🍃', en: 'Falling leaves', hi: 'गिरते पत्ते' },
    { k: 'petals', e: '🌸', en: 'Flower petals', hi: 'फूलों की पंखुड़ियां' },
    { k: 'clouds', e: '☁️', en: 'Soft clouds', hi: 'हल्के बादल' },
    { k: 'sunlight', e: '☀️', en: 'Morning sunlight', hi: 'सुबह की धूप' },
    { k: 'aroma', e: '🪔', en: 'Fresh scent', hi: 'ताज़ा खुशबू' },
    { k: 'off', e: '⏸', en: 'Off', hi: 'बंद' }
  ];
  var saved = null; try { saved = localStorage.getItem(KEY); } catch (e) {}
  var mode = saved || (reduce ? 'off' : 'leaves');
  if (!MODES.some(function (m) { return m.k === mode; })) mode = 'leaves';

  var cv = document.createElement('canvas');
  cv.className = 'amb-canvas'; cv.setAttribute('aria-hidden', 'true');
  var ctx = cv.getContext('2d');
  var W = 0, H = 0, dpr = 1, items = [], raf = 0, last = 0, t = 0;
  var small = function () { return W < 700; };
  var dark = function () { return document.documentElement.getAttribute('data-theme') === 'dark'; };
  function rnd(a, b) { return a + Math.random() * (b - a); }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /* ---- particle factories ---- */
  var LEAF = ['#4f9d4a', '#7bbf5a', '#2f7a35', '#c9a227', '#e08a2e', '#9bcf6a'];
  var PETAL = ['#f7b6c8', '#fbd5df', '#f59ab5', '#ffe3ea', '#f8c8a8'];
  function make(kind, fresh) {
    var o = { x: rnd(0, W), y: fresh ? rnd(-H, 0) : rnd(0, H), r: rnd(0, 6.28), ph: rnd(0, 6.28) };
    if (kind === 'leaves') { o.s = rnd(9, 19); o.vy = rnd(22, 48); o.vr = rnd(-1.2, 1.2); o.sw = rnd(18, 46); o.c = LEAF[(Math.random() * LEAF.length) | 0]; o.a = rnd(.4, .65); }
    else if (kind === 'petals') { o.s = rnd(5, 10); o.vy = rnd(18, 38); o.vr = rnd(-2, 2); o.sw = rnd(25, 60); o.c = PETAL[(Math.random() * PETAL.length) | 0]; o.a = rnd(.6, .9); }
    else if (kind === 'clouds') { o.x = fresh ? rnd(-300, W) : rnd(-300, W); o.y = rnd(10, H * .45); o.s = rnd(120, 240); o.vx = rnd(6, 16); o.a = rnd(.35, .6); }
    else if (kind === 'aroma') { o.x = rnd(0, W); o.y = fresh ? rnd(H, H * 1.3) : rnd(0, H); o.s = rnd(24, 60); o.vy = rnd(-22, -42); o.sw = rnd(14, 34); o.a = rnd(.10, .2); o.sp = Math.random() < .35; }
    else if (kind === 'sunlight') { o.x = rnd(W * .35, W * 1.1); o.w = rnd(40, 120); o.a = rnd(.07, .15); o.sp = rnd(.15, .4); o.m = Math.random() < .5 ? 1 : 0; o.y = rnd(0, H); o.s = rnd(1, 2.4); o.vy = rnd(-4, -12); }
    return o;
  }
  function populate() {
    items = []; if (mode === 'off') return;
    var n = { leaves: 14, petals: 22, clouds: 6, aroma: 16, sunlight: 6 }[mode]; if (small()) n = Math.ceil(n * .6);
    for (var i = 0; i < n; i++) items.push(make(mode, false));
    if (mode === 'sunlight') for (var j = 0; j < (small() ? 10 : 20); j++) { var m = make('sunlight', false); m.mote = true; items.push(m); }
  }

  /* ---- drawing ---- */
  function drawLeaf(o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.r); ctx.globalAlpha = o.a * (dark() ? .8 : 1);
    ctx.fillStyle = o.c; ctx.beginPath(); ctx.moveTo(0, -o.s);
    ctx.bezierCurveTo(o.s * .85, -o.s * .4, o.s * .7, o.s * .6, 0, o.s);
    ctx.bezierCurveTo(-o.s * .7, o.s * .6, -o.s * .85, -o.s * .4, 0, -o.s); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -o.s); ctx.lineTo(0, o.s); ctx.stroke();
    ctx.restore();
  }
  function drawPetal(o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.r); ctx.globalAlpha = o.a; ctx.fillStyle = o.c;
    ctx.beginPath(); ctx.ellipse(0, 0, o.s, o.s * .55, 0, 0, 6.283); ctx.fill(); ctx.restore();
  }
  function drawCloud(o) {
    var d = dark(), a = o.a * (d ? .1 : .75);
    var parts = [[0, 0, 1], [.7, .15, .8], [-.7, .15, .75], [.3, -.3, .7], [-.25, -.25, .65]];
    parts.forEach(function (p) {
      var x = o.x + p[0] * o.s * .6, y = o.y + p[1] * o.s * .3, r = o.s * .35 * p[2];
      var g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(255,255,255,' + a + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
    });
  }
  function drawAroma(o) {
    if (o.sp) { ctx.save(); ctx.globalAlpha = Math.max(0, .5 * Math.sin(o.ph * 2) ) * (dark() ? 1 : .8); ctx.fillStyle = dark() ? '#bfe8c2' : '#d9a21b'; ctx.translate(o.x, o.y); ctx.rotate(.785);
      ctx.fillRect(-2, -2, 4, 4); ctx.fillRect(-6, -.6, 12, 1.2); ctx.fillRect(-.6, -6, 1.2, 12); ctx.restore(); return; }
    var g = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.s);
    var c = dark() ? '190,232,194' : '86,168,110';
    g.addColorStop(0, 'rgba(' + c + ',' + o.a + ')'); g.addColorStop(1, 'rgba(' + c + ',0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(o.x, o.y, o.s, 0, 6.283); ctx.fill();
  }
  function drawSun() {
    var d = dark();
    var g = ctx.createRadialGradient(W * .92, -40, 0, W * .92, -40, Math.max(W, H) * .8);
    g.addColorStop(0, d ? 'rgba(255,214,120,.16)' : 'rgba(255,214,120,.38)'); g.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    items.forEach(function (o) {
      if (o.mote) { ctx.globalAlpha = .35 + .35 * Math.sin(o.ph); ctx.fillStyle = d ? '#ffe9b0' : '#f2b94a'; ctx.beginPath(); ctx.arc(o.x, o.y, o.s, 0, 6.283); ctx.fill(); ctx.globalAlpha = 1; return; }
      var al = o.a * (.65 + .35 * Math.sin(o.ph)) * (d ? .6 : 1);
      var x0 = o.x, sk = H * .55;
      var bg = ctx.createLinearGradient(x0, 0, x0 - sk, H);
      bg.addColorStop(0, 'rgba(255,225,140,' + al + ')'); bg.addColorStop(1, 'rgba(255,225,140,0)');
      ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x0 + o.w, 0); ctx.lineTo(x0 + o.w - sk * 1.25, H); ctx.lineTo(x0 - sk * 1.25, H); ctx.closePath(); ctx.fill();
    });
  }

  function step(ts) {
    raf = requestAnimationFrame(step);
    var dt = Math.min(.05, (ts - last) / 1000 || .016); last = ts; t += dt;
    ctx.clearRect(0, 0, W, H);
    if (mode === 'sunlight') {
      items.forEach(function (o) { o.ph += dt * (o.mote ? 1.2 : o.sp); if (o.mote) { o.y += o.vy * dt; o.x += Math.sin(o.ph) * 6 * dt; if (o.y < -10) { o.y = H + 10; o.x = rnd(0, W); } } });
      drawSun(); return;
    }
    items.forEach(function (o) {
      o.ph += dt;
      if (mode === 'leaves' || mode === 'petals') {
        o.y += o.vy * dt; o.x += Math.sin(o.ph * .9) * o.sw * dt; o.r += o.vr * dt;
        if (o.y > H + 30) { var n = make(mode, true); n.y = -30; for (var k in n) o[k] = n[k]; }
        (mode === 'leaves' ? drawLeaf : drawPetal)(o);
      } else if (mode === 'clouds') {
        o.x += o.vx * dt; if (o.x > W + o.s) { o.x = -o.s * 1.2; o.y = rnd(10, H * .45); }
        drawCloud(o);
      } else if (mode === 'aroma') {
        o.y += o.vy * dt; o.x += Math.sin(o.ph * .8) * o.sw * dt; if (!o.sp) o.s += 4 * dt;
        if (o.y < -80) { var m = make('aroma', true); m.y = H + 40; for (var q in m) o[q] = m[q]; }
        drawAroma(o);
      }
    });
  }
  function start() { cancelAnimationFrame(raf); if (mode === 'off') { ctx.clearRect(0, 0, W, H); cv.style.display = 'none'; return; } cv.style.display = ''; last = performance.now(); raf = requestAnimationFrame(step); }
  function setMode(m) {
    mode = m; try { localStorage.setItem(KEY, m); } catch (e) {}
    populate(); start(); syncUI();
  }

  /* ---- picker ---- */
  var btn, pop;
  function isHi() { return document.documentElement.getAttribute('data-lang') === 'hi'; }
  function syncUI() {
    if (!btn) return;
    var cur = MODES.filter(function (m) { return m.k === mode; })[0];
    btn.textContent = cur.k === 'off' ? '🌿' : cur.e;
    pop.innerHTML = '<p class="amb-h"><span class="en">Page ambience</span><span class="hi" lang="hi">पेज का माहौल</span></p>' + MODES.map(function (m) {
      return '<button type="button" role="menuitemradio" aria-checked="' + (m.k === mode) + '" data-m="' + m.k + '"><i>' + m.e + '</i><span class="en">' + m.en + '</span><span class="hi" lang="hi">' + m.hi + '</span></button>';
    }).join('');
  }
  function buildUI() {
    btn = document.createElement('button'); btn.type = 'button'; btn.className = 'amb-btn';
    btn.setAttribute('aria-haspopup', 'true'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Page ambience'); btn.title = 'Page ambience';
    pop = document.createElement('div'); pop.className = 'amb-pop'; pop.setAttribute('role', 'menu'); pop.hidden = true;
    document.body.appendChild(btn); document.body.appendChild(pop);
    btn.addEventListener('click', function (e) { e.stopPropagation(); pop.hidden = !pop.hidden; btn.setAttribute('aria-expanded', String(!pop.hidden)); });
    pop.addEventListener('click', function (e) { var b = e.target.closest('button[data-m]'); if (b) { setMode(b.dataset.m); pop.hidden = true; btn.setAttribute('aria-expanded', 'false'); } });
    document.addEventListener('click', function (e) { if (!pop.hidden && !pop.contains(e.target)) { pop.hidden = true; btn.setAttribute('aria-expanded', 'false'); } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) { pop.hidden = true; btn.focus(); } });
    syncUI();
  }

  function init() {
    document.body.appendChild(cv); resize(); populate(); start(); buildUI();
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { resize(); populate(); }, 200); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) cancelAnimationFrame(raf); else start(); });
  }
  if (document.body) init(); else document.addEventListener('DOMContentLoaded', init);
})();
