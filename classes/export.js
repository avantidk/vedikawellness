/* =====================================================================
   VEDIKA HEALTH CLASSES - EXPORTS
   HTML  : one self-contained page (works offline, no editing controls)
   PDF   : article layout (A4 portrait) or slides layout (A4 landscape),
           created with the browser's own "Save as PDF"
   PPT   : real editable PowerPoint (.pptx) built in the browser
   Everything runs on the visitor's device. Nothing is uploaded.
   ===================================================================== */
const VWExport = (function () {
    'use strict';
    const T = (hi, en) => currentLang === 'hi' ? hi : en;
    const assetBase = () => new URL(CFG.base || '../', location.href).href;   // .../classes/
    const fileName = ext => `${TOPIC.slug}-vedika-wellness.${ext}`;

    function download(blob, name) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = name;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
    }
    const getText = u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.text(); });
    const safeScript = s => s.replace(/<\/script/gi, '<\\/script');

    function openModal() { $id('export-modal').classList.remove('hidden'); }
    function closeModal() { $id('export-modal').classList.add('hidden'); }
    function pageUrl() { return location.href.split('#')[0]; }
    function pageName() { return (document.title || '').split('|')[0].trim(); }
    function toggleSocial(btn) {
        const g = $id('ex-soc'); if (!g) return; g.hidden = !g.hidden; btn.setAttribute('aria-expanded', String(!g.hidden));
        const m = g.querySelector('[data-net="more"]'); if (m && navigator.share) m.hidden = false;
    }
    function shareTo(net) {
        const u = pageUrl(), t = pageName() + ' | Vedika Health and Wellness', e = encodeURIComponent;
        const L = { wa: 'https://wa.me/?text=' + e(t + ' ' + u), fb: 'https://www.facebook.com/sharer/sharer.php?u=' + e(u), x: 'https://twitter.com/intent/tweet?text=' + e(t) + '&url=' + e(u),
            li: 'https://www.linkedin.com/sharing/share-offsite/?url=' + e(u), tg: 'https://t.me/share/url?url=' + e(u) + '&text=' + e(t), mail: 'mailto:?subject=' + e(t) + '&body=' + e(t + '\n' + u) };
        if (net === 'more') { if (navigator.share) navigator.share({ title: t, url: u }).catch(() => {}); }
        else if (net === 'mail') location.href = L.mail;
        else if (L[net]) window.open(L[net], '_blank', 'noopener');
        closeModal();
    }
    function copyLink(btn) {
        const label = btn && btn.querySelector('#ex-link'), old = label ? label.textContent : '';
        const done = ok => { if (label) { label.textContent = ok ? '✓ ' + ((('export-btn-text') || {}).textContent === 'शेयर' ? 'लिंक कॉपी हुआ' : 'Link copied') : 'Copy failed'; setTimeout(() => { label.textContent = old; }, 1400); } };
        const legacy = () => { const ta = document.createElement('textarea'); ta.value = pageUrl(); ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; } ta.remove(); done(ok); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(pageUrl()).then(() => done(true), legacy); else legacy();
    }

    /* ---------------------------------------------------------------- HTML */
    /* The copied page keeps this site's Content-Security-Policy, but with its own
       inline scripts allowed by hash and fonts and photos from this site allowed.
       Where the browser cannot work out hashes (not https), the policy is left out. */
    async function exportPolicy(doc, inline, base) {
        const meta = doc.querySelector('meta[http-equiv="Content-Security-Policy"]');
        if (!meta) return;
        if (!(window.crypto && crypto.subtle && window.TextEncoder)) { meta.remove(); return; }
        const enc = new TextEncoder();
        const hashes = await Promise.all(inline.map(async s => {
            const d = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(s)));
            let bin = ''; for (let i = 0; i < d.length; i++) bin += String.fromCharCode(d[i]);
            return `'sha256-${btoa(bin)}'`;
        }));
        const origin = new URL(base).origin;
        meta.setAttribute('content', meta.getAttribute('content').split(';').map(d => {
            d = d.trim();
            if (/^script-src\s/.test(d)) return 'script-src ' + hashes.join(' ');
            if (/^(font-src|img-src)\s/.test(d)) return d + ' ' + origin;
            return d;
        }).join('; '));
    }

    async function exportHTML() {
        closeModal();
        showToast(T('HTML फ़ाइल बन रही है…', 'Building your HTML page…'));
        try {
            const b = assetBase();
            const [tw, own, fa, eng, extra, quiz, art, ink, qr, sim] = await Promise.all(
                ['tailwind.css', 'classes.css', 'vendor/fa/all.min.css', 'engine.js', 'slides-extra.js', 'quiz.js', 'article.js', 'annotate.js', 'vendor/qrcode.js', 'sim3d.js'].map(f => getText(b + f)));
            const faCss = fa.replace(/url\((['"]?)(?!data:|https?:)([^)'"]+)\1\)/g, (m, q, p) => `url(${new URL(p, b + 'vendor/fa/all.min.css').href})`);
            const state = {
                slidesData, currentTheme, currentBgAnim, bgFxOpacity, bgFxSpeed, currentLang, fxEnabled,
                fontFamily: getComputedStyle(document.documentElement).getPropertyValue('--font-family').trim(),
                colors: prefs.colors || null
            };
            // photos stored as site paths (/img/…, ../../img/…) would not load from a downloaded file
            const absImages = o => Array.isArray(o) ? o.map(absImages) : o && typeof o === 'object'
                ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, /(image|img)$/i.test(k) && typeof v === 'string' && v && !/^(https?:|data:)/i.test(v) ? new URL(v, location.href).href : absImages(v)]))
                : o;
            state.slidesData = absImages(slidesData);
            const topic = absImages(Object.assign({}, TOPIC, { slides: slidesData }));
            const doc = document.documentElement.cloneNode(true);
            doc.querySelectorAll('script, link[rel="stylesheet"], link[rel="preload"], .editor-only, #export-modal, #save-status, canvas[style*="z-index:70"], .no-export').forEach(el => el.remove());
            doc.querySelector('#slide-content').innerHTML = '';
            doc.querySelector('#article-view').innerHTML = '';
            const bodyEl = doc.querySelector('body');
            bodyEl.classList.remove('edit-mode', 'present-mode', 'printing');
            bodyEl.classList.add('viewer-only');
            // canonical / social tags are pointless inside a downloaded copy
            doc.querySelectorAll('link[rel="canonical"], meta[property^="og:"], meta[name^="twitter:"]').forEach(el => el.remove());
            const head = doc.querySelector('head');
            const style = document.createElement('style');
            style.textContent = tw + '\n' + faCss + '\n' + own;
            head.appendChild(style);
            const cfg = { exported: true, base: b, topic, state };
            const inline = [`window.VW_CLASS=${JSON.stringify(cfg).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029')};`]
                .concat([qr, eng.replace(/(['"])\/img\//g, `$1${new URL(b).origin}/img/`), extra, quiz, art, ink, sim].map(safeScript));   // engine's own default photos
            await exportPolicy(doc, inline, b);
            const [boot, ...rest] = inline.map(s => `<script>${s}<\/script>`);
            const scripts = rest.join('\n');
            const html = '<!DOCTYPE html>\n<html lang="' + currentLang + '">' + head.parentNode.innerHTML.replace('</body>', '') + boot + '\n' + scripts + '\n</body></html>';
            download(new Blob([html], { type: 'text/html;charset=utf-8' }), fileName('html'));
            showToast(T('HTML पेज डाउनलोड हो गया!', 'HTML page downloaded!'));
        } catch (err) {
            console.error(err);
            showToast(T('एक्सपोर्ट नहीं हो सका। इंटरनेट जाँचें।', 'Export failed. Please check your connection.'));
        }
    }

    /* ----------------------------------------------------------------- PDF */
    function exportPDF(kind) {
        closeModal();
        if (isEditMode) toggleEditMode();
        const root = document.createElement('div');
        root.id = 'print-root';
        root.className = kind === 'slides' ? 'print-slides' : 'print-article';
        const savedSlide = currentSlide;
        if (kind === 'slides') {
            window.VWPrint = true;                                       // slides with hidden answers show them on paper
            root.innerHTML = slidesData.map((s, i) => {
                currentSlide = i;
                return `<section class="print-slide"><div class="print-slide-tag">${i + 1} / ${slidesData.length} • ${esc((s.tag && s.tag[currentLang]) || '')}</div><div class="print-slide-body">${buildSlideHTML(s)}</div></section>`;
            }).join('');
            currentSlide = savedSlide; window.VWPrint = false;
        } else {
            root.innerHTML = VWArticle.html().replace(/<section class="vw-sec vw-quiz-sec">[\s\S]*?<\/section>/, '');
        }
        const pageRule = document.createElement('style');
        pageRule.id = 'print-page-rule';
        pageRule.textContent = kind === 'slides' ? '@page{size:A4 landscape;margin:0}' : '@page{size:A4 portrait;margin:14mm}';
        document.head.appendChild(pageRule);
        document.body.appendChild(root);
        document.body.classList.add('printing');
        const cleanup = () => {
            document.body.classList.remove('printing');
            root.remove(); pageRule.remove();
            window.removeEventListener('afterprint', cleanup);
        };
        window.addEventListener('afterprint', cleanup);
        showToast(T('प्रिंट विंडो में "Save as PDF" चुनें', 'In the print window, choose "Save as PDF"'));
        setTimeout(() => { window.print(); setTimeout(() => { if (document.body.classList.contains('printing') && !window.matchMedia('print').matches) cleanup(); }, 800); }, 350);
    }

    /* ----------------------------------------------------------------- PPT */
    function loadScript(src) {
        return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error(src)); document.head.appendChild(s); });
    }
    async function toDataURL(url) {
        try {
            const r = await fetch(url, { mode: 'cors' });
            if (!r.ok) return null;
            const blob = await r.blob();
            if (!/^image\//.test(blob.type) || blob.size > 2.5e6) return null;
            return await new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = () => res(null); fr.readAsDataURL(blob); });
        } catch (e) { return null; }
    }
    const hex = (v, fb) => { v = (v || '').trim(); return /^#[0-9a-f]{6}$/i.test(v) ? v.slice(1).toUpperCase() : (/^#[0-9a-f]{3}$/i.test(v) ? v.slice(1).split('').map(c => c + c).join('').toUpperCase() : fb); };

    function bulletsOf(sec) {
        const out = [];
        (function walk(blocks, depth) {
            blocks.forEach(b => {
                if (b.t === 'p') out.push(b.text);
                else if (b.t === 'callout') out.push('★ ' + b.text);
                else if (b.t === 'list') (b.chips ? [b.items.join(' • ')] : b.items).forEach(i => out.push(i));
                else if (b.t === 'table') { if (b.head.length) out.push(b.head.join(' | ')); b.rows.slice(0, 14).forEach(r => out.push(r.join(' | '))); }
                else if (b.t === 'cards') b.items.forEach(i => {
                    if (i.pair) out.push((i.kind === 'myth' ? T('भ्रम', 'Myth') : T('बदलें', 'Instead of')) + ': ' + i.pair[0] + '  →  ' + (i.kind === 'myth' ? T('सच', 'Fact') : T('यह लें', 'Choose')) + ': ' + i.pair[1]);
                    else {
                        const body = (i.blocks || []).filter(x => x.t === 'p' || x.t === 'callout').map(x => x.text).join(' ');
                        out.push([i.head, body].filter(Boolean).join(': '));
                        (i.blocks || []).filter(x => x.t === 'list').forEach(x => x.items.slice(0, 4).forEach(t => out.push('   – ' + t)));
                    }
                });
            });
        })(sec.blocks, 0);
        return out.filter(Boolean);
    }
    function chunk(lines, maxChars) {
        const pages = []; let cur = [], n = 0;
        lines.forEach(l => { if (cur.length && (n + l.length > maxChars || cur.length >= 8)) { pages.push(cur); cur = []; n = 0; } cur.push(l); n += l.length; });
        if (cur.length) pages.push(cur);
        return pages.length ? pages : [[]];
    }

    async function exportPPTX() {
        closeModal();
        showToast(T('PowerPoint बन रहा है… कुछ सेकंड लगेंगे', 'Building PowerPoint… this takes a few seconds'));
        try {
            if (!window.PptxGenJS) await loadScript(assetBase() + 'vendor/pptxgen.min.js');
            const cs = getComputedStyle(document.body);
            const dark = document.body.classList.contains('theme-dark');
            const primary = hex(cs.getPropertyValue('--primary-color'), '047857');
            const secondary = hex(cs.getPropertyValue('--secondary-color'), 'D97706');
            const BG = dark ? '0F172A' : 'F8FAFC', FG = dark ? 'F8FAFC' : '0F172A', MUTED = dark ? 'CBD5E1' : '475569', CARD = dark ? '1E293B' : 'FFFFFF';
            const font = 'Calibri';
            const pptx = new PptxGenJS();
            pptx.layout = 'LAYOUT_16x9';
            pptx.title = L2(TOPIC.title);
            pptx.author = 'Vedika Health and Wellness';
            pptx.company = 'Vedika Health and Wellness';
            pptx.defineSlideMaster({
                title: 'VEDIKA', background: { color: BG },
                objects: [
                    { rect: { x: 0, y: 0, w: 10, h: 0.12, fill: { color: primary } } },
                    { text: { text: 'Vedika Health and Wellness  •  vedikawellness.com', options: { x: 0.4, y: 5.28, w: 7, h: 0.28, fontSize: 9, color: MUTED, fontFace: font } } }
                ],
                slideNumber: { x: 9.2, y: 5.28, fontSize: 9, color: MUTED }
            });

            // title slide
            const cover = pptx.addSlide();
            cover.background = { color: primary };
            cover.addText(CLASS_LABEL(), { x: 0.6, y: 0.7, w: 8.8, h: 0.4, fontSize: 14, bold: true, color: 'FFFFFF', fontFace: font, charSpacing: 3 });
            cover.addText(L2(TOPIC.title), { x: 0.6, y: 1.3, w: 8.8, h: 1.7, fontSize: 38, bold: true, color: 'FFFFFF', fontFace: font, fit: 'shrink', valign: 'top' });
            cover.addText(L2(TOPIC.summary), { x: 0.6, y: 3.1, w: 8.2, h: 1.1, fontSize: 16, color: 'E2E8F0', fontFace: font, fit: 'shrink', valign: 'top' });
            cover.addText('Coach Nikhil Kamboj  •  Vedika Health and Wellness', { x: 0.6, y: 4.7, w: 8.8, h: 0.4, fontSize: 13, color: 'FDE68A', bold: true, fontFace: font });
            cover.addText(T('केवल शिक्षा और जागरूकता के लिए। डॉक्टर की सलाह का विकल्प नहीं।', 'For education only. Not a substitute for medical advice.'), { x: 0.6, y: 5.15, w: 8.8, h: 0.3, fontSize: 9, color: 'CBD5E1', fontFace: font });

            const secs = VWArticle.model().filter(s => !s.furniture);
            let imgCount = 0;
            for (const sec of secs) {
                if (sec.type === 'transformation') {
                    const sl = pptx.addSlide({ masterName: 'VEDIKA' }), s = slidesData[sec.idx];
                    sl.addText(sec.title + '  •  ' + sec.lead, { x: 0.4, y: 0.25, w: 9.2, h: 0.55, fontSize: 22, bold: true, color: primary, fontFace: font, fit: 'shrink' });
                    sl.addText(L2(s.quote), { x: 0.4, y: 0.85, w: 9.2, h: 0.85, fontSize: 12, italic: true, color: MUTED, fontFace: font, fit: 'shrink', valign: 'top' });
                    const sides = [s.before, s.after];
                    for (let k = 0; k < 2; k++) {
                        const x = 0.4 + k * 4.7, data = await toDataURL(sec.photos[k].src);
                        if (data) sl.addImage({ data, x, y: 1.8, w: 2.1, h: 3.0 });
                        sl.addText([{ text: sec.photos[k].cap, options: { bold: true, breakLine: true } }].concat(sides[k].items.map(t => ({ text: L2(t), options: { bullet: { indent: 10 }, breakLine: true } }))), { x: x + 2.2, y: 1.8, w: 2.25, h: 3.0, fontSize: 12, color: FG, fontFace: font, valign: 'top', fit: 'shrink' });
                    }
                    sl.addText(L2(s.note), { x: 0.4, y: 4.9, w: 9.2, h: 0.3, fontSize: 10, color: MUTED, fontFace: font });
                    continue;
                }
                const pages = chunk(bulletsOf(sec), sec.image ? 700 : 1000);
                let imgData = null;
                if (sec.image && imgCount < 14) { imgData = await toDataURL(sec.image); if (imgData) imgCount++; }
                pages.forEach((lines, pi) => {
                    const sl = pptx.addSlide({ masterName: 'VEDIKA' });
                    const textW = imgData && pi === 0 ? 5.7 : 9.2;
                    sl.addText(sec.title + (pi ? T(' (जारी)', ' (cont.)') : ''), { x: 0.4, y: 0.3, w: 9.2, h: 0.8, fontSize: 26, bold: true, color: primary, fontFace: font, fit: 'shrink', valign: 'middle' });
                    let y = 1.1;
                    if (sec.lead && pi === 0) { sl.addText(sec.lead, { x: 0.4, y: 1.1, w: 9.2, h: 0.55, fontSize: 14, italic: true, color: MUTED, fontFace: font, fit: 'shrink', valign: 'top' }); y = 1.7; }
                    if (lines.length) {
                        sl.addText(lines.map(l => ({ text: l, options: { bullet: l.startsWith('   –') ? false : { indent: 14 }, breakLine: true, paraSpaceAfter: 5 } })), { x: 0.4, y, w: textW, h: 5.1 - y, fontSize: lines.length > 6 ? 13 : 15, color: FG, fontFace: font, valign: 'top', fit: 'shrink' });
                    }
                    if (imgData && pi === 0) sl.addImage({ data: imgData, x: 6.3, y: 1.8, w: 3.3, h: 2.6, sizing: { type: 'cover', w: 3.3, h: 2.6 }, rounding: false });
                });
            }

            // quiz
            if (hasQuiz()) {
                const qs = TOPIC.quiz;
                qs.forEach((q, i) => {
                    const sl = pptx.addSlide({ masterName: 'VEDIKA' });
                    sl.addText(T('अभ्यास क्विज़', 'Practice quiz') + `  ${i + 1}/${qs.length}`, { x: 0.4, y: 0.3, w: 9.2, h: 0.4, fontSize: 13, bold: true, color: secondary, fontFace: font });
                    sl.addText(L2(q.q), { x: 0.4, y: 0.75, w: 9.2, h: 1.0, fontSize: 24, bold: true, color: FG, fontFace: font, fit: 'shrink', valign: 'top' });
                    q.options.forEach((o, k) => {
                        sl.addShape(pptx.ShapeType.roundRect, { x: 0.5, y: 1.95 + k * 0.78, w: 9, h: 0.65, fill: { color: CARD }, line: { color: 'CBD5E1', width: 1 }, rectRadius: 0.1 });
                        sl.addText('ABCDE'[k] + '.  ' + L2(o), { x: 0.7, y: 1.95 + k * 0.78, w: 8.6, h: 0.65, fontSize: 16, color: FG, fontFace: font, valign: 'middle', fit: 'shrink' });
                    });
                    sl.addNotes(T('सही उत्तर: ', 'Correct answer: ') + 'ABCDE'[q.answer] + '. ' + L2(q.options[q.answer]) + '\n' + L2(q.explain));
                });
                const ans = pptx.addSlide({ masterName: 'VEDIKA' });
                ans.addText(T('क्विज़ के उत्तर', 'Quiz answers'), { x: 0.4, y: 0.3, w: 9.2, h: 0.7, fontSize: 26, bold: true, color: primary, fontFace: font });
                ans.addText(qs.map((q, i) => ({ text: `${i + 1}. ${'ABCDE'[q.answer]} – ${L2(q.options[q.answer])}.  ${L2(q.explain)}`, options: { breakLine: true, paraSpaceAfter: 6 } })), { x: 0.4, y: 1.1, w: 9.2, h: 4, fontSize: 13, color: FG, fontFace: font, valign: 'top', fit: 'shrink' });
            }

            // closing
            const end = pptx.addSlide();
            end.background = { color: primary };
            end.addText(T('धन्यवाद!', 'Thank you!'), { x: 0.6, y: 1.2, w: 8.8, h: 1, fontSize: 44, bold: true, color: 'FFFFFF', fontFace: font });
            end.addText(T('अपनी सेहत की योजना के लिए फ्री 10 मिनट कॉल बुक करें', 'Book a free 10-minute call for your personal health plan'), { x: 0.6, y: 2.4, w: 8.8, h: 0.8, fontSize: 20, color: 'FDE68A', fontFace: font, bold: true });
            end.addText('WhatsApp / Call: +91 81939 89452\nvedikawellness.com', { x: 0.6, y: 3.4, w: 8.8, h: 1, fontSize: 18, color: 'FFFFFF', fontFace: font });

            await pptx.writeFile({ fileName: fileName('pptx') });
            showToast(T('PowerPoint डाउनलोड हो गया!', 'PowerPoint downloaded!'));
        } catch (err) {
            console.error(err);
            showToast(T('PowerPoint नहीं बन सका। इंटरनेट जाँचें।', 'PowerPoint export failed. Please check your connection.'));
        }
    }
    function CLASS_LABEL() { return (TOPIC.category ? L2(TOPIC.category).toUpperCase() + '  •  ' : '') + 'HEALTH CLASS'; }

    return { openModal, closeModal, toggleSocial, shareTo, copyLink, exportHTML, exportPDF, exportPPTX };
})();
