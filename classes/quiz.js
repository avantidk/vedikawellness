/* =====================================================================
   VEDIKAHEALTH CLASSES - PRACTICE QUIZ
   5 questions at the end of every topic (slides and article mode).
   Quiz data lives in the topic file:
     quiz: [{ q:{en,hi}, options:[{en,hi},..], answer:0, explain:{en,hi} }, ...]
   Right answer  -> glow, confetti burst, praise.
   Wrong answer  -> shake, correct answer revealed + explanation.
   ===================================================================== */
const VWQuiz = (function () {
    'use strict';
    let st = { i: 0, picked: null, score: 0, results: [], finished: false };

    const T = (hi, en) => currentLang === 'hi' ? hi : en;
    const Q = () => TOPIC.quiz || [];
    const LETTERS = ['A', 'B', 'C', 'D', 'E'];
    const PRAISE = [
        ['शाबाश!', 'Great job!'], ['बिल्कुल सही!', 'Spot on!'], ['बहुत बढ़िया!', 'Brilliant!'],
        ['कमाल कर दिया!', 'You nailed it!'], ['उत्कृष्ट!', 'Excellent!']
    ];
    const reduceMotion = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- progress storage (also used by the Health Classes index) ---------- */
    function readAll() { return readJSON(PROGRESS_KEY, {}); }
    function writeAll(o) { try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(o)); } catch (e) {} }
    function recordView(idx) {
        if (EXPORTED) return;
        const all = readAll(), cur = all[TOPIC.slug] || {};
        cur.seen = Math.max(cur.seen || 0, idx + 1);
        cur.total = totalSteps();
        cur.ts = Date.now();
        all[TOPIC.slug] = cur;
        writeAll(all);
    }
    function recordResult(score, total) {
        if (EXPORTED) return;
        const all = readAll(), cur = all[TOPIC.slug] || {};
        cur.best = Math.max(cur.best || 0, score);
        cur.last = score;
        cur.quizTotal = total;
        cur.done = true;
        cur.ts = Date.now();
        all[TOPIC.slug] = cur;
        writeAll(all);
    }

    /* ---------- confetti ---------- */
    let canvas, ctx, parts = [], raf = 0;
    function ensureCanvas() {
        if (canvas) return;
        canvas = document.createElement('canvas');
        canvas.setAttribute('aria-hidden', 'true');
        canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:70';
        document.body.appendChild(canvas);
        ctx = canvas.getContext('2d');
        const fit = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
        fit(); addEventListener('resize', fit);
    }
    const COLORS = ['#10b981', '#f59e0b', '#0ea5e9', '#ec4899', '#8b5cf6', '#ef4444', '#facc15'];
    function burst(x, y, count, power) {
        if (reduceMotion()) return;
        ensureCanvas();
        for (let n = 0; n < count; n++) {
            const a = Math.random() * Math.PI * 2, v = (0.4 + Math.random()) * power;
            parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - power * 0.55, w: 6 + Math.random() * 7, h: 4 + Math.random() * 6, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, c: COLORS[n % COLORS.length], life: 0 });
        }
        if (!raf) raf = requestAnimationFrame(tick);
    }
    function tick() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        parts.forEach(p => {
            p.vy += 0.32; p.vx *= 0.992; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life++;
            ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
            ctx.globalAlpha = Math.max(0, 1 - p.life / 110);
            ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore();
        });
        parts = parts.filter(p => p.life < 110 && p.y < canvas.height + 30);
        raf = parts.length ? requestAnimationFrame(tick) : 0;
        if (!raf) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    function celebrate() {
        const w = innerWidth;
        burst(w * 0.2, innerHeight * 0.55, 110, 13);
        burst(w * 0.8, innerHeight * 0.55, 110, 13);
        setTimeout(() => burst(w * 0.5, innerHeight * 0.4, 140, 15), 260);
    }

    /* ---------- rendering ---------- */
    function box() { return document.getElementById('vw-quiz-box'); }
    function refresh() { const b = box(); if (b) b.innerHTML = inner(); }

    function inner() {
        return st.finished ? finalHTML() : questionHTML();
    }

    function questionHTML() {
        const q = Q()[st.i], n = Q().length, answered = st.picked !== null;
        const correct = q.answer;
        const pips = Q().map((_, k) => {
            const r = st.results[k];
            const cls = r === true ? 'bg-emerald-500' : r === false ? 'bg-rose-500' : (k === st.i ? 'primary-bg' : 'bg-gray-300');
            return `<span class="h-2 flex-1 rounded-full ${cls} transition-all"></span>`;
        }).join('');
        const opts = q.options.map((o, k) => {
            let cls = 'border-gray-300/80 accent-box hover:border-emerald-500 hover:-translate-y-0.5 hover:shadow-md cursor-pointer';
            let badge = 'bg-gray-200 text-gray-800';
            let mark = '';
            if (answered) {
                cls = 'accent-box border-gray-300/60 opacity-60 cursor-default';
                if (k === correct) { cls = 'border-emerald-500 bg-emerald-50 light-surface text-emerald-950 vq-glow cursor-default'; badge = 'bg-emerald-600 text-white'; mark = '<i class="fa-solid fa-circle-check text-emerald-600 text-xl vq-pop"></i>'; }
                else if (k === st.picked) { cls = 'border-rose-500 bg-rose-50 light-surface text-rose-950 vq-shake cursor-default'; badge = 'bg-rose-600 text-white'; mark = '<i class="fa-solid fa-circle-xmark text-rose-600 text-xl vq-pop"></i>'; }
            }
            return `<button ${answered ? 'disabled' : ''} ${vwAct('VWQuiz.pick', k, '$el')} class="vq-opt w-full text-left flex items-center gap-3 p-3.5 sm:p-4 rounded-2xl border-2 transition ${cls}">
                        <span class="w-9 h-9 rounded-xl ${badge} flex items-center justify-center font-black shrink-0">${LETTERS[k]}</span>
                        <span class="flex-grow font-bold text-sm sm:text-base lg:text-lg contrast-card-title">${esc(L2(o))}</span>
                        ${mark}
                    </button>`;
        }).join('');

        let feedback = '';
        if (answered) {
            const ok = st.picked === correct;
            const pr = PRAISE[(st.i + st.score) % PRAISE.length];
            feedback = `
                <div class="vq-rise mt-4 p-4 sm:p-5 rounded-2xl border-2 ${ok ? 'bg-emerald-50 border-emerald-400 text-emerald-950' : 'bg-amber-50 border-amber-400 text-amber-950'} light-surface">
                    <div class="flex items-center gap-2 font-extrabold text-lg sm:text-xl mb-1">
                        <i class="fa-solid ${ok ? 'fa-face-grin-stars text-emerald-600' : 'fa-lightbulb text-amber-600'} text-2xl vq-pop"></i>
                        <span>${ok ? T(pr[0], pr[1]) + ' 🎉' : T('कोई बात नहीं, सही उत्तर देखिए', 'Not quite. Here is the right answer')}</span>
                    </div>
                    ${ok ? '' : `<p class="font-extrabold text-sm sm:text-base mb-1"><i class="fa-solid fa-check text-emerald-600 mr-1"></i>${T('सही उत्तर', 'Correct answer')}: ${LETTERS[correct]}. ${esc(L2(q.options[correct]))}</p>`}
                    <p class="text-sm sm:text-base font-medium leading-relaxed"><span class="font-extrabold">${T('व्याख्या', 'Why')}:</span> ${esc(L2(q.explain))}</p>
                </div>
                <div class="mt-4 text-right">
                    <button data-action="VWQuiz.next" class="inline-flex items-center gap-2 px-6 py-3 rounded-xl primary-bg text-white font-extrabold text-sm sm:text-base shadow-md hover:opacity-90 transition">
                        ${st.i === n - 1 ? T('नतीजा देखें', 'See my score') : T('अगला प्रश्न', 'Next question')} <i class="fa-solid fa-arrow-right"></i>
                    </button>
                </div>`;
        }
        return `
            <div class="max-w-3xl mx-auto w-full">
                <div class="flex items-center justify-between mb-2.5 anim-item">
                    <span class="px-3 py-1 rounded-full bg-amber-500 text-white text-xs font-extrabold uppercase tracking-wide"><i class="fa-solid fa-circle-question mr-1"></i>${T('अभ्यास क्विज़', 'Practice Quiz')}</span>
                    <span class="text-xs sm:text-sm font-extrabold muted-text">${T('प्रश्न', 'Question')} ${st.i + 1} / ${n} • ${T('स्कोर', 'Score')} ${st.score}</span>
                </div>
                <div class="flex gap-1.5 mb-4">${pips}</div>
                <h2 class="text-xl sm:text-3xl font-extrabold anim-text-shimmer leading-snug mb-4 anim-item">${st.i + 1}. ${esc(L2(q.q))}</h2>
                <div class="space-y-2.5 anim-item anim-delay-1">${opts}</div>
                ${feedback}
            </div>`;
    }

    function finalHTML() {
        const n = Q().length, s = st.score, pct = s / n;
        const C = 2 * Math.PI * 52;
        const msg = pct === 1 ? [T('पूरे अंक! आप सेहत चैंपियन हैं 🏆', 'Perfect score! You are a health champion 🏆'), 'text-emerald-600']
            : pct >= 0.8 ? [T('शानदार! आपने बहुत अच्छा सीखा 🌟', 'Excellent! You learned this really well 🌟'), 'text-emerald-600']
            : pct >= 0.6 ? [T('अच्छा प्रयास! मुख्य स्लाइड एक बार फिर देखें 👍', 'Good effort! Revisit the key slides once more 👍'), 'text-amber-600']
            : [T('चिंता न करें, स्लाइड दोबारा देखें और फिर से कोशिश करें 💪', 'No worries. Review the slides and try again 💪'), 'text-rose-600'];
        const stars = Array.from({ length: n }, (_, k) => `<i class="fa-solid fa-star text-2xl sm:text-3xl ${k < s ? 'text-amber-400 vq-pop' : 'text-gray-300'}" style="animation-delay:${k * 120}ms"></i>`).join('');
        const next = CFG.next ? `<a href="${CFG.base || '../'}${CFG.next.slug}/" class="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-700 text-white font-extrabold text-sm shadow hover:opacity-90 transition">${T('अगला विषय', 'Next topic')}: ${esc(L2(CFG.next.title))} <i class="fa-solid fa-arrow-right"></i></a>` : '';
        return `
            <div class="max-w-2xl mx-auto w-full text-center vq-rise">
                <div class="relative w-40 h-40 mx-auto mb-3">
                    <svg viewBox="0 0 120 120" class="w-40 h-40 -rotate-90">
                        <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(148,163,184,.35)" stroke-width="10"/>
                        <circle id="vq-ring" cx="60" cy="60" r="52" fill="none" stroke="${pct >= 0.6 ? '#10b981' : '#f59e0b'}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C}" style="transition:stroke-dashoffset 1.2s cubic-bezier(.22,1,.36,1)"/>
                    </svg>
                    <div class="absolute inset-0 flex flex-col items-center justify-center">
                        <span class="text-4xl font-black primary-text">${s}/${n}</span>
                        <span class="text-xs font-bold muted-text">${T('सही उत्तर', 'correct')}</span>
                    </div>
                </div>
                <div class="flex justify-center gap-1.5 mb-3">${stars}</div>
                <h2 class="text-2xl sm:text-3xl font-extrabold ${msg[1]} mb-1">${msg[0]}</h2>
                <p class="text-sm sm:text-base muted-text font-semibold mb-5">${T('यह सिर्फ़ अभ्यास के लिए है, इसका कोई रिकॉर्ड नहीं रखा जाता।', 'This quiz is only for practice. Nothing is shared or graded.')}</p>
                <div class="flex flex-wrap items-center justify-center gap-3">
                    <button data-action="VWQuiz.retry" class="inline-flex items-center gap-2 px-5 py-3 rounded-xl primary-bg text-white font-extrabold text-sm shadow hover:opacity-90 transition"><i class="fa-solid fa-rotate-right"></i> ${T('फिर से कोशिश करें', 'Try again')}</button>
                    <button data-action="VWQuiz.review" class="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white light-surface text-gray-800 border-2 border-gray-300 font-extrabold text-sm shadow-sm hover:bg-gray-50 transition"><i class="fa-solid fa-book-open"></i> ${T('स्लाइड दोबारा देखें', 'Review the slides')}</button>
                    ${next}
                </div>
                <div class="mt-5 p-4 rounded-2xl accent-box border border-gray-300/70 text-left sm:text-center${PLAIN ? ' hidden' : ''}">
                    <p class="font-extrabold text-sm sm:text-base contrast-card-title mb-2">${T('अपने लिए पर्सनल डाइट और हेल्थ प्लान चाहिए?', 'Want a personal diet and health plan?')}</p>
                    <a href="https://wa.me/918193989452?text=${encodeURIComponent('Hi, I just finished the "' + L2(TOPIC.title) + '" class and want some help with my health plan')}" target="_blank" rel="noopener" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-green-700 text-white font-extrabold text-sm shadow hover:bg-green-800 transition"><i class="fa-brands fa-whatsapp text-lg"></i> ${T('फ्री 10 मिनट कॉल के लिए WhatsApp करें', 'WhatsApp us for a free 10-minute call')}</a>
                </div>
            </div>`;
    }

    /* ---------- actions ---------- */
    function pick(k, btn) {
        if (st.picked !== null) return;
        const rect = btn && btn.getBoundingClientRect ? btn.getBoundingClientRect() : null;   // before refresh() redraws the buttons
        const q = Q()[st.i];
        st.picked = k;
        const ok = k === q.answer;
        st.results[st.i] = ok;
        if (ok) st.score++;
        refresh();
        if (ok) {
            burst(rect ? rect.left + rect.width / 2 : innerWidth / 2, rect ? rect.top + rect.height / 2 : innerHeight / 2, 70, 9);
        }
        const fb = document.querySelector('#vw-quiz-box .vq-rise');
        if (fb && fb.scrollIntoView) { try { fb.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' }); } catch (e) {} }
    }
    function next() {
        if (st.i < Q().length - 1) { st.i++; st.picked = null; refresh(); return; }
        st.finished = true;
        recordResult(st.score, Q().length);
        refresh();
        requestAnimationFrame(() => {
            const ring = document.getElementById('vq-ring');
            if (ring) ring.style.strokeDashoffset = String(2 * Math.PI * 52 * (1 - st.score / Q().length));
        });
        if (st.score >= Math.ceil(Q().length * 0.8)) celebrate();
    }
    function retry() { st = { i: 0, picked: null, score: 0, results: [], finished: false }; refresh(); }
    function review() { if (viewMode === 'article') { window.scrollTo(0, 0); return; } goToSlide(0); }

    function render() { return `<div id="vw-quiz-box">${inner()}</div>`; }

    return { render, pick, next, retry, review, recordView, burst, celebrate, refresh };
})();
