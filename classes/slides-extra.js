/* =====================================================================
   VEDIKA HEALTH CLASSES - EXTRA SLIDE TYPES
   Interactive tools that any topic can drop into its slide list:
     poll, artery, lipid-checker, waist-check, oil-counter, challenge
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
    const sexSelect = () => `<select id="vw-sex" onchange="VWW.setSex(this.value)" class="w-full p-2.5 rounded-xl border-2 border-gray-300 bg-white light-surface text-gray-900 font-bold text-sm"><option value="m" ${W.sex === 'm' ? 'selected' : ''}>${T('पुरुष', 'Man')}</option><option value="f" ${W.sex === 'f' ? 'selected' : ''}>${T('महिला', 'Woman')}</option></select>`;
    const tag = (hi, en, tone) => `<p class="font-extrabold text-base sm:text-lg ${tone === 'g' ? 'text-emerald-700 hi-emerald' : tone === 'y' ? 'text-amber-700 hi-amber' : 'text-rose-700 hi-rose'}">${tone === 'g' ? '✅' : tone === 'y' ? '⚠️' : '❌'} ${T(hi, en)}</p>`;
    const numBox = (id, label, ph) => `<label class="block p-4 rounded-2xl accent-box border border-gray-300/70 shadow-sm"><span class="block text-sm font-extrabold contrast-card-title mb-1.5">${label}</span><input type="number" inputmode="decimal" id="${id}" placeholder="${ph || ''}" oninput="VWW.${id === 'vw-wv' ? 'waist' : 'lipid'}()" class="w-full p-2.5 rounded-xl border-2 border-gray-300 bg-white light-surface text-gray-900 font-bold text-lg"></label>`;
    const note = (hi, en) => `<p class="text-xs sm:text-sm muted-text font-semibold mt-2">${T(hi, en)}</p>`;

    /* ---------- state helpers called from inline handlers ---------- */
    W.vote = k => { W[k]++; renderSlide(); };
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
    W.oilOut = () => {
        const t = W.tsp;
        return `<div class="text-4xl sm:text-5xl font-black primary-text text-center">${t} ${T('चम्मच', 'tsp')} = ${t * 40} kcal</div>
            <p class="text-center text-3xl my-2">${'🥄'.repeat(t) || '—'}</p>
            <p class="text-center font-bold muted-text">${(t * 4.5).toFixed(1)} g ${T('फैट • महीने में', 'fat • per month')}: ${(t * 150 / 1000).toFixed(1)} L ${T('(एक व्यक्ति)', '(one person)')}</p>
            <p class="text-center text-sm font-extrabold mt-2 ${t > 5 ? 'text-rose-700 hi-rose' : 'text-emerald-700 hi-emerald'}">${t > 5 ? T('सुझाव: दिन में लगभग 3–5 चम्मच तक रखें', 'Tip: keep it around 3–5 tsp a day') : T('बढ़िया! यह सुझाई गई सीमा के भीतर है', 'Nice! This is inside the suggested range')}</p>`;
    };
    W.oil = v => { W.tsp = +v; document.getElementById('vw-oil-out').innerHTML = W.oilOut(); };
    W.day = i => { W.days[i] = !W.days[i]; const n = Object.values(W.days).filter(Boolean).length; renderSlide(); if (n === 7) VWQuiz.celebrate(); };

    /* ---------- slide renderers ---------- */
    window.VW_EXTRA = {
        'poll': (s, c) => `${head(s, c)}
            <p class="text-center font-bold muted-text mb-4 anim-item">${T('अभी वोट करें। जवाब अंत में।', 'Vote now. We answer at the end.')}</p>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-3xl mx-auto w-full anim-item anim-delay-2">
                <button onclick="VWW.vote('yes')" class="p-8 rounded-3xl accent-box border-2 border-emerald-400 shadow-lg hover:-translate-y-1 transition text-center"><span class="block text-6xl mb-2 sym-float">${(s.optionA && s.optionA.emoji) || '👍'}</span><span class="block text-xl font-extrabold contrast-card-title">${s.optionA ? s.optionA.label[currentLang] : T('अच्छा', 'Good')}</span><span class="block text-4xl font-black primary-text mt-1">${W.yes}</span></button>
                <button onclick="VWW.vote('no')" class="p-8 rounded-3xl accent-box border-2 border-rose-400 shadow-lg hover:-translate-y-1 transition text-center"><span class="block text-6xl mb-2 sym-float">${(s.optionB && s.optionB.emoji) || '👎'}</span><span class="block text-xl font-extrabold contrast-card-title">${s.optionB ? s.optionB.label[currentLang] : T('बुरा', 'Bad')}</span><span class="block text-4xl font-black text-rose-600 mt-1">${W.no}</span></button>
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
                <p class="text-center my-2"><input type="range" min="0" max="140" value="0" aria-label="${T('प्लाक', 'Plaque')}" oninput="VWW.artery(+this.value)" class="w-full max-w-md accent-amber-600 cursor-pointer"></p>
                <h3 id="vw-artery-msg" class="text-center text-lg sm:text-xl font-extrabold contrast-card-title">${T('प्लाक बढ़ाने के लिए स्लाइडर खींचें', 'Drag the slider to add plaque')}</h3>
                ${note('सरल चित्रण', 'Simplified illustration')}
            </div>`,

        'lipid-checker': (s, c) => `${head(s, c)}
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 anim-item anim-delay-1">
                ${numBox('vw-ldl', 'LDL (mg/dL)', '100')}${numBox('vw-hdl', 'HDL (mg/dL)', '50')}${numBox('vw-tg', T('ट्राइग्लिसराइड (mg/dL)', 'Triglycerides (mg/dL)'), '150')}
                <label class="block p-4 rounded-2xl accent-box border border-gray-300/70 shadow-sm"><span class="block text-sm font-extrabold contrast-card-title mb-1.5">${T('लिंग', 'Sex')}</span>${sexSelect()}</label>
            </div>
            <div id="vw-res" class="mt-4 p-4 rounded-2xl accent-box border border-gray-300/70 shadow-sm space-y-1 anim-item anim-delay-2"></div>`,

        'waist-check': (s, c) => `${head(s, c)}
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl anim-item anim-delay-1">
                ${numBox('vw-wv', T('कमर (cm)', 'Waist (cm)'), '85')}
                <label class="block p-4 rounded-2xl accent-box border border-gray-300/70 shadow-sm"><span class="block text-sm font-extrabold contrast-card-title mb-1.5">${T('लिंग', 'Sex')}</span>${sexSelect()}</label>
            </div>
            <div id="vw-res" class="mt-4 p-4 rounded-2xl accent-box border border-gray-300/70 shadow-sm max-w-2xl anim-item anim-delay-2"></div>
            ${note('भारतीयों में जोखिम रेखा: पुरुष 90 cm, महिला 80 cm', 'Risk line for Indians: men 90 cm, women 80 cm')}`,

        'oil-counter': (s, c) => `${head(s, c)}
            <div class="max-w-2xl mx-auto w-full anim-item anim-delay-1">
                <p class="text-center font-bold mb-2">${T('रोज़ का तेल-घी प्रति व्यक्ति चुनें', 'Slide to your daily oil and ghee per person')}</p>
                <p class="text-center mb-4"><input type="range" min="0" max="12" value="${W.tsp}" aria-label="${T('चम्मच', 'Teaspoons')}" oninput="VWW.oil(this.value)" class="w-full max-w-md accent-amber-600 cursor-pointer"></p>
                <div id="vw-oil-out" class="p-5 rounded-3xl accent-box border-2 border-gray-300/70 shadow-lg">${W.oilOut()}</div>
            </div>`,

        'challenge': (s, c) => {
            const days = s.days || [];
            const n = days.filter((_, i) => W.days[i]).length;
            return `${head(s, c)}
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                <div class="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3 anim-item anim-delay-1">
                    ${days.map((d, i) => `<button onclick="VWW.day(${i})" aria-pressed="${!!W.days[i]}" class="text-left p-3.5 rounded-2xl border-2 transition shadow-sm flex items-center gap-3 ${W.days[i] ? 'bg-emerald-50 border-emerald-500 text-emerald-950 light-surface vq-glow' : 'accent-box border-gray-300/70 hover:border-emerald-500'}">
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
            if (slide.type === 'artery') W.artery(0);
            if (slide.type === 'lipid-checker') W.lipid();
            if (slide.type === 'challenge' && window.qrcode) {
                const box = document.getElementById('vw-qr');
                if (box) { const q = qrcode(0, 'M'); q.addData((slide.qr && slide.qr.url) || 'https://wa.me/918193989452'); q.make(); box.innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); const svg = box.querySelector('svg'); if (svg) { svg.setAttribute('width', 150); svg.setAttribute('height', 150); } }
            }
        }
    };
})();
