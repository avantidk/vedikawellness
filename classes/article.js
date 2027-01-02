/* =====================================================================
   VEDIKA HEALTH CLASSES - ARTICLE MODE + CONTENT MODEL
   The very same slide data is turned into:
     1. a readable long-form article (VWArticle.html)
     2. a plain content model used by the PowerPoint export (VWArticle.model)
   so slides and article can never drift apart, and no topic needs a
   second copy of its text.
   ===================================================================== */
const VWArticle = (function () {
    'use strict';
    const T = (hi, en) => currentLang === 'hi' ? hi : en;

    // keys that carry layout/styling, media or branding rather than reader text
    const SKIP = new Set(['sim', 'kind', 'aria', 'curve', 'type', 'arrangement', 'icon', 'color', 'badgeColor', 'accentTheme', 'tag', 'id', 'image', 'beforeImg', 'afterImg',
        'goodImg', 'badImg', 'goodEmoji', 'badEmoji', 'emoji', 'category', 'status', 'num', 'step', 'foods', 'stats', 'barKey', 'barMax',
        'noMacroBar', 'brandName', 'website', 'phone', 'pillars', 'credentials', 'coachName', 'beforeLabel', 'afterLabel', 'tone', 'key',
        'min', 'max', 'unit', 'article', 'widget', 'scene', 'hue', 'at', 'urban', 'rural', 'pts', 'mn', 'home', 'pct', 'people',
        'yt', 'frontTag', 'backTag', 'p', 'c', 'year', 'when', 'samples', 'picks', 'bars', 'eat', 'front', 'top']);
    const TITLE_KEYS = ['title', 'heading', 'mainHeadline', 'badge'];
    const LEAD_KEYS = ['subtitle', 'subCaption', 'motivation'];
    const CALLOUT = new Set(['takeaway', 'closing', 'highlight', 'bottomTip', 'note', 'target', 'story', 'ctaHeading']);
    const ITEM_HEAD = ['title', 'heading', 'name', 'label', 'badge', 'myth', 'bad', 'c1', 'text'];
    // slides that are presentation furniture - they are replaced by the article header / footer
    const FURNITURE = new Set(['front-branding', 'brand-vibrant', 'topic-cover', 'thanks', 'quiz', 'coach-results', 'disclaimer', 'community-closing']);
    const WIDGETS = new Set(['poll', 'artery', 'lipid-checker', 'waist-check', 'oil-counter', 'challenge']);

    const isLang = o => o && typeof o === 'object' && !Array.isArray(o) && (typeof o.en === 'string' || Array.isArray(o.en) || typeof o.hi === 'string');
    const isPlainObj = o => o && typeof o === 'object' && !Array.isArray(o) && !isLang(o);
    const textOf = o => { const v = isLang(o) ? (o[currentLang] ?? o.en ?? o.hi) : o; return Array.isArray(v) ? v.join(' · ') : String(v ?? ''); };
    const looksLikeCode = s => /^(https?:|data:|#|fa-|bg-|text-|from-|border-)/.test(s) || /\b(bg|text|from|to)-[a-z]+-\d{2,3}\b/.test(s);

    function firstImage(o) {
        if (!o || typeof o !== 'object') return '';
        if (typeof o.image === 'string' && /^(https?:|data:)/.test(o.image)) return o.image;
        for (const k of Object.keys(o)) {
            const v = o[k];
            if (v && typeof v === 'object') { const r = firstImage(Array.isArray(v) ? v[0] : v); if (r) return r; }
        }
        return '';
    }

    /* ---------- content model ---------- */
    function blocksOf(obj, used) {
        const out = [];
        Object.keys(obj).forEach(k => {
            if (SKIP.has(k) || (used && used.has(k))) return;
            const v = obj[k];
            if (v == null) return;
            if (isLang(v)) {
                if (Array.isArray(v.en)) return;                            // table headers are handled with their rows
                out.push({ t: CALLOUT.has(k) ? 'callout' : 'p', text: textOf(v) });
            } else if (typeof v === 'string') {
                if (!looksLikeCode(v) && v.trim()) out.push({ t: 'p', text: v, small: true });
            } else if (Array.isArray(v)) {
                if (!v.length) return;
                if (k === 'rows' && obj.headers) {
                    const hd = obj.headers[currentLang] || obj.headers.en || [];
                    out.push({ t: 'table', head: hd, rows: v.map(r => Object.keys(r).map(c => textOf(r[c]))) });
                } else if (v.every(isLang)) out.push({ t: 'list', items: v.map(textOf) });
                else if (v.every(x => typeof x === 'string')) { const it = v.filter(s => !looksLikeCode(s)); if (it.length) out.push({ t: 'list', items: it, chips: true }); }
                else out.push({ t: 'cards', items: v.map(itemModel).filter(Boolean) });
            } else if (isPlainObj(v)) {
                const m = itemModel(v);
                if (m) out.push({ t: 'cards', items: [m] });
            }
        });
        return out;
    }

    function itemModel(o) {
        if (!isPlainObj(o)) return null;
        if (o.myth && o.fact) return { pair: [textOf(o.myth), textOf(o.fact)], kind: 'myth' };
        if (o.bad && o.good) return { pair: [textOf(o.bad), textOf(o.good)], kind: 'swap' };
        const used = new Set();
        let head = '';
        for (const k of ITEM_HEAD) {
            if (o[k] != null && (isLang(o[k]) || (typeof o[k] === 'string' && !looksLikeCode(o[k])))) { head = textOf(o[k]); used.add(k); break; }
        }
        // a second short label (badge/meta/tag) becomes a small chip
        let badge = '';
        for (const k of ['badge', 'meta', 'tag']) { if (!used.has(k) && o[k] != null && (isLang(o[k]) || typeof o[k] === 'string') && !looksLikeCode(textOf(o[k]))) { badge = textOf(o[k]); used.add(k); break; } }
        return { head, badge, blocks: blocksOf(o, used), image: firstImage(o) };
    }

    function sectionModel(slide, idx) {
        const sec = { idx, type: slide.type, title: '', lead: '', image: firstImage(slide), blocks: [], furniture: FURNITURE.has(slide.type), widget: WIDGETS.has(slide.type) };
        const used = new Set();
        for (const k of TITLE_KEYS) { if (slide[k] != null && isLang(slide[k])) { sec.title = textOf(slide[k]); used.add(k); break; } }
        if (slide.mainHeadline) { sec.title = textOf(slide.mainHeadline) + ' ' + textOf(slide.subHeadline || ''); used.add('mainHeadline'); used.add('subHeadline'); }
        for (const k of LEAD_KEYS) { if (slide[k] != null && isLang(slide[k])) { sec.lead = textOf(slide[k]); used.add(k); break; } }
        if (!sec.title) sec.title = (slide.tag && textOf(slide.tag)) || '';
        if (slide.type === 'transformation') {
            sec.lead = textOf(slide.role); sec.image = '';
            const sides = [[slide.before, slide.beforePhotos, T('पहले', 'Before')], [slide.after, slide.afterPhotos, T('बाद में', 'After')]];
            sec.photos = sides.map(([d, list, label]) => ({ src: list[0].image, cap: `${label}: ${textOf(d.date)}, ${d.kg} ${T('किलो', 'kg')}` }));
            sec.blocks.push({ t: 'callout', text: textOf(slide.quote) });
            sec.blocks.push({ t: 'gallery', items: sides.flatMap(([d, list, label]) => list.map((p, i) => ({ src: p.image, cap: `${label} ${i + 1}` }))) });
            sides.forEach(([d, list, label]) => sec.blocks.push({ t: 'p', text: `${label} (${textOf(d.date)}, ${d.kg} ${T('किलो', 'kg')})` }, { t: 'list', items: d.items.map(textOf) }));
            sec.blocks.push({ t: 'p', text: textOf(slide.note), small: true });
        } else if (slide.type === 'interactive-foods') {
            const st = slide.stats || [{ key: 'protein', label: 'Protein', unit: 'g' }, { key: 'kcal', label: 'Kcal', unit: '' }, { key: 'carbs', label: 'Carbs', unit: 'g' }, { key: 'fat', label: 'Fat', unit: 'g' }, { key: 'fibre', label: 'Fibre', unit: 'g' }];
            sec.blocks.push({
                t: 'table', head: [T('भोजन', 'Food'), T('मात्रा', 'Serving')].concat(st.map(s => s.label + (s.unit ? ' (' + s.unit + ')' : ''))),
                rows: (slide.foods || []).map(f => [f.name ? textOf(f.name) : '', f.servingLabel ? textOf(f.servingLabel) : ''].concat(st.map(s => (f.perServing || {})[s.key])))
            });
            const tips = (slide.foods || []).filter(f => f.tip).slice(0, 4).map(f => textOf(f.name) + ': ' + textOf(f.tip));
            if (tips.length) sec.blocks.push({ t: 'list', items: tips });
        } else if (!sec.widget && !sec.furniture) {
            sec.blocks = blocksOf(slide, used);
        } else if (sec.widget && slide.type === 'challenge' && Array.isArray(slide.days)) {
            sec.blocks.push({ t: 'list', items: slide.days.map((d, i) => T('दिन', 'Day') + ' ' + (i + 1) + ': ' + textOf(d)) });
        }
        return sec;
    }

    function model() {
        return slidesData.map(sectionModel);
    }

    /* ---------- html rendering ---------- */
    function renderBlocks(blocks) {
        return blocks.map(b => {
            if (b.t === 'p') return `<p class="${b.small ? 'text-sm muted-text' : ''}">${esc(b.text)}</p>`;
            if (b.t === 'callout') return `<div class="vw-callout"><i class="fa-solid fa-lightbulb"></i><span>${esc(b.text)}</span></div>`;
            if (b.t === 'list') return b.chips
                ? `<div class="vw-chips">${b.items.map(i => `<span>${esc(i)}</span>`).join('')}</div>`
                : `<ul>${b.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`;
            if (b.t === 'table') return `<div class="vw-table-wrap"><table><thead><tr>${b.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${b.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
            if (b.t === 'gallery') return `<div class="vt-gallery">${b.items.map(i => `<figure><img src="${esc(i.src)}" alt="${esc(i.cap)}" loading="lazy"><figcaption>${esc(i.cap)}</figcaption></figure>`).join('')}</div>`;
            if (b.t === 'cards') {
                const chipsOnly = b.items.every(i => !i.pair && !(i.blocks && i.blocks.length));
                if (chipsOnly) return `<div class="vw-chips">${b.items.map(i => `<span>${esc(i.head)}${i.badge ? ' <em>' + esc(i.badge) + '</em>' : ''}</span>`).join('')}</div>`;
                return `<div class="vw-cards">${b.items.map(i => {
                    if (i.pair) return `<div class="vw-pair"><p class="vw-bad"><b>${i.kind === 'myth' ? T('भ्रम', 'Myth') : T('बदलें', 'Instead of')}:</b> ${esc(i.pair[0])}</p><p class="vw-good"><b>${i.kind === 'myth' ? T('सच', 'Fact') : T('यह लें', 'Choose')}:</b> ${esc(i.pair[1])}</p></div>`;
                    return `<div class="vw-card">${i.image && !i.head ? '' : ''}${i.head ? `<h4>${esc(i.head)}${i.badge ? ` <span class="vw-badge">${esc(i.badge)}</span>` : ''}</h4>` : (i.badge ? `<span class="vw-badge">${esc(i.badge)}</span>` : '')}${renderBlocks(i.blocks || [])}</div>`;
                }).join('')}</div>`;
            }
            return '';
        }).join('');
    }

    const CLASS_META = () => TOPIC.category ? esc(L2(TOPIC.category)) : '';

    function html() {
        const secs = model();
        const body = secs.filter(s => !s.furniture);
        const toc = body.map(s => `<a href="#sec-${s.idx}" ${vwAct('VWArticle.jump', '$event', s.idx)}>${esc(s.title)}</a>`).join('');
        const sections = body.map((s, n) => {
            const widgetNote = s.widget ? `<div class="vw-widget"><i class="fa-solid fa-hand-pointer"></i> ${T('यह एक इंटरैक्टिव टूल है। इसे इस्तेमाल करने के लिए स्लाइड मोड में खोलें।', 'This is an interactive tool. Open it in slide mode to try it.')} <button ${vwAct('goToSlide', s.idx)}>${T('स्लाइड खोलें', 'Open slide')}</button></div>` : '';
            return `
                <section id="sec-${s.idx}" class="vw-sec">
                    <h2><span class="vw-num">${n + 1}</span>${esc(s.title)}</h2>
                    ${s.lead ? `<p class="vw-lead">${esc(s.lead)}</p>` : ''}
                    ${s.image ? `<figure><img src="${esc(s.image)}" alt="${esc(s.title)}" loading="lazy" data-fallback-hide="parent"></figure>` : ''}
                    ${renderBlocks(s.blocks)}
                    ${widgetNote}
                    <button class="vw-viewslide" ${vwAct('goToSlide', s.idx)}><i class="fa-solid fa-display"></i> ${T('इस भाग को स्लाइड में देखें', 'View this part as a slide')}</button>
                </section>`;
        }).join('');
        const cover = TOPIC.image ? `<img class="vw-cover" src="${esc(TOPIC.image)}" alt="" data-fallback-hide="self">` : '';
        const quiz = hasQuiz() ? `<section class="vw-sec vw-quiz-sec"><h2><span class="vw-num"><i class="fa-solid fa-circle-question"></i></span>${T('अभ्यास क्विज़', 'Practice quiz')}</h2><div id="article-quiz">${VWQuiz.render()}</div></section>` : '';
        return `
            <article class="vw-article" lang="${currentLang}">
                <header class="vw-head">
                    ${cover}
                    <p class="vw-kicker">${CLASS_META()}${TOPIC.minutes ? ' • ' + TOPIC.minutes + ' ' + T('मिनट', 'min') : ''}</p>
                    <h1>${esc(L2(TOPIC.title))}</h1>
                    <p class="vw-lead">${esc(L2(TOPIC.summary))}</p>
                    <p class="vw-by${PLAIN ? ' hidden' : ''}">${T('द्वारा कोच निखिल कंबोज • वेदिका हेल्थ एंड वेलनेस', 'By Coach Nikhil Kamboj • Vedika Health and Wellness')}</p>
                    <div class="vw-disclaimer"><i class="fa-solid fa-user-shield"></i> ${T('केवल शिक्षा और जागरूकता के लिए। यह डॉक्टर की सलाह का विकल्प नहीं है। स्वास्थ्य समस्या हो तो अपने डॉक्टर से मिलें।', 'For education and awareness only. Not medical advice and not a substitute for your doctor. If you have a health condition, please consult your doctor.')}</div>
                </header>
                <nav class="vw-toc" aria-label="${T('विषय सूची', 'Contents')}"><p>${T('इस लेख में', 'In this article')}</p>${toc}${hasQuiz() ? `<a href="#article-quiz" data-action="VWArticle.jumpQuiz" data-args='["$event"]'>${T('अभ्यास क्विज़', 'Practice quiz')}</a>` : ''}</nav>
                ${sections}
                ${quiz}
                <footer class="vw-foot${PLAIN ? ' hidden' : ''}">
                    <p><b>${T('कोच निखिल कंबोज', 'Coach Nikhil Kamboj')}</b> • ${T('सर्टिफाइड फिटनेस ट्रेनर (NASM)', 'Certified Fitness Trainer (NASM)')}</p>
                    <a href="https://wa.me/918193989452" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i> ${T('फ्री 10 मिनट कॉल', 'Free 10-minute call')}</a>
                    <a href="https://vedikawellness.com/" target="_blank" rel="noopener"><i class="fa-solid fa-globe"></i> vedikawellness.com</a>
                </footer>
            </article>`;
    }

    function jump(e, idx) {
        e.preventDefault();
        const el = document.getElementById('sec-' + idx);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    function jumpQuiz(e) { e.preventDefault(); const el = document.getElementById('article-quiz'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }

    return { html, model, jump, jumpQuiz, textOf, isLang };
})();
