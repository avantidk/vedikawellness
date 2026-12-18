/* Annotation layer for Health Classes: pen, brush, highlighter, neon, laser pointer and eraser.
   Works with mouse, touch and stylus (pressure is used when the pen reports it).
   Notes are kept per slide while the page is open. Nothing is uploaded. */
const VWInk = (function () {
    'use strict';
    const KEY = 'vw-ink-prefs';
    const COLORS = ['#ef4444', '#f59e0b', '#16a34a', '#2563eb', '#a855f7', '#111827', '#ffffff'];
    const TOOLS = [
        ['pen', 'fa-pen', 'Pen', 'पेन'], ['brush', 'fa-paintbrush', 'Brush', 'ब्रश'], ['hl', 'fa-highlighter', 'Highlighter', 'हाइलाइटर'],
        ['neon', 'fa-wand-magic-sparkles', 'Neon', 'नियॉन'], ['laser', 'fa-bullseye', 'Laser', 'लेज़र'], ['eraser', 'fa-eraser', 'Eraser', 'इरेज़र']
    ];
    let prefs = { tool: 'pen', color: '#ef4444', size: 4 };
    try { Object.assign(prefs, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
    let root, cv, fx, ctx, fctx, bar, handle, pinned = false, hideT = 0, active = false, W = 0, H = 0, dpr = 1;
    const store = {};            // slide index -> [strokes]
    const hist = {};             // slide index -> [actions]
    let cur = null, laser = [], raf = 0, penSeen = false, lastPt = null, eraserPos = null;
    const hi = () => (window.currentLang || document.documentElement.getAttribute('data-lang')) === 'hi';
    const key = () => (typeof currentSlide === 'number' ? currentSlide : 0);
    const strokes = () => (store[key()] = store[key()] || []);
    const actions = () => (hist[key()] = hist[key()] || []);

    function build() {
        root = document.createElement('div'); root.className = 'vw-ink no-export'; root.setAttribute('aria-hidden', 'false');
        cv = document.createElement('canvas'); cv.className = 'vw-ink-cv';
        fx = document.createElement('canvas'); fx.className = 'vw-ink-fx';
        bar = document.createElement('div'); bar.className = 'vw-ink-bar'; bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'Annotation tools');
        handle = document.createElement('button'); handle.type = 'button'; handle.className = 'vi-handle'; handle.setAttribute('aria-label', 'Show annotation tools'); handle.innerHTML = '<i class="fa-solid fa-chevron-left"></i>';
        handle.addEventListener('click', () => setOpen(true, true));
        root.appendChild(cv); root.appendChild(fx); root.appendChild(bar); root.appendChild(handle); document.body.appendChild(root);
        ctx = cv.getContext('2d'); fctx = fx.getContext('2d');
        drawBar();
        bar.addEventListener('pointerenter', () => { barHover = true; clearTimeout(hideT); });
        bar.addEventListener('pointerleave', () => { barHover = false; if (!pinned) hideT = setTimeout(() => setOpen(false), 700); });
        cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
        cv.addEventListener('pointerleave', () => { eraserPos = null; });
        ['touchstart', 'touchmove', 'touchend'].forEach(t => cv.addEventListener(t, e => { e.stopPropagation(); e.preventDefault(); }, { passive: false }));
        cv.addEventListener('contextmenu', e => e.preventDefault());
        window.addEventListener('resize', () => { size(); redraw(); });
        window.addEventListener('keydown', e => {
            if (!active) return;
            if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); toggle(false); }
            else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); }
        }, true);
        size();
    }
    function size() {
        dpr = Math.min(window.devicePixelRatio || 1, 2); W = window.innerWidth; H = window.innerHeight;
        [cv, fx].forEach(c => { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); c.style.width = W + 'px'; c.style.height = H + 'px'; });
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) {} }

    function drawBar() {
        const T = (en, hin) => (hi() ? hin : en);
        bar.innerHTML =
            '<div class="vi-tools">' + TOOLS.map(t => `<button type="button" data-tool="${t[0]}" class="${prefs.tool === t[0] ? 'on' : ''}" title="${T(t[2], t[3])}" aria-label="${T(t[2], t[3])}"><i class="fa-solid ${t[1]}"></i></button>`).join('') + '</div>' +
            '<div class="vi-colors">' + COLORS.map(c => `<button type="button" data-color="${c}" class="${prefs.color === c ? 'on' : ''}" style="--c:${c}" aria-label="${c}"></button>`).join('') + '</div>' +
            `<label class="vi-size" title="${T('Size', 'आकार')}"><i class="fa-solid fa-circle" style="font-size:.5rem"></i><input type="range" min="1" max="16" value="${prefs.size}" aria-label="${T('Size', 'आकार')}"><i class="fa-solid fa-circle" style="font-size:1rem"></i></label>` +
            '<div class="vi-act">' +
            `<button type="button" data-a="undo" title="${T('Undo', 'पूर्ववत')}" aria-label="${T('Undo', 'पूर्ववत')}"><i class="fa-solid fa-rotate-left"></i></button>` +
            `<button type="button" data-a="clear" title="${T('Clear this slide', 'इस स्लाइड से मिटाएं')}" aria-label="${T('Clear', 'साफ़')}"><i class="fa-solid fa-trash-can"></i></button>` +
            `<button type="button" data-a="done" class="done" title="${T('Done', 'पूरा')}" aria-label="${T('Done', 'पूरा')}"><i class="fa-solid fa-check"></i><span>${T('Done', 'पूरा')}</span></button></div>`;
    }
    bindOnce();
    function bindOnce() {
        document.addEventListener('click', e => {
            const b = e.target.closest && e.target.closest('.vw-ink-bar button'); if (!b) return;
            if (b.dataset.tool) { prefs.tool = b.dataset.tool; save(); drawBar(); fctx && fctx.clearRect(0, 0, W, H); updateCursor(); }
            else if (b.dataset.color) { prefs.color = b.dataset.color; if (prefs.tool === 'eraser') prefs.tool = 'pen'; save(); drawBar(); updateCursor(); }
            else if (b.dataset.a === 'undo') undo();
            else if (b.dataset.a === 'clear') clearAll();
            else if (b.dataset.a === 'done') toggle(false);
        });
        document.addEventListener('input', e => { if (e.target.matches && e.target.matches('.vi-size input')) { prefs.size = +e.target.value; save(); } });
    }
    function updateCursor() { if (cv) cv.style.cursor = prefs.tool === 'eraser' ? 'cell' : prefs.tool === 'laser' ? 'none' : 'crosshair'; }

    /* ---- drawing ---- */
    function pt(e) { return { x: e.clientX, y: e.clientY, p: e.pointerType === 'pen' ? (e.pressure || 0.5) : (e.pressure && e.pressure !== 0.5 ? e.pressure : 0.5), t: performance.now() }; }
    function width(tool, s, p, speed) {
        if (tool === 'pen') return s * (0.55 + p * 0.9);
        if (tool === 'brush') return Math.max(s * 0.5, s * 2.1 * (0.35 + p) / (1 + Math.min(speed, 2.5) * 0.7));
        if (tool === 'hl') return s * 4.5;
        if (tool === 'neon') return s * 1.1;
        return s;
    }
    function seg(c, tool, color, a, b, s) {
        const dx = b.x - a.x, dy = b.y - a.y, dt = Math.max(1, b.t - a.t), speed = Math.sqrt(dx * dx + dy * dy) / dt;
        c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = color;
        if (tool === 'hl') { c.globalAlpha = .38; c.globalCompositeOperation = 'multiply'; c.lineCap = 'butt'; }
        if (tool === 'neon') { c.shadowColor = color; c.shadowBlur = 14; }
        c.lineWidth = width(tool, s, (a.p + b.p) / 2, speed);
        c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
        if (tool === 'neon') { c.shadowBlur = 0; c.strokeStyle = '#ffffff'; c.globalAlpha = .85; c.lineWidth = Math.max(1, c.lineWidth * .35); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); }
        c.restore();
    }
    function drawStroke(c, st) {
        const pts = st.pts.map(q => ({ x: q.x * W, y: q.y * H, p: q.p, t: q.t }));
        if (pts.length === 1) { pts.push({ x: pts[0].x + .1, y: pts[0].y, p: pts[0].p, t: pts[0].t + 1 }); }
        if (st.tool === 'hl') {
            // draw highlighter as one path so overlaps do not stack within a stroke
            c.save(); c.globalAlpha = .38; c.globalCompositeOperation = 'multiply'; c.lineCap = 'butt'; c.lineJoin = 'round'; c.strokeStyle = st.color; c.lineWidth = st.size * 4.5;
            c.beginPath(); c.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i].x, pts[i].y); c.stroke(); c.restore(); return;
        }
        for (let i = 1; i < pts.length; i++) seg(c, st.tool, st.color, pts[i - 1], pts[i], st.size);
    }
    function redraw() { if (!ctx) return; ctx.clearRect(0, 0, W, H); (store[key()] || []).forEach(st => drawStroke(ctx, st)); }

    function down(e) {
        if (!active) return;
        if (e.pointerType === 'pen') penSeen = true;
        if (penSeen && e.pointerType === 'touch') return;          // palm rejection once a stylus is used
        e.preventDefault(); cv.setPointerCapture(e.pointerId);
        if (!pinned) setOpen(false); else if (root.classList.contains('open') && !barHover) { pinned = false; setOpen(false); }
        const p = pt(e); lastPt = p;
        if (prefs.tool === 'laser') { laser.push(Object.assign({ gap: true }, p)); loop(); return; }
        if (prefs.tool === 'eraser') { cur = { erase: true, removed: [] }; eraseAt(p); return; }
        cur = { tool: prefs.tool, color: prefs.color, size: prefs.size, pts: [{ x: p.x / W, y: p.y / H, p: p.p, t: p.t }] };
    }
    function move(e) {
        if (!active) return;
        if (penSeen && e.pointerType === 'touch') return;
        const evs = (e.getCoalescedEvents && e.getCoalescedEvents()) || [e];
        if (prefs.tool === 'eraser') { eraserPos = { x: e.clientX, y: e.clientY }; loop(); }
        if (prefs.tool === 'laser') { eraserPos = null; const p = pt(e); laser.push(p); lastPt = p; loop(); return; }
        if (!cur || !(e.buttons || e.pressure > 0 || e.pointerType === 'touch')) return;
        evs.forEach(ev => {
            const p = pt(ev);
            if (cur.erase) { eraseAt(p); return; }
            const prev = cur.pts[cur.pts.length - 1], a = { x: prev.x * W, y: prev.y * H, p: prev.p, t: prev.t };
            if (Math.hypot(p.x - a.x, p.y - a.y) < .8) return;
            cur.pts.push({ x: p.x / W, y: p.y / H, p: p.p, t: p.t });
            if (cur.tool !== 'hl') seg(ctx, cur.tool, cur.color, a, p, cur.size); else { redraw(); drawStroke(ctx, cur); }
        });
    }
    function up(e) {
        if (!cur) { return; }
        if (cur.erase) { if (cur.removed.length) actions().push({ type: 'erase', removed: cur.removed }); }
        else { strokes().push(cur); actions().push({ type: 'add', stroke: cur }); }
        cur = null; try { cv.releasePointerCapture(e.pointerId); } catch (x) {}
    }
    function eraseAt(p) {
        const r = Math.max(10, prefs.size * 3.5), list = strokes();
        for (let i = list.length - 1; i >= 0; i--) {
            const st = list[i];
            if (st.pts.some(q => Math.hypot(q.x * W - p.x, q.y * H - p.y) < r + st.size)) { cur.removed.push({ i, stroke: st }); list.splice(i, 1); }
        }
        redraw(); eraserPos = { x: p.x, y: p.y }; loop();
    }
    function undo() {
        const a = actions().pop(); if (!a) return;
        if (a.type === 'add') { const l = strokes(), k = l.indexOf(a.stroke); if (k >= 0) l.splice(k, 1); }
        else { a.removed.sort((x, y) => x.i - y.i).forEach(r => strokes().splice(Math.min(r.i, strokes().length), 0, r.stroke)); }
        redraw();
    }
    function clearAll() {
        const l = strokes(); if (!l.length) return;
        actions().push({ type: 'erase', removed: l.map((s, i) => ({ i, stroke: s })) }); store[key()] = []; redraw();
    }

    /* ---- laser trail + eraser ring (own canvas, cleared every frame) ---- */
    function loop() { if (!raf) raf = requestAnimationFrame(frame); }
    function frame(ts) {
        raf = 0; fctx.clearRect(0, 0, W, H); const now = performance.now(), life = 650;
        if (prefs.tool === 'laser') {
            laser = laser.filter(p => now - p.t < life);
            fctx.save(); fctx.lineCap = 'round'; fctx.lineJoin = 'round';
            for (let i = 1; i < laser.length; i++) {
                if (laser[i].gap) continue; const a = laser[i - 1], b = laser[i], k = 1 - (now - b.t) / life;
                fctx.strokeStyle = `rgba(255,40,40,${(k * .55).toFixed(3)})`; fctx.shadowColor = '#ff2d2d'; fctx.shadowBlur = 12; fctx.lineWidth = 3 + 7 * k; fctx.beginPath(); fctx.moveTo(a.x, a.y); fctx.lineTo(b.x, b.y); fctx.stroke();
            }
            fctx.restore();
            if (lastPt && laser.length) { fctx.save(); fctx.fillStyle = '#ff2a2a'; fctx.shadowColor = '#ff2a2a'; fctx.shadowBlur = 22; fctx.beginPath(); fctx.arc(lastPt.x, lastPt.y, 8, 0, 6.283); fctx.fill(); fctx.fillStyle = '#fff'; fctx.beginPath(); fctx.arc(lastPt.x, lastPt.y, 3, 0, 6.283); fctx.fill(); fctx.restore(); }
            if (laser.length) loop();
        } else if (prefs.tool === 'eraser' && eraserPos) {
            fctx.save(); fctx.strokeStyle = 'rgba(30,30,30,.7)'; fctx.lineWidth = 1.5; fctx.setLineDash([4, 3]); fctx.beginPath(); fctx.arc(eraserPos.x, eraserPos.y, Math.max(10, prefs.size * 3.5), 0, 6.283); fctx.stroke(); fctx.restore();
        }
    }

    /* ---- tool box: hidden at the right edge, slides in when the pointer goes there ---- */
    function setOpen(on, pin) {
        clearTimeout(hideT); if (!root) return; root.classList.toggle('open', on); if (pin) pinned = on;
        if (on) hideT = setTimeout(() => { if (!pinned && !barHover) setOpen(false); }, 4500);
    }
    let barHover = false;
    function edge(e) {
        if (!active || !root) return;
        const x = e.touches ? e.touches[0].clientX : e.clientX;
        if (W - x < 64) setOpen(true);
        else if (root.classList.contains('open') && !barHover && !pinned && W - x > 150) { clearTimeout(hideT); hideT = setTimeout(() => { if (!barHover) setOpen(false); }, 350); }
    }
    document.addEventListener('mousemove', edge);
    document.addEventListener('pointermove', e => { if (e.pointerType === 'pen') edge(e); });

    /* ---- public ---- */
    function toggle(force) {
        if (!root) build();
        active = typeof force === 'boolean' ? force : !active;
        root.classList.toggle('on', active); document.body.classList.toggle('ink-on', active);
        if (active) { drawBar(); size(); redraw(); updateCursor(); pinned = false; setOpen(true); }
        else { fctx.clearRect(0, 0, W, H); laser = []; root.classList.remove('open'); }
    }
    function onSlide() { if (!root) return; cur = null; redraw(); if (fctx) fctx.clearRect(0, 0, W, H); }
    return { toggle, onSlide, undo, isActive: () => active };
})();
window.VWInk = VWInk;
