/* =====================================================================
   VEDIKA HEALTH CLASSES - EXTRA SLIDE TYPES
   Interactive tools that any topic can drop into its slide list:
     poll, hours-poll, sleep-cycle, sleep-compare, caffeine, flip-cards,
     artery, lipid-checker, waist-check, oil-counter, challenge,
     sugar-sort, sugar-body, sugar-limit, sugar-day, sugar-inside, sugar-compare,
     sugar-label, sources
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
    W.pickStage = i => { W.stage = +i; renderSlide(); };
    W.pickCmp = k => { W.cmp = k; renderSlide(); };
    W.pickDrink = i => { W.drink = +i; renderSlide(); };
    W.flipCard = i => { W.flip[i] = !W.flip[i]; renderSlide(); };
    const clock = h => currentLang === 'hi' ? `${h < 12 ? 'सुबह' : h < 16 ? 'दोपहर' : h < 20 ? 'शाम' : 'रात'} ${h % 12 || 12} बजे` : `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`;
    W.cafOut = () => {
        const s = slidesData.find(x => x.type === 'caffeine'), d = s.drinks[W.drink], f = Math.pow(0.5, (23 - W.hour) / 5);
        return `<p class="vs-big">${Math.round(f * 100)}% <small>≈ ${Math.round(d.mg * f)} mg ${T('रात 11 बजे बाकी', 'left at 11 PM')}</small></p>
            <div class="vs-bar"><i style="width:${f * 100}%;background:${f > .4 ? '#be123c' : f > .2 ? '#b45309' : '#047857'}"></i></div>
            <p class="vs-msg">${d.emoji} ${clock(W.hour)}: ${f > .4 ? T('बहुत बाकी है। नींद हल्की हो सकती है।', 'A lot is left. Sleep may be lighter.') : f > .2 ? T('कुछ बाकी है। थोड़ा पहले पिएँ।', 'Some is left. Try drinking earlier.') : T('बेहतर समय।', 'A kinder time to drink it.')}</p>`;
    };
    W.caf = v => { W.hour = +v; const o = document.getElementById('vs-caf'); if (o) o.innerHTML = W.cafOut(); const l = document.getElementById('vs-time'); if (l) l.textContent = clock(W.hour); };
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
        document.getElementById('vw-res').innerHTML = v ? (hi ? tag('जोखिम रेखा से ऊपर। जाँच कराएँ।', 'Above the risk line. Consider a health check.', 'r') : tag('जोखिम रेखा से नीचे। बनाए रखें।', 'Below the risk line. Keep it up.', 'g')) : '';
    };
    W.artery = function (p) {
        const pl = document.getElementById('vw-plaque'), msg = document.getElementById('vw-artery-msg');
        if (!pl) return;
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
    const put = (id, html) => { const e = document.getElementById(id); if (e) e.innerHTML = html; };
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
        return `<div class="sg-journey accent-box"><svg viewBox="0 0 815 300" role="img" aria-label="${esc(L(d.aria))}">
            <path d="${path}" class="sg-tube"/>${ends.map((e, i) => `<path d="${e[0]}" class="sg-tube thin" ${i === busy ? `style="stroke:${col};stroke-opacity:.45"` : ''}/>`).join('')}
            <circle cx="60" cy="150" r="42" fill="#fff" stroke="${col}" stroke-width="5"/><text x="60" y="166" text-anchor="middle" font-size="44">${f ? '🍎' : '🥤'}</text>
            <rect x="180" y="96" width="112" height="108" rx="44" fill="#fde68a" stroke="#d97706" stroke-width="4"/>
            ${f ? `<g class="sg-net">${[0, 1, 2, 3].map(i => `<path d="M${200 + i * 24} 104V196M186 ${120 + i * 20}H286"/>`).join('')}</g>` : ''}
            <rect x="372" y="104" width="112" height="92" rx="46" fill="#fecaca" stroke="#dc2626" stroke-width="4"/><text x="428" y="164" text-anchor="middle" font-size="40">🩸</text>
            ${[['💪', T('मसल', 'Muscles')], ['🫀', T('लिवर', 'Liver')], ['🟡', T('चर्बी', 'Fat store')]].map((o, i) => `<g ${i === busy ? 'class="sg-pulse"' : ''}><circle cx="650" cy="${ends[i][1]}" r="34" fill="#fff" stroke="${i === busy ? col : '#94a3b8'}" stroke-width="4"/>${i === 1 ? `<path d="M628 142q6-14 26-12q20 2 19 14q-2 16-22 19q-10 2-15 8q-10-10-8-29z" fill="#9a3412"/>` : `<text x="650" y="${ends[i][1] + 12}" text-anchor="middle" font-size="32">${o[0]}</text>`}</g><text x="692" y="${ends[i][1] + 7}" class="sg-t">${o[1]}</text>`).join('')}
            ${lab(60, 222, T('मुँह', 'Mouth'))}${lab(236, 232, f ? T('फाइबर = ब्रेक', 'Fibre = brake') : T('कोई ब्रेक नहीं', 'No brake'))}${lab(428, 226, T('खून', 'Blood'))}
            <g class="sg-dots">${Array.from({ length: n }, (_, i) => `<rect x="-7" y="-7" width="14" height="14" rx="3" fill="#fff" stroke="${col}" stroke-width="3"><animateMotion dur="${dur}s" begin="-${(i * dur / n).toFixed(2)}s" repeatCount="indefinite" path="${path}${ends[f ? i % 2 : [2, 1, 2, 0][i % 4]][0].slice(8)}"/></rect>`).join('')}</g>
        </svg></div>
        <div class="sg-low"><div class="sg-curve accent-box"><p class="contrast-card-title">${T('खून में शुगर, खाने के बाद', 'Blood sugar after you have it')}</p><svg viewBox="0 0 400 130" role="img" aria-label="${esc(L(d.curve))}"><rect x="0" y="62" width="400" height="44" fill="#bbf7d0" opacity=".6"/><path pathLength="100" class="sg-line" stroke="${col}" d="${f ? 'M8 98C70 98 90 64 160 64S290 92 392 96' : 'M8 98C50 98 62 10 112 10S190 118 250 116S330 100 392 98'}"/></svg><small class="muted-text">${T('समझाने के लिए चित्र, माप नहीं', 'A picture to explain, not a measurement')}</small></div>
        <div class="sg-pts">${d.points.map(p => `<p class="accent-box contrast-card-title"><span>${p.emoji}</span>${L(p.text)}</p>`).join('')}</div></div>`;
    };

    W.limPick = i => { W.lim = i; mark('data-l', i, 'sg-l' + i); put('sg-lim', W.limOut(bySl('sugar-limit'))); };
    W.limOut = s => { const l = s.levels[W.lim]; return `<p class="sg-huge sg-c${W.lim}">${L(l.big)}</p><div class="sg-row">${l.tsp ? cubes(l.tsp, 6) : '<span class="sg-zero">🚫🥄</span>'}</div><p class="vs-msg contrast-card-title">${L(l.text)}</p><p class="muted-text sg-small">${T('1 डली = 1 छोटा चम्मच ≈ 4 g', '1 cube = 1 teaspoon ≈ 4 g')}</p>`; };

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
        return `<div class="sg-see"><div class="sg-packimg"><img src="${p.image}" alt="${esc(L(p.name))}"></div><div class="sg-glass" role="img" aria-label="${one(t)} ${T('चम्मच चीनी', 'teaspoons of sugar')}"><div class="sg-heap">${cubes(t, 25 / TSP, 'drop')}</div></div></div>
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

    /* ---------- fats class only: scale each slide up (or down) to fill the stage ---------- */
    const FATS = typeof TOPIC !== 'undefined' && ['fats', 'fibre', 'water', 'sleep', 'sugar'].includes(TOPIC.slug);
    if (FATS) document.body.classList.add('vf-fats');
    if (FATS && TOPIC.slug !== 'fats') document.body.classList.add('vf-fibre');
    if (typeof TOPIC !== 'undefined' && TOPIC.slug === 'testimonials') document.body.classList.add('vt-wide');
    function VWFit() {
        const box = document.getElementById('slide-content');
        if (!FATS || !box) return;
        box.style.zoom = '';
        if (box.querySelector('img[src*="/img/classes/water/"], img[src*="/img/classes/sleep/"]')) return; /* infographic slides are sized in CSS */
        const kids = [...box.children].filter(k => k.offsetParent !== null || k.getBoundingClientRect().height);
        if (window.innerWidth < 1024 || typeof isEditMode !== 'undefined' && isEditMode || !kids.length || !slide_ok(kids)) return;
        const cs = getComputedStyle(box), pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
        const avail = box.clientHeight - pad - 6;
        const prev = box.style.justifyContent; box.style.justifyContent = 'flex-start';
        const need = z => { box.style.zoom = z; const a = kids[0].getBoundingClientRect(), b = kids[kids.length - 1].getBoundingClientRect(); return (b.bottom - a.top) / z; };
        let lo = 0.7, hi = 1.7;
        for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; if (need(m) * m <= avail) lo = m; else hi = m; }
        box.style.justifyContent = prev;
        box.style.zoom = lo.toFixed(3);
    }
    const slide_ok = kids => kids.length;
    let vfT; window.addEventListener('resize', () => { clearTimeout(vfT); vfT = setTimeout(() => { if (typeof renderSlide === 'function' && FATS) VWFit(); }, 150); });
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

        'sleep-cycle': (s, c) => { const k = s.stages[W.stage]; return `${head(s, c)}
            <div class="vs-track anim-item anim-delay-1">
                ${s.stages.map((x, i) => `<button data-action="VWW.pickStage" data-args="[${i}]" aria-pressed="${W.stage === i}" class="vs-seg vs-c${i} ${W.stage === i ? 'on' : ''}" style="flex:${Math.max(parseInt(x.share, 10), 14)}"><b>${x.short}</b><span>${x.share}</span></button>`).join('')}
            </div>
            <div class="vs-panel accent-box anim-item anim-delay-2"><h3 class="contrast-card-title">${L(k.title)}</h3><p>${L(k.desc)}</p><p class="vs-chip">🛠️ ${L(k.repair)}</p></div>`; },

        'sleep-compare': (s, c) => `${head(s, c)}
            <div class="vs-toggle anim-item">
                <button data-action="VWW.pickCmp" data-arg="short" class="${W.cmp === 'short' ? 'on bad' : ''}">😵 ${T('5.5 घंटे', '5.5 hours')}</button>
                <button data-action="VWW.pickCmp" data-arg="full" class="${W.cmp === 'full' ? 'on good' : ''}">😴 ${T('8.5 घंटे', '8.5 hours')}</button>
            </div>
            <div class="vs-meters anim-item anim-delay-1">
                ${s.meters.map(m => `<div class="vs-meter"><span class="contrast-card-title">${L(m.label)}</span><div class="vs-bar"><i style="width:${m[W.cmp]}%;background:${W.cmp === 'short' ? '#be123c' : '#047857'}"></i></div><b>${L(m[W.cmp + 'Text'])}</b></div>`).join('')}
            </div>
            <p class="text-center text-sm muted-text font-semibold mt-2">${L(s.note)}</p>`,

        'caffeine': (s, c) => `${head(s, c)}
            <div class="vs-caf accent-box anim-item anim-delay-1">
                <div class="vs-toggle">${s.drinks.map((d, i) => `<button data-action="VWW.pickDrink" data-args="[${i}]" class="${W.drink === i ? 'on good' : ''}">${d.emoji} ${L(d.label)}</button>`).join('')}</div>
                <p class="vs-msg">${T('कब पी?', 'When did you drink it?')} <b id="vs-time">${clock(W.hour)}</b></p>
                <input type="range" min="6" max="22" value="${W.hour}" aria-label="${T('समय', 'Time')}" data-input-action="VWW.caf" data-args='["$value"]' class="vs-slider">
                <div id="vs-caf">${W.cafOut()}</div>
            </div>
            <p class="text-center text-sm muted-text font-semibold mt-2">${L(s.note)}</p>`,

        'flip-cards': (s, c) => `${head(s, c)}
            <div class="vs-flips anim-item anim-delay-1">
                ${s.myths.map((m, i) => `<button data-action="VWW.flipCard" data-args="[${i}]" aria-pressed="${!!W.flip[i]}" class="vs-flip ${W.flip[i] ? 'fact' : ''}"><em>${W.flip[i] ? '✅ ' + T('सच', 'Fact') : '❌ ' + T('भ्रम', 'Myth')}</em><span>${L(W.flip[i] ? m.fact : m.myth)}</span></button>`).join('')}
            </div>`,

        'artery': (s, c) => `${head(s, c)}
            <div class="max-w-4xl mx-auto w-full anim-item anim-delay-1">
                <div class="rounded-3xl overflow-hidden border-4 border-white/80 shadow-xl bg-rose-100 light-surface">
                    <svg viewBox="0 0 600 220" class="w-full max-h-[340px]" role="img" aria-label="${T('धमनी का चित्र', 'Artery illustration')}">
                        <rect y="30" width="600" height="160" fill="#fecaca"/>
                        ${[0, 1, 2, 3, 4].map(i => `<circle class="vw-ldl" style="animation-delay:-${i * .8}s" cy="${75 + i % 3 * 30}" r="11" fill="#eab308"/><circle class="vw-hdl" style="animation-delay:-${i}s" cy="${90 + i % 2 * 35}" r="7" fill="#16a34a"/>`).join('')}
                        <path id="vw-plaque" fill="#ca8a04" d=""/>
                        <path d="M0 30H600M0 190H600" stroke="#b91c1c" stroke-width="12"/>
                    </svg>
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
                    <div class="vf-photo rounded-3xl overflow-hidden shadow-xl border-4 border-white/80 w-full h-full min-h-[260px] relative">
                        ${s.image ? c.renderReplaceableImage(s.image, currentSlide, 'image', 'Man measuring his waist') : ''}
                        <span class="vf-photo-cap">${T('टेप को नाभि के स्तर पर, सीधा रखें', 'Tape level with the navel, snug but not tight')}</span>
                    </div>
                </div>
            </div>`,

        'oil-counter': (s, c) => `${head(s, c)}
            <div id="vf-oil" class="vf-oil max-w-5xl mx-auto w-full anim-item anim-delay-1" style="--oil:${W.kind === 'ghee' ? '#f3cf6b' : '#f2a900'}">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div class="vf-scene">
                        <p class="vf-cap">${T('रसोई: जार और कढ़ाई', 'Kitchen: jar and pan')}</p>
                        <div class="flex items-end justify-center gap-2 sm:gap-4">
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
                        </div>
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
            <p class="sg-more"><a href="https://vedikawellness.com${currentLang === 'hi' ? '/hi' : ''}/studio/whats-inside/" target="_blank" rel="noopener" class="vf-btn">🔍 ${T('हर सामग्री देखें: “अंदर क्या है” टूल', 'See every ingredient: open “What’s Inside”')}</a></p>`,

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
                    <h3 class="font-extrabold text-base contrast-card-title mb-2">${T('WhatsApp पर जुड़ने के लिए स्कैन करें', 'Scan to join on WhatsApp')}</h3>
                    <div id="vw-qr" class="bg-white p-3 rounded-2xl inline-block"></div>
                </div>
            </div>`;
        },

        _after: function (slide) {
            vtStop();
            if (slide && slide.type === 'transformation') vtStart();
            if (!slide) { VWFit(); return; }
            setTimeout(VWFit, 0);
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
