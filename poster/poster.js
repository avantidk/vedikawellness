/* Poster Maker: draws a social media poster on a <canvas> in the visitor's browser.
   Nothing is uploaded anywhere: photos stay on the device and the PNG is saved locally. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var cv = $('pmCanvas'), ctx = cv.getContext('2d');

  var SIZES = { square: [1080, 1080], portrait: [1080, 1350], story: [1080, 1920], wide: [1200, 630] };
  var THEMES = {
    leaf:   { a: '#0d7a4c', b: '#34d399', text: '#ffffff', accent: '#fde68a' },
    saffron:{ a: '#c2410c', b: '#fbbf24', text: '#ffffff', accent: '#ffffff' },
    ocean:  { a: '#1d4ed8', b: '#38bdf8', text: '#ffffff', accent: '#fef08a' },
    night:  { a: '#0b1f17', b: '#1f4d3a', text: '#ffffff', accent: '#6ee7b7' },
    cream:  { a: '#fff7e6', b: '#ffe8b8', text: '#14301f', accent: '#0d7a4c' },
    rose:   { a: '#be185d', b: '#fb7185', text: '#ffffff', accent: '#fef3c7' }
  };
  var FONTS = { poppins: "'Poppins','Nunito',sans-serif", nunito: "'Nunito','Poppins',sans-serif", serif: "Georgia,'Times New Roman',serif" };

  var DEFAULTS = {
    size: 'square', theme: 'leaf', font: 'poppins', align: 'center', layout: 'text',
    kicker: 'Vedika Health and Wellness',
    heading: 'Eat Right. Feel Light.',
    sub: 'Simple Indian nutrition for lasting energy',
    body: 'Protein with every meal\nWalk 10 minutes after eating\nSleep before 11 PM',
    cta: 'Book your free 3-day demo',
    contact: 'vedikawellness.com  |  +91 81939 89452',
    logo: true, overlay: 45
  };
  var S = JSON.parse(JSON.stringify(DEFAULTS));
  var photo = null;      // HTMLImageElement of the uploaded picture
  var logo = new Image(); logo.src = '../img/logo-badge.webp'; logo.onload = draw;

  function wrap(text, maxW, font) {
    ctx.font = font;
    var out = [];
    String(text).split('\n').forEach(function (para) {
      if (!para.trim()) { out.push(''); return; }
      var words = para.split(/\s+/), line = '';
      words.forEach(function (w) {
        var t = line ? line + ' ' + w : w;
        if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t;
      });
      if (line) out.push(line);
    });
    return out;
  }
  function rr(x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function cover(img, x, y, w, h) {
    var r = Math.max(w / img.width, h / img.height), iw = img.width * r, ih = img.height * r;
    ctx.drawImage(img, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih);
  }

  function draw() {
    var d = SIZES[S.size], W = d[0], H = d[1], T = THEMES[S.theme], F = FONTS[S.font];
    cv.width = W; cv.height = H;
    var u = Math.min(W, H) / 1080;                   // scale unit so every size looks balanced
    var wide = S.size === 'wide';
    var pad = 80 * u * (wide ? 0.9 : 1);

    // background
    var g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, T.a); g.addColorStop(1, T.b);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // soft decorative circles
    ctx.globalAlpha = 0.12; ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(W * 0.92, H * 0.08, 260 * u, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(W * 0.05, H * 0.95, 200 * u, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;

    var photoBox = null;
    if (photo && S.layout === 'full') {
      cover(photo, 0, 0, W, H);
      ctx.fillStyle = 'rgba(0,0,0,' + (S.overlay / 100) + ')'; ctx.fillRect(0, 0, W, H);
    } else if (photo && S.layout === 'top') {
      var ph = wide ? H : H * 0.42;
      photoBox = wide ? { x: 0, y: 0, w: W * 0.4, h: H } : { x: 0, y: 0, w: W, h: ph };
      ctx.save(); ctx.beginPath(); ctx.rect(photoBox.x, photoBox.y, photoBox.w, photoBox.h); ctx.clip();
      cover(photo, photoBox.x, photoBox.y, photoBox.w, photoBox.h); ctx.restore();
    }
    var light = S.theme === 'cream' && !(photo && S.layout === 'full');
    var txt = light ? T.text : (photo && S.layout === 'full' ? '#fff' : T.text);
    var acc = light ? T.accent : (photo && S.layout === 'full' ? '#fde68a' : T.accent);

    // text column
    var x0 = pad, x1 = W - pad, top = pad;
    if (photoBox) { if (wide) x0 = photoBox.w + pad * 0.7; else top = photoBox.h + 50 * u; }
    var colW = x1 - x0, ax = S.align === 'left' ? x0 : S.align === 'right' ? x1 : (x0 + x1) / 2;
    ctx.textAlign = S.align; ctx.textBaseline = 'top';

    // build the text stack; if it does not fit the free space, shrink it step by step
    var big = wide ? 76 : 104, mid = wide ? 30 : 42, small = wide ? 26 : 38;
    var footH = S.contact.trim() ? 60 * u : 0;
    var free = H - top - pad - footH, blocks, total, k = 1;
    function build(k) {
      blocks = []; total = 0;
      function block(text, size, weight, color, gap, opts) {
        if (!String(text || '').trim()) return;
        size *= k; gap *= k;
        var font = weight + ' ' + size + 'px ' + F, lines = wrap(text, colW - (opts && opts.inset || 0), font);
        var b = { lines: lines, font: font, size: size, color: color, gap: gap, lh: (opts && opts.lh) || 1.22, opts: opts || {} };
        b.h = lines.length * size * b.lh + (b.opts.pill ? 44 * u * k : 0);
        total += b.h + gap; blocks.push(b);
      }
      block(S.kicker.toUpperCase(), wide ? 20 : 27, 700, acc, 26 * u, { spacing: 4 });
      block(S.heading, big * u, 700, txt, 22 * u, { lh: 1.1 });
      block(S.sub, mid * u, 600, txt, 34 * u, { alpha: 0.92 });
      var pts = S.body.split('\n').filter(function (l) { return l.trim(); });
      pts.forEach(function (l, i) { block(l.trim(), small * u, 600, txt, (i === pts.length - 1 ? 40 : 14) * u, { bullet: true, inset: 54 * u, lh: 1.25 }); });
      block(S.cta, wide ? 26 : 38, 700, '#0b2e1d', 0, { pill: true, lh: 1.2 });
    }
    build(k);
    while (total > free && k > 0.45) { k -= 0.04; build(k); }
    var y = top + Math.max(0, (free - total) / 2);

    blocks.forEach(function (b) {
      ctx.font = b.font; ctx.fillStyle = b.color;
      if (b.opts.alpha) ctx.globalAlpha = b.opts.alpha;
      if (b.opts.spacing && 'letterSpacing' in ctx) ctx.letterSpacing = b.opts.spacing + 'px';
      if (b.opts.pill) {
        var wmax = 0; b.lines.forEach(function (l) { wmax = Math.max(wmax, ctx.measureText(l).width); });
        var pw = wmax + 90 * u * k, ph2 = b.h, px = S.align === 'left' ? x0 : S.align === 'right' ? x1 - pw : ax - pw / 2;
        ctx.fillStyle = acc === '#ffffff' ? '#fde68a' : '#ffffff'; if (light) ctx.fillStyle = T.accent;
        rr(px, y, pw, ph2, ph2 / 2); ctx.fill();
        ctx.fillStyle = light ? '#fff' : '#0b2e1d'; ctx.textAlign = 'center';
        b.lines.forEach(function (l, i) { ctx.fillText(l, px + pw / 2, y + 22 * u * k + i * b.size * b.lh); });
        ctx.textAlign = S.align;
      } else {
        b.lines.forEach(function (l, i) {
          var ly = y + i * b.size * b.lh;
          if (b.opts.bullet && i === 0) {
            ctx.fillStyle = acc; ctx.beginPath();
            var bx = S.align === 'center' ? ax - ctx.measureText(l).width / 2 - 34 * u : S.align === 'left' ? x0 + 12 * u : x1 - ctx.measureText(l).width - 34 * u;
            ctx.arc(bx + 8 * u, ly + b.size * 0.55, 9 * u, 0, 7); ctx.fill(); ctx.fillStyle = b.color;
          }
          ctx.fillText(l, ax + (b.opts.bullet && S.align === 'left' ? 40 * u : 0), ly);
        });
      }
      if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
      ctx.globalAlpha = 1; y += b.h + b.gap;
    });

    // footer: contact line + logo badge
    if (S.contact.trim()) {
      ctx.font = '600 ' + (wide ? 20 : 28) * u + 'px ' + F; ctx.fillStyle = txt; ctx.globalAlpha = 0.9;
      ctx.textBaseline = 'alphabetic'; ctx.textAlign = S.align;
      ctx.fillText(S.contact, ax, H - pad * 0.55); ctx.globalAlpha = 1; ctx.textBaseline = 'top';
    }
    if (S.logo && logo.complete && logo.naturalWidth) {
      var ls = (wide ? 70 : 110) * u, lx = W - pad - ls + 20 * u, ly2 = pad - 30 * u;
      ctx.save(); ctx.beginPath(); ctx.arc(lx + ls / 2, ly2 + ls / 2, ls / 2 + 8 * u, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
      ctx.drawImage(logo, lx, ly2, ls, ls);
    }
  }

  /* ---- form wiring ---- */
  var TEXT = ['kicker', 'heading', 'sub', 'body', 'cta', 'contact'];
  TEXT.forEach(function (k) { $('pm-' + k).addEventListener('input', function (e) { S[k] = e.target.value; draw(); }); });
  ['size', 'font', 'overlay'].forEach(function (k) {
    $('pm-' + k).addEventListener('input', function (e) { S[k] = k === 'overlay' ? +e.target.value : e.target.value; draw(); });
  });
  $('pm-logo').addEventListener('change', function (e) { S.logo = e.target.checked; draw(); });
  function pick(groupId, key) {
    $(groupId).addEventListener('click', function (e) {
      var b = e.target.closest('[data-v]'); if (!b) return;
      S[key] = b.dataset.v;
      [].forEach.call($(groupId).children, function (c) { c.setAttribute('aria-pressed', c === b ? 'true' : 'false'); });
      draw();
    });
  }
  pick('pm-themes', 'theme'); pick('pm-align', 'align'); pick('pm-layout', 'layout');

  $('pm-photo').addEventListener('change', function (e) {
    var f = e.target.files && e.target.files[0]; if (!f) return;
    var url = URL.createObjectURL(f), im = new Image();
    im.onload = function () {
      photo = im; if (S.layout === 'text') { S.layout = 'top'; setPressed('pm-layout', 'top'); }
      $('pm-photo-clear').hidden = false; draw();
    };
    im.src = url;
  });
  $('pm-photo-clear').addEventListener('click', function () {
    photo = null; $('pm-photo').value = ''; this.hidden = true; S.layout = 'text'; setPressed('pm-layout', 'text'); draw();
  });
  function setPressed(id, v) { [].forEach.call($(id).children, function (c) { c.setAttribute('aria-pressed', c.dataset.v === v ? 'true' : 'false'); }); }

  $('pm-download').addEventListener('click', function () {
    cv.toBlob(function (blob) {
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob);
      a.download = 'vedika-poster-' + S.size + '.png'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
    }, 'image/png');
  });
  $('pm-reset').addEventListener('click', function () {
    S = JSON.parse(JSON.stringify(DEFAULTS)); photo = null; $('pm-photo').value = ''; $('pm-photo-clear').hidden = true;
    TEXT.forEach(function (k) { $('pm-' + k).value = S[k]; });
    $('pm-size').value = S.size; $('pm-font').value = S.font; $('pm-overlay').value = S.overlay; $('pm-logo').checked = true;
    setPressed('pm-themes', S.theme); setPressed('pm-align', S.align); setPressed('pm-layout', S.layout); draw();
  });

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  draw();
})();
