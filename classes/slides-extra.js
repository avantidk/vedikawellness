/* =====================================================================
   VEDIKA HEALTH CLASSES - EXTRA SLIDE TYPES
   Interactive tools that any topic can drop into its slide list:
     poll, hours-poll, sleep-cycle, sleep-compare, caffeine, flip-cards,
     artery, lipid-checker, waist-check, oil-counter, challenge,
     sugar-sort, sugar-body, sugar-limit, sugar-day, sugar-inside, sugar-compare,
     sugar-label, sources,
     ms-auto, ms-arm, ms-sponge, ms-heart, ms-age, ms-chair, ms-protein
     brand-vibrant (cover), db-stats, db-rise, db-world, db-sugar, db-key, db-resist, db-reason, db-belly,
     db-body, db-remit, db-plate, db-med, db-risk,
     fl-sim (3D picture with steps), fl-serve, fl-order, fl-reveal, fl-inside, fl-check, fl-videos, fl-news
   Any of these slides can carry a "source" text: it is printed under the slide.
   Each one is a function (slide, ctx) -> html, registered on VW_EXTRA.
   Add a new interactive slide type here once and every topic can use it.
   ===================================================================== */
(function () {
    'use strict';
    const T = (hi, en) => currentLang === 'hi' ? hi : en;
    const W = window.VWW = { yes: 0, no: 0, tsp: 3, days: {}, sex: 'm' };

    const head = (slide, ctx) => `
        <div class="mb-4 ${ctx.arrangement === 'centered' ? 'text-center' : ''} anim-item">
            <h2 ${ctx.editable(`title.${currentLang}`)} class="text-2xl sm:text-4xl lg:text-5xl font-extrabold anim-text-shimmer mb-1">${slide.title[currentLang]}</h2>
            ${slide.subtitle ? `<p ${ctx.editable(`subtitle.${currentLang}`)} class="text-sm sm:text-lg lg:text-xl muted-text font-semibold">${slide.subtitle[currentLang]}</p>` : ''}
        </div>`;
    const sexSelect = () => `<select id="vw-sex" data-change-action="VWW.setSex" data-args='["$value"]' class="w-full p-2.5 rounded-xl border-2 border-gray-300 bg-white light-surface text-gray-900 font-bold text-sm"><option value="m" ${W.sex === 'm' ? 'selected' : ''}>${T('पुरुष', 'Man')}</option><option value="f" ${W.sex === 'f' ? 'selected' : ''}>${T('महिला', 'Woman')}</option></select>`;
    const tag = (hi, en, tone) => `<p class="font-extrabold text-base sm:text-lg ${tone === 'g' ? 'text-emerald-700 hi-emerald' : tone === 'y' ? 'text-amber-700 hi-amber' : 'text-rose-700 hi-rose'}">${tone === 'g' ? '✅' : tone === 'y' ? '⚠️' : '❌'} ${T(hi, en)}</p>`;
    const numBox = (id, label, ph) => `<label class="block p-4 rounded-2xl accent-box border border-gray-300/70 shadow-sm"><span class="block text-sm font-extrabold contrast-card-title mb-1.5">${label}</span><input type="number" inputmode="decimal" id="${id}" placeholder="${ph || ''}" data-input-action="VWW.${id === 'vw-wv' ? 'waist' : 'lipid'}" class="w-full p-2.5 rounded-xl border-2 border-gray-300 bg-white light-surface text-gray-900 font-bold text-lg"></label>`;
    const note = (hi, en) => `<p class="text-xs sm:text-sm muted-text font-semibold mt-2">${T(hi, en)}</p>`;

    const TONES = { emerald: ['#10b981', '#047857'], amber: ['#f59e0b', '#b45309'], rose: ['#f43f5e', '#be123c'], sky: ['#0ea5e9', '#0369a1'], purple: ['#a855f7', '#7e22ce'], teal: ['#14b8a6', '#0f766e'] };
    const L = o => (o && (o[currentLang] || o.en)) || '';
    /* photo mosaic: 1 to 4 images fill one frame */
    const mosaic = (imgs, ctx, path, alt) => {
        const list = (Array.isArray(imgs) ? imgs : [imgs]).filter(Boolean).slice(0, 4);
        const im = (u, i) => `<div class="vf-tile">${ctx.renderReplaceableImage(u, currentSlide, `${path}.${i}`, alt)}</div>`;
        return `<div class="vf-mosaic vf-m${list.length}">${list.map(im).join('')}</div>`;
    };
    /* coloured range bar: segs = [[weight, colour, label], ...] */
    const rangeBar = (title, segs, sub) => `
        <div class="vf-range">
            <div class="vf-range-title">${title}${sub ? `<span>${sub}</span>` : ''}</div>
            <div class="vf-range-bar">${segs.map(g => `<div style="flex:${g[0]};background:${g[1]}"><b>${g[2]}</b></div>`).join('')}</div>
        </div>`;
    const G = '#15803d', Y = '#b45309', R = '#be123c';

    /* ---------- state helpers called from data-action buttons (see engine.js) ---------- */
    W.vote = k => { W[k]++; renderSlide(); };
    W.hrs = null; W.stage = 0; W.cmp = 'short'; W.drink = 0; W.hour = 16; W.flip = {};
    W.pickHours = i => { W.hrs = +i; renderSlide(); };
    W.pickStage = i => { W.stage = +i; document.querySelectorAll('#slide-content .vs-seg').forEach((b, j) => { b.classList.toggle('on', j === W.stage); b.setAttribute('aria-pressed', j === W.stage); }); const s = bySl('sleep-cycle'); put('vs-stage', stageText(s)); simPut('#slide-content', BRAIN[W.stage]); };
    const BRAIN = [{ act: .45, amp: .35, fq: 4, c: '#7dd3fc' }, { act: .35, amp: .5, fq: 3, sp: 1, c: '#818cf8' }, { act: .14, amp: 1, fq: 1, c: '#34d399' }, { act: .95, amp: .3, fq: 5, c: '#f472b6' }];
    const stageText = s => { const k = s.stages[W.stage]; return `<h3 class="contrast-card-title">${L(k.title)}</h3><p>${L(k.desc)}</p><p class="vs-chip">🛠️ ${L(k.repair)}</p>`; };
    const cmpOut = s => s.meters.map(m => `<div class="vs-meter"><span class="contrast-card-title">${L(m.label)}</span><div class="vs-bar"><i style="width:${m[W.cmp]}%;background:${W.cmp === 'short' ? '#be123c' : '#047857'}"></i></div><b>${L(m[W.cmp + 'Text'])}</b></div>`).join('');
    W.pickCmp = k => { W.cmp = k; document.querySelectorAll('#slide-content [data-cmp]').forEach(b => { b.className = b.dataset.cmp === k ? 'on ' + (k === 'short' ? 'bad' : 'good') : ''; }); const s = bySl('sleep-compare'); document.querySelectorAll('#vs-cmp .vs-meter').forEach((e, i) => { const m = s.meters[i], b = e.querySelector('i'); b.style.width = m[k] + '%'; b.style.background = k === 'short' ? '#be123c' : '#047857'; e.querySelector('b').textContent = L(m[k + 'Text']); }); };
    const cafP = () => ({ f: +Math.pow(.5, (23 - W.hour) / 5).toFixed(3), k: W.drink ? 1 : 0 });
    W.pickDrink = i => { W.drink = +i; document.querySelectorAll('#slide-content [data-dr]').forEach(b => { b.className = +b.dataset.dr === W.drink ? 'on good' : ''; }); W.caf(W.hour); };
    W.flipCard = i => { W.flip[i] = !W.flip[i]; renderSlide(); };
    const clock = h => currentLang === 'hi' ? `${h < 12 ? 'सुबह' : h < 16 ? 'दोपहर' : h < 20 ? 'शाम' : 'रात'} ${h % 12 || 12} बजे` : `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`;
    W.cafOut = () => {
        const s = slidesData.find(x => x.type === 'caffeine'), d = s.drinks[W.drink], f = Math.pow(0.5, (23 - W.hour) / 5);
        return `<p class="vs-big">${Math.round(f * 100)}% <small>≈ ${Math.round(d.mg * f)} mg ${T('रात 11 बजे बाकी', 'left at 11 PM')}</small></p>
            <div class="vs-bar"><i style="width:${f * 100}%;background:${f > .4 ? '#be123c' : f > .2 ? '#b45309' : '#047857'}"></i></div>
            <p class="vs-msg">${d.emoji} ${clock(W.hour)}: ${f > .4 ? T('बहुत बाकी है। नींद हल्की हो सकती है।', 'A lot is left. Sleep may be lighter.') : f > .2 ? T('कुछ बाकी है। थोड़ा पहले पिएँ।', 'Some is left. Try drinking earlier.') : T('बेहतर समय।', 'A kinder time to drink it.')}</p>`;
    };
    W.caf = v => { W.hour = +v; const o = document.getElementById('vs-caf'); if (o) o.innerHTML = W.cafOut(); const l = document.getElementById('vs-time'); if (l) l.textContent = clock(W.hour); simPut('#slide-content', cafP()); };
    W.setSex = v => { W.sex = v; if (document.getElementById('vw-wv')) W.waist(); else W.lipid(); };
    W.lipid = function () {
        const v = id => parseFloat((document.getElementById(id) || {}).value), m = W.sex === 'm';
        const ldl = v('vw-ldl'), hdl = v('vw-hdl'), tg = v('vw-tg');
        let r = '';
        if (ldl) r += ldl < 100 ? tag('LDL: उत्तम', 'LDL: optimal', 'g') : ldl < 130 ? tag('LDL: लगभग उत्तम', 'LDL: near optimal', 'g') : ldl < 160 ? tag('LDL: सीमा रेखा पर', 'LDL: borderline high', 'y') : tag('LDL: अधिक', 'LDL: high', 'r');
        if (hdl) r += hdl < (m ? 40 : 50) ? tag('HDL: कम', 'HDL: low', 'r') : tag('HDL: स्वस्थ', 'HDL: healthy', 'g');
        if (tg) r += tg < 150 ? tag('ट्राइग्लिसराइड: सामान्य', 'Triglycerides: normal', 'g') : tg < 200 ? tag('ट्राइग्लिसराइड: सीमा पर', 'Triglycerides: borderline', 'y') : tag('ट्राइग्लिसराइड: अधिक', 'Triglycerides: high', 'r');
        document.getElementById('vw-res').innerHTML = (r || `<p class="muted-text font-semibold">${T('ऊपर अपनी रिपोर्ट के आँकड़े भरें', 'Enter your numbers above')}</p>`) + note('केवल सामान्य सीमाएँ। रिपोर्ट अपने डॉक्टर को दिखाएँ।', 'General ranges only. Discuss your report with your doctor.');
    };
    W.waist = function () {
        const v = parseFloat((document.getElementById('vw-wv') || {}).value), hi = v >= (W.sex === 'm' ? 90 : 80);
        if (v) simSet('.vf-belly', { t: Math.max(0, Math.min(1, +((v - (W.sex === 'm' ? 90 : 80) + 20) / 45).toFixed(3))), f: W.sex === 'm' ? 0 : 1, cm: v });
        document.getElementById('vw-res').innerHTML = v ? (hi ? tag('जोखिम रेखा से ऊपर। जाँच कराएँ।', 'Above the risk line. Consider a health check.', 'r') : tag('जोखिम रेखा से नीचे। बनाए रखें।', 'Below the risk line. Keep it up.', 'g')) : '';
    };
    W.artery = function (p) {
        const pl = document.getElementById('vw-plaque'), msg = document.getElementById('vw-artery-msg');
        if (!pl) return;
        simSet('#slide-content', { pl: +(p / 140).toFixed(2) });
        pl.setAttribute('d', `M180 30Q300 ${30 + p} 420 30ZM180 190Q300 ${190 - p} 420 190Z`);
        msg.textContent = p < 40 ? T('खुली धमनी: खून आसानी से बहता है', 'Open artery: blood flows freely') : p < 100 ? T('प्लाक धमनी को संकरा कर रहा है', 'Plaque is narrowing the artery') : T('गंभीर रुकावट: हार्ट अटैक और स्ट्रोक का जोखिम', 'Severe narrowing: heart attack and stroke risk rises');
    };
    W.kind = 'oil'; W.rev = {};
    W.oilOut = () => {
        const t = W.tsp;
        return `<div class="text-center"><span class="text-4xl sm:text-5xl font-black primary-text">${t} ${T('चम्मच', 'tsp')}</span> <span class="text-xl sm:text-2xl font-extrabold muted-text">= ${t * 40} kcal</span></div>
            <p class="text-center font-bold muted-text">${(t * 4.5).toFixed(1)} g ${T('फैट', 'fat')} • ${(t / 3).toFixed(1)} ${T('बड़े चम्मच', 'tbsp')} • ${T('महीने में', 'per month')} ${(t * 150 / 1000).toFixed(1)} L ${T('(एक व्यक्ति)', '(one person)')}</p>
            <p class="text-center text-sm sm:text-base font-extrabold mt-1 ${t > 5 ? 'text-rose-700 hi-rose' : 'text-emerald-700 hi-emerald'}">${t > 5 ? T('सुझाव: दिन में लगभग 3–5 चम्मच तक रखें', 'Tip: keep it around 3–5 tsp a day') : T('बढ़िया! यह सुझाई गई सीमा के भीतर है', 'Nice! This is inside the suggested range')}</p>`;
    };
    W.oilApply = pour => {
        const t = W.tsp, $ = id => document.getElementById(id);
        const jar = $('vf-jar-oil'); if (!jar) return;
        const y = 192 * (1 - t / 12);
        simPut('#vf-oil', { t, g: W.kind === 'ghee' ? 1 : 0 });
        jar.style.transform = `translateY(${y}px)`;
        $('vf-pan-oil').style.transform = `scale(${Math.sqrt(t / 12).toFixed(3)})`;
        $('vf-pan-sheen').style.opacity = t ? 1 : 0;
        document.querySelectorAll('.vf-sp').forEach((e, i) => { e.classList.toggle('on', i < t); e.classList.toggle('over', i >= 5); });
        $('vf-oil-out').innerHTML = W.oilOut();
        const sl = $('vf-slider'); if (sl) sl.value = t;
        const tl = $('vf-table-n'); if (tl) tl.textContent = t ? t + ' ' + T('चम्मच', 'tsp') : T('खाली मेज़', 'Empty table');
        if (pour) {
            const st = $('vf-stream'), svg = $('vf-jar-svg');
            st.setAttribute('height', Math.max(8, 74 + y - 56));
            svg.classList.remove('pour'); void svg.getBoundingClientRect(); svg.classList.add('pour');
        }
    };
    W.oil = v => { const up = +v > W.tsp; W.tsp = +v; W.oilApply(up); };
    W.oilStep = d => { const n = Math.max(0, Math.min(12, W.tsp + d)); if (n !== W.tsp) W.oil(n); };
    W.setKind = k => {
        W.kind = k;
        const box = document.getElementById('vf-oil'); if (!box) return;
        simPut('#vf-oil', { t: W.tsp, g: k === 'ghee' ? 1 : 0 });
        box.style.setProperty('--oil', k === 'ghee' ? '#f3cf6b' : '#f2a900');
        box.querySelectorAll('[data-kind]').forEach(b => b.classList.toggle('on', b.dataset.kind === k));
    };
    W.reveal = i => {
        W.rev[i] = true;
        const g = document.querySelector(`.vf-glass[data-i="${i}"]`);
        if (g) { g.classList.add('gone'); g.parentElement.classList.add('vf-pop'); g.disabled = true; }
        const left = document.querySelectorAll('.vf-glass:not(.gone)').length, nb = document.getElementById('vf-next');
        if (nb) { nb.disabled = !left; nb.innerHTML = left ? `👆 ${T('अगला दिखाएँ', 'Reveal next')} (${left})` : `✅ ${T('सब दिख गए', 'All revealed')}`; }
    };
    W.revealNext = () => { const g = document.querySelector('.vf-glass:not(.gone)'); if (g) W.reveal(+g.dataset.i); };
    W.day = i => { W.days[i] = !W.days[i]; const n = Object.values(W.days).filter(Boolean).length; renderSlide(); if (n === 7) VWQuiz.celebrate(); };


    /* ---------- sugar class: state and drawing ---------- */
    const TSP = 4;                                                    /* 1 level teaspoon of sugar = about 4 g */
    const one = n => (Math.round(n * 10) / 10).toString();
    const bySl = type => slidesData.find(x => x.type === type) || {};
    /* 3D scene (classes/sim3d.js) drawn over a plain drawing, which stays for browsers without 3D */
    const sim = (name, p, alt) => `<div class="sim3 sim-${name}" data-sim="${name}" data-p='${JSON.stringify(p)}'>${alt}</div>`;
    const simSet = (box, p) => { const e = document.querySelector(box + ' .sim-on[data-sim]'); if (e) e.dataset.p = JSON.stringify(p); return !!e; };
    /* like simSet, but also before the 3D engine has started */
    const simPut = (box, p) => { const e = document.querySelector(box + ' [data-sim]'); if (e) e.dataset.p = JSON.stringify(Object.assign(JSON.parse(e.dataset.p), p)); };

    /* ---------- live 3D picture: slide.sim = { name, at, p, secs, modes: [{ label, text, tone, p }] } ---------- */
    const SP = {}, simList = s => [].concat((s && s.sim) || []), spP = (x, m) => Object.assign({ k: x.key }, x.p, m && m.p);
    W.simPic = (s, path, alt) => {
        const n = simList(s).findIndex(x => (x.at || 'image') === path); if (n < 0) return '';
        const x = simList(s)[n], ms = x.modes || [], i = SP.slide === s ? SP[n] || 0 : 0;
        const q = Object.assign({ key: n + '-' + x.name }, x);
        return `<div class="sp" data-sp="${n}"><div class="sim3 sim-${x.name}" data-sim="${x.name}" data-p='${esc(JSON.stringify(spP(q, ms[i])))}'>${alt}</div>${ms.length ? `<div class="sp-bar"><p class="sp-text">${L(ms[i].text)}</p><div class="sp-btns">${ms.map((m, j) => `<button data-action="VWW.spGo" data-args="[${n},${j}]" aria-pressed="${i === j}" class="sp-b ${i === j ? 'on' : ''} t-${m.tone || 'g'}">${L(m.label)}</button>`).join('')}</div></div>` : ''}</div>`;
    };
    W.spGo = (n, i) => {
        const s = slidesData[currentSlide], x = simList(s)[n], e = document.querySelector(`#slide-content [data-sp="${n}"]`); if (!x || !e) return;
        SP.slide = s; SP[n] = i; e.querySelector('[data-sim]').dataset.p = JSON.stringify(spP(Object.assign({ key: n + '-' + x.name }, x), x.modes[i]));
        const t = e.querySelector('.sp-text'); t.textContent = L(x.modes[i].text); t.style.animation = 'none'; void t.offsetWidth; t.style.animation = '';
        e.querySelectorAll('.sp-b').forEach((b, j) => { b.classList.toggle('on', j === i); b.setAttribute('aria-pressed', j === i); });
    };

    /* ---------- autopilot: simulators play by themselves; any tap or drag hands over control ---------- */
    const still = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
    const ap = { t: 0, i: 0, on: !still, steps: null, at: null };
    const btns = (sel, ms) => () => Array.from(document.querySelectorAll('#slide-content ' + sel), (_, i) => [() => { const b = document.querySelectorAll('#slide-content ' + sel)[i]; if (b) b.click(); }, ms]);
    const slide2 = (fn, from, to, secs, by) => { const n = Math.round(Math.abs(to - from) / by), a = []; for (let i = 0; i <= n; i++) { const v = from + (to - from) * i / n; a.push([() => { fn(Math.round(v)); const r = document.querySelector('#slide-content input[type=range]'); if (r) r.value = Math.round(v); }, secs * 1000 / (n + 1)]); } return a; };
    const wait = ms => [() => {}, ms];
    const AUTO = {
        'artery': () => [...slide2(v => W.artery(v), 0, 140, 11, 2), wait(3500), ...slide2(v => W.artery(v), 140, 0, 4, 4), wait(2000)],
        'sugar-body': btns('[data-b]', 10000), 'sugar-limit': btns('[data-l]', 6000), 'sugar-inside': btns('button[data-p]', 6000), 'sugar-compare': btns('[data-m]', 7000),
        'db-rise': btns('[data-rise]', 7000), 'db-resist': btns('[data-res]', 8000), 'db-body': btns('[data-org]', 5500), 'db-plate': btns('[data-pl]', 8000), 'db-med': btns('[data-med]', 10000),
        'db-sugar': () => [...slide2(v => W.sugSet(v), 85, 260, 12, 2.5), wait(3500), ...slide2(v => W.sugSet(v), 260, 85, 4, 5), wait(2500)],
        'db-belly': () => ['m', 'f'].flatMap(k => [[() => W.bellySex(k), 600], ...slide2(v => W.bellySet(v), 72, 112, 9, 1), wait(3000)]),
        'db-remit': () => [...slide2(v => W.lostSet(v), 0, 20, 12, 1), wait(5000)],
        'ms-sponge': btns('[data-act]', 8000), 'ms-arm': () => [0, 2, 5, 10].map(k => [() => { W.armKg(k); W.armGo(); }, 6600]),
        'ms-heart': () => [...slide2(v => W.heartAge(v), 20, 80, 14, 5), wait(5000)], 'ms-age': () => [...slide2(v => W.agePick(v), 30, 90, 16, 5), wait(5000)],
        'oil-counter': () => [...slide2(v => W.oil(v), 0, 12, 16, 1), wait(4000), ...slide2(v => W.oil(v), 12, 3, 4, 3), wait(6000)],
        'fl-sim': btns('[data-ft]', 8000), 'fl-news': btns('[data-fn]', 12000),
        'fl-serve': () => slidesData[currentSlide].items.flatMap((x, i) => [[() => W.flServPick(i), 2500], ...Array.from({ length: flMax(x) }, (_, n) => [() => { W.flServ(n + 1); const r = document.querySelector('#slide-content input[type=range]'); if (r) r.value = n + 1; }, 2600]), wait(3000)]),
        'fl-reveal': () => slidesData[currentSlide].items.flatMap((x, i) => [[() => W.flRev(i), 3500], [() => W.flTurn(), 9500]]),
        'sleep-cycle': btns('.vs-seg', 7500), 'sleep-compare': btns('[data-cmp]', 7000),
        'caffeine': () => [...slide2(v => W.caf(v), 6, 22, 14, 1), wait(4000)]
    };
    const apStop = () => { clearTimeout(ap.t); ap.t = 0; };
    const apRun = () => { apStop(); if (!ap.on || !ap.steps || !ap.steps.length || document.hidden) return; const x = ap.steps[ap.i++ % ap.steps.length]; x[0](); ap.t = setTimeout(apRun, x[1]); };
    const apPill = () => { const b = document.querySelector('#slide-content .auto-pill'); if (b) { b.innerHTML = ap.on ? `<i aria-hidden="true"></i>⏸ ${T('अपने आप', 'Auto')}` : `▶ ${T('अपने आप चलाएँ', 'Play')}`; b.classList.toggle('live', ap.on); b.setAttribute('aria-label', ap.on ? T('अपने आप चलना रोकें', 'Stop auto play') : T('अपने आप चलाएँ', 'Start auto play')); } const c = document.getElementById('slide-content'); if (c) c.setAttribute('aria-live', ap.on && ap.steps ? 'off' : 'polite'); };
    W.autoGo = () => { ap.on = !ap.on; apPill(); apStop(); if (ap.on) apRun(); };
    const apStart = s => {
        apStop(); ap.steps = null; if (!s || (typeof isEditMode !== 'undefined' && isEditMode)) { apPill(); return; }
        const own = AUTO[s.type], pics = simList(s).map((x, n) => [x, n]).filter(q => (q[0].modes || []).length > 1);
        if (own) ap.steps = own(); else if (pics.length) { const m = Math.max(...pics.map(q => q[0].modes.length)); ap.steps = Array.from({ length: m }, (_, i) => [() => pics.forEach(([x, n]) => W.spGo(n, i % x.modes.length)), (pics[0][0].secs || 8) * 1000]); }
        if (ap.at !== s) { ap.at = s; ap.on = !still; ap.i = 0; }
        if (!ap.steps || !ap.steps.length) { ap.steps = null; apPill(); return; }
        const root = document.getElementById('slide-content'), r = root.querySelector('input[type=range]');
        const box = root.querySelector('.sp-btns,.vs-toggle,.vf-ctl,.fl-steps') || (r && r.parentElement) || root.querySelector('.vs-track') || root.firstElementChild;
        const b = document.createElement('button'); b.type = 'button'; b.className = 'auto-pill'; b.dataset.action = 'VWW.autoGo'; (box.tagName === 'LABEL' || box.classList.contains('vs-track') ? box.parentElement.insertBefore(b, box) : box.appendChild(b)); apPill();
        ap.t = setTimeout(apRun, pics.length || own && s.type !== 'artery' ? 900 : 1600);
    };
    const mine = e => { const t = e.target; if (e.isTrusted && ap.on && ap.steps && t.closest && t.closest('#slide-content') && t.closest('button,input,select') && !t.closest('.auto-pill')) { ap.on = false; apStop(); apPill(); } };
    ['click', 'input'].forEach(k => document.addEventListener(k, mine, true));
    document.addEventListener('visibilitychange', () => { if (!document.hidden && ap.on && ap.steps) apRun(); });
    document.addEventListener('vwsim', () => { clearTimeout(ap.f); ap.f = setTimeout(() => window.VWFit && VWFit(), 60); });
    const put = (id, html) => { const e = document.getElementById(id); if (e) e.innerHTML = html; };
    /* the 3D engine is fetched only when a slide needs it */
    let simTag;
    const simLoad = () => { if (simTag || window.VWSim || !document.querySelector('[data-sim]')) return; simTag = document.createElement('script'); simTag.src = (((window.VW_CLASS || {}).base) || '../') + 'sim3d.js?v=' + (((window.VW_CLASS || {}).sim) || '1'); document.head.appendChild(simTag); };
    const mark = (attr, val, cls) => document.querySelectorAll(`#slide-content [${attr}]`).forEach(b => { b.className = b.getAttribute(attr) === String(val) ? 'on ' + cls : ''; });
    const cubes = (n, warnAt, cls) => Array.from({ length: Math.ceil(n - 0.05) }, (_, i) => `<i class="sg-cube${i >= warnAt ? ' over' : ''}${n - i < 0.75 ? ' half' : ''} ${cls || ''}" style="--i:${i}"></i>`).join('');
    W.sort = {}; W.body = 'fruit'; W.lim = 1; W.dayN = {}; W.ins = 0; W.sw = 'tsp'; W.lab = {}; W.labBad = {};

    W.sortOut = s => {
        const done = s.items.filter((_, i) => W.sort[i]).length, ok = s.items.filter((x, i) => W.sort[i] === x.kind).length;
        return `<div class="sg-sort">${s.items.map((x, i) => {
            const a = W.sort[i], right = a === x.kind;
            return `<div class="sg-card accent-box ${a ? (right ? 'ok' : 'no') : ''}"><div class="sg-cimg"><img src="${x.image}" alt="${esc(L(x.name))}" loading="lazy">${a ? `<span class="sg-stamp ${x.kind}">${x.kind === 'n' ? '🌿 ' + T('प्राकृतिक', 'Natural') : '🥄 ' + T('ऐडेड', 'Added')}</span>` : ''}</div>
                <b class="contrast-card-title">${L(x.name)}</b>
                ${a ? `<p class="sg-why">${right ? '✅' : '❌'} ${L(x.why)}</p>` : `<div class="sg-ab"><button data-action="VWW.sortPick" data-args="[${i},&quot;n&quot;]">🌿 ${T('प्राकृतिक', 'Natural')}</button><button data-action="VWW.sortPick" data-args="[${i},&quot;a&quot;]">🥄 ${T('ऐडेड', 'Added')}</button></div>`}</div>`;
        }).join('')}</div>
        <p class="vs-react primary-text">${done ? `${ok} / ${done} ${T('सही', 'right')} ${done === s.items.length ? (ok === done ? '🏆' : '👏') : ''}` : '👆 ' + T('हर चीज़ के लिए चुनें', 'Choose for each food')}</p>`;
    };
    W.sortPick = (i, k) => { const s = bySl('sugar-sort'); if (W.sort[i]) return; W.sort[i] = k; put('sg-sort', W.sortOut(s)); VWFit(); if (s.items.every((x, j) => W.sort[j] === x.kind)) VWQuiz.celebrate(); };

    W.bodyPick = k => { W.body = k; mark('data-b', k, k === 'fruit' ? 'sg-g' : 'bad'); put('sg-body', W.bodyOut(bySl('sugar-body'))); };
    W.bodyOut = s => {
        const f = W.body === 'fruit', d = s[W.body], col = f ? '#16a34a' : '#e11d48', n = f ? 5 : 14, dur = f ? 7 : 3;
        const path = 'M60 150C120 150 130 150 190 150S300 150 350 150S430 150 480 150';
        const lab = (x, y, t) => `<text x="${x}" y="${y}" text-anchor="middle" class="sg-t">${t}</text>`;
        const ends = [['M480 150C540 150 560 60 625 60', 60], ['M480 150H625', 150], ['M480 150C540 150 560 240 625 240', 240]];
        const busy = f ? 0 : 2;
        return `<div class="sg-journey accent-box">${sim('gut', { fruit: f ? 1 : 0 }, `<svg viewBox="0 0 815 300" role="img" aria-label="${esc(L(d.aria))}">
            <path d="${path}" class="sg-tube"/>${ends.map((e, i) => `<path d="${e[0]}" class="sg-tube thin" ${i === busy ? `style="stroke:${col};stroke-opacity:.45"` : ''}/>`).join('')}
            <circle cx="60" cy="150" r="42" fill="#fff" stroke="${col}" stroke-width="5"/><text x="60" y="166" text-anchor="middle" font-size="44">${f ? '🍎' : '🥤'}</text>
            <rect x="180" y="96" width="112" height="108" rx="44" fill="#fde68a" stroke="#d97706" stroke-width="4"/>
            ${f ? `<g class="sg-net">${[0, 1, 2, 3].map(i => `<path d="M${200 + i * 24} 104V196M186 ${120 + i * 20}H286"/>`).join('')}</g>` : ''}
            <rect x="372" y="104" width="112" height="92" rx="46" fill="#fecaca" stroke="#dc2626" stroke-width="4"/><text x="428" y="164" text-anchor="middle" font-size="40">🩸</text>
            ${[['💪', T('मसल', 'Muscles')], ['🫀', T('लिवर', 'Liver')], ['🟡', T('चर्बी', 'Fat store')]].map((o, i) => `<g ${i === busy ? 'class="sg-pulse"' : ''}><circle cx="650" cy="${ends[i][1]}" r="34" fill="#fff" stroke="${i === busy ? col : '#94a3b8'}" stroke-width="4"/>${i === 1 ? `<path d="M628 142q6-14 26-12q20 2 19 14q-2 16-22 19q-10 2-15 8q-10-10-8-29z" fill="#9a3412"/>` : `<text x="650" y="${ends[i][1] + 12}" text-anchor="middle" font-size="32">${o[0]}</text>`}</g><text x="692" y="${ends[i][1] + 7}" class="sg-t">${o[1]}</text>`).join('')}
            ${lab(60, 222, T('मुँह', 'Mouth'))}${lab(236, 232, f ? T('फाइबर = ब्रेक', 'Fibre = brake') : T('कोई ब्रेक नहीं', 'No brake'))}${lab(428, 226, T('खून', 'Blood'))}
            <g class="sg-dots">${Array.from({ length: n }, (_, i) => `<rect x="-7" y="-7" width="14" height="14" rx="3" fill="#fff" stroke="${col}" stroke-width="3"><animateMotion dur="${dur}s" begin="-${(i * dur / n).toFixed(2)}s" repeatCount="indefinite" path="${path}${ends[f ? i % 2 : [2, 1, 2, 0][i % 4]][0].slice(8)}"/></rect>`).join('')}</g>
        </svg>`)}</div>
        <div class="sg-low"><div class="sg-curve accent-box"><p class="contrast-card-title">${T('खून में शुगर, खाने के बाद', 'Blood sugar after you have it')}</p><svg viewBox="0 0 400 130" role="img" aria-label="${esc(L(d.curve))}"><rect x="0" y="62" width="400" height="44" fill="#bbf7d0" opacity=".6"/><path pathLength="100" class="sg-line" stroke="${col}" d="${f ? 'M8 98C70 98 90 64 160 64S290 92 392 96' : 'M8 98C50 98 62 10 112 10S190 118 250 116S330 100 392 98'}"/></svg><small class="muted-text">${T('समझाने के लिए चित्र, माप नहीं', 'A picture to explain, not a measurement')}</small></div>
        <div class="sg-pts">${d.points.map(p => `<p class="accent-box contrast-card-title"><span>${p.emoji}</span>${L(p.text)}</p>`).join('')}</div></div>`;
    };

    W.limPick = i => { W.lim = i; mark('data-l', i, 'sg-l' + i); put('sg-lim', W.limOut(bySl('sugar-limit'))); };
    W.limOut = s => { const l = s.levels[W.lim]; return `<p class="sg-huge sg-c${W.lim}">${L(l.big)}</p>${sim('glass', { t: l.tsp || 0, id: W.lim }, `<div class="sg-row">${l.tsp ? cubes(l.tsp, 6) : '<span class="sg-zero">🚫🥄</span>'}</div>`)}<p class="vs-msg contrast-card-title">${L(l.text)}</p><p class="muted-text sg-small">${T('1 डली = 1 छोटा चम्मच ≈ 4 g', '1 cube = 1 teaspoon ≈ 4 g')}</p>`; };

    W.dayAdd = (i, d) => { const s = bySl('sugar-day'); W.dayN[i] = Math.max(0, Math.min(9, (W.dayN[i] || 0) + d)); put('sg-n' + i, W.dayN[i]); put('sg-jar', W.dayOut(s)); };
    W.dayOut = s => {
        const g = s.items.reduce((a, x, i) => a + (W.dayN[i] || 0) * x.g, 0), t = g / TSP, pct = Math.min(100, g / 75 * 100), k = g <= 25 ? 0 : g <= 50 ? 1 : 2;
        const msg = !g ? T('👈 अपना आज का दिन जोड़ें', '👈 Add what you had today') : [T('😊 बढ़िया! सीमा के भीतर', '😊 Great! Inside the limit'), T('😐 25 g की सीमा पार', '😐 Over the 25 g target'), T('😮 50 g से भी ज़्यादा!', '😮 Even over 50 g!')][k];
        return `<div class="sg-jarbox"><div class="sg-jar"><i class="sg-fill k${k}" style="height:${pct}%"></i><u style="bottom:33.3%"><b>25 g</b></u><u style="bottom:66.6%"><b>50 g</b></u></div>
            <div><p class="sg-huge sg-c${k === 2 ? 2 : k + 1}">${one(t)} <small>${T('चम्मच', 'tsp')}</small></p><p class="vs-msg contrast-card-title">= ${one(g)} g ${T('ऐडेड शुगर', 'added sugar')}</p></div></div>
            <p class="vs-msg contrast-card-title">${msg}</p><div class="sg-row sm">${cubes(Math.min(t, 30), 25 / TSP)}</div>`;
    };

    W.inPick = i => { W.ins = i; mark('data-p', i, ''); put('sg-in', W.inOut(bySl('sugar-inside'))); };
    W.inOut = s => {
        const p = s.products[W.ins], g = p.per100 * p.amount / 100, t = g / TSP, day = Math.round(g / 25 * 100);
        return `<div class="sg-see"><div class="sg-packimg"><img src="${p.image}" alt="${esc(L(p.name))}"></div><div class="sg-glass" role="img" aria-label="${one(t)} ${T('चम्मच चीनी', 'teaspoons of sugar')}">${sim('glass', { t: +t.toFixed(2), id: W.ins }, `<div class="sg-heap">${cubes(t, 25 / TSP, 'drop')}</div>`)}</div></div>
            <div class="sg-facts"><h3>${L(p.name)} <small>${L(p.serve)}</small></h3><p class="sg-huge">${one(t)} <small>${T('चम्मच ऐडेड शुगर', 'tsp added sugar')}</small></p>
            <div class="sg-meter"><i style="--w:${Math.min(day, 100)}%" class="${day > 100 ? 'k2' : day > 40 ? 'k1' : 'k0'}"></i></div><p class="vs-msg">${one(g)} g = ${T(`दिन की 25 g सीमा का ${day}%`, `${day}% of the 25 g daily target`)}</p></div>`;
    };

    W.swPick = m => { W.sw = m; mark('data-m', m, 'sg-g'); put('sg-sw', W.swOut(bySl('sugar-compare'))); };
    W.swOut = s => {
        const k = W.sw === 'tsp' ? .05 : 1;
        const bar = (lab, v, w, c) => `<div class="sg-b"><span class="contrast-card-title">${lab}</span><b class="contrast-card-title">${v}</b><div class="vs-bar"><i style="width:${Math.min(100, w)}%;background:${c}"></i></div></div>`;
        return s.items.map(x => { const fe = x.iron * k, need = fe / 19 * 100; return `<div class="sg-sweet accent-box"><div class="sg-cimg"><img src="${x.image}" alt="${esc(L(x.name))}" loading="lazy"><span class="sg-stamp a">🥄 ${T('ऐडेड शुगर', 'Added sugar')}</span></div><h3 class="contrast-card-title">${L(x.name)}</h3><p class="muted-text">${L(x.what)}</p>
            ${bar(T('कैलोरी', 'Calories'), Math.round(x.kcal * k) + ' kcal', x.kcal / 4, '#ea580c')}${bar(T('दिन के आयरन का', 'Of daily iron need'), (need < 1 ? '<1' : Math.round(need)) + '%', need, '#0f766e')}</div>`; }).join('');
    };

    W.labPick = i => { const s = bySl('sugar-label'); if (s.words[i].sugar) W.lab[i] = 1; else W.labBad[i] = 1; put('sg-lab', W.labOut(s)); if (s.words.every((w, j) => !w.sugar || W.lab[j]) && s.words[i].sugar) VWQuiz.celebrate(); };
    W.labOut = s => { const all = s.words.filter(w => w.sugar).length, n = Object.keys(W.lab).length; return `<p class="sg-pt">🍪 ${L(s.packTitle)}</p><p class="sg-ing"><b>${T('सामग्री', 'INGREDIENTS')}:</b> ${s.words.map((w, i) => `<button data-action="VWW.labPick" data-args="[${i}]" class="${W.lab[i] ? 'hit' : W.labBad[i] ? 'miss' : ''}">${L(w)}</button>`).join(' ')}</p><p class="sg-score">🔎 ${n} / ${all} ${T('छिपी शुगर मिली', 'hidden sugars found')} ${n === all ? '🏆' : ''}</p>`; };

    /* ---------- food label class: state and drawing (fl-*). Every slide keeps its own state, so a type can be used more than once ---------- */
    W.fl = {};
    const flS = () => slidesData[currentSlide], flD = d => (W.fl[currentSlide] = W.fl[currentSlide] || Object.assign({}, d));
    const flTabs = (list, on, fn) => `<div class="vs-toggle db-tg anim-item">${list.map((t, i) => `<button data-action="VWW.${fn}" data-args="[${i}]" data-ft="${i}" aria-pressed="${on === i}" class="${on === i ? 'on' : ''}">${t}</button>`).join('')}</div>`;
    const flMark = i => document.querySelectorAll('#slide-content [data-ft]').forEach((b, j) => { b.classList.toggle('on', j === i); b.setAttribute('aria-pressed', j === i); });
    const flSay = x => `<h3 class="contrast-card-title">${x.emoji ? `<span>${x.emoji}</span>` : ''}${L(x.title)}</h3>${x.big ? `<p class="fl-big t-${x.tone || 'g'}">${L(x.big)}</p>` : ''}<p class="muted-text">${L(x.text)}</p>${x.key ? `<p class="fl-key">${x.key.map(k => `<span style="--c:${k.c}">${L(k)}</span>`).join('')}</p>` : ''}`;
    /* 3D picture with steps */
    W.flStep = i => { const s = flS(), d = flD({ i: 0 }); d.i = i; flMark(i); put('fl-say', flSay(s.steps[i])); const e = document.querySelector('#slide-content .fl-stage [data-sim]'); if (e) e.dataset.p = JSON.stringify(s.steps[i].p); };
    /* servings */
    const flNice = n => (n >= 10 ? Math.round(n) : one(n)), flMax = x => Math.min(7, Math.max(1, Math.ceil(x.pack / x.serve - .05)));
    const flServP = (x, on) => ({ n: +(x.pack / x.serve).toFixed(2), on, c: x.c, dry: x.dry ? 1 : 0, q: +((x.dry ? x.fat / 4.5 : x.sugar / TSP) * x.serve / 100).toFixed(2) });
    W.flServOut = (x, n) => {
        const all = n >= flMax(x), amt = all ? x.pack : n * x.serve, k = amt / 100, g = (x.dry ? x.fat : x.sugar) * k, cap = x.dry ? 67 : 50, pct = Math.round(g / cap * 100), u = x.unit;
        return `<p class="fl-amt contrast-card-title">${all ? T('पूरा पैक', 'The whole pack') : T(`${n} सर्विंग`, `${n} serving${n > 1 ? 's' : ''}`)}: ${amt} ${u}</p>
            <div class="fl-trio"><p><b>${Math.round(x.kcal * k)}</b><span>kcal</span></p><p class="hot"><b>${flNice(g)} g</b><span>${x.dry ? T('वसा', 'fat') : T('ऊपर की चीनी', 'added sugar')}</span></p><p><b>${x.dry ? flNice(x.salt * k) + ' g' : flNice(g / TSP)}</b><span>${x.dry ? T('नमक', 'salt') : T('चम्मच चीनी', 'spoons of sugar')}</span></p></div>
            <p class="fl-cap"><span>${T(`दिन के ${cap} g का (लेबल वाला पैमाना)`, `Of the ${cap} g a day used on Indian labels`)}</span><b>${pct}%</b></p><div class="vs-bar"><i style="width:${Math.min(100, pct)}%;background:${pct > 100 ? '#be123c' : pct > 50 ? '#b45309' : '#047857'}"></i></div>
            <p class="vs-msg">${n === 1 && !all ? T('लेबल पर छपा % बस इतने का है।', 'The % printed on the label is only for this much.') : all ? L(x.note) : T('अब लेबल का % भी इतने गुना।', `Now multiply the label’s % by ${n}.`)}</p>`;
    };
    W.flServ = n => { const d = flD({ i: 0, n: 1 }), x = flS().items[d.i]; d.n = +n; put('fl-serv', W.flServOut(x, d.n)); simPut('#slide-content', flServP(x, d.n)); };
    W.flServPick = i => { const d = flD({ i: 0, n: 1 }); d.i = i; d.n = 1; renderSlide(); };
    /* tap the first three */
    W.flOrdOut = (s, d) => {
        const x = s.packs[d.i], pr = window.VWPrint, done = pr || d.pick.length >= 3, ok = d.pick.filter(j => x.picks[j].n).length;
        return `<div class="fl-two"><div class="fl-front accent-box">${x.image ? `<img src="${x.image}" alt="${esc(L(x.name))}" loading="lazy">` : `<span class="fl-emo">${x.emoji}</span>`}<div><b class="contrast-card-title">${L(x.name)}</b><p class="muted-text">${L(x.ask)}</p></div></div>
            <div>${done ? `<div class="fl-stage fl-pod">${sim('podium', { k: 'q', n: 3, c: [1, 2, 3].map(r => x.picks.find(w => w.n === r).c), t: [1, 2, 3].map(r => { const w = x.picks.find(q => q.n === r); return [w.en, w.hi]; }) }, `<ol class="fl-plain">${[1, 2, 3].map(r => `<li>${L(x.picks.find(w => w.n === r))}</li>`).join('')}</ol>`)}</div>
                <p class="db-say">${pr ? '' : `${ok === 3 ? '🏆' : '🔎'} ${ok} / 3. `}${L(x.why)}</p>` : `<p class="fl-how contrast-card-title">${T('कौन सी 3 चीज़ें सबसे ज़्यादा हैं? 3 चुनें।', 'Which 3 are in it the most? Pick 3.')} (${d.pick.length}/3)</p><div class="fl-chips">${x.picks.map((w, j) => `<button data-action="VWW.flOrd" data-args="[${j}]" aria-pressed="${d.pick.includes(j)}" class="${d.pick.includes(j) ? 'on' : ''}"><i style="--c:${w.c}"></i>${L(w)}</button>`).join('')}</div>`}</div></div>`;
    };
    W.flOrd = j => { const s = flS(), d = flD({ i: 0, pick: [] }); d.pick = d.pick.includes(j) ? d.pick.filter(q => q !== j) : d.pick.concat(j); put('fl-ord', W.flOrdOut(s, d)); simLoad(); VWFit(); if (d.pick.length === 3 && d.pick.every(q => s.packs[d.i].picks[q].n)) VWQuiz.celebrate(); };
    W.flOrdGo = i => { const d = flD({ i: 0, pick: [] }); d.i = i; d.pick = []; flMark(i); put('fl-ord', W.flOrdOut(flS(), d)); VWFit(); };
    /* front of the pack against the back */
    W.flRevOut = (s, d) => {
        const x = s.items[d.i], open = d.open || window.VWPrint, sp = x.eat && x.eat.sugar ? x.eat.sugar / TSP : 0;
        return `<div class="fl-rev"><div class="fl-front2 accent-box"><p class="fl-tagp y">👀 ${T('सामने दिखता है', 'The front shows')}</p>${x.image ? `<img src="${x.image}" alt="${esc(L(x.name))}" loading="lazy">` : `<span class="fl-emo">${x.emoji}</span>`}<div class="fl-says">${x.front.map(f => `<span>${L(f)}</span>`).join('')}</div></div>
            <div class="fl-back accent-box ${open ? 'open' : ''}"><p class="fl-tagp ${x.good ? 'g' : 'r'}">🔍 ${T('पीछे लिखा है', 'The back says')}</p>
            ${open ? `<div class="fl-in"><p class="fl-top3">${x.top.map((t, i) => `<span><b>${['🥇', '🥈', '🥉'][i]}</b>${L(t)}</span>`).join('')}</p>
                <div class="fl-bars">${x.bars.map((b, i) => `<div style="--i:${i}"><span class="contrast-card-title">${L(b.name)}</span><i><u style="width:${Math.max(.8, Math.min(100, b.v / s.max * 100))}%;background:${b.c}"></u></i><b class="contrast-card-title">${b.v} g</b></div>`).join('')}<small class="muted-text">${T('हर 100 ' + (s.unit || 'g') + ' में, पैक पर छपे आँकड़े', 'In every 100 ' + (s.unit || 'g') + ', figures printed on the pack')}</small></div>
                ${x.eat ? `<p class="fl-eat contrast-card-title">${L(x.eat)}${sp ? ` <span class="fl-sp" role="img" aria-label="${one(sp)} ${T('चम्मच चीनी', 'spoons of sugar')}">${Array.from({ length: Math.min(20, Math.ceil(sp - .15)) }, (_, i) => `<i class="${sp - i < .75 ? 'half' : ''}" style="--i:${i}"></i>`).join('')}</span><b>≈ ${one(sp)} ${T('चम्मच ऊपर की चीनी', 'spoons of added sugar')}</b>` : ''}</p>` : ''}
                <p class="fl-catch ${x.good ? 'g' : ''}">${x.good ? '👍' : '💡'} ${L(x.catch)}</p>${x.p ? `<button class="vf-btn fl-open" data-action="VWW.flOpen" data-arg="${x.p}">🔍 ${T('हर सामग्री अलग करके देखें', 'See every ingredient separated')}</button>` : ''}</div>`
            : `<button class="fl-turn" data-fo data-action="VWW.flTurn"><span aria-hidden="true">🔄</span>${T('पैक पलटें', 'Turn the pack over')}</button>`}</div></div>`;
    };
    W.flRev = i => { const d = flD({ i: 0, open: 0 }); d.i = i; d.open = 0; flMark(i); put('fl-rev', W.flRevOut(flS(), d)); VWFit(); };
    W.flTurn = () => { const d = flD({ i: 0, open: 0 }); d.open = 1; put('fl-rev', W.flRevOut(flS(), d)); VWFit(); };
    /* What's Inside tool: live in a frame on the website, a link in downloaded copies */
    const flTool = (p, embed) => `${EXPORTED ? 'https://vedikawellness.com' : ''}${currentLang === 'hi' ? '/hi' : ''}/studio/whats-inside/?${embed ? 'embed=1&' : ''}p=${p}`;
    W.flOpen = p => {
        if (EXPORTED) { window.open(flTool(p), '_blank', 'noopener'); return; }
        W.flClose(); const o = document.createElement('div'), back = document.activeElement; o.id = 'fl-over'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', T('अंदर क्या है', 'What’s Inside'));
        o.innerHTML = `<div><p>🔍 ${T('अंदर क्या है', 'What’s Inside')}<button type="button" data-action="VWW.flClose" aria-label="${T('बंद करें', 'Close')}">✕</button></p><iframe src="${flTool(p, 1)}" title="${T('अंदर क्या है', 'What’s Inside')}"></iframe></div>`;
        o.addEventListener('click', e => { if (e.target === o) W.flClose(); }); o._back = back; (document.fullscreenElement || document.body).appendChild(o); o.querySelector('button').focus();
    };
    W.flClose = () => { const o = document.getElementById('fl-over'); if (o) { o.remove(); if (o._back && o._back.isConnected) o._back.focus(); } };
    document.addEventListener('keydown', e => { const o = document.getElementById('fl-over'); if (!o) return; if (e.key === 'Escape') W.flClose(); if (e.key !== 'Tab') { e.stopPropagation(); if (/^(Arrow|Page| $|Escape)/.test(e.key)) e.preventDefault(); } }, true);
    W.flIn = i => { const d = flD({ i: 0 }), x = flS().items[i]; d.i = i; flMark(i); const f = document.querySelector('#slide-content .fl-frame iframe'); if (f) f.src = flTool(x.p, 1); const a = document.getElementById('fl-full'); if (a) a.href = flTool(x.p); };
    /* check your own pack: UK traffic-light cut-offs, per 100 g or 100 ml */
    const LIM = { food: { sugar: [5, 22.5], sat: [1.5, 5], salt: [.3, 1.5] }, drink: { sugar: [2.5, 11.25], sat: [.75, 2.5], salt: [.3, .75] } };
    W.flCheckOut = d => {
        const v = k => (d[k] === '' || d[k] == null || isNaN(+d[k]) || +d[k] < 0 ? null : +d[k]), lim = LIM[d.kind], na = v('na'), pack = v('pack'), sug = v('sugar'), u = d.kind === 'drink' ? 'ml' : 'g';
        const row = (nm, x, l, un, per) => { const z = x == null ? 3 : x > l[1] ? 2 : x > l[0] ? 1 : 0; return `<div class="fl-light z${z}"><i aria-hidden="true"></i><span>${nm}</span><b>${x == null ? T('भरें', 'fill in') : [T('कम', 'LOW'), T('मध्यम', 'MEDIUM'), T('ज़्यादा', 'HIGH')][z]}</b>${per && x != null && pack ? `<small>${per}</small>` : ''}</div>`; };
        const g = sug != null && pack ? sug * pack / 100 : 0;
        return row(T('चीनी', 'Sugar'), sug, lim.sugar, 'g', T(`पूरे पैक में ${flNice(g)} g ≈ ${flNice(g / TSP)} चम्मच`, `Whole pack: ${flNice(g)} g ≈ ${flNice(g / TSP)} spoons`)) + row(T('सैचुरेटेड वसा', 'Saturated fat'), v('sat'), lim.sat, 'g', T(`पूरे पैक में ${flNice(v('sat') * pack / 100)} g`, `Whole pack: ${flNice(v('sat') * pack / 100)} g`)) + row(T('नमक', 'Salt'), na == null ? null : na * 2.5 / 1000, lim.salt, 'g', T(`सोडियम ${na} mg = नमक ${one((na || 0) * .0025)} g प्रति 100 ${u}`, `Sodium ${na} mg = ${one((na || 0) * .0025)} g salt per 100 ${u}`));
    };
    const FC = { kind: 'food', sugar: '', sat: '', na: '', pack: '' };
    W.flCheck = (k, v) => { const d = flD(FC); d[k] = v; put('fl-check', W.flCheckOut(d)); };
    W.flKind = k => { const d = flD(FC); d.kind = k; document.querySelectorAll('#slide-content [data-fk]').forEach(b => { b.classList.toggle('on', b.dataset.fk === k); b.setAttribute('aria-pressed', b.dataset.fk === k); }); put('fl-check', W.flCheckOut(d)); };
    W.flSample = i => { const d = flD(FC), x = flS().samples[i]; Object.assign(d, x.v, { s: i }); ['sugar', 'sat', 'na', 'pack'].forEach(k => { const e = document.getElementById('fl-' + k); if (e) e.value = d[k]; }); document.querySelectorAll('#slide-content [data-fs]').forEach((b, j) => b.classList.toggle('on', j === i)); W.flKind(d.kind); };
    /* advertisement beside the label: the player loads only after a tap */
    const ytThumb = x => `<button class="fl-play" data-action="VWW.flPlay"><span class="fl-tv" aria-hidden="true">${x.emoji}</span><b>▶ ${T('विज्ञापन चलाएँ', 'Play the video')}</b><small>${L(x.video)}</small></button>`;
    W.flVidOut = x => `<div class="fl-two fl-vid"><div><div id="fl-tube" class="fl-tube">${ytThumb(x)}</div><p class="fl-yt"><a href="https://www.youtube.com/watch?v=${x.yt}" target="_blank" rel="noopener" data-edit-guard>↗ ${T('YouTube पर देखें', 'Watch on YouTube')}</a> <span class="muted-text">${L(x.by)}</span></p></div>
        <div class="fl-vs"><div class="accent-box"><p class="fl-tagp y">📺 ${T('विज्ञापन और सामने का पैक', 'The advert and the front')}</p><p class="contrast-card-title">${L(x.claim)}</p></div><div class="accent-box"><p class="fl-tagp r">🔍 ${T('लेबल', 'The label')}</p><p class="contrast-card-title">${L(x.label)}</p></div><p class="db-tip">${L(x.lesson)}</p></div></div>`;
    W.flVid = i => { flD({ i: 0 }).i = i; flMark(i); put('fl-vid', W.flVidOut(flS().items[i])); VWFit(); };
    W.flPlay = () => { const x = flS().items[flD({ i: 0 }).i]; if (EXPORTED || !navigator.onLine) { window.open('https://www.youtube.com/watch?v=' + x.yt, '_blank', 'noopener'); return; } put('fl-tube', `<iframe src="https://www.youtube-nocookie.com/embed/${x.yt}?autoplay=1&rel=0" title="${esc(L(x.video))}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`); };
    /* news board */
    W.flNewsOut = x => `<div class="fl-case accent-box"><h3 class="contrast-card-title"><span>${x.emoji}</span>${L(x.name)} <small>${L(x.when)}</small></h3><div class="fl-3">${[['📣', T('मामला क्या था', 'What it was about'), x.claim], ['⚖️', T('क्या हुआ', 'What happened'), x.happened], ['📍', T('अब कहाँ है', 'Where it stands'), x.now]].map((r, i) => `<div style="--i:${i}"><b>${r[0]} ${r[1]}</b><p class="contrast-card-title">${L(r[2])}</p></div>`).join('')}</div><p class="db-tip">👉 ${L(x.lesson)}</p><p class="fl-src muted-text">📚 ${x.links.map(k => `<a href="${esc(k.url)}" target="_blank" rel="noopener" data-edit-guard>${esc(k.org)}</a>`).join(' • ')}</p></div>`;
    W.flNews = i => { flD({ i: 0 }).i = i; document.querySelectorAll('#slide-content [data-fn]').forEach((b, j) => { b.classList.toggle('on', j === i); b.setAttribute('aria-pressed', j === i); }); put('fl-news', W.flNewsOut(flS().cases[i])); VWFit(); };

    /* ---------- fats class only: scale each slide up (or down) to fill the stage ---------- */
    /* ---------- muscles class: state and drawing (ms-*) ---------- */
    const r0 = Math.round, num = n => n.toLocaleString('en-IN');
    W.auto = {}; W.bend = 25; W.kg = 5; W.act = 'sit'; W.hAge = 40; W.mAge = 70;
    W.chair = { age: 0, sex: 'm', n: 0, left: 30, on: false, done: false }; W.pMeal = 0; W.pKg = 60; W.pOld = 0; W.pAdd = {};
    let msTimer = null, msRaf = 0;
    const msStop = () => { clearInterval(msTimer); msTimer = null; cancelAnimationFrame(msRaf); msRaf = 0; if (W.chair.on) { W.chair.on = false; W.chair.left = 30; W.chair.n = 0; put('ms-chair', W.chairOut()); } };

    /* game: who is the boss, you or autopilot? */
    W.autoOut = s => {
        const done = s.items.filter((_, i) => W.auto[i]).length, ok = s.items.filter((x, i) => W.auto[i] === x.kind || (W.auto[i] && x.kind === 'b')).length;
        const lab = { v: '🎮 ' + T('आप', 'You'), a: '🤖 ' + T('अपने आप', 'Autopilot'), b: '🤝 ' + T('दोनों!', 'Both!') };
        return `<div class="ms-game">${s.items.map((x, i) => {
            const a = W.auto[i], right = a === x.kind || x.kind === 'b';
            return `<div class="sg-card accent-box ${a ? (right ? 'ok' : 'no') : ''}"><div class="ms-emo">${x.emoji}${a ? `<span class="sg-stamp ${x.kind === 'v' ? 'n' : 'a'}">${lab[x.kind]}</span>` : ''}</div><b class="contrast-card-title">${L(x.name)}</b>
                ${a ? `<p class="sg-why">${right ? '✅' : '❌'} ${L(x.why)}</p>` : `<div class="sg-ab"><button data-action="VWW.autoPick" data-args="[${i},&quot;v&quot;]">${lab.v}</button><button data-action="VWW.autoPick" data-args="[${i},&quot;a&quot;]">${lab.a}</button></div>`}</div>`;
        }).join('')}</div><p class="vs-react primary-text">${done ? `${ok} / ${done} ${T('सही', 'right')} ${done === s.items.length ? (ok === done ? '🏆' : '👏') : ''}` : '👆 ' + T('कौन चलाता है? चुनें', 'Who is in charge? Choose')}</p>`;
    };
    W.autoPick = (i, k) => { const s = bySl('ms-auto'); if (W.auto[i]) return; W.auto[i] = k; put('ms-auto', W.autoOut(s)); VWFit(); if (s.items.every((x, j) => W.auto[j] && (x.kind === 'b' || W.auto[j] === x.kind))) VWQuiz.celebrate(); };

    /* arm: hand is about 35 cm from the elbow, the biceps pulls about 4 cm from it, so it pulls ~9 times the load */
    const armP = () => ({ b: W.bend / 100, kg: W.kg });
    W.armOut = () => {
        const b = W.bend / 100, th = (8 + b * 112) * Math.PI / 180, ex = 210, ey = 262, len = 178;
        const P = d => [ex + Math.sin(th) * d, ey + Math.cos(th) * d], h = P(len), ins = P(36), deg = -th * 180 / Math.PI;
        const belly = (x1, y1, x2, y2, w, fill) => { const dx = x2 - x1, dy = y2 - y1, n = Math.hypot(dx, dy), nx = -dy / n, ny = dx / n, q = (t, k) => `${(x1 + dx * t + nx * k).toFixed(1)} ${(y1 + dy * t + ny * k).toFixed(1)}`; return `<path d="M${x1} ${y1}C${q(.25, w)} ${q(.75, w)} ${x2.toFixed(1)} ${y2.toFixed(1)}C${q(.75, -w * .45)} ${q(.25, -w * .45)} ${x1} ${y1}Z" fill="${fill}" stroke="#7f1d1d" stroke-width="3"/>`; };
        const work = b * (.45 + Math.min(1, W.kg / 10) * .55), red = `hsl(${r0(4)} ${r0(45 + work * 45)}% ${r0(66 - work * 24)}%)`, plate = 13 + W.kg * 1.9;
        return sim('arm', armP(), `<svg viewBox="0 0 480 470" role="img" aria-label="${T('बाजू का चित्र: बाइसेप्स और ट्राइसेप्स', 'Arm drawing: biceps and triceps')}">
            <path d="M205 60L${ex} ${ey}L${h[0].toFixed(1)} ${h[1].toFixed(1)}" fill="none" stroke="#f3c9a5" stroke-width="86" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M205 60L${ex} ${ey}" stroke="#fffbeb" stroke-width="17" stroke-linecap="round"/><path d="M${ex} ${ey}L${P(150)[0].toFixed(1)} ${P(150)[1].toFixed(1)}" stroke="#fffbeb" stroke-width="14" stroke-linecap="round"/><circle cx="${ex}" cy="${ey}" r="14" fill="#fffbeb" stroke="#d6d3d1" stroke-width="3"/>
            ${belly(ex - 14, ey + 6, 192, 66, -(30 - b * 11), `hsl(210 ${r0(70 - b * 25)}% ${r0(50 + b * 18)}%)`)}
            ${belly(220, 66, ins[0], ins[1], -(24 + b * 30), red)}
            <g transform="translate(${h[0].toFixed(1)} ${h[1].toFixed(1)}) rotate(${deg.toFixed(1)})"><circle r="24" fill="#f3c9a5" stroke="#d6a27a" stroke-width="3"/>${W.kg ? `<rect x="-46" y="-7" width="92" height="14" rx="6" fill="#475569"/><rect x="${-46 - plate / 2}" y="${-plate}" width="${plate / 1.6}" height="${plate * 2}" rx="6" fill="#1e293b"/><rect x="${46 - plate / 8}" y="${-plate}" width="${plate / 1.6}" height="${plate * 2}" rx="6" fill="#1e293b"/>` : ''}</g>
            <text x="330" y="54" class="sg-t ms-lab" style="fill:#dc2626">${T('बाइसेप्स', 'Biceps')}</text><path d="M322 62L262 128" stroke="#dc2626" stroke-width="3"/><text x="18" y="96" class="sg-t ms-lab" style="fill:#2563eb">${T('ट्राइसेप्स', 'Triceps')}</text><path d="M100 106L166 150" stroke="#2563eb" stroke-width="3"/></svg>`);
    };
    W.armInfo = () => { const up = W.bend > 50, pull = r0(W.kg * 35 / 4); return `<p class="ms-tag" style="--c:#dc2626">💪 ${T('बाइसेप्स', 'Biceps')}: ${up ? T('सिकुड़ा = खींच रहा है', 'SHORT = pulling') : T('लंबा और ढीला', 'long and relaxed')}</p><p class="ms-tag" style="--c:#2563eb">🦾 ${T('ट्राइसेप्स', 'Triceps')}: ${up ? T('लंबा = आराम में', 'LONG = resting') : T('बाजू सीधी करता है', 'straightens the arm')}</p>
        <div class="ms-big accent-box"><p class="contrast-card-title">${T('हाथ में', 'In your hand')} <b>${W.kg} kg</b></p><p class="contrast-card-title">${T('बाइसेप्स का खिंचाव', 'Biceps pulls like')}</p><p class="sg-huge">~${pull} kg</p><small class="muted-text">${T('हाथ लंबा लीवर है, इसलिए लगभग 9 गुना ज़ोर। सरल मॉडल।', 'Your forearm is a long lever, so about 9 times the load. Simplified model.')}</small></div>`; };
    W.armDraw = () => { if (!simSet('#ms-arm', armP())) put('ms-arm', W.armOut()); put('ms-info', W.armInfo()); const r = document.getElementById('ms-bend'); if (r) r.value = W.bend; };
    W.armBend = v => { cancelAnimationFrame(msRaf); W.bend = +v; W.armDraw(); };
    W.armKg = k => { W.kg = k; mark('data-kg', k, 'sg-g'); W.armDraw(); };
    W.armGo = () => { cancelAnimationFrame(msRaf); const t0 = performance.now(), step = t => { if (!document.getElementById('ms-arm')) return; const p = (t - t0) / 1800; W.bend = p >= 3 ? 0 : r0((1 - Math.cos(p * 2 * Math.PI)) * 50); W.armDraw(); if (p < 3) msRaf = requestAnimationFrame(step); }; msRaf = requestAnimationFrame(step); };

    /* sugar sponge: how many "doors" are open in the muscle */
    W.actPick = k => { W.act = k; mark('data-act', k, k === 'sit' ? 'bad' : 'sg-g'); put('ms-sponge', W.actOut(bySl('ms-sponge'))); };
    W.actOut = s => {
        const k = ['sit', 'walk', 'squat'].indexOf(W.act), d = s.modes[k], open = [1, 3, 5][k], col = ['#e11d48', '#d97706', '#059669'][k], X = i => 170 + i * 118, order = [2, 0, 4, 1, 3].slice(0, open);
        const cube = (path, dur, beg) => `<rect x="-9" y="-9" width="18" height="18" rx="4" fill="#fff" stroke="#f59e0b" stroke-width="4"><animateMotion dur="${dur}s" begin="-${beg}s" repeatCount="indefinite" path="${path}"/></rect>`;
        return `<div class="sg-journey accent-box">${sim('cell', { src: 'none', mus: 1, n: 5, open, ord: order, sugar: [14, 9, 4][k], keys: k ? 0 : 2, glow: [0, 2, 4][k] }, `<svg viewBox="0 0 815 330" role="img" aria-label="${esc(L(d.aria))}">
            <rect x="10" y="24" width="795" height="104" rx="50" fill="#fecaca" stroke="#dc2626" stroke-width="5"/><text x="32" y="16" class="sg-t">🩸 ${T('खून', 'Blood')}</text>
            <rect x="60" y="178" width="700" height="130" rx="60" fill="${['#fca5a5', '#f87171', '#ef4444'][k]}" stroke="#991b1b" stroke-width="5" class="${k ? 'sg-pulse soft' : ''}"/>${[0, 1, 2, 3].map(i => `<path d="M100 ${204 + i * 26}H720" stroke="#991b1b" stroke-width="2" opacity=".35"/>`).join('')}
            <text x="410" y="296" text-anchor="middle" class="sg-t" style="fill:#fff;font-size:24px">💪 ${T('मसल', 'MUSCLE')}</text>
            ${[0, 1, 2, 3, 4].map(i => order.includes(i) ? `<g><rect x="${X(i) - 24}" y="164" width="48" height="26" fill="#bbf7d0"/><rect x="${X(i) - 34}" y="148" width="12" height="46" rx="4" fill="#059669"/><rect x="${X(i) + 22}" y="148" width="12" height="46" rx="4" fill="#059669"/></g>` : `<rect x="${X(i) - 28}" y="164" width="56" height="26" rx="6" fill="#64748b"/>`).join('')}
            <g class="sg-dots">${Array.from({ length: [9, 6, 3][k] }, (_, i) => cube(`M40 ${56 + i % 3 * 20}H780`, 5, (i * 5 / [9, 6, 3][k]).toFixed(2))).join('')}${order.map((o, i) => cube(`M40 76H${X(o) - 30}Q${X(o)} 76 ${X(o)} 110V225`, 3, i * .7) + cube(`M40 76H${X(o) - 30}Q${X(o)} 76 ${X(o)} 110V225`, 3, i * .7 + 1.5)).join('')}</g></svg>`)}</div>
        <div class="sg-low"><div class="sg-curve accent-box"><p class="contrast-card-title">${T('खाने के बाद ब्लड शुगर', 'Blood sugar after the meal')}</p><svg viewBox="0 0 400 130" role="img" aria-label="${esc(L(d.curve))}"><rect x="0" y="62" width="400" height="44" fill="#bbf7d0" opacity=".6"/><path pathLength="100" class="sg-line" stroke="${col}" d="${['M8 98C60 98 80 12 140 12S260 78 392 88', 'M8 98C60 98 80 40 140 40S260 88 392 96', 'M8 98C60 98 80 58 140 58S260 94 392 98'][k]}"/></svg><small class="muted-text">${T('समझाने के लिए चित्र, माप नहीं', 'A picture to explain, not a measurement')}</small></div>
        <div class="sg-pts">${d.points.map(p => `<p class="accent-box contrast-card-title"><span>${p.emoji}</span>${L(p.text)}</p>`).join('')}</div></div>`;
    };

    /* heart: 100,000 beats a day, about 70 ml a beat = 7,000 litres a day */
    W.heartOut = () => { const days = W.hAge * 365.25, beats = days * 1e5, pools = days * 7000 / 2.5e6; const hi = currentLang === 'hi';
        return `<div class="ms-stats"><p class="accent-box"><b>${hi ? (beats / 1e7).toFixed(0) + ' करोड़' : (beats / 1e9).toFixed(1) + ' billion'}</b><span class="contrast-card-title">${T('धड़कनें अब तक', 'beats so far')}</span></p><p class="accent-box"><b>~${Math.max(1, r0(pools))}</b><span class="contrast-card-title">${T('ओलंपिक स्विमिंग पूल जितना खून', 'Olympic pools of blood pumped')}</span></p></div><div class="ms-pools">${Array.from({ length: Math.max(1, r0(pools)) }, () => '<i></i>').join('')}</div>`; };
    W.heartAge = v => { W.hAge = +v; put('ms-hout', W.heartOut()); put('ms-hage', W.hAge); };
    const heartRun = () => { let n = 0; msTimer = setInterval(() => { if (!document.getElementById('ms-live')) return msStop(); n++; put('ms-live', n); }, 857); };

    /* muscle by age: 3-8% lost per decade after 30 when inactive */
    /* both lives side by side; the thigh drawings exaggerate the loss (x1.8) so the gap is easy to see */
    W.ageOut = () => {
        const dec = (W.mAge - 30) / 10, keep = p => Math.pow(1 - p / 100, dec) * 100, lo = r0(keep(8)), hi = r0(keep(3)), start = W.mAge === 30;
        const x = a => 34 + (a - 30) / 60 * 330, y = p => 16 + (100 - p) * 4, pts = p => Array.from({ length: 13 }, (_, i) => `${x(30 + i * 5)} ${y(Math.pow(1 - p / 100, i / 2) * 100).toFixed(1)}`);
        const lvl = start ? 0 : W.mAge < 50 ? 0 : W.mAge < 65 ? 1 : 2;
        const card = tr => {
            const loss = 100 - (tr ? keep(1) : (lo + hi) / 2), mr = 106 * (1 - loss * 1.8 / 100), s = tr ? (W.mAge >= 80 ? 1 : 0) : lvl, spoke = [0, 60, 120, 180, 240, 300].map(a => `<path d="M135 135L${(135 + Math.cos(a * Math.PI / 180) * mr).toFixed(1)} ${(135 + Math.sin(a * Math.PI / 180) * mr).toFixed(1)}" stroke="#fecaca" stroke-width="4"/>`).join('');
            const say = [['✅', T('आसान', 'Easy')], ['⚠️', T('मेहनत लगे', 'Takes effort')], ['❌', T('मुश्किल', 'Harder')]][s];
            return `<div class="ms-life ${tr ? 'yes' : 'no'}"><h3>${tr ? '🏋️ ' + T('हफ़्ते में 2 बार ताकत', 'Strength 2x a week') : '🛋️ ' + T('बैठे रहना', 'Mostly sitting')}</h3>
                ${sim('thigh', { m: +(1 - loss * 1.8 / 100).toFixed(3), k: tr ? 2 : 1 }, `<svg viewBox="0 0 270 270" role="img" aria-label="${tr ? T('जाँघ: मसल ज़्यादा बची', 'Thigh: most muscle kept') : T('जाँघ: मसल कम, चर्बी ज़्यादा', 'Thigh: less muscle, more fat')}"><circle cx="135" cy="135" r="122" fill="#fde047" stroke="#e0a070" stroke-width="7"/><circle cx="135" cy="135" r="${mr.toFixed(1)}" fill="${tr || start ? '#dc2626' : '#e58a8a'}"/>${spoke}<circle cx="135" cy="135" r="20" fill="#fffbeb" stroke="#a8a29e" stroke-width="4"/></svg>`)}
                <p class="ms-keep">${start ? T('शुरुआत: 100%', 'Start: 100%') : tr ? T('ज़्यादातर मसल बची', 'Keeps most muscle') : T(`${lo}–${hi}% मसल बची`, `${lo}–${hi}% muscle left`)}</p>
                <ul>${[['🪜', T('सीढ़ियाँ', 'Stairs')], ['🛍️', T('भारी थैले', 'Heavy bags')], ['🪑', T('कुर्सी से उठना', 'Getting up')]].map(a => `<li><span>${a[0]} ${a[1]}</span><b>${say[0]} ${say[1]}</b></li>`).join('')}</ul></div>`;
        };
        return `<div class="ms-lives">${card(false)}<div class="accent-box ms-gap"><p class="contrast-card-title">${T('30 की उम्र की तुलना में मसल', 'Muscle left, compared with age 30')}</p><svg viewBox="0 0 400 216" role="img" aria-label="${T('उम्र के साथ मसल: बैठे रहने पर तेज़ गिरावट, ताकत की कसरत पर धीमी', 'Muscle with age: falls fast when sitting, slowly with strength work')}">
                <path d="M${pts(3).join('L')}L${pts(8).reverse().join('L')}Z" fill="#fb7185" opacity=".45"/><path d="M${pts(5.5).join('L')}" fill="none" stroke="#e11d48" stroke-width="7" stroke-linecap="round"/><path d="M${pts(1).join('L')}" fill="none" stroke="#059669" stroke-width="7" stroke-linecap="round"/>
                <path d="M${x(W.mAge)} 8V184" stroke="#0ea5e9" stroke-width="3" stroke-dasharray="6 5"/><circle cx="${x(W.mAge)}" cy="${y(keep(1)).toFixed(1)}" r="10" fill="#059669" stroke="#fff" stroke-width="3"/><circle cx="${x(W.mAge)}" cy="${y(keep(5.5)).toFixed(1)}" r="10" fill="#e11d48" stroke="#fff" stroke-width="3"/>
                ${[30, 45, 60, 75, 90].map(a => `<text x="${x(a)}" y="208" text-anchor="middle" class="sg-t">${a}</text>`).join('')}</svg>
                <p class="ms-key"><span style="--c:#059669">${T('ताकत की कसरत', 'Strength work')}</span><span style="--c:#e11d48">${T('बैठे रहना', 'Sitting')}</span></p><p class="muted-text sg-small">🔴 ${T('मसल', 'Muscle')} 🟡 ${T('चर्बी', 'Fat')} ⚪ ${T('हड्डी', 'Bone')}<br>${T('जाँघ का फ़र्क समझाने के लिए बढ़ाकर दिखाया है', 'Thigh drawings exaggerate the gap to make it clear')}</p></div>${card(true)}</div>`;
    };
    W.agePick = v => { W.mAge = +v; put('ms-age', W.ageOut()); put('ms-agen', W.mAge); };

    /* 30-second chair stand: CDC STEADI below-average scores [men, women] */
    const CHAIR = [['<60', 0, 0], ['60–64', 14, 12], ['65–69', 12, 11], ['70–74', 12, 10], ['75–79', 11, 10], ['80–84', 10, 9], ['85–89', 8, 8], ['90–94', 7, 4]];
    W.chairOut = () => {
        const c = W.chair, up = c.on && c.n % 2 === 1, a = CHAIR[c.age], cut = a[c.sex === 'm' ? 1 : 2], C = 2 * Math.PI * 88;
        const body = `<svg viewBox="0 0 200 220" class="ms-sit ${c.on ? 'go' : ''}" aria-hidden="true"><path d="M52 60V206M52 134H112V206" stroke="#92400e" stroke-width="11" fill="none" stroke-linecap="round"/><g fill="none" stroke="#0f766e" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"><g class="s1"><path d="M78 122V72M78 122H132V204M80 84L112 104"/><circle cx="80" cy="42" r="16" fill="#f3c9a5" stroke="none"/></g><g class="s2"><path d="M126 118V62M126 118V204M126 76L104 108"/><circle cx="128" cy="30" r="16" fill="#f3c9a5" stroke="none"/></g></g></svg>`;
        const res = !c.done ? '' : cut ? (c.n < cut ? `<p class="vs-msg" style="color:#be123c">⚠️ ${T(`आपकी उम्र के औसत से कम (${cut} से नीचे)। पैर मज़बूत करने का समय। डॉक्टर या कोच से बात करें।`, `Below average for your age (under ${cut}). Time to build leg strength. Talk to your doctor or coach.`)}</p>` : `<p class="vs-msg" style="color:#047857">🏆 ${T(`बढ़िया! आपकी उम्र की सीमा ${cut} है।`, `Great! The line for your age is ${cut}.`)}</p>`) : `<p class="vs-msg" style="color:#047857">📝 ${T('यह आपका स्कोर है। 4 हफ़्ते बाद फिर जाँचें और इसे हराएँ।', 'This is your score. Test again in 4 weeks and beat it.')}</p>`;
        return `<div class="accent-box ms-chairfig">${sim('chair', { on: c.on ? 1 : 0 }, body)}</div><div class="accent-box ms-chairmain"><div class="ms-ring"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="88" fill="none" stroke="rgba(148,163,184,.35)" stroke-width="16"/><circle cx="100" cy="100" r="88" fill="none" stroke="#059669" stroke-width="16" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - c.left / 30)}" transform="rotate(-90 100 100)"/></svg><p class="contrast-card-title"><b>${c.left}</b><small>${T('सेकंड', 'seconds')}</small></p></div>
            <div><p class="sg-huge sg-c1" aria-live="polite">${c.n} <small>${T('बार खड़े हुए', 'stands')}</small></p>${c.on || c.done ? `<div class="ms-cbtn"><button class="vf-btn" data-action="VWW.chairTap" data-args="[1]">+1 ${T('खड़े हुए', 'Stood up')}</button><button class="vf-btn" data-action="VWW.chairTap" data-args="[-1]" aria-label="${T('एक घटाएँ', 'Remove one')}">−1</button></div>` : ''}${c.on ? '' : `<button class="vf-btn ms-start" data-action="VWW.chairGo">▶ ${c.done ? T('फिर से', 'Try again') : T('30 सेकंड शुरू करें', 'Start 30 seconds')}</button>`}</div>${res}</div>`;
    };
    W.chairTap = d => { W.chair.n = Math.max(0, W.chair.n + d); put('ms-chair', W.chairOut()); };
    W.chairSet = (k, v) => { W.chair[k] = k === 'age' ? +v : v; put('ms-chair', W.chairOut()); };
    W.chairGo = () => { clearInterval(msTimer); Object.assign(W.chair, { n: 0, left: 30, on: true, done: false }); put('ms-chair', W.chairOut()); VWFit(); msTimer = setInterval(() => { const c = W.chair; if (!document.getElementById('ms-chair')) return msStop(); if (--c.left <= 0) { clearInterval(msTimer); msTimer = null; c.left = 0; c.on = false; c.done = true; const cut = CHAIR[c.age][c.sex === 'm' ? 1 : 2]; if (cut && c.n >= cut) VWQuiz.celebrate(); } put('ms-chair', W.chairOut()); if (c.done) VWFit(); }, 1000); };

    /* protein over three meals */
    W.pTap = i => { const k = W.pMeal; (W.pAdd[k] = W.pAdd[k] || []).push(i); put('ms-prot', W.pOut(bySl('ms-protein'))); };
    W.pDrop = (m, j) => { W.pAdd[m].splice(j, 1); put('ms-prot', W.pOut(bySl('ms-protein'))); };
    W.pGo = m => { W.pMeal = m; put('ms-prot', W.pOut(bySl('ms-protein'))); };
    W.pSet = (k, v) => { W[k] = +v; put('ms-kg', W.pKg + ' kg'); mark('data-old', W.pOld, 'sg-g'); put('ms-prot', W.pOut(bySl('ms-protein'))); };
    W.pOut = s => {
        const need = r0(W.pKg * (W.pOld ? 1 : .83)), third = need / 3, sum = m => (W.pAdd[m] || []).reduce((a, i) => a + s.foods[i].g, 0), all = [0, 1, 2].map(sum), tot = all.reduce((a, b) => a + b, 0);
        const names = [['🌅', T('नाश्ता', 'Breakfast')], ['☀️', T('दोपहर', 'Lunch')], ['🌙', T('रात', 'Dinner')]], low = all.findIndex(g => g < third * .8);
        return `<div class="ms-meals">${names.map((n, m) => `<div class="ms-meal accent-box ${W.pMeal === m ? 'on' : ''}"><button data-action="VWW.pGo" data-args="[${m}]" aria-pressed="${W.pMeal === m}"><span>${n[0]}</span><b class="contrast-card-title">${n[1]}</b></button><div class="ms-tube"><i style="height:${Math.min(100, all[m] / third * 75)}%" class="${all[m] >= third * .8 ? 'ok' : ''}"></i><u></u></div><b class="contrast-card-title">${all[m]} g</b><div class="ms-chips">${(W.pAdd[m] || []).map((i, j) => `<button data-action="VWW.pDrop" data-args="[${m},${j}]" aria-label="${T('हटाएँ', 'Remove')}: ${esc(L(s.foods[i].name))}">${s.foods[i].emoji}</button>`).join('')}</div></div>`).join('')}</div>
            <p class="sg-huge ${tot >= need ? 'sg-c1' : 'sg-c2'}">${tot} <small>/ ${need} g</small></p><p class="vs-msg contrast-card-title">${!tot ? T('👇 खाने पर दबाएँ, थाली में जुड़ेगा', '👇 Tap a food to add it to the meal') : tot >= need ? (low < 0 ? T('🏆 पूरा, और तीनों समय बराबर बँटा!', '🏆 Done, and nicely spread over 3 meals!') : T(`👍 पूरा हुआ। अब ${names[low][1]} में थोड़ा बढ़ाएँ।`, `👍 Target met. Now lift ${names[low][1].toLowerCase()} a little.`)) : T(`${need - tot} g और चाहिए`, `${need - tot} g to go`)}</p>`;
    };

    /* ---------- diabetes class: state and drawing (db-*) ---------- */
    W.rise = 'pct'; W.sug = 90; W.sugM = 'fast'; W.key = 0; W.keyOn = true; W.res = 0; W.belly = 96; W.bSex = 'm'; W.lost = 8; W.plate = 'old'; W.med = 'met'; W.risk = {}; W.organ = 0;
    const dbMark = (a, v) => document.querySelectorAll(`#slide-content [${a}]`).forEach(b => { const on = b.getAttribute(a) === String(v); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    const people = col => `<svg class="db-people" viewBox="0 0 400 210" role="img" aria-label="${T('100 लोगों का चित्र', '100 people drawn as icons')}">${Array.from({ length: 100 }, (_, i) => `<g transform="translate(${i % 20 * 20 + 3} ${Math.floor(i / 20) * 42 + 3})" fill="${col(i)}" class="db-pop" style="--i:${i}"><circle cx="7" cy="6" r="5.6"/><path d="M0 19a7 7 0 0 1 14 0v9h-3v9H3v-9H0z"/></g>`).join('')}</svg>`;

    /* rise in India: % of adults by survey, or number of people (IDF) */
    W.riseOut = s => {
        const txt = (x, y, t, c, a, z) => `<text x="${x}" y="${y}" text-anchor="${a || 'middle'}" style="fill:${c};font-size:${z || 25}px;font-weight:900">${t}</text>`;
        if (W.rise === 'pct') {
            const X = y => 80 + (y - 1972) / 51 * 760, Y = p => 330 - p * 17, line = k => 'M' + s[k].map(p => `${X(p[0]).toFixed(0)} ${Y(p[1]).toFixed(0)}`).join('L'), area = k => `${line(k)}L840 330L80 330Z`;
            return `<svg viewBox="0 0 920 385" role="img" aria-label="${T('शहरों में डायबिटीज़ 2.1% से 16.4%, गाँवों में 1.5% से 8.9%', 'Diabetes in cities from 2.1% to 16.4%, in villages from 1.5% to 8.9%')}">
                <defs><linearGradient id="dbg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e11d48" stop-opacity=".55"/><stop offset="1" stop-color="#e11d48" stop-opacity=".04"/></linearGradient><linearGradient id="dbg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f59e0b" stop-opacity=".6"/><stop offset="1" stop-color="#f59e0b" stop-opacity=".05"/></linearGradient></defs>
                ${[5, 10, 15].map(p => `<path d="M80 ${Y(p)}H860" class="db-grid"/><text x="66" y="${Y(p) + 6}" text-anchor="end" class="sg-t">${p}%</text>`).join('')}<path d="M80 330H860" stroke="#64748b" stroke-width="3"/>
                <path d="${area('urban')}" fill="url(#dbg1)" class="db-fade"/><path d="${area('rural')}" fill="url(#dbg2)" class="db-fade"/>
                <path pathLength="100" d="${line('urban')}" class="sg-line" stroke="#e11d48"/><path pathLength="100" d="${line('rural')}" class="sg-line" stroke="#d97706"/>
                ${s.urban.map((p, i) => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="9" fill="#fff" stroke="#e11d48" stroke-width="5"/>${txt(X(p[0]) + (i ? -8 : 6), Y(p[1]) - 19, p[1] + '%', 'var(--db-red)', i === 3 ? 'end' : 'middle', i === 3 ? 40 : 26)}<text x="${X(p[0])}" y="362" text-anchor="middle" class="sg-t" style="font-size:22px">${p[0]}</text>`).join('')}
                ${s.rural.map((p, i) => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="8" fill="#fff" stroke="#d97706" stroke-width="5"/>${i ? txt(X(p[0]) - 8, Y(p[1]) - 17, p[1] + '%', 'var(--db-amb)', i === 2 ? 'end' : 'middle', i === 2 ? 32 : 22) : ''}`).join('')}</svg>
                <p class="ms-key"><span style="--c:#e11d48">🏙️ ${T('शहर: 2.1% से 16.4%', 'Cities: 2.1% to 16.4%')}</span><span style="--c:#d97706">🌾 ${T('गाँव: 1.5% से 8.9%', 'Villages: 1.5% to 8.9%')}</span></p><p class="sg-small muted-text">${L(s.pctNote)}</p>`;
        }
        return `<svg viewBox="0 0 920 385" role="img" aria-label="${T('भारत में डायबिटीज़ वाले लोग, करोड़ में', 'People with diabetes in India, in crore')}"><path d="M60 330H880" stroke="#64748b" stroke-width="3"/>
            ${s.people.map((p, i) => { const h = p[1] * 17, x = 100 + i * 205, f = i === 3; return `<rect x="${x}" y="${330 - h}" width="130" height="${h}" rx="14" class="db-grow" style="--i:${i}" fill="${['#fb923c', '#f97316', '#e11d48', '#fecdd3'][i]}" ${f ? 'stroke="#e11d48" stroke-width="4" stroke-dasharray="10 7"' : ''}/>${txt(x + 65, 320 - h, p[1] + T(' करोड़', ' crore'), 'var(--db-red)', 'middle', 27)}<text x="${x + 65}" y="364" text-anchor="middle" class="sg-t" style="font-size:24px">${p[0]}${f ? T(' अनुमान', ' forecast') : ''}</text>`; }).join('')}</svg><p class="sg-small muted-text">${L(s.pplNote)}</p>`;
    };
    W.risePick = k => { W.rise = k; dbMark('data-rise', k); put('db-rise', W.riseOut(bySl('db-rise'))); };

    /* blood glucose meter */
    W.sugOut = () => {
        const v = W.sug, f = W.sugM === 'fast', a = f ? 100 : 140, b = f ? 126 : 200, z = v < 70 ? 0 : v < a ? 1 : v < b ? 2 : 3;
        const nm = [T('बहुत कम', 'Too low'), T('सामान्य', 'Normal'), T('प्रीडायबिटीज़ की सीमा', 'Prediabetes range'), T('डायबिटीज़ की सीमा', 'Diabetes range')][z], col = ['#0284c7', '#059669', '#d97706', '#e11d48'][z], n = Math.max(1, r0(v / 13));
        const say = [T('काँपना, पसीना, चक्कर? तुरंत कुछ मीठा लें और मदद लें।', 'Shaky, sweaty, dizzy? Take something sweet now and get help.'), T('बढ़िया। शरीर शुगर को अच्छे से संभाल रहा है।', 'Good. Your body is handling sugar well.'), T('चेतावनी की घंटी। अभी बदलाव सबसे ज़्यादा काम करता है।', 'A warning bell. Change works best right now.'), T('डॉक्टर से मिलें। पक्का करने के लिए जाँच दोबारा होती है।', 'See a doctor. The test is repeated to confirm.')][z];
        const pos = x => (x - 50) / 250 * 100;
        return `<div class="db-meter" style="--c:${col}"><div class="db-read"><small>${f ? T('खाली पेट', 'Fasting') : T('ग्लूकोज़ टेस्ट के 2 घंटे बाद', '2 hours after glucose drink')}</small><b>${v}</b><span>mg/dL</span><em>${nm}</em></div>
            <div>${sim('vessel', { g: v }, `<svg viewBox="0 0 620 170" role="img" aria-label="${T('खून में शुगर', 'Sugar in the blood')}"><rect x="8" y="14" width="604" height="142" rx="70" fill="#fecaca" stroke="#dc2626" stroke-width="6"/>${[0, 1, 2, 3, 4].map(i => `<ellipse cx="${80 + i * 115}" cy="${i % 2 ? 110 : 58}" rx="25" ry="17" fill="#ef4444" opacity=".55"/>`).join('')}${Array.from({ length: n }, (_, i) => `<rect x="${50 + (i * 97) % 510}" y="${34 + (i * 37) % 88}" width="19" height="19" rx="4" fill="#fff" stroke="#f59e0b" stroke-width="4" class="db-bob" style="--i:${i}"/>`).join('')}</svg>`)}
            <div class="db-zone"><i style="width:${pos(70)}%;background:#0ea5e9"></i><i style="width:${pos(a) - pos(70)}%;background:#10b981"></i><i style="width:${pos(b) - pos(a)}%;background:#f59e0b"></i><i style="flex:1;background:#e11d48"></i><u style="left:${pos(v)}%"></u></div><p class="db-ticks contrast-card-title"><span style="left:${pos(70)}%">70</span><span style="left:${pos(a)}%">${a}</span><span style="left:${pos(b)}%">${b}</span></p></div></div>
            <p class="vs-msg contrast-card-title">${say}</p>`;
    };
    W.sugSet = v => { W.sug = +v; put('db-sugar', W.sugOut()); };
    W.sugMode = k => { W.sugM = k; dbMark('data-sm', k); put('db-sugar', W.sugOut()); };

    /* insulin: vessel on top, pancreas left, body cell with 4 doors right */
    const insulinScene = o => {
        const D = i => 448 + i * 118, cube = `<rect x="-10" y="-10" width="20" height="20" rx="4" fill="#fff" stroke="#f59e0b" stroke-width="4">`, mv = (p, d, b) => `<animateMotion dur="${d}s" begin="-${b}s" repeatCount="indefinite" path="${p}"/>`;
        return sim('cell', { sugar: o.sugar, keys: o.keys, open: o.open, glow: o.glow, food: o.food || 0, tired: o.tired || 0, jam: o.keys > 5 && o.open < 4 ? 1 : 0, src: 'pan' }, `<svg class="db-scene" viewBox="0 0 900 390" role="img" aria-label="${o.aria}"><rect x="16" y="46" width="868" height="96" rx="48" fill="#fecaca" stroke="#dc2626" stroke-width="6"/><text x="44" y="34" class="sg-t" style="font-size:23px">🩸 ${T('खून', 'Blood')}</text>
            <path d="M40 290c0-44 60-54 108-44s92-4 116 20-10 62-62 62-162 10-162-38z" fill="${o.tired ? '#fcd34d' : '#fbbf24'}" stroke="#b45309" stroke-width="5" class="${o.keys ? 'sg-pulse soft' : ''}"/><text x="146" y="302" text-anchor="middle" style="font-size:42px">${o.face}</text><text x="146" y="368" text-anchor="middle" class="sg-t" style="font-size:22px">${T('पैंक्रियास', 'Pancreas')}</text>
            <rect x="380" y="204" width="490" height="136" rx="46" fill="${o.open > 2 ? '#fdba74' : o.open ? '#fed7aa' : '#e2e8f0'}" stroke="#9a3412" stroke-width="6"/><text x="625" y="372" text-anchor="middle" class="sg-t" style="font-size:22px">💪 ${T('शरीर की कोशिका', 'Body cell')}</text><text x="625" y="304" text-anchor="middle" style="font-size:38px">${o.glow ? '⚡'.repeat(o.glow) : '😴'}</text>
            ${[0, 1, 2, 3].map(i => i < o.open ? `<rect x="${D(i) - 25}" y="194" width="50" height="22" fill="#bbf7d0"/><rect x="${D(i) - 36}" y="172" width="13" height="50" rx="4" fill="#059669"/><rect x="${D(i) + 23}" y="172" width="13" height="50" rx="4" fill="#059669"/>` : `<rect x="${D(i) - 31}" y="186" width="62" height="38" rx="8" fill="#64748b"/><text x="${D(i)}" y="214" text-anchor="middle" style="font-size:25px">🔒</text>`).join('')}
            <g class="sg-dots">${Array.from({ length: o.sugar }, (_, i) => `${cube}${mv(`M40 ${70 + i % 3 * 24}H862`, 7, (i * 7 / o.sugar).toFixed(2))}</rect>`).join('')}${Array.from({ length: o.open }, (_, i) => `${cube}${mv(`M${D(i) - 150} 94H${D(i) - 24}Q${D(i)} 94 ${D(i)} 120V262`, 3, i * .7)}</rect>`).join('')}
            ${Array.from({ length: o.keys }, (_, i) => `<text style="font-size:33px" text-anchor="middle">🔑${mv(`M200 258Q262 190 270 104H${D(i % 4) - 20}Q${D(i % 4)} 104 ${D(i % 4)} 176`, 4, (i * 4 / o.keys).toFixed(2))}</text>`).join('')}</g>${o.food ? `<text x="330" y="305" text-anchor="middle" class="sg-pulse" style="font-size:78px">🍛</text>` : ''}</svg>`);
    };
    const KEYS = [{ sugar: 3, keys: 0, open: 0, glow: 0, face: '😌', food: 1 }, { sugar: 12, keys: 0, open: 0, glow: 0, face: '😮' }, { sugar: 12, keys: 6, open: 0, glow: 0, face: '😊' }, { sugar: 7, keys: 5, open: 4, glow: 2, face: '😊' }, { sugar: 3, keys: 1, open: 4, glow: 4, face: '😌' }];
    W.keyOut = s => { const k = s.steps[W.key]; return `<div class="accent-box db-stage">${insulinScene({ ...KEYS[W.key], aria: esc(L(k.text)) })}</div><p class="db-say"><b>${W.key + 1}</b><span>${L(k.text)}</span></p>`; };
    const keyDraw = () => { dbMark('data-key', W.key); put('db-key', W.keyOut(bySl('db-key'))); };
    W.keyGo = i => { clearInterval(msTimer); W.key = i; W.keyOn = false; put('db-play', '▶ ' + T('अपने आप चलाएँ', 'Play all')); keyDraw(); };
    W.keyPlay = () => { clearInterval(msTimer); W.keyOn = !W.keyOn; put('db-play', W.keyOn ? '⏸ ' + T('रोकें', 'Pause') : '▶ ' + T('अपने आप चलाएँ', 'Play all')); if (W.keyOn) keyRun(); };
    const keyRun = () => { msTimer = setInterval(() => { if (!document.getElementById('db-key')) return msStop(); W.key = (W.key + 1) % 5; keyDraw(); }, 4500); };

    const RES = [{ sugar: 3, keys: 2, open: 4, glow: 4, face: '😊', ins: 25, glu: 25 }, { sugar: 4, keys: 7, open: 3, glow: 3, face: '😓', ins: 75, glu: 32 }, { sugar: 8, keys: 10, open: 2, glow: 2, face: '🥵', ins: 95, glu: 58 }, { sugar: 15, keys: 3, open: 1, glow: 1, face: '😵', tired: 1, ins: 40, glu: 95 }];
    W.resOut = s => { const o = RES[W.res], k = s.stages[W.res], bar = (l, v, c) => `<div class="db-bar"><span class="contrast-card-title">${l}</span><i><b style="width:${v}%;background:${c}"></b></i></div>`; return `<div class="accent-box db-stage">${insulinScene({ ...o, aria: esc(L(k.text)) })}</div><div class="db-resrow"><div class="accent-box db-bars">${bar('🔑 ' + T('इंसुलिन', 'Insulin'), o.ins, '#7c3aed')}${bar('🍬 ' + T('ब्लड शुगर', 'Blood sugar'), o.glu, '#e11d48')}<small class="muted-text">${T('समझाने के लिए चित्र, माप नहीं', 'A picture to explain, not a measurement')}</small></div><p class="db-say"><span>${L(k.text)}</span></p></div>`; };
    W.resGo = i => { W.res = i; dbMark('data-res', i); put('db-resist', W.resOut(bySl('db-resist'))); };

    /* organs that high sugar hurts */
    W.organOut = s => { const k = s.items[W.organ]; return `<div class="db-orgcard" style="--c:${k.hue}"><span>${k.emoji}</span><h3>${L(k.title)}</h3><p>${L(k.desc)}</p></div>`; };
    W.organGo = i => { W.organ = i; simSet('.db-human', { i, z: 1 }); dbMark('data-org', i); put('db-organ', W.organOut(bySl('db-body'))); };

    /* belly fat: waist bands from the Indian Diabetes Risk Score */
    W.bellyOut = () => {
        const a = W.bSex === 'm' ? 90 : 80, w = W.belly, z = w < a ? 0 : w < a + 10 ? 1 : 2, t = Math.max(0, Math.min(1, (w - a + 20) / 45)), col = ['#059669', '#d97706', '#e11d48'][z], rx = 150 + t * 70, ry = 104 + t * 50;
        const blobs = [[-70, -20], [-24, -44], [30, -42], [74, -14], [66, 30], [14, 42], [-40, 38], [-88, 14], [0, 0], [44, 6], [-46, 2]];
        return `<div class="accent-box db-stage">${sim('belly', { t: +t.toFixed(3), f: W.bSex === 'f' ? 1 : 0, cm: w }, `<svg viewBox="10 2 480 340" role="img" aria-label="${T('पेट का कटा हुआ चित्र: अंगों के चारों ओर चर्बी', 'Belly cut across: fat around the organs')}"><ellipse cx="250" cy="172" rx="${rx + 14}" ry="${ry + 12}" fill="#d6a07a"/><ellipse cx="250" cy="172" rx="${rx}" ry="${ry}" fill="#fde68a"/><ellipse cx="250" cy="172" rx="134" ry="88" fill="#fca5a5" stroke="#b91c1c" stroke-width="7"/>
            <path d="M152 148c10-42 66-56 108-40 10 22-22 48-60 56s-54 10-48-16z" fill="#9f1239"/><path d="M262 148q46-22 76 6q12 34-22 46t-58-10z" fill="#fb7185" stroke="#be123c" stroke-width="3"/><path d="M200 214q20-18 40 0t40 0t40 0" stroke="#be123c" stroke-width="13" fill="none" stroke-linecap="round"/><rect x="234" y="${172 + 88}" width="32" height="20" rx="8" fill="#fffbeb" stroke="#a8a29e" stroke-width="3"/>
            ${blobs.slice(0, r0(t * 11)).map((p, i) => `<circle cx="${250 + p[0] * 1.15}" cy="${172 + p[1] * 1.2}" r="${14 + t * 11}" fill="#facc15" stroke="#ca8a04" stroke-width="3" class="db-bob" style="--i:${i}"/>`).join('')}<rect x="166" y="112" width="74" height="29" rx="14" fill="#4c0519"/><text x="203" y="133" text-anchor="middle" style="fill:#fff;font-weight:800;font-size:18px">${T('लिवर', 'Liver')}</text></svg>`)}<p class="sg-small muted-text">🟡 ${T('पीले गोले = अंगों के बीच छिपी चर्बी', 'Yellow balls = hidden fat between organs')}</p></div>
            <div class="db-bside"><p class="db-zoneword" style="--c:${col}">${w} cm<small>${[T('कम जोखिम वाली कमर', 'Lower-risk waist'), T('जोखिम बढ़ने लगा', 'Risk is rising'), T('ज़्यादा जोखिम', 'High risk')][z]}</small></p>
            <div class="db-mini">${[['🟡', T('छिपी चर्बी सीधे लिवर तक पहुँचती है', 'Hidden fat drips straight to the liver')], ['🔒', T('लिवर और मसल इंसुलिन की कम सुनते हैं', 'Liver and muscle stop listening to insulin')], ['📈', T('ब्लड शुगर चढ़ती है', 'Blood sugar climbs')]].map(x => `<p class="accent-box contrast-card-title"><span>${x[0]}</span>${x[1]}</p>`).join('')}</div></div>`;
    };
    W.bellySet = v => { W.belly = +v; put('db-belly', W.bellyOut()); };
    W.bellySex = k => { W.bSex = k; dbMark('data-bs', k); put('db-belly', W.bellyOut()); };

    /* remission by weight lost, DiRECT trial at 1 year */
    W.lostOut = () => { const k = W.lost, p = k < 5 ? 7 : k < 10 ? 34 : k < 15 ? 57 : 86, band = k < 5 ? '0–5' : k < 10 ? '5–10' : k < 15 ? '10–15' : '15+'; return `<div class="accent-box db-stage">${people(i => i < p ? '#059669' : '#cbd5e1')}<p class="sg-small muted-text">🟢 ${T('जिनकी डायबिटीज़ रेमिशन में गई', 'People whose diabetes went into remission')}</p></div><div class="db-big"><b>${p}<small>/100</small></b><span>${T(`${band} किलो घटाने वालों में`, `of those who lost ${band} kg`)}</span></div>`; };
    W.lostSet = v => { W.lost = +v; put('db-lost', W.lost); put('db-remit', W.lostOut()); };

    /* two plates */
    W.plateOut = s => {
        const o = W.plate === 'old', k = s.plates[o ? 0 : 1], seg = (a, b, c) => { const P = t => `${(200 + 158 * Math.cos((t - .25) * 2 * Math.PI)).toFixed(1)} ${(200 + 158 * Math.sin((t - .25) * 2 * Math.PI)).toFixed(1)}`; return `<path d="M200 200L${P(a)}A158 158 0 ${b - a > .5 ? 1 : 0} 1 ${P(b)}Z" fill="${c}" stroke="#fff" stroke-width="6"/>`; };
        const pt = (t, r) => [200 + r * Math.cos((t - .25) * 2 * Math.PI), 200 + r * Math.sin((t - .25) * 2 * Math.PI)], em = (e, t, r) => { const q = pt(t, r); return `<text x="${q[0].toFixed(0)}" y="${(q[1] + 18).toFixed(0)}" text-anchor="middle" style="font-size:54px">${e}</text>`; };
        return `<div class="db-thali">${sim('thali', { smart: o ? 0 : 1 }, `<svg viewBox="0 0 400 400" class="db-plate" role="img" aria-label="${esc(L(k.text))}"><circle cx="200" cy="200" r="192" fill="#e2e8f0" stroke="#94a3b8" stroke-width="5"/>${o ? seg(0, .75, '#fbbf24') + seg(.75, .88, '#f97316') + seg(.88, 1, '#22c55e') + em('🍚', .15, 92) + em('🫓', .36, 96) + em('🥔', .59, 96) + em('🥣', .815, 108) + `<text x="162" y="90" text-anchor="middle" style="font-size:30px">🥒</text>` : seg(0, .5, '#22c55e') + seg(.5, .75, '#f97316') + seg(.75, 1, '#fbbf24') + em('🥗', .12, 98) + em('🥦', .26, 100) + em('🥬', .4, 98) + em('🥣', .565, 100) + em('🥛', .69, 100) + em('🫓', .875, 96)}</svg>`)}</div>
            <div class="db-bside"><div class="db-legend">${k.parts.map(p => `<p class="accent-box contrast-card-title"><b>${p.pct}%</b>${L(p.text)}</p>`).join('')}</div><div class="sg-curve accent-box"><p class="contrast-card-title">${T('खाने के बाद ब्लड शुगर', 'Blood sugar after the meal')}</p><svg viewBox="0 0 400 130" aria-hidden="true"><rect x="0" y="62" width="400" height="44" fill="#bbf7d0" opacity=".6"/><path pathLength="100" class="sg-line" stroke="${o ? '#e11d48' : '#059669'}" d="${o ? 'M8 98C60 98 80 12 140 12S260 78 392 88' : 'M8 98C60 98 80 56 140 56S260 92 392 98'}"/></svg><small class="muted-text">${T('समझाने के लिए चित्र, माप नहीं', 'A picture to explain, not a measurement')}</small></div></div>`;
    };
    W.plateGo = k => { W.plate = k; dbMark('data-pl', k); put('db-plate', W.plateOut(bySl('db-plate'))); };

    /* metformin and insulin */
    W.medOut = s => {
        const m = W.med === 'met', k = s.meds[m ? 0 : 1], drop = (x, d) => `<rect x="${x}" y="150" width="18" height="18" rx="4" fill="#fff" stroke="#f59e0b" stroke-width="4" class="db-drop" style="--i:${d}"/>`;
        const art = m ? `<path d="M30 92C40 24 200 2 300 42c40 18 10 78-50 92S24 156 30 92z" fill="#9f1239"/><text x="150" y="92" text-anchor="middle" style="fill:#fff;font-weight:900;font-size:26px">${T('लिवर', 'LIVER')}</text><rect x="166" y="126" width="34" height="26" fill="#64748b"/><path d="M150 128h66" stroke="#dc2626" stroke-width="13" stroke-linecap="round" class="db-tap"/>${drop(174, 0)}<text x="336" y="76" text-anchor="middle" style="font-size:66px" class="sg-pulse">💊</text>` : `<text x="76" y="118" text-anchor="middle" style="font-size:92px" class="sg-pulse">💉</text><g class="sg-dots">${[0, 1, 2].map(i => `<text style="font-size:36px" text-anchor="middle">🔑<animateMotion dur="3s" begin="-${i}s" repeatCount="indefinite" path="M110 70Q190 30 292 100"/></text>`).join('')}</g><rect x="250" y="90" width="130" height="66" rx="26" fill="#fdba74" stroke="#9a3412" stroke-width="5"/><text x="315" y="134" text-anchor="middle" style="font-size:30px">💪⚡</text>`;
        return `<div class="accent-box db-medart">${sim(m ? 'liver' : 'cell', m ? {} : { src: 'syr', sugar: 7, keys: 6, open: 4, glow: 3, k: 'med' }, `<svg viewBox="0 0 400 290" role="img" aria-label="${esc(L(k.does))}">${art}<rect x="14" y="206" width="372" height="66" rx="33" fill="#fecaca" stroke="#dc2626" stroke-width="5"/>${Array.from({ length: 5 }, (_, i) => `<rect x="${60 + i * 64}" y="${226 + i % 2 * 12}" width="18" height="18" rx="4" fill="#fff" stroke="#f59e0b" stroke-width="4" class="db-bob" style="--i:${i}"/>`).join('')}</svg>`)}</div>
            <div class="db-medtxt"><p style="--c:#047857"><b>✅ ${T('यह क्या करती है', 'What it does')}</b>${L(k.does)}</p><p style="--c:#be123c"><b>❌ ${T('यह क्या नहीं करती', 'What it does not do')}</b>${L(k.cannot)}</p><p style="--c:#b45309"><b>⚠️ ${T('ध्यान रखें', 'Take care')}</b>${L(k.care)}</p></div>`;
    };
    W.medGo = k => { W.med = k; dbMark('data-med', k); put('db-med', W.medOut(bySl('db-med'))); };

    /* Indian Diabetes Risk Score, MDRF 2005 */
    W.riskOut = s => {
        const ks = Object.keys(W.risk), sum = ks.reduce((a, q) => a + s.questions[q].options[W.risk[q]].pts, 0), done = ks.length === 4, z = sum >= 60 ? 2 : sum >= 30 ? 1 : 0, col = ['#059669', '#d97706', '#e11d48'][z];
        return `<div class="db-risk"><div class="db-qs">${s.questions.map((q, i) => `<div class="accent-box"><p class="contrast-card-title">${q.emoji} ${L(q.label)}</p><div>${q.options.map((o, j) => `<button data-action="VWW.riskPick" data-args="[${i},${j}]" aria-pressed="${W.risk[i] === j}" class="${W.risk[i] === j ? 'on' : ''}">${L(o.text)}</button>`).join('')}</div></div>`).join('')}</div>
            <div class="db-gauge accent-box" style="--c:${done ? col : '#64748b'}"><svg viewBox="0 0 220 128" role="img" aria-label="${T('स्कोर', 'Score')} ${sum}"><path d="M20 112A90 90 0 0 1 200 112" fill="none" stroke="#cbd5e1" stroke-width="24" stroke-linecap="round"/><path pathLength="100" d="M20 112A90 90 0 0 1 200 112" fill="none" stroke="var(--c)" stroke-width="24" stroke-linecap="round" stroke-dasharray="${sum || .1} 200" style="transition:stroke-dasharray .5s"/><text x="110" y="106" text-anchor="middle" class="sg-t" style="font-size:52px;font-weight:900">${sum}</text></svg>
            <b>${done ? [T('कम जोखिम', 'Low risk'), T('मध्यम जोखिम', 'Medium risk'), T('ज़्यादा जोखिम', 'High risk')][z] : T(`${4 - ks.length} जवाब बाकी`, `${4 - ks.length} answers left`)}</b><p class="contrast-card-title">${done ? [T('अच्छी आदतें बनाए रखें।', 'Keep your good habits.'), T('आदतें सुधारें और शुगर की जाँच कराएँ।', 'Improve habits and get a sugar test.'), T('जल्द ब्लड शुगर की जाँच कराएँ।', 'Get a blood sugar test soon.')][z] : T('चारों सवाल चुनें', 'Answer all four')}</p>${ks.length ? `<button class="vf-btn" data-action="VWW.riskReset">↺ ${T('फिर से', 'Reset')}</button>` : ''}</div></div>`;
    };
    W.riskPick = (i, j) => { W.risk[i] = j; put('db-risk', W.riskOut(bySl('db-risk'))); };
    W.riskReset = () => { W.risk = {}; put('db-risk', W.riskOut(bySl('db-risk'))); };

    const FATS = typeof TOPIC !== 'undefined' && TOPIC.slug !== 'testimonials';
    if (FATS) document.body.classList.add('vf-fats');
    if (FATS && TOPIC.slug !== 'fats') document.body.classList.add('vf-fibre');
    if (typeof TOPIC !== 'undefined' && TOPIC.slug === 'testimonials') document.body.classList.add('vt-wide');
    /* wide screens: put the slide's buttons beside a short title, so the picture gets the height */
    function VWFit() {
        const tg = document.querySelector('#slide-content > .vs-toggle'), h = tg && tg.previousElementSibling;
        if (!tg || !h || !FATS) return fitBox();
        tg.classList.remove('tg-up');
        if (window.innerWidth >= 1024) tg.classList.add('tg-up');
        fitBox();
        if (!tg.classList.contains('tg-up')) return;
        const left = tg.getBoundingClientRect().left, r = document.createRange(); r.selectNodeContents(h);
        if ([...r.getClientRects()].some(x => x.right > left - 14 && x.width < h.getBoundingClientRect().width - 2) || tg.getBoundingClientRect().height > 1.6 * tg.firstElementChild.getBoundingClientRect().height) { tg.classList.remove('tg-up'); fitBox(); }
    }
    function fitBox() {
        const box = document.getElementById('slide-content');
        if (!box) return;
        box.style.zoom = '';
        if (box.querySelector('.vt-card')) return; /* before/after photos are sized in CSS */
        if (box.querySelector('img[src*="/img/classes/water/"], img[src*="/img/classes/sleep/"]')) return; /* infographic slides are sized in CSS */
        const kids = [...box.children].filter(k => k.offsetParent !== null || k.getBoundingClientRect().height);
        if (window.innerWidth < 1024 || typeof isEditMode !== 'undefined' && isEditMode || !kids.length || !slide_ok(kids)) return;
        const cs = getComputedStyle(box), pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
        const avail = box.clientHeight - pad - 6;
        const prev = box.style.justifyContent; box.style.justifyContent = 'flex-start';
        /* layout boxes, not getBoundingClientRect: the entrance animation must not change the result */
        const flat = kids.every(k => typeof k.offsetTop === 'number');
        const need = z => { box.style.zoom = z; const a = kids[0], b = kids[kids.length - 1]; if (flat) return b.offsetTop + b.offsetHeight - a.offsetTop; const p = a.getBoundingClientRect(), q = b.getBoundingClientRect(); return (q.bottom - p.top) / z; };
        let lo = 0.62, hi = FATS ? 1.7 : 1;
        for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; if (need(m) * m <= avail) lo = m; else hi = m; }
        box.style.justifyContent = prev;
        box.style.zoom = lo.toFixed(3);
    }
    const slide_ok = kids => kids.length;
    let vfT; window.addEventListener('resize', () => { clearTimeout(vfT); vfT = setTimeout(() => { if (typeof renderSlide === 'function') VWFit(); }, 150); });
    window.VWFit = VWFit;

    /* ---------- before / after testimonial: auto slideshow ---------- */
    const VT = { timer: null, paused: false, ms: 4000 };
    const vtSide = (s, key) => {
        const d = s[key], list = s[key + 'Photos'] || [], label = key === 'before' ? T('पहले', 'Before') : T('बाद में', 'After');
        return `<section class="vt-side vt-${key} accent-box">
            <div class="vt-photo"><span class="vt-tag">${label}</span>${list.length > 1 ? `<span class="vt-count"><b>1</b> / ${list.length}</span>` : ''}
                ${list.map((p, i) => `<img class="${i ? '' : 'on'}" src="${p.image}" alt="${esc(L(s.title))} ${label} ${i + 1}" decoding="async">`).join('')}</div>
            <div class="vt-info">
                <span class="vt-date muted-text">${L(d.date)}</span>
                <p class="vt-wt">${d.kg}<small> ${T('किलो', 'kg')}</small></p>
                <h4>${key === 'before' ? T('परेशानियाँ', 'Problems') : T('राहत और परिणाम', 'Relief and results')}</h4>
                <ul>${d.items.map(x => `<li class="contrast-card-title">${L(x)}</li>`).join('')}</ul>
            </div>
        </section>`;
    };
    function vtStop() { clearInterval(VT.timer); VT.timer = null; }
    function vtStart() {
        vtStop();
        const root = document.querySelector('#slide-content .vt-card');
        if (!root || VT.paused) return;
        VT.timer = setInterval(() => {
            if (!root.isConnected) return vtStop();
            if (document.hidden) return;
            root.querySelectorAll('.vt-photo').forEach(p => {
                const imgs = p.querySelectorAll('img');
                if (imgs.length < 2) return;
                const i = ([...imgs].findIndex(x => x.classList.contains('on')) + 1) % imgs.length;
                imgs.forEach((x, k) => x.classList.toggle('on', k === i));
                const n = p.querySelector('.vt-count b'); if (n) n.textContent = i + 1;
            });
        }, VT.ms);
    }
    W.vtToggle = () => { VT.paused = !VT.paused; renderSlide(); };

    /* ---------- slide renderers ---------- */
    window.VW_EXTRA = {
        'transformation': (s, c) => { const many = [s.beforePhotos, s.afterPhotos].some(a => (a || []).length > 1); return `
            <div class="vt-card max-w-6xl mx-auto w-full">
                <header class="vt-head anim-item">
                    <div><h2 ${c.editable(`title.${currentLang}`)} class="text-2xl sm:text-4xl font-extrabold anim-text-shimmer">${L(s.title)}</h2>
                    <p class="muted-text font-bold text-sm sm:text-base">${L(s.role)}</p></div>
                    <blockquote ${c.editable(`quote.${currentLang}`)} class="vt-quote contrast-card-title">${L(s.quote)}</blockquote>
                </header>
                <div class="vt-compare anim-item anim-delay-1">
                    ${vtSide(s, 'before')}
                    <div class="vt-mid">
                        <p class="vt-delta"><small>${T('वज़न घटा', 'Lost')}</small><b>${s.before.kg - s.after.kg} ${T('किलो', 'kg')}</b></p>
                        ${many ? `<button type="button" class="vt-pp no-export" data-action="VWW.vtToggle">${VT.paused ? '▶ ' + T('चलाएँ', 'Play') : '⏸ ' + T('रोकें', 'Pause')}</button>` : ''}
                    </div>
                    ${vtSide(s, 'after')}
                </div>
                <p class="vt-note muted-text">ⓘ ${L(s.note)}</p>
            </div>`; },

        'poll': (s, c) => `${head(s, c)}
            <p class="text-center font-bold muted-text mb-4 anim-item">${T('अभी वोट करें। जवाब अंत में।', 'Vote now. We answer at the end.')}</p>
            <div class="${s.image ? 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-center max-w-6xl' : 'max-w-3xl'} mx-auto w-full">
                ${s.image ? `<div class="lg:col-span-5 anim-item anim-delay-1"><div class="vf-photo rounded-3xl overflow-hidden shadow-xl border-4 border-white/80 aspect-[4/3] w-full">${c.renderReplaceableImage(s.image, currentSlide, 'image', 'Desi ghee')}</div></div>` : ''}
                <div class="${s.image ? 'lg:col-span-7' : ''} grid grid-cols-1 sm:grid-cols-2 gap-5 w-full anim-item anim-delay-2">
                <button data-action="VWW.vote" data-arg="yes" class="p-8 rounded-3xl accent-box border-2 border-emerald-400 shadow-lg hover:-translate-y-1 transition text-center"><span class="block text-6xl mb-2 sym-float">${(s.optionA && s.optionA.emoji) || '👍'}</span><span class="block text-xl font-extrabold contrast-card-title">${s.optionA ? s.optionA.label[currentLang] : T('अच्छा', 'Good')}</span><span class="block text-4xl font-black primary-text mt-1">${W.yes}</span></button>
                <button data-action="VWW.vote" data-arg="no" class="p-8 rounded-3xl accent-box border-2 border-rose-400 shadow-lg hover:-translate-y-1 transition text-center"><span class="block text-6xl mb-2 sym-float">${(s.optionB && s.optionB.emoji) || '👎'}</span><span class="block text-xl font-extrabold contrast-card-title">${s.optionB ? s.optionB.label[currentLang] : T('बुरा', 'Bad')}</span><span class="block text-4xl font-black text-rose-600 mt-1">${W.no}</span></button>
                </div>
            </div>`,

        'hours-poll': (s, c) => `${head(s, c)}
            <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto w-full anim-item anim-delay-1">
                ${s.options.map((o, i) => `<button data-action="VWW.pickHours" data-args="[${i}]" aria-pressed="${W.hrs === i}" class="vs-tile accent-box ${W.hrs === i ? 'on' : ''}"><span class="vs-emoji">${o.emoji}</span><span class="vs-label contrast-card-title">${L(o.label)}</span></button>`).join('')}
            </div>
            <p class="vs-react primary-text">${W.hrs === null ? '👆' : L(s.options[W.hrs].reaction)}</p>`,

        'sleep-cycle': (s, c) => `${head(s, c)}
            <div class="vs-track anim-item anim-delay-1">
                ${s.stages.map((x, i) => `<button data-action="VWW.pickStage" data-args="[${i}]" aria-pressed="${W.stage === i}" class="vs-seg vs-c${i} ${W.stage === i ? 'on' : ''}" style="flex:${Math.max(parseInt(x.share, 10), 14)}"><b>${x.short}</b><span>${x.share}</span></button>`).join('')}
            </div>
            <div class="vs-duo anim-item anim-delay-2"><div class="sp-solo">${sim('brain', BRAIN[W.stage], '<span class="sp-emo" aria-hidden="true">🧠</span>')}</div><div class="vs-panel accent-box" id="vs-stage">${stageText(s)}</div></div>`,

        'sleep-compare': (s, c) => `${head(s, c)}
            <div class="vs-toggle anim-item">
                <button data-action="VWW.pickCmp" data-arg="short" data-cmp="short" class="${W.cmp === 'short' ? 'on bad' : ''}">😵 ${T('5.5 घंटे', '5.5 hours')}</button>
                <button data-action="VWW.pickCmp" data-arg="full" data-cmp="full" class="${W.cmp === 'full' ? 'on good' : ''}">😴 ${T('8.5 घंटे', '8.5 hours')}</button>
            </div>
            <div id="vs-cmp" class="vs-meters anim-item anim-delay-1">${cmpOut(s)}</div>
            <p class="text-center text-sm muted-text font-semibold mt-2">${L(s.note)}</p>`,

        'caffeine': (s, c) => `${head(s, c)}
            <div class="vs-duo anim-item anim-delay-1"><div class="sp-solo">${sim('cup', cafP(), '<span class="sp-emo" aria-hidden="true">☕</span>')}</div><div class="vs-caf accent-box">
                <div class="vs-toggle">${s.drinks.map((d, i) => `<button data-action="VWW.pickDrink" data-args="[${i}]" data-dr="${i}" class="${W.drink === i ? 'on good' : ''}">${d.emoji} ${L(d.label)}</button>`).join('')}</div>
                <p class="vs-msg">${T('कब पी?', 'When did you drink it?')} <b id="vs-time">${clock(W.hour)}</b></p>
                <input type="range" min="6" max="22" value="${W.hour}" aria-label="${T('समय', 'Time')}" data-input-action="VWW.caf" data-args='["$value"]' class="vs-slider">
                <div id="vs-caf">${W.cafOut()}</div>
            </div></div>
            <p class="text-center text-sm muted-text font-semibold mt-2">${L(s.note)}</p>`,

        'flip-cards': (s, c) => `${head(s, c)}
            <div class="vs-flips anim-item anim-delay-1">
                ${s.myths.map((m, i) => `<button data-action="VWW.flipCard" data-args="[${i}]" aria-pressed="${!!W.flip[i]}" class="vs-flip ${W.flip[i] ? 'fact' : ''}"><em>${W.flip[i] ? '✅ ' + (s.backTag ? L(s.backTag) : T('सच', 'Fact')) : s.frontTag ? L(s.frontTag) : '❌ ' + T('भ्रम', 'Myth')}</em><span>${L(W.flip[i] ? m.fact : m.myth)}</span></button>`).join('')}
            </div>`,

        'artery': (s, c) => `${head(s, c)}
            <div class="max-w-4xl mx-auto w-full anim-item anim-delay-1">
                <div class="rounded-3xl overflow-hidden border-4 border-white/80 shadow-xl bg-rose-100 light-surface">
                    ${sim('artery', { pl: 0 }, `<svg viewBox="0 0 600 220" class="w-full max-h-[340px]" role="img" aria-label="${T('धमनी का चित्र', 'Artery illustration')}">
                        <rect y="30" width="600" height="160" fill="#fecaca"/>
                        ${[0, 1, 2, 3, 4].map(i => `<circle class="vw-ldl" style="animation-delay:-${i * .8}s" cy="${75 + i % 3 * 30}" r="11" fill="#eab308"/><circle class="vw-hdl" style="animation-delay:-${i}s" cy="${90 + i % 2 * 35}" r="7" fill="#16a34a"/>`).join('')}
                        <path id="vw-plaque" fill="#ca8a04" d=""/>
                        <path d="M0 30H600M0 190H600" stroke="#b91c1c" stroke-width="12"/>
                    </svg>`)}
                </div>
                <p class="text-center font-bold mt-2">🟡 LDL &nbsp; 🟢 HDL</p>
                <p class="text-center my-2"><input type="range" min="0" max="140" value="0" aria-label="${T('प्लाक', 'Plaque')}" data-input-action="VWW.artery" data-args='["$num"]' class="w-full max-w-md accent-amber-600 cursor-pointer"></p>
                <h3 id="vw-artery-msg" class="text-center text-lg sm:text-xl font-extrabold contrast-card-title">${T('प्लाक बढ़ाने के लिए स्लाइडर खींचें', 'Drag the slider to add plaque')}</h3>
                ${note('सरल चित्रण', 'Simplified illustration')}
            </div>`,

        'lipid-checker': (s, c) => `${head(s, c)}
            <div class="vf-ranges anim-item anim-delay-1">
                <p class="vf-ranges-h">${T('सामान्य और जोखिम सीमा (mg/dL)', 'Normal vs risk ranges (mg/dL)')}</p>
                ${rangeBar(T('कुल कोलेस्ट्रॉल', 'Total cholesterol'), [[200, G, '<200 ' + T('सामान्य', 'Normal')], [40, Y, '200–239 ' + T('सीमा', 'Borderline')], [60, R, '240+ ' + T('अधिक', 'High')]])}
                ${rangeBar('LDL', [[100, G, '<100 ' + T('उत्तम', 'Optimal')], [30, '#4d7c0f', '100–129'], [30, Y, '130–159 ' + T('सीमा', 'Borderline')], [40, R, '160+ ' + T('अधिक', 'High')]])}
                ${rangeBar('HDL', [[40, R, '<40 ♂ / <50 ♀ ' + T('कम', 'Low')], [20, '#4d7c0f', T('ठीक', 'OK')], [40, G, '60+ ' + T('सुरक्षात्मक', 'Protective')]])}
                ${rangeBar(T('ट्राइग्लिसराइड', 'Triglycerides'), [[150, G, '<150 ' + T('सामान्य', 'Normal')], [50, Y, '150–199 ' + T('सीमा', 'Borderline')], [50, R, '200+ ' + T('अधिक', 'High')]])}
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 anim-item anim-delay-2">
                ${numBox('vw-ldl', 'LDL (mg/dL)', '100')}${numBox('vw-hdl', 'HDL (mg/dL)', '50')}${numBox('vw-tg', T('ट्राइग्लिसराइड (mg/dL)', 'Triglycerides (mg/dL)'), '150')}
                <label class="block p-4 rounded-2xl accent-box border border-gray-300/70 shadow-sm"><span class="block text-sm font-extrabold contrast-card-title mb-1.5">${T('लिंग', 'Sex')}</span>${sexSelect()}</label>
            </div>
            <div id="vw-res" class="mt-4 p-4 rounded-2xl accent-box border border-gray-300/70 shadow-sm space-y-1 anim-item anim-delay-3"></div>`,

        'waist-check': (s, c) => `${head(s, c)}
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
                <div class="anim-item anim-delay-1">
                    <div class="vf-ranges">
                        <p class="vf-ranges-h">${T('कमर: सामान्य और जोखिम सीमा (cm)', 'Waist: normal vs risk (cm)')}</p>
                        ${rangeBar(T('पुरुष', 'Men'), [[90, G, '<90 ' + T('सामान्य', 'Normal')], [12, Y, '90–101 ' + T('जोखिम', 'Risk')], [20, R, '102+ ' + T('अधिक', 'High')]])}
                        ${rangeBar(T('महिला', 'Women'), [[80, G, '<80 ' + T('सामान्य', 'Normal')], [8, Y, '80–87 ' + T('जोखिम', 'Risk')], [16, R, '88+ ' + T('अधिक', 'High')]])}
                        <p class="text-xs muted-text font-semibold mt-1">${T('भारतीयों के लिए जोखिम रेखा: पुरुष 90, महिला 80। 102 / 88 से ऊपर जोखिम काफी अधिक।', 'Risk line for Indians: men 90, women 80. Above 102 / 88 the risk is much higher.')}</p>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                        ${numBox('vw-wv', T('कमर (cm)', 'Waist (cm)'), '85')}
                        <label class="block p-4 rounded-2xl accent-box border border-gray-300/70 shadow-sm"><span class="block text-sm font-extrabold contrast-card-title mb-1.5">${T('लिंग', 'Sex')}</span>${sexSelect()}</label>
                    </div>
                    <div id="vw-res" class="mt-3 p-4 rounded-2xl accent-box border border-gray-300/70 shadow-sm"></div>
                </div>
                <div class="anim-item anim-delay-2">
                    <div class="vf-photo vf-belly rounded-3xl overflow-hidden shadow-xl border-4 border-white/80 w-full h-full min-h-[260px] relative">
                        ${sim('belly', { t: .3, f: W.sex === 'm' ? 0 : 1, cm: 85 }, s.image ? c.renderReplaceableImage(s.image, currentSlide, 'image', 'Man measuring his waist') : '')}
                        <span class="vf-photo-cap">${T('टेप को नाभि के स्तर पर, सीधा रखें', 'Tape level with the navel, snug but not tight')}</span>
                    </div>
                </div>
            </div>`,

        'oil-counter': (s, c) => `${head(s, c)}
            <div id="vf-oil" class="vf-oil max-w-5xl mx-auto w-full anim-item anim-delay-1" style="--oil:${W.kind === 'ghee' ? '#f3cf6b' : '#f2a900'}">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div class="vf-scene">
                        <p class="vf-cap">${T('रसोई: जार और कढ़ाई', 'Kitchen: jar and pan')}</p>
                        ${sim('oil', { t: W.tsp, g: W.kind === 'ghee' ? 1 : 0 }, `<div class="flex items-end justify-center gap-2 sm:gap-4">
                            <svg id="vf-jar-svg" viewBox="0 0 230 300" class="vf-jar" role="img" aria-label="${T('तेल का जार', 'Oil jar')}">
                                <defs><clipPath id="vf-jc"><rect x="44" y="74" width="132" height="192" rx="22"/></clipPath>
                                <linearGradient id="vf-og" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--oil)"/><stop offset="1" stop-color="var(--oil)" stop-opacity=".78"/></linearGradient></defs>
                                <rect x="40" y="70" width="140" height="200" rx="26" fill="rgba(255,255,255,.42)" stroke="#94a3b8" stroke-width="4"/>
                                <g clip-path="url(#vf-jc)"><g id="vf-jar-oil" style="transform:translateY(192px)">
                                    <rect x="40" y="76" width="140" height="210" fill="url(#vf-og)"/>
                                    <g class="vf-wave"><path d="M-180 76q22-9 45 0t45 0t45 0t45 0t45 0t45 0t45 0t45 0t45 0t45 0V90h-405z" fill="var(--oil)"/></g>
                                    <circle class="vf-bub" cx="80" cy="230" r="4" fill="#fff" opacity=".5"/><circle class="vf-bub b2" cx="130" cy="250" r="3" fill="#fff" opacity=".5"/>
                                </g></g>
                                <rect x="52" y="86" width="9" height="150" rx="4.5" fill="#fff" opacity=".4"/>
                                <rect x="52" y="56" width="116" height="16" rx="7" fill="#94a3b8"/>
                                ${[3, 6, 9, 12].map(k => `<path d="M168 ${74 + 192 * (1 - k / 12)}h12" stroke="#475569" stroke-width="2.4"/><text x="186" y="${78 + 192 * (1 - k / 12)}" font-size="13" font-weight="800" fill="#475569">${k}</text>`).join('')}
                                <rect id="vf-stream" class="vf-stream" x="107" y="56" width="6" height="40" rx="3" fill="var(--oil)"/>
                                <g class="vf-spoonwrap"><g id="vf-spoon" class="vf-spoon"><g transform="translate(110 38) rotate(-127) scale(.62) translate(-20 -22)"><path d="M17 40h6l1.5 62a4.5 4.5 0 0 1-9 0z" fill="#cbd5e1" stroke="#64748b" stroke-width="1.6"/><ellipse cx="20" cy="22" rx="15" ry="20" fill="#e2e8f0" stroke="#64748b" stroke-width="2"/><ellipse cx="20" cy="24" rx="11" ry="15" fill="var(--oil)"/><ellipse cx="15" cy="17" rx="3.2" ry="5.5" fill="#fff" opacity=".55"/></g></g></g>
                            </svg>
                            <svg viewBox="0 0 290 200" class="vf-pan" role="img" aria-label="${T('कढ़ाई में तेल', 'Oil in a pan')}">
                                <rect x="176" y="88" width="108" height="24" rx="12" fill="#1e293b"/>
                                <circle cx="100" cy="100" r="92" fill="#475569"/><circle cx="100" cy="100" r="82" fill="#1e293b"/><circle cx="100" cy="100" r="76" fill="#0f172a"/>
                                <circle id="vf-pan-oil" class="vf-pan-oil" cx="100" cy="100" r="72" fill="var(--oil)" opacity=".92"/>
                                <g id="vf-pan-sheen" class="vf-pan-sheen"><ellipse cx="78" cy="78" rx="26" ry="12" fill="#fff" opacity=".45" transform="rotate(-35 78 78)"/></g>
                            </svg>
                        </div>`)}
                    </div>
                    <div class="vf-table">
                        <p class="vf-cap" style="color:#fde68a">${T('मेज़ पर आपके चम्मच', 'Your spoons on the table')} <b id="vf-table-n" style="color:#fff"></b></p>
                        <div class="vf-spoons">${Array.from({ length: 12 }, (_, i) => `<div class="vf-sp ${i < W.tsp ? 'on' : ''}" style="--i:${i}"><svg viewBox="0 0 40 110" class="vf-spoon-svg" aria-hidden="true"><path d="M17 40h6l1.5 62a4.5 4.5 0 0 1-9 0z" fill="#cbd5e1" stroke="#64748b" stroke-width="1.6"/><ellipse cx="20" cy="22" rx="15" ry="20" fill="#e2e8f0" stroke="#64748b" stroke-width="2"/><ellipse cx="20" cy="24" rx="11" ry="15" fill="var(--oil)"/><ellipse cx="15" cy="17" rx="3.2" ry="5.5" fill="#fff" opacity=".55"/></svg><small>${i + 1}</small></div>`).join('')}</div>
                        <p class="vf-cap" style="color:#fde68a;margin-top:6px">${T('हरे किनारे = 5 चम्मच तक (सुझाई सीमा)', 'Green rim = up to 5 tsp (suggested limit)')}</p>
                    </div>
                </div>
                <div class="vf-ctl">
                    <div class="vf-kind"><button data-kind="oil" class="${W.kind === 'oil' ? 'on' : ''}" data-action="VWW.setKind" data-arg="oil">🫒 ${T('तेल', 'Oil')}</button><button data-kind="ghee" class="${W.kind === 'ghee' ? 'on' : ''}" data-action="VWW.setKind" data-arg="ghee">🧈 ${T('घी', 'Ghee')}</button></div>
                    <button class="vf-step" aria-label="${T('कम', 'Less')}" data-action="VWW.oilStep" data-args="[-1]">−</button>
                    <input id="vf-slider" type="range" min="0" max="12" value="${W.tsp}" aria-label="${T('चम्मच', 'Teaspoons')}" data-input-action="VWW.oil" data-args='["$value"]' class="vf-range-in">
                    <button class="vf-step" aria-label="${T('ज़्यादा', 'More')}" data-action="VWW.oilStep" data-args="[1]">+</button>
                </div>
                <div id="vf-oil-out" class="vf-out">${W.oilOut()}</div>
            </div>`,

        'vf-cards': (s, c) => {
            const n = s.cards.length, ed = c.editable;
            const cols = n === 2 ? 'md:grid-cols-2' : n === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2 xl:grid-cols-4';
            return `${head(s, c)}
            <div class="vf-n${n} grid grid-cols-1 ${cols} gap-4 sm:gap-5 anim-item anim-delay-1">
                ${s.cards.map((k, i) => {
                    const tn = TONES[k.tone] || TONES.emerald;
                    const media = (k.images || k.image) ? `<div class="vf-card-img">${mosaic(k.images || k.image, c, `cards.${i}.${k.images ? 'images' : 'image'}`, L(k.title))}${k.badge ? `<span class="vf-badge" style="background:${tn[1]}">${k.emoji ? k.emoji + ' ' : ''}${L(k.badge)}</span>` : ''}</div>`
                        : `<div class="vf-card-icon" style="background:linear-gradient(135deg,${tn[0]},${tn[1]})"><i class="fa-solid ${k.icon || 'fa-circle'} ${getSmartIconClass(k.icon || '')}"></i><span>${k.badge ? L(k.badge) : ''}</span></div>`;
                    return `<div class="vf-card accent-box" style="--tone:${tn[0]};--tone-d:${tn[1]}">
                        ${media}
                        <div class="vf-card-body">
                            <h3 ${ed(`cards.${i}.title.${currentLang}`)} class="vf-card-title" style="color:${tn[1]}">${k.emoji && !k.images && !k.image ? k.emoji + ' ' : ''}${L(k.title)}</h3>
                            ${k.text ? `<p ${ed(`cards.${i}.text.${currentLang}`)} class="vf-card-text">${L(k.text)}</p>` : ''}
                            ${(k.sub || []).map((x, j) => `<div class="vf-sub" style="border-color:${tn[0]}"><b ${ed(`cards.${i}.sub.${j}.head.${currentLang}`)} style="color:${tn[1]}">${L(x.head)}</b><span ${ed(`cards.${i}.sub.${j}.text.${currentLang}`)}>${L(x.text)}</span></div>`).join('')}
                            ${k.chips ? `<div class="vf-chips">${k.chips.map(x => `<span style="border-color:${tn[0]}">${L(x)}</span>`).join('')}</div>` : ''}
                            ${k.fact ? `<div class="vf-fact"><i class="fa-solid fa-lightbulb"></i><div><em>${T('क्या आप जानते हैं?', 'Did you know?')}</em><span ${ed(`cards.${i}.fact.${currentLang}`)}>${L(k.fact)}</span></div></div>` : ''}
                        </div>
                    </div>`;
                }).join('')}
            </div>
            ${s.takeaway ? `<div class="mt-4 p-3.5 sm:p-4 rounded-2xl primary-bg text-white text-sm sm:text-base lg:text-[17px] font-bold shadow-md flex items-center gap-3 anim-item anim-delay-3"><i class="fa-solid fa-lightbulb text-amber-300 text-xl shrink-0"></i><span ${ed(`takeaway.${currentLang}`)}>${L(s.takeaway)}</span></div>` : ''}`;
        },

        'vf-image-list': (s, c) => `${head(s, c)}
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div class="lg:col-span-5 anim-item anim-delay-1"><div class="vf-photo rounded-3xl overflow-hidden shadow-xl border-4 border-white/80 aspect-[4/3] w-full">${c.renderReplaceableImage(s.image, currentSlide, 'image', 'Desi ghee')}</div></div>
                <div class="lg:col-span-7 space-y-4 anim-item anim-delay-2">
                    ${s.items.map((item, idx) => `<div class="p-5 rounded-2xl accent-box border border-gray-300/70 shadow-sm flex items-start gap-4">
                        <div class="w-14 h-14 rounded-2xl ${item.color} flex items-center justify-center text-2xl shrink-0 shadow-sm ${getSmartIconClass(item.icon)}"><i class="fa-solid ${item.icon}"></i></div>
                        <div class="flex-grow"><h3 ${c.editable(`items.${idx}.title.${currentLang}`)} class="font-extrabold text-base sm:text-lg lg:text-xl mb-1 contrast-card-title">${L(item.title)}</h3>
                        <p ${c.editable(`items.${idx}.desc.${currentLang}`)} class="text-sm sm:text-base muted-text leading-relaxed font-medium">${L(item.desc)}</p></div></div>`).join('')}
                </div>
            </div>`,

        'swaps-reveal': (s, c) => {
            const left = s.swaps.filter((_, i) => !W.rev[i]).length;
            return `${head(s, c)}
            <div class="flex justify-end mb-2 anim-item"><button id="vf-next" data-action="VWW.revealNext" ${left ? '' : 'disabled'} class="vf-btn">${left ? `👆 ${T('अगला दिखाएँ', 'Reveal next')} (${left})` : `✅ ${T('सब दिख गए', 'All revealed')}`}</button></div>
            <div class="space-y-3 anim-item anim-delay-2">
                ${s.swaps.map((x, i) => `
                <div class="grid grid-cols-1 sm:grid-cols-11 gap-3 items-center p-3 rounded-2xl accent-box border border-gray-200/60 shadow-sm">
                    <div class="sm:col-span-5 flex items-center gap-3 bg-red-50 text-red-900 p-2.5 rounded-xl border border-red-200 anim-bg-breathe">
                        <div class="w-14 h-14 rounded-lg shrink-0 bg-white/80 flex items-center justify-center text-3xl">${x.badEmoji || '🍽️'}</div>
                        <div class="flex items-center gap-2.5">${renderLoopingCrossSVG()}<span class="font-semibold text-xs sm:text-sm">${L(x.bad)}</span></div>
                    </div>
                    <div class="sm:col-span-1 text-center secondary-text text-xl"><span class="hidden sm:inline"><i class="fa-solid fa-arrow-right-long sym-nudge-right"></i></span><span class="sm:hidden"><i class="fa-solid fa-arrow-down sym-float"></i></span></div>
                    <div class="vf-good sm:col-span-5 relative overflow-hidden flex items-center gap-3 bg-emerald-50 text-emerald-900 p-2.5 rounded-xl border border-emerald-200 ${W.rev[i] ? 'vf-pop' : ''}">
                        <div class="w-14 h-14 rounded-lg shrink-0 bg-white/80 flex items-center justify-center text-3xl">${x.goodEmoji || '🍽️'}</div>
                        <div class="flex items-center gap-2.5">${renderLoopingTickSVG()}<span class="font-bold text-xs sm:text-sm">${L(x.good)}</span></div>
                        <button class="vf-glass ${W.rev[i] ? 'gone' : ''}" data-i="${i}" ${W.rev[i] ? 'disabled' : ''} data-action="VWW.reveal" data-args="[${i}]" aria-label="${T('दिखाने के लिए टैप करें', 'Tap to reveal')}"><span><i class="fa-solid fa-hand-pointer"></i> ${T('दिखाने के लिए टैप करें', 'Tap to reveal')}</span></button>
                    </div>
                </div>`).join('')}
            </div>`;
        },

        /* ---------- sugar class widgets (sg-*): styles in classes.css ---------- */
        'sugar-sort': (s, c) => `${head(s, c)}<div id="sg-sort">${W.sortOut(s)}</div>`,

        'sugar-body': (s, c) => `${head(s, c)}
            <div class="vs-toggle anim-item">
                <button data-action="VWW.bodyPick" data-arg="fruit" data-b="fruit" class="${W.body === 'fruit' ? 'on sg-g' : ''}">🍎 ${T('पूरा फल', 'Whole fruit')}</button>
                <button data-action="VWW.bodyPick" data-arg="drink" data-b="drink" class="${W.body === 'drink' ? 'on bad' : ''}">🥤 ${T('मीठी ड्रिंक', 'Sugary drink')}</button>
            </div>
            <div id="sg-body" class="anim-item anim-delay-1">${W.bodyOut(s)}</div>`,

        'sugar-limit': (s, c) => `${head(s, c)}
            <div class="vs-toggle anim-item">${s.levels.map((l, i) => `<button data-action="VWW.limPick" data-args="[${i}]" data-l="${i}" class="${W.lim === i ? 'on sg-l' + i : ''}">${l.emoji} ${L(l.label)}</button>`).join('')}</div>
            <div id="sg-lim" class="sg-panel accent-box anim-item anim-delay-1">${W.limOut(s)}</div>`,

        'sugar-day': (s, c) => `${head(s, c)}
            <div class="sg-day anim-item anim-delay-1">
                <div class="sg-items">${s.items.map((x, i) => `<div class="sg-item accent-box">
                    <span class="sg-pic">${x.image ? `<img src="${x.image}" alt="" loading="lazy">` : x.emoji}</span>
                    <span class="sg-name"><b class="contrast-card-title">${L(x.name)}</b><small class="muted-text">${L(x.serve)} • ${x.g} g</small></span>
                    <span class="sg-step"><button data-action="VWW.dayAdd" data-args="[${i},-1]" aria-label="${T('घटाएँ', 'Less')}: ${esc(L(x.name))}">−</button><output id="sg-n${i}">${W.dayN[i] || 0}</output><button data-action="VWW.dayAdd" data-args="[${i},1]" aria-label="${T('बढ़ाएँ', 'More')}: ${esc(L(x.name))}">+</button></span>
                </div>`).join('')}</div>
                <div id="sg-jar" class="sg-panel accent-box" aria-live="polite">${W.dayOut(s)}</div>
            </div>`,

        'sugar-inside': (s, c) => `${head(s, c)}
            <div class="sg-in anim-item anim-delay-1">
                <div class="sg-shelf">${s.products.map((p, i) => `<button data-action="VWW.inPick" data-args="[${i}]" data-p="${i}" class="${W.ins === i ? 'on' : ''}" aria-label="${esc(L(p.name))}"><img src="${p.image}" alt="" loading="lazy"><span>${L(p.name)}</span></button>`).join('')}</div>
                <div id="sg-in" class="sg-window" aria-live="polite">${W.inOut(s)}</div>
            </div>
            <p class="sg-more${PLAIN ? ' hidden' : ''}"><a href="https://vedikawellness.com${currentLang === 'hi' ? '/hi' : ''}/studio/whats-inside/" target="_blank" rel="noopener" class="vf-btn">🔍 ${T('हर सामग्री देखें: “अंदर क्या है” टूल', 'See every ingredient: open “What’s Inside”')}</a></p>`,

        'sugar-compare': (s, c) => `${head(s, c)}
            <div class="vs-toggle anim-item">
                <button data-action="VWW.swPick" data-arg="tsp" data-m="tsp" class="${W.sw === 'tsp' ? 'on sg-g' : ''}">🥄 ${T('1 चम्मच (5 g)', '1 teaspoon (5 g)')}</button>
                <button data-action="VWW.swPick" data-arg="big" data-m="big" class="${W.sw === 'big' ? 'on sg-g' : ''}">⚖️ 100 g</button>
            </div>
            <div id="sg-sw" class="sg-sw anim-item anim-delay-1">${W.swOut(s)}</div>
            <div class="mt-4 p-3.5 sm:p-4 rounded-2xl primary-bg text-white text-sm sm:text-base lg:text-[17px] font-bold shadow-md flex items-center gap-3 anim-item anim-delay-3"><i class="fa-solid fa-lightbulb text-amber-300 text-xl shrink-0"></i><span ${c.editable(`takeaway.${currentLang}`)}>${L(s.takeaway)}</span></div>`,

        'sugar-label': (s, c) => `${head(s, c)}
            <div class="sg-lab anim-item anim-delay-1">
                <div id="sg-lab" class="sg-pack">${W.labOut(s)}</div>
                <div class="sg-tips">${s.tips.map(t => `<div class="sg-tip accent-box"><span>${t.emoji}</span><div><b class="contrast-card-title">${L(t.title)}</b><p class="muted-text">${L(t.text)}</p></div></div>`).join('')}</div>
            </div>`,

        /* ---------- muscles class widgets (ms-*): styles in classes.css ---------- */
        /* branding cover: no topic name, big moving service boxes */
        'brand-vibrant': (s, c) => `<div class="bv">
            <div class="bv-bg" aria-hidden="true"><i></i><i></i><i></i>${['🌿', '🥗', '💧', '🧘', '🍎', '💪', '🌞', '❤️'].map((e, i) => `<span style="--i:${i}">${e}</span>`).join('')}</div>
            <div class="bv-top anim-item"><img src="${s.image}" alt="" class="bv-dish"><div><p ${c.editable(`topTagline.${currentLang}`)} class="bv-tag">${L(s.topTagline)}</p>${s.mainHeadline ? `<p class="bv-brand" ${c.editable('brandName')}>${s.brandName}</p><h2 class="bv-name"><span ${c.editable(`mainHeadline.${currentLang}`)}>${L(s.mainHeadline)}</span> <span ${c.editable(`subHeadline.${currentLang}`)}>${L(s.subHeadline)}</span></h2>` : `<h2 ${c.editable('brandName')} class="bv-name">${s.brandName}</h2>`}
                <div class="bv-lines">${s.lines.map((l, i) => `<p style="--i:${i}">${L(l)}</p>`).join('')}</div></div></div>
            <div class="bv-grid">${s.pillars.map((p, i) => `<div class="bv-box" style="--i:${i}"><i class="fa-solid ${p.icon}"></i><b ${c.editable(`pillars.${i}.label.${currentLang}`)}>${L(p.label)}</b></div>`).join('')}</div>
            <div class="bv-foot anim-item anim-delay-2"><a href="https://vedikawellness.com/" target="_blank" rel="noopener noreferrer" data-edit-guard><i class="fa-solid fa-globe"></i> ${s.website}</a><a href="https://wa.me/918193989452" target="_blank" rel="noopener noreferrer" data-edit-guard><i class="fa-brands fa-whatsapp"></i> ${s.phone}</a></div></div>`,

        /* big animated topic title, no brand: for events */
        'topic-cover': (s, c) => {
            const split = (t, k) => currentLang === 'hi' ? t.split(' ').map((w, i) => `<span class="tc-w" style="--i:${k + i * 3}">${w}</span>`).join(' ') : t.split(' ').map(w => `<span class="tc-word">${[...w].map(ch => `<span class="tc-w" style="--i:${k++}">${ch}</span>`).join('')}</span>`).join(' ');
            return `<div class="tc">${sim('sweet', {}, `<div class="bv-bg" aria-hidden="true"><i></i><i></i><i></i>${['🧊', '🍬', '🍯', '🍭', '🍎', '🧁', '🍫', '🍇'].map((e, i) => `<span style="--i:${i}">${e}</span>`).join('')}</div>`)}
                <div class="tc-in"><p class="tc-k">${L(s.kicker)}</p><h2 class="tc-t" aria-label="${esc(L(s.title) + ' ' + L(s.subtitle))}"><span class="tc-a">${split(L(s.title), 0)}</span><span class="tc-b">${split(L(s.subtitle), 7)}</span></h2>
                <p class="tc-l">${L(s.line)}</p></div></div>`; },
        'thanks': (s, c) => `<div class="tc tc-end">${sim('sweet', { end: 1 }, `<div class="bv-bg" aria-hidden="true"><i></i><i></i><i></i>${['💚', '🍎', '🥗', '💧', '🏃', '😊', '🌿', '⭐'].map((e, i) => `<span style="--i:${i}">${e}</span>`).join('')}</div>`)}
                <div class="tc-in"><h2 class="tc-t"><span class="tc-a">${L(s.title).split(' ').map((w, i) => `<span class="tc-w" style="--i:${i * 4}">${w}</span>`).join(' ')}</span></h2><p class="tc-l">${L(s.line)}</p>
                <div class="tc-p">${s.points.map((p, i) => `<p style="--i:${i}"><span>${p.emoji}</span>${L(p.text)}</p>`).join('')}</div><p class="tc-q">${L(s.closing)}</p></div></div>`,

        'db-stats': (s, c) => `${head(s, c)}<div class="db-two anim-item anim-delay-1"><div class="accent-box db-stage"><p class="contrast-card-title db-h">${L(s.gridTitle)}</p>${people(i => i < 11 ? '#e11d48' : i < 26 ? '#f59e0b' : '#34d399')}<p class="ms-key"><span style="--c:#e11d48">${T('11 को डायबिटीज़', '11 have diabetes')}</span><span style="--c:#f59e0b">${T('15 को प्रीडायबिटीज़', '15 have prediabetes')}</span></p></div>
            <div class="db-nums">${s.numbers.map((n, i) => `<p style="--c:${['#be123c', '#7c3aed', '#b45309', '#0369a1'][i]};--i:${i}"><b>${L(n.big)}</b><span>${L(n.text)}</span></p>`).join('')}</div></div>`,

        'db-rise': (s, c) => `${head(s, c)}<div class="vs-toggle db-tg anim-item">${[['pct', '📈 ' + T('100 में से कितने', 'Share of adults')], ['ppl', '👥 ' + T('कितने करोड़ लोग', 'Number of people')]].map(k => `<button data-action="VWW.risePick" data-arg="${k[0]}" data-rise="${k[0]}" aria-pressed="${W.rise === k[0]}" class="${W.rise === k[0] ? 'on' : ''}">${k[1]}</button>`).join('')}</div><div id="db-rise" class="accent-box db-chart anim-item anim-delay-1">${W.riseOut(s)}</div>`,

        'db-world': (s, c) => `${head(s, c)}<div class="db-world accent-box anim-item anim-delay-1">${s.countries.map((k, i) => `<div class="${k.home ? 'home' : ''}" style="--i:${i}"><span class="contrast-card-title">${L(k.name)}</span><i><b style="--w:${(k.mn / 148 * 100).toFixed(1)}%"></b></i><strong class="contrast-card-title">${(k.mn / 10).toFixed(2)} ${T('करोड़', 'crore')}<small>${k.mn} ${T('मिलियन', 'million')}</small></strong></div>`).join('')}</div><p class="vs-msg text-center contrast-card-title anim-item anim-delay-2">${L(s.takeaway)}</p>`,

        'db-sugar': (s, c) => `${head(s, c)}<div class="vs-toggle db-tg anim-item">${[['fast', T('खाली पेट', 'Fasting')], ['post', T('2 घंटे बाद', '2 hours after')]].map(k => `<button data-action="VWW.sugMode" data-arg="${k[0]}" data-sm="${k[0]}" aria-pressed="${W.sugM === k[0]}" class="${W.sugM === k[0] ? 'on' : ''}">${k[1]}</button>`).join('')}</div><label class="ms-slide contrast-card-title anim-item"><span>👉 ${T('खिसकाएँ: ब्लड शुगर', 'Slide the blood sugar')}</span><input type="range" min="50" max="300" value="${W.sug}" data-input-action="VWW.sugSet" data-args='["$value"]' class="vf-range-in"></label><div id="db-sugar" class="anim-item anim-delay-1 text-center">${W.sugOut()}</div><div class="db-facts anim-item anim-delay-2">${s.points.map(p => `<p class="accent-box contrast-card-title"><span>${p.emoji}</span>${L(p.text)}</p>`).join('')}</div>`,

        'db-key': (s, c) => `${head(s, c)}<div class="vs-toggle db-tg anim-item">${s.steps.map((k, i) => `<button data-action="VWW.keyGo" data-args="[${i}]" data-key="${i}" aria-pressed="${W.key === i}" class="${W.key === i ? 'on' : ''}">${i + 1}. ${L(k.title)}</button>`).join('')}<button data-action="VWW.keyPlay" id="db-play" class="db-playb">${W.keyOn ? '⏸ ' + T('रोकें', 'Pause') : '▶ ' + T('अपने आप चलाएँ', 'Play all')}</button></div><div id="db-key" class="anim-item anim-delay-1">${W.keyOut(s)}</div>`,

        'db-resist': (s, c) => `${head(s, c)}<div class="vs-toggle db-tg anim-item">${s.stages.map((k, i) => `<button data-action="VWW.resGo" data-args="[${i}]" data-res="${i}" aria-pressed="${W.res === i}" class="${W.res === i ? 'on' : ''}">${i + 1}. ${L(k.title)}</button>`).join('')}</div><div id="db-resist" class="anim-item anim-delay-1">${W.resOut(s)}</div>`,

        'db-reason': (s, c) => `${head(s, c)}<div class="db-reason" style="--c:${s.hue}"><div class="db-pic anim-item">${s.image ? c.renderReplaceableImage(s.image, currentSlide, 'image', esc(L(s.title))) : (e => W.simPic(s, 'image', e) || e)(`<div class="db-emo">${s.scene.map((e, i) => `<span style="--i:${i}">${e}</span>`).join('')}</div>`)}<b>${s.num}</b></div>
            <div class="db-rside"><ol class="db-chain anim-item anim-delay-1">${s.chain.map((k, i) => `<li style="--i:${i}"><span>${k.emoji}</span><p>${L(k.text)}</p></li>`).join('')}</ol>
            <div class="db-rfoot anim-item anim-delay-2"><p class="db-fact"><b>${L(s.fact.title)}</b><span>${L(s.fact.desc)}</span></p><p class="db-fix"><b>✅ ${T('आज से करें', 'Start today')}</b><span>${L(s.fix)}</span></p></div></div></div>`,

        'db-belly': (s, c) => `${head(s, c)}<div class="vs-toggle db-tg anim-item">${[['m', '👨 ' + T('पुरुष', 'Man')], ['f', '👩 ' + T('महिला', 'Woman')]].map(k => `<button data-action="VWW.bellySex" data-arg="${k[0]}" data-bs="${k[0]}" aria-pressed="${W.bSex === k[0]}" class="${W.bSex === k[0] ? 'on' : ''}">${k[1]}</button>`).join('')}</div><label class="ms-slide contrast-card-title anim-item"><span>👉 ${T('खिसकाएँ: कमर का नाप', 'Slide the waist size')}</span><input type="range" min="65" max="120" value="${W.belly}" data-input-action="VWW.bellySet" data-args='["$value"]' class="vf-range-in"></label><div id="db-belly" class="db-two anim-item anim-delay-1">${W.bellyOut()}</div><div class="db-facts anim-item anim-delay-2">${s.points.map(p => `<p class="accent-box contrast-card-title"><span>${p.emoji}</span>${L(p.text)}</p>`).join('')}</div>`,

        'db-body': (s, c) => `${head(s, c)}<div class="db-two anim-item anim-delay-1"><div class="accent-box db-stage db-human">${sim('organs', { i: W.organ, z: 1 }, `<svg viewBox="0 0 300 440" role="img" aria-label="${T('शरीर का चित्र', 'Outline of a body')}"><g fill="#93c5fd"><circle cx="150" cy="52" r="40"/><path d="M128 92h44v20c44 4 62 20 66 54l14 108c2 16-20 20-24 4l-16-92v66l-10 168c-2 24-38 24-40 0l-12-132-12 132c-2 24-38 24-40 0L88 252v-66l-16 92c-4 16-26 12-24-4l14-108c4-34 22-50 66-54z"/></g>${s.items.map((k, i) => `<circle cx="${k.at[0]}" cy="${k.at[1]}" r="15" fill="${k.hue}" stroke="#fff" stroke-width="4" class="sg-pulse"/>`).join('')}</svg>`)}</div>
            <div class="db-orgs"><div class="db-obtn">${s.items.map((k, i) => `<button data-action="VWW.organGo" data-args="[${i}]" data-org="${i}" aria-pressed="${W.organ === i}" class="${W.organ === i ? 'on' : ''}" style="--c:${k.hue}"><span>${k.emoji}</span>${L(k.name)}</button>`).join('')}</div><div id="db-organ">${W.organOut(s)}</div></div></div>`,

        'db-remit': (s, c) => `${head(s, c)}<label class="ms-slide contrast-card-title anim-item"><span>👉 ${T('कितना वज़न घटा', 'Weight lost')}: <b id="db-lost">${W.lost}</b> ${T('किलो', 'kg')}</span><input type="range" min="0" max="20" value="${W.lost}" data-input-action="VWW.lostSet" data-args='["$value"]' class="vf-range-in"></label><div id="db-remit" class="db-two anim-item anim-delay-1">${W.lostOut()}</div><div class="db-facts anim-item anim-delay-2">${s.points.map(p => `<p class="accent-box contrast-card-title"><span>${p.emoji}</span>${L(p.text)}</p>`).join('')}</div>`,

        'db-plate': (s, c) => `${head(s, c)}<div class="vs-toggle db-tg anim-item">${[['old', '😬'], ['new', '😍']].map((k, i) => `<button data-action="VWW.plateGo" data-arg="${k[0]}" data-pl="${k[0]}" aria-pressed="${W.plate === k[0]}" class="${W.plate === k[0] ? 'on' : ''}">${k[1]} ${L(s.plates[i].text)}</button>`).join('')}</div><div id="db-plate" class="db-two db-pl anim-item anim-delay-1">${W.plateOut(s)}</div><p class="db-tip anim-item anim-delay-2">${L(s.takeaway)}</p>`,

        'db-med': (s, c) => `${head(s, c)}<div class="vs-toggle db-tg anim-item">${[['met', '💊'], ['ins', '💉']].map((k, i) => `<button data-action="VWW.medGo" data-arg="${k[0]}" data-med="${k[0]}" aria-pressed="${W.med === k[0]}" class="${W.med === k[0] ? 'on' : ''}">${k[1]} ${L(s.meds[i].title)}</button>`).join('')}</div><div id="db-med" class="db-med anim-item anim-delay-1">${W.medOut(s)}</div><p class="db-tip anim-item anim-delay-2">${L(s.takeaway)}</p>`,

        'db-risk': (s, c) => `${head(s, c)}<div id="db-risk" class="anim-item anim-delay-1">${W.riskOut(s)}</div>`,

        'ms-auto': (s, c) => `${head(s, c)}<div id="ms-auto">${W.autoOut(s)}</div>`,

        'ms-arm': (s, c) => `${head(s, c)}
            <div class="ms-two anim-item anim-delay-1"><div id="ms-arm" class="ms-armbox">${W.armOut()}</div>
                <div class="ms-side"><div class="vs-toggle">${[0, 2, 5, 10].map(k => `<button data-action="VWW.armKg" data-args="[${k}]" data-kg="${k}" class="${W.kg === k ? 'on sg-g' : ''}">${k} kg</button>`).join('')}</div>
                <label class="ms-slide contrast-card-title"><span>${T('कोहनी मोड़ें', 'Bend the elbow')}</span><input id="ms-bend" type="range" min="0" max="100" value="${W.bend}" data-input-action="VWW.armBend" data-args='["$value"]' class="vf-range-in"></label>
                <button class="vf-btn" data-action="VWW.armGo">▶ ${T('3 कर्ल दिखाएँ', 'Play 3 curls')}</button><div id="ms-info" aria-live="polite">${W.armInfo()}</div></div></div>`,

        'ms-sponge': (s, c) => `${head(s, c)}
            <div class="vs-toggle anim-item">${['sit', 'walk', 'squat'].map((k, i) => `<button data-action="VWW.actPick" data-arg="${k}" data-act="${k}" class="${W.act === k ? 'on ' + (i ? 'sg-g' : 'bad') : ''}">${s.modes[i].emoji} ${L(s.modes[i].title)}</button>`).join('')}</div>
            <div id="ms-sponge" class="ms-sponge anim-item anim-delay-1">${W.actOut(s)}</div>`,

        'ms-heart': (s, c) => `${head(s, c)}
            <div class="ms-two anim-item anim-delay-1"><div class="ms-heartbox">${sim('heart', {}, `<svg viewBox="0 0 200 190" class="ms-heart" role="img" aria-label="${T('धड़कता दिल', 'Beating heart')}"><path d="M100 178C20 120 8 84 12 54C18 12 76 4 100 46C124 4 182 12 188 54C192 84 180 120 100 178Z" fill="#e11d48"/><path d="M38 58c2-18 16-26 30-22" stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none" opacity=".6"/></svg>`)}<p><b id="ms-live">0</b> ${T('धड़कनें, जब से यह स्लाइड खुली', 'beats since this slide opened')}</p></div>
                <div class="ms-side"><label class="ms-slide contrast-card-title"><span>${T('आपकी उम्र', 'Your age')}: <b id="ms-hage">${W.hAge}</b></span><input type="range" min="1" max="90" value="${W.hAge}" data-input-action="VWW.heartAge" data-args='["$value"]' class="vf-range-in"></label><div id="ms-hout">${W.heartOut()}</div><p class="muted-text sg-small">${T('1 खाना = 1 ओलंपिक पूल (25 लाख लीटर)। हिसाब: दिन में 1,00,000 धड़कन, हर बार 70 ml।', '1 tile = 1 Olympic pool (2.5 million litres). Maths: 100,000 beats a day, 70 ml each.')}</p></div></div>`,

        'ms-age': (s, c) => `${head(s, c)}
            <label class="ms-slide contrast-card-title anim-item"><span>${T('उम्र', 'Age')}: <b id="ms-agen">${W.mAge}</b></span><input type="range" min="30" max="90" step="5" value="${W.mAge}" data-input-action="VWW.agePick" data-args='["$value"]' class="vf-range-in"></label>
            <div id="ms-age" class="anim-item anim-delay-1">${W.ageOut()}</div>`,

        'ms-chair': (s, c) => `${head(s, c)}
            <div class="ms-csel anim-item"><label class="contrast-card-title">${T('उम्र', 'Age')} <select data-change-action="VWW.chairSet" data-args='["age","$value"]'>${CHAIR.map((a, i) => `<option value="${i}" ${W.chair.age === i ? 'selected' : ''}>${i ? a[0] : T('60 से कम', 'Under 60')}</option>`).join('')}</select></label><label class="contrast-card-title">${T('लिंग', 'Sex')} <select data-change-action="VWW.chairSet" data-args='["sex","$value"]'><option value="m" ${W.chair.sex === 'm' ? 'selected' : ''}>${T('पुरुष', 'Man')}</option><option value="f" ${W.chair.sex === 'f' ? 'selected' : ''}>${T('महिला', 'Woman')}</option></select></label></div>
            <div id="ms-chair" class="ms-chair anim-item anim-delay-1">${W.chairOut()}</div>
            <div class="ms-steps anim-item anim-delay-2">${s.steps.map((x, i) => `<p class="accent-box contrast-card-title"><b>${i + 1}</b>${L(x)}</p>`).join('')}</div>
            <p class="vs-msg contrast-card-title text-center">🛟 ${L(s.safety)}</p>`,

        'ms-protein': (s, c) => `${head(s, c)}
            <div class="ms-pctl anim-item"><label class="ms-slide contrast-card-title"><span>${T('वज़न', 'Weight')}: <b id="ms-kg">${W.pKg} kg</b></span><input type="range" min="35" max="110" value="${W.pKg}" data-input-action="VWW.pSet" data-args='["pKg","$value"]' class="vf-range-in"></label><div class="vs-toggle">${[T('60 से कम', 'Under 60'), T('60 या ज़्यादा', '60 or older')].map((l, i) => `<button data-action="VWW.pSet" data-args='["pOld",${i}]' data-old="${i}" class="${W.pOld === i ? 'on sg-g' : ''}">${l}</button>`).join('')}</div></div>
            <div class="ms-pgrid anim-item anim-delay-1"><div id="ms-prot" class="sg-panel accent-box" aria-live="polite">${W.pOut(s)}</div>
            <div class="ms-foods">${s.foods.map((f, i) => `<button class="accent-box" data-action="VWW.pTap" data-args="[${i}]"><img src="${f.image}" alt="" loading="lazy"><b class="contrast-card-title">${L(f.name)}</b><small class="muted-text">${L(f.serve)} • <strong>${f.g} g</strong></small></button>`).join('')}</div></div>`,

        /* ---------- food label class (fl-*): styles at the end of classes.css ---------- */
        'fl-sim': (s, c) => { const d = flD({ i: 0 }), x = s.steps[d.i]; return `${head(s, c)}<div class="fl-two fl-simw"><div class="fl-stage anim-item">${sim(s.scene, Object.assign({}, x.p), `<div class="sp-emo">${s.emoji || '🔍'}</div>`)}</div>
            <div class="fl-side anim-item anim-delay-1"><div class="fl-steps">${s.steps.map((k, i) => `<button data-action="VWW.flStep" data-args="[${i}]" data-ft="${i}" aria-pressed="${d.i === i}" class="${d.i === i ? 'on' : ''}">${k.emoji ? k.emoji + ' ' : ''}${L(k.label)}</button>`).join('')}</div><div id="fl-say" class="accent-box fl-sayb">${flSay(x)}</div></div></div>`; },
        'fl-serve': (s, c) => { const d = flD({ i: 0, n: 1 }), x = s.items[d.i], m = flMax(x); return `${head(s, c)}${flTabs(s.items.map(k => `${k.emoji} ${L(k.name)}`), d.i, 'flServPick')}<label class="ms-slide contrast-card-title anim-item"><span>👉 ${T('आपने कितना लिया?', 'How much did you have?')}</span><input type="range" min="1" max="${m}" value="${d.n}" data-input-action="VWW.flServ" data-args='["$value"]' class="vf-range-in"></label>
            <div class="fl-two anim-item anim-delay-1"><div class="fl-stage">${sim('serve', flServP(x, d.n), `<div class="sp-emo">${x.emoji}</div>`)}</div><div id="fl-serv" class="accent-box fl-sayb">${W.flServOut(x, d.n)}</div></div>`; },
        'fl-order': (s, c) => { const d = flD({ i: 0, pick: [] }); return `${head(s, c)}${flTabs(s.packs.map(k => `${k.emoji} ${L(k.name)}`), d.i, 'flOrdGo')}<div id="fl-ord" class="anim-item anim-delay-1">${W.flOrdOut(s, d)}</div>`; },
        'fl-reveal': (s, c) => { const d = flD({ i: 0, open: 0 }); return `${head(s, c)}${flTabs(s.items.map(k => `${k.emoji} ${L(k.name)}`), d.i, 'flRev')}<div id="fl-rev" class="anim-item anim-delay-1">${W.flRevOut(s, d)}</div>`; },
        'fl-inside': (s, c) => { const d = flD({ i: 0 }), x = s.items[d.i]; return `${head(s, c)}${flTabs(s.items.map(k => `${k.emoji} ${L(k.name)}`), d.i, 'flIn')}${EXPORTED ? `<div class="fl-off accent-box anim-item"><span>🔍</span><p class="contrast-card-title">${T('यह टूल वेबसाइट पर चलता है।', 'This tool runs on the website.')}</p></div>` : `<div class="fl-frame anim-item anim-delay-1"><iframe src="${flTool(x.p, 1)}" title="${T('अंदर क्या है', 'What’s Inside')}" loading="lazy"></iframe></div>`}<p class="text-center mt-2"><a id="fl-full" class="vf-btn" href="${flTool(x.p)}" target="_blank" rel="noopener" data-edit-guard>↗ ${T('पूरा टूल खोलें: 50+ चीज़ें', 'Open the full tool')}</a></p>`; },
        'fl-check': (s, c) => { const d = flD(FC), f = (k, l, ph) => `<label class="contrast-card-title">${l}<input type="number" inputmode="decimal" min="0" id="fl-${k}" value="${esc(String(d[k]))}" placeholder="${ph}" data-input-action="VWW.flCheck" data-args='["${k}","$value"]'></label>`; return `${head(s, c)}<div class="fl-two fl-chk anim-item anim-delay-1"><div><div class="vs-seg2">${[['food', '🍪 ' + T('खाना', 'Food')], ['drink', '🥤 ' + T('ड्रिंक', 'Drink')]].map(k => `<button data-action="VWW.flKind" data-arg="${k[0]}" data-fk="${k[0]}" aria-pressed="${d.kind === k[0]}" class="${d.kind === k[0] ? 'on' : ''}">${k[1]}</button>`).join('')}</div>
            <div class="fl-form accent-box">${f('sugar', T('कुल चीनी, g प्रति 100', 'Total sugars, g per 100'), '24')}${f('sat', T('सैचुरेटेड वसा, g प्रति 100', 'Saturated fat, g per 100'), '10')}${f('na', T('सोडियम, mg प्रति 100', 'Sodium, mg per 100'), '380')}${f('pack', T('पूरे पैक का वज़न, g या ml', 'Whole pack, g or ml'), '100')}</div>
            <p class="fl-try contrast-card-title">${T('या नमूना भरें:', 'Or try one:')} ${s.samples.map((x, i) => `<button data-action="VWW.flSample" data-args="[${i}]" data-fs="${i}" class="${d.s === i ? 'on' : ''}">${x.emoji} ${L(x.name)}</button>`).join('')}</p></div><div id="fl-check" class="fl-lights" aria-live="polite">${W.flCheckOut(d)}</div></div><p class="sg-small muted-text text-center mt-2">${L(s.about)}</p>`; },
        'fl-videos': (s, c) => { const d = flD({ i: 0 }); return `${head(s, c)}${flTabs(s.items.map(k => `${k.emoji} ${L(k.name)}`), d.i, 'flVid')}<div id="fl-vid" class="anim-item anim-delay-1">${W.flVidOut(s.items[d.i])}</div>`; },
        'fl-news': (s, c) => { const d = flD({ i: 0 }); return `${head(s, c)}<div class="fl-line anim-item">${s.cases.map((x, i) => `<button data-action="VWW.flNews" data-args="[${i}]" data-fn="${i}" aria-pressed="${d.i === i}" class="${d.i === i ? 'on' : ''}"><span>${x.emoji}</span><b>${L(x.name)}</b><small>${x.year}</small></button>`).join('')}</div><div id="fl-news" class="anim-item anim-delay-1">${W.flNewsOut(s.cases[d.i])}</div>`; },

        'sources': (s, c) => `${head(s, c)}
            <div class="sg-srcs anim-item anim-delay-1">${s.items.map(x => `<a class="accent-box" href="${esc(x.url)}" target="_blank" rel="noopener"><b class="primary-text">${esc(x.org)}</b><span class="contrast-card-title">${L(x.title)}</span></a>`).join('')}</div>`,

        'challenge': (s, c) => {
            const days = s.days || [];
            const n = days.filter((_, i) => W.days[i]).length;
            return `${head(s, c)}
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                <div class="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3 anim-item anim-delay-1">
                    ${days.map((d, i) => `<button data-action="VWW.day" data-args="[${i}]" aria-pressed="${!!W.days[i]}" class="text-left p-3.5 rounded-2xl border-2 transition shadow-sm flex items-center gap-3 ${W.days[i] ? 'bg-emerald-50 border-emerald-500 text-emerald-950 light-surface vq-glow' : 'accent-box border-gray-300/70 hover:border-emerald-500'}">
                        <span class="w-9 h-9 rounded-xl ${W.days[i] ? 'bg-emerald-600 text-white' : 'bg-gray-200 text-gray-700'} flex items-center justify-center font-black shrink-0">${W.days[i] ? '<i class="fa-solid fa-check"></i>' : i + 1}</span>
                        <span><span class="block text-[11px] font-extrabold uppercase opacity-70">${T('दिन', 'Day')} ${i + 1}</span><span class="font-bold text-sm sm:text-base">${d[currentLang]}</span></span></button>`).join('')}
                    <div class="sm:col-span-2 text-center font-extrabold primary-text">${n} / ${days.length} ${T('दिन पूरे', 'days done')} ${n === days.length && n ? '🏆' : ''}</div>
                </div>
                <div class="lg:col-span-4 p-4 rounded-3xl accent-box border border-gray-300/70 shadow-md text-center anim-item anim-delay-2">
                    ${PLAIN ? `<p class="vx-cup" aria-hidden="true">🏆</p><h3 class="font-extrabold text-xl contrast-card-title">${T('7 दिन। एक छोटी जीत रोज़।', '7 days. One small win a day.')}</h3>` : ''}
                    <h3 class="font-extrabold text-base contrast-card-title mb-2${PLAIN ? ' hidden' : ''}">${T('WhatsApp पर जुड़ने के लिए स्कैन करें', 'Scan to join on WhatsApp')}</h3>
                    <div id="vw-qr" class="bg-white p-3 rounded-2xl ${PLAIN ? 'hidden' : 'inline-block'}"></div>
                </div>
            </div>`;
        },

        _after: function (slide) {
            simLoad();
            if (PLAIN) document.body.classList.toggle('vt-wide', !!slide && slide.type === 'transformation');
            vtStop(); msStop(); apStart(slide);
            if (slide && slide.type === 'transformation') vtStart();
            if (!slide) { VWFit(); return; }
            setTimeout(VWFit, 0);
            if (slide.type === 'ms-heart') heartRun();
            if (slide.type === 'db-key' && W.keyOn) keyRun();
            if (slide.type === 'artery') W.artery(0);
            if (slide.type === 'oil-counter') requestAnimationFrame(() => requestAnimationFrame(() => { W.oilApply(false); W.setKind(W.kind); }));
            if (slide.type === 'lipid-checker') W.lipid();
            if (slide.type === 'challenge' && window.qrcode) {
                const box = document.getElementById('vw-qr');
                if (box) { const q = qrcode(0, 'M'); q.addData((slide.qr && slide.qr.url) || 'https://wa.me/918193989452'); q.make(); box.innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); const svg = box.querySelector('svg'); if (svg) { svg.setAttribute('width', 150); svg.setAttribute('height', 150); } }
            }
        }
    };

    /* "source" line under any extra slide */
    Object.keys(VW_EXTRA).filter(k => k !== '_after').forEach(k => {
        const draw = VW_EXTRA[k];
        VW_EXTRA[k] = (s, c) => draw(s, c) + (s.source ? `<p class="sg-source muted-text">📚 ${T('स्रोत', 'Source')}: ${L(s.source)}</p>` : '');
    });
})();
