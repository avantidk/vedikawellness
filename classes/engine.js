/* =====================================================================
   VEDIKA HEALTH CLASSES  -  SHARED PRESENTATION ENGINE
   One engine for every topic. A topic page only supplies data
   (window.VW_CLASS = { topic: {...slides, quiz, meta}, base, exported }).
   See classes/FEATURES.md for the list of features every class gets.
   ===================================================================== */
'use strict';

const CFG = window.VW_CLASS || {};
const TOPIC = CFG.topic || { slug: 'topic', slides: [] };
const EXPORTED = !!CFG.exported;                         // standalone exported .html
const AUTHOR = !EXPORTED && /[?&]edit(=1|=true)?(&|$)/.test(location.search); // owner / editor mode
const IS_VIEWER_ONLY = !AUTHOR;                           // hides every editing control
const EDIT_KEY = 'vw-class-edit-' + TOPIC.slug;           // owner edits (per topic)
const PREFS_KEY = 'vw-class-prefs-v1';                    // reader look & feel (all topics)
const PROGRESS_KEY = 'vw-class-progress-v1';              // quiz results (all topics)
const DEFAULT_SLIDES = TOPIC.slides;
const DEFAULT_THEME = TOPIC.theme || 'theme-wellness';
const DEFAULT_ANIM = TOPIC.bgAnim || 'bg-anim-orbs';
const DEFAULT_FONT = "'Poppins', 'Noto Sans Devanagari', sans-serif";
const clone = o => JSON.parse(JSON.stringify(o));

function readJSON(key, fallback) {
    try { const v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch (e) { return fallback; }
}

let prefs = readJSON(PREFS_KEY, {});
let slidesData = clone(DEFAULT_SLIDES);
let currentSlide = 0;
// Pages with an English and a Hindi URL (/classes/x/ and /hi/classes/x/) always open in their own language.
const PAGE_LANG = EXPORTED ? '' : (document.documentElement.dataset.pageLang || '');
const altLink = l => PAGE_LANG && document.querySelector('link[rel=alternate][hreflang="' + l + '"]');
(function () { try { const a = PAGE_LANG === 'en' && localStorage.getItem('vw-lang') === 'hi' && altLink('hi'); if (a) location.replace(a.getAttribute('href').replace(/^\w+:\/\/[^\/]+/, '') + location.search + location.hash); } catch (e) {} })();
let currentLang = PAGE_LANG || (EXPORTED && CFG.state && CFG.state.currentLang) || prefs.lang || (function () { try { return localStorage.getItem('vw-lang') === 'hi' ? 'hi' : 'en'; } catch (e) { return 'en'; } })();
let isEditMode = false;
let currentTheme = DEFAULT_THEME;
let currentBgAnim = DEFAULT_ANIM;
let fxEnabled = true;
let bgFxOpacity = 0.75;
let bgFxSpeed = 1.0;
let viewMode = 'slides';                                  // 'slides' | 'article'
let smartStyleIndex = 0;

const hasQuiz = () => Array.isArray(TOPIC.quiz) && TOPIC.quiz.length > 0;
const PLAIN = !!CFG.plain;                                // unbranded copy for events (tools/build-offline.mjs)
const quizAt = () => { const i = slidesData.findIndex(s => s.type === 'quiz'); return i < 0 ? slidesData.length : i; };   // the quiz comes last unless a slide of type "quiz" places it
const totalSteps = () => slidesData.length + (hasQuiz() && quizAt() === slidesData.length ? 1 : 0);
const isQuizStep = () => hasQuiz() && currentSlide === quizAt();
const L2 = (obj) => (obj && typeof obj === 'object') ? (obj[currentLang] ?? obj.en ?? obj.hi ?? '') : (obj ?? '');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* image addresses: web, site-relative or an uploaded photo (data:image) only; anything else (e.g. javascript:) is dropped */
const safeImg = u => { u = String(u ?? '').trim(); return /^(https?:\/\/|data:image\/|\.{0,2}\/|[\w-]+\/)/i.test(u) && !/^javascript:/i.test(u) ? u : ''; };

// =========================================================
// EVENT DELEGATION
// The page has no inline on...="" handlers (the Content-Security-Policy
// only lets in scripts it knows by hash). Buttons say what they do instead:
//   data-action="fn"          on click   (fn or Module.fn)
//   data-input-action="fn"    on input
//   data-change-action="fn"   on change
//   data-arg="text"           one text argument, or
//   data-args='[...]'         JSON list; "$el" = the element, "$value" = its value,
//                             "$num" = its value as a number, "$event" = the event
//   data-edit-guard           a link that does nothing while editing
//   <img data-fallback="url">           shows url if the photo fails to load
//   <img data-fallback-hide="self|parent"> hides the photo (or its parent) instead
// In JS-built HTML use vwAct('fn', ...args) / vwOn('input', 'fn', ...args).
// =========================================================
const VW_EVENT_ATTR = { click: 'data-action', input: 'data-input-action', change: 'data-change-action' };
function vwOn(type, name, ...args) {
    let a = `${VW_EVENT_ATTR[type]}="${esc(name)}"`;
    if (args.length) a += ` data-args="${esc(JSON.stringify(args))}"`;
    return a;
}
const vwAct = (name, ...args) => vwOn('click', name, ...args);
function vwModule(name) {
    switch (name) {
        case 'VWExport': return typeof VWExport !== 'undefined' ? VWExport : null;
        case 'VWQuiz': return typeof VWQuiz !== 'undefined' ? VWQuiz : null;
        case 'VWArticle': return typeof VWArticle !== 'undefined' ? VWArticle : null;
        case 'VWInk': return typeof VWInk !== 'undefined' ? VWInk : null;
        case 'VWW': return window.VWW || null;
        default: return null;
    }
}
function vwRun(el, attr, e) {
    const name = el.getAttribute(attr);
    const parts = name.split('.');
    const owner = parts.length === 2 ? vwModule(parts[0]) : parts.length === 1 ? window : null;
    const fn = owner && owner[parts[parts.length - 1]];
    if (typeof fn !== 'function') { console.warn('Unknown action: ' + name); return; }
    let args = [];
    if (el.hasAttribute('data-args')) {
        try { args = JSON.parse(el.getAttribute('data-args')); } catch (err) { console.warn('Bad data-args on', el); return; }
        args = args.map(a => a === '$el' ? el : a === '$value' ? el.value : a === '$num' ? +el.value : a === '$event' ? e : a);
    } else if (el.hasAttribute('data-arg')) args = [el.getAttribute('data-arg')];
    return fn.apply(owner, args);
}
document.addEventListener('click', e => {
    const t = e.target;
    if (!t || !t.closest) return;
    if (isEditMode && t.closest('[data-edit-guard]')) e.preventDefault();
    const el = t.closest('[data-action]');
    if (el && !el.disabled) vwRun(el, 'data-action', e);
});
['input', 'change'].forEach(type => document.addEventListener(type, e => {
    const t = e.target, attr = VW_EVENT_ATTR[type];
    const el = t && t.closest && t.closest('[' + attr + ']');
    if (el) vwRun(el, attr, e);
}));
document.addEventListener('error', e => {
    const img = e.target;
    if (!img || img.tagName !== 'IMG') return;
    const fb = img.getAttribute('data-fallback');
    if (fb) { img.removeAttribute('data-fallback'); img.src = fb; return; }
    const hide = img.getAttribute('data-fallback-hide');
    if (hide) (hide === 'parent' ? img.parentNode : img).style.display = 'none';
}, true);

// Curated Smart Style Presets
const SMART_STYLES = [
    { theme: 'theme-ocean', anim: 'bg-anim-waves', font: "'Poppins', 'Noto Sans Devanagari', sans-serif", label: 'Ocean Waves' },
    { theme: 'theme-wellness', anim: 'bg-anim-orbs', font: "'Montserrat', 'Noto Sans Devanagari', sans-serif", label: 'Fresh Wellness' },
    { theme: 'theme-vedika', anim: 'bg-anim-bubbles', font: "'Lora', 'Noto Sans Devanagari', serif", label: 'Warm Amber' },
    { theme: 'theme-vibrant', anim: 'bg-anim-abstract', font: "'Poppins', 'Noto Sans Devanagari', sans-serif", label: 'Royal Molecular' },
    { theme: 'theme-coral', anim: 'bg-anim-lines', font: "'Montserrat', 'Noto Sans Devanagari', sans-serif", label: 'Coral Energy' },
    { theme: 'theme-dark', anim: 'bg-anim-abstract', font: "'Roboto', 'Noto Sans Devanagari', sans-serif", label: 'Studio Dark' }
];

function applySmartDesign() {
    smartStyleIndex = (smartStyleIndex + 1) % SMART_STYLES.length;
    const preset = SMART_STYLES[smartStyleIndex];
    setTheme(preset.theme, false);
    setBgAnimation(preset.anim, false);
    changeFont(preset.font, false);
    prefs.theme = preset.theme; prefs.bgAnim = preset.anim; prefs.font = preset.font;
    saveStateToBrowser();
    showToast(`Smart Style: ${preset.label}`);
}

// =========================================================
// SAVE / LOAD
//  - reader look & feel (language, theme, motion, font) is remembered for every class
//  - owner edits (text, photos, slide order) are remembered per topic, editor mode only
// =========================================================
function saveStateToBrowser() {
    if (EXPORTED) return;
    try {
prefs.lang = currentLang;
prefs.fx = fxEnabled;
prefs.opacity = bgFxOpacity;
prefs.speed = bgFxSpeed;
prefs.view = viewMode;
localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
if (AUTHOR) {
    localStorage.setItem(EDIT_KEY, JSON.stringify({ slidesData }));
    const badge = document.getElementById('save-status');
    if (badge) {
        badge.innerHTML = '<i class="fa-solid fa-check"></i> Saved';
        setTimeout(() => { badge.innerHTML = '<i class="fa-solid fa-circle-check"></i> Auto-Saved'; }, 1200);
    }
}
    } catch (err) {
console.warn('Auto-save skipped:', err);
if (AUTHOR) showToast('Browser storage is full. Download a backup (.json).');
    }
}

function applyColors(colors) {
    Object.keys(colors || {}).forEach(k => document.documentElement.style.setProperty(k, colors[k]));
}

function loadStateFromBrowser() {
    let src = prefs;
    if (EXPORTED && CFG.state) {
const s = CFG.state;
if (Array.isArray(s.slidesData) && s.slidesData.length) slidesData = cleanSlides(s.slidesData);
src = { theme: s.currentTheme, bgAnim: s.currentBgAnim, opacity: s.bgFxOpacity, speed: s.bgFxSpeed, font: s.fontFamily, fx: s.fxEnabled, colors: s.colors };
document.body.classList.add('viewer-only');
    } else if (AUTHOR) {
document.body.classList.remove('viewer-only');           // the page starts in reader mode
const saved = readJSON(EDIT_KEY, null);
if (saved && Array.isArray(saved.slidesData) && saved.slidesData.length) slidesData = cleanSlides(saved.slidesData);
    } else {
document.body.classList.add('viewer-only');
    }
    setTheme(src.theme || DEFAULT_THEME, false);
    setBgAnimation(src.bgAnim || DEFAULT_ANIM, false);
    if (typeof src.opacity === 'number') setBgFxOpacity(src.opacity, false);
    if (typeof src.speed === 'number') setBgFxSpeed(src.speed, false);
    if (src.font) changeFont(src.font, false);
    if (src.colors) applyColors(src.colors);
    if (src.fx === false) { fxEnabled = true; toggleTextAnimations(true); }
    if (!EXPORTED && src.view === 'article' && !location.hash) viewMode = 'article';
    const lb = document.getElementById('lang-btn-text');
    if (lb) lb.textContent = currentLang === 'hi' ? 'English' : 'हिंदी';
}


function updateNestedField(slideIdx, path, value) {
    const parts = path.split('.');
    let target = slidesData[slideIdx];
    for (let i = 0; i < parts.length - 1; i++) {
        if (target[parts[i]] === undefined) return;
        target = target[parts[i]];
    }
    target[parts[parts.length - 1]] = value;
    saveStateToBrowser();
}

function editable(path) {
    if (!isEditMode) return '';
    return `contenteditable="true" data-field="${path}" ${vwOn('input', 'handleTextEdit', '$el')}`;
}

// Slide text is plain text but is drawn as HTML: never let typed or imported text add tags.
const plain = v => typeof v === 'string' ? v.replace(/</g, '&lt;').replace(/>/g, '&gt;') : v;
function cleanSlides(o) {
    if (Array.isArray(o)) return o.map(cleanSlides);
    if (o && typeof o === 'object') { const r = {}; for (const k of Object.keys(o)) if (k !== '__proto__' && k !== 'constructor' && k !== 'prototype') r[k] = cleanSlides(o[k]); return r; }
    return plain(o);
}

function handleTextEdit(el) {
    const path = el.getAttribute('data-field');
    if (!path) return;
    updateNestedField(currentSlide, path, plain(el.innerText));
}

function renderReplaceableImage(imgUrl, slideIdx, fieldPath, altText, extraClasses = "w-full h-full object-cover") {
    const btnLabel = currentLang === 'hi' ? 'फोटो बदलें' : 'Change Photo';
    const replaceBtn = IS_VIEWER_ONLY ? '' : `
            <button ${vwAct('openPhotoModal', slideIdx, fieldPath)} class="img-replace-btn editor-only" title="Replace this photo">
                <i class="fa-solid fa-camera"></i>
                <span>${btnLabel}</span>
            </button>`;
    /* a slide can show a live 3D scene in place of this photo (see "sim" in the topic JSON); the photo stays as the fallback */
    const live = window.VWW && VWW.simPic && !isEditMode && VWW.simPic(slidesData[slideIdx], fieldPath, `<img src="${esc(safeImg(imgUrl))}" alt="${esc(altText)}" class="${extraClasses}">`);
    if (live) return live;
    return `
        <div class="img-wrapper w-full h-full">
            <img src="${esc(safeImg(imgUrl))}" alt="${esc(altText)}" data-fallback="https://placehold.co/800x600/0369a1/ffffff?text=Vedika+Health+and+Wellness" class="${extraClasses}">
            ${replaceBtn}
        </div>
    `;
}

function getSmartIconClass(iconName = '') {
    if (iconName.includes('heart')) return 'sym-heartbeat';
    if (iconName.includes('leaf') || iconName.includes('seedling') || iconName.includes('wheat')) return 'sym-sway';
    if (iconName.includes('bolt') || iconName.includes('fire') || iconName.includes('dumbbell') || iconName.includes('walking')) return 'sym-energy';
    if (iconName.includes('trophy') || iconName.includes('sparkles') || iconName.includes('smile')) return 'sym-shine';
    if (iconName.includes('shield') || iconName.includes('ban') || iconName.includes('triangle')) return 'sym-pulse-soft';
    return 'sym-float';
}

function renderLoopingCrossSVG() {
    return `
        <svg class="w-7 h-7 shrink-0 svg-cross-loop" viewBox="0 0 36 36" fill="none" aria-hidden="true">
            <circle class="cross-circle" cx="18" cy="18" r="16" fill="#EF4444"/>
            <path class="cross-line-1" d="M12 12L24 24" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round"/>
            <path class="cross-line-2" d="M24 12L12 24" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round"/>
        </svg>
    `;
}

function renderLoopingTickSVG() {
    return `
        <svg class="w-7 h-7 shrink-0 svg-tick-loop" viewBox="0 0 36 36" fill="none" aria-hidden="true">
            <circle class="tick-circle" cx="18" cy="18" r="16" fill="#10B981"/>
            <path class="tick-path" d="M10.5 18.5L15.8 23.6L26 12.8" stroke="#FFFFFF" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
    `;
}

// =========================================================
// INTERACTIVE FOODS CONTROLS
// =========================================================
let foodUnitMode = 'serving';     // 'serving' | '100g'
let foodCategoryFilter = 'all';   // 'all' | 'veg' | 'nonveg'
let selectedFoodId = null;
const currentFoods = () => {
    const s = slidesData[currentSlide];
    return (s && s.foods) || [];
};

function setFoodUnitMode(mode) {
    foodUnitMode = mode;
    renderSlide();
}

function setFoodCategory(cat) {
    foodCategoryFilter = cat;
    const visible = currentFoods().filter(f => cat === 'all' || f.category === cat);
    if (!visible.some(f => f.id === selectedFoodId) && visible.length > 0) {
        selectedFoodId = visible[0].id;
    }
    renderSlide();
}

function selectFoodItem(id) {
    selectedFoodId = id;
    renderSlide();
}

function buildSlideHTML(slide) {
    const arrangement = slide.arrangement || 'default';
    let html = '';
    const reorderControls = isEditMode ? `
        <div class="flex gap-1 mt-1.5 justify-end opacity-80">
            <button ${vwAct('moveElement', '$el', -1)} class="px-2 py-0.5 text-xs bg-gray-200 hover:bg-gray-300 text-gray-800 rounded">↑</button>
            <button ${vwAct('moveElement', '$el', 1)} class="px-2 py-0.5 text-xs bg-gray-200 hover:bg-gray-300 text-gray-800 rounded">↓</button>
        </div>
    ` : '';

    // 1. FRONT BRANDING
    if (slide.type === 'front-branding') {
        const leftOrder = arrangement === 'reversed' ? 'lg:order-3' : 'lg:order-1';
        const rightOrder = arrangement === 'reversed' ? 'lg:order-1' : 'lg:order-3';

        html = `
            <div class="text-center space-y-3.5">
                <p ${editable(`topTagline.${currentLang}`)} class="text-xs sm:text-sm lg:text-base font-bold tracking-widest uppercase muted-text anim-item">${slide.topTagline[currentLang]}</p>

                <div class="inline-flex flex-wrap items-center justify-center gap-3 px-6 py-2.5 rounded-full primary-bg text-white shadow-md anim-item anim-delay-1 anim-badge-glow">
                    <span ${editable('brandName')} class="font-extrabold text-base sm:text-xl tracking-wide">
                        <i class="fa-solid fa-leaf mr-1.5 text-amber-300 sym-sway"></i>${slide.brandName}
                    </span>
                    <span class="opacity-50">|</span>
                    <a href="https://vedikawellness.com/" target="_blank" rel="noopener noreferrer" data-edit-guard class="text-xs sm:text-base font-semibold hover:underline flex items-center gap-1.5 text-white">
                        <i class="fa-solid fa-globe text-amber-200"></i>
                        <span ${editable('website')}>${slide.website}</span>
                    </a>
                    <span class="opacity-50">|</span>
                    <a href="https://wa.me/918193989452" target="_blank" rel="noopener noreferrer" data-edit-guard class="text-xs sm:text-base font-bold hover:underline flex items-center gap-1.5 text-white bg-black/25 px-3 py-0.5 rounded-full">
                        <i class="fa-brands fa-whatsapp text-lime-300 text-lg sym-pulse-soft"></i>
                        <span ${editable('phone')}>${slide.phone}</span>
                    </a>
                </div>

                <div class="py-0.5 anim-item anim-delay-2">
                    <h2 class="text-3xl sm:text-5xl lg:text-6xl font-extrabold leading-tight">
                        <span ${editable(`mainHeadline.${currentLang}`)} class="anim-text-shimmer">${slide.mainHeadline[currentLang]}</span>
                        <span ${editable(`subHeadline.${currentLang}`)} class="secondary-text italic font-serif">${slide.subHeadline[currentLang]}</span>
                    </h2>
                    <p ${editable(`subCaption.${currentLang}`)} class="text-sm sm:text-base lg:text-lg font-bold muted-text mt-1">${slide.subCaption[currentLang]}</p>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center pt-1 anim-item anim-delay-3">
                    <div class="lg:col-span-4 grid grid-cols-2 gap-3 reorder-group ${leftOrder}">
                        ${slide.pillars.slice(0, 4).map((p, idx) => `
                            <div class="p-3.5 rounded-2xl accent-box border border-gray-300/60 flex flex-col items-center text-center shadow-sm reorder-item">
                                <div class="w-11 h-11 rounded-full ${p.color} flex items-center justify-center text-lg mb-1.5 shadow-inner ${getSmartIconClass(p.icon)}">
                                    <i class="fa-solid ${p.icon}"></i>
                                </div>
                                <span ${editable(`pillars.${idx}.label.${currentLang}`)} class="text-xs sm:text-sm lg:text-[15px] font-bold leading-snug contrast-card-title">${p.label[currentLang]}</span>
                                ${reorderControls}
                            </div>
                        `).join('')}
                    </div>

                    <div class="lg:col-span-4 lg:order-2">
                        <div class="rounded-3xl overflow-hidden shadow-xl border-4 border-white aspect-[4/3]">
                            ${renderReplaceableImage(slide.image, currentSlide, 'image', 'Healthy Protein Meal')}
                        </div>
                    </div>

                    <div class="lg:col-span-4 grid grid-cols-2 gap-3 reorder-group ${rightOrder}">
                        ${slide.pillars.slice(4, 8).map((p, idx) => `
                            <div class="p-3.5 rounded-2xl accent-box border border-gray-300/60 flex flex-col items-center text-center shadow-sm reorder-item">
                                <div class="w-11 h-11 rounded-full ${p.color} flex items-center justify-center text-lg mb-1.5 shadow-inner ${getSmartIconClass(p.icon)}">
                                    <i class="fa-solid ${p.icon}"></i>
                                </div>
                                <span ${editable(`pillars.${idx + 4}.label.${currentLang}`)} class="text-xs sm:text-sm lg:text-[15px] font-bold leading-snug contrast-card-title">${p.label[currentLang]}</span>
                                ${reorderControls}
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    }

    // 2. COACH RESULTS
    else if (slide.type === 'coach-results') {
        const bioOrder = arrangement === 'reversed' ? 'lg:order-2' : 'lg:order-1';
        const picOrder = arrangement === 'reversed' ? 'lg:order-1' : 'lg:order-2';

        html = `
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div class="lg:col-span-5 space-y-4 anim-item ${bioOrder}">
                    <span ${editable(`heading.${currentLang}`)} class="inline-block text-xl sm:text-2xl lg:text-3xl font-extrabold secondary-text">${slide.heading[currentLang]}</span>
                    <h2 ${editable('coachName')} class="text-4xl sm:text-5xl lg:text-6xl font-black anim-text-shimmer leading-tight">${slide.coachName}</h2>
                    <ul class="space-y-1.5 text-base sm:text-lg lg:text-xl font-bold italic muted-text border-l-4 border-sky-600 pl-4">
                        ${slide.credentials.map((cred, idx) => `<li ${editable(`credentials.${idx}`)}>${cred}</li>`).join('')}
                    </ul>
                    <div class="p-5 rounded-2xl accent-box border border-gray-300/70 shadow-sm anim-badge-glow">
                        <div class="flex items-center gap-2 primary-text font-extrabold text-base sm:text-lg mb-1.5">
                            <i class="fa-solid fa-trophy text-amber-500 sym-shine"></i>
                            <span>108 kg ➔ 84 kg (-24 kg Transformation)</span>
                        </div>
                        <p ${editable(`story.${currentLang}`)} class="text-sm sm:text-base lg:text-lg muted-text leading-relaxed font-medium">${slide.story[currentLang]}</p>
                    </div>
                </div>
                <div class="lg:col-span-7 grid grid-cols-2 gap-4 anim-item anim-delay-2 ${picOrder}">
                    <div class="rounded-3xl overflow-hidden shadow-xl border-4 border-white relative aspect-[3/4] max-h-[410px] w-full bg-sky-100">
                        ${renderReplaceableImage(slide.beforeImg, currentSlide, 'beforeImg', 'Before', 'w-full h-full object-cover object-top')}
                        <div class="absolute bottom-3 left-3 bg-black/80 text-white px-4 py-1.5 rounded-xl font-extrabold text-sm sm:text-base shadow">
                            <span ${editable('beforeLabel')}>${slide.beforeLabel}</span>
                        </div>
                    </div>
                    <div class="rounded-3xl overflow-hidden shadow-xl border-4 border-emerald-400 relative aspect-[3/4] max-h-[410px] w-full bg-emerald-100">
                        ${renderReplaceableImage(slide.afterImg, currentSlide, 'afterImg', 'After', 'w-full h-full object-cover object-top')}
                        <div class="absolute bottom-3 right-3 bg-emerald-700 text-white px-4 py-1.5 rounded-xl font-extrabold text-sm sm:text-base shadow">
                            <span ${editable('afterLabel')}>${slide.afterLabel}</span>
                        </div>
                    </div>
                </div>
            </div>
            <div class="mt-4 pt-3 border-t border-gray-200/60 text-center">
                <p ${editable(`disclaimerNote.${currentLang}`)} class="text-xs sm:text-sm lg:text-base font-bold text-amber-900 bg-amber-100 inline-block px-5 py-1.5 rounded-full border border-amber-300">${slide.disclaimerNote[currentLang]}</p>
            </div>
        `;
    }

    // 3. DISCLAIMER
    else if (slide.type === 'disclaimer') {
        html = `
            <div class="max-w-6xl mx-auto w-full">
                <div class="text-center mb-5 anim-item">
                    <div class="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center text-3xl mx-auto mb-2 shadow-sm sym-pulse-soft">
                        <i class="fa-solid fa-triangle-exclamation"></i>
                    </div>
                    <h2 ${editable(`title.${currentLang}`)} class="text-3xl sm:text-4xl lg:text-5xl font-extrabold anim-text-shimmer mb-1">${slide.title[currentLang]}</h2>
                    <p ${editable(`subtitle.${currentLang}`)} class="text-base sm:text-lg lg:text-xl muted-text font-medium">${slide.subtitle[currentLang]}</p>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-5 reorder-group anim-item anim-delay-2">
                    ${slide.points.map((pt, idx) => `
                        <div class="p-5 sm:p-6 rounded-2xl accent-box border-l-4 border-amber-500 shadow-md flex items-start gap-4 reorder-item">
                            <div class="w-12 h-12 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0 text-xl shadow ${getSmartIconClass(pt.icon)}">
                                <i class="fa-solid ${pt.icon}"></i>
                            </div>
                            <div>
                                <h3 ${editable(`points.${idx}.title.${currentLang}`)} class="font-extrabold text-lg lg:text-xl mb-1 contrast-card-title">${pt.title[currentLang]}</h3>
                                <p ${editable(`points.${idx}.desc.${currentLang}`)} class="text-sm sm:text-base lg:text-lg muted-text leading-relaxed">${pt.desc[currentLang]}</p>
                                ${reorderControls}
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    // 4. HERO SLIDE
    else if (slide.type === 'hero') {
        const textOrder = arrangement === 'reversed' ? 'lg:order-2' : 'lg:order-1';
        const imgOrder = arrangement === 'reversed' ? 'lg:order-1' : 'lg:order-2';

        html = `
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
                <div class="lg:col-span-6 space-y-5 anim-item ${textOrder}">
                    <h2 ${editable(`title.${currentLang}`)} class="text-3xl sm:text-5xl lg:text-[52px] font-extrabold leading-tight anim-text-shimmer">${slide.title[currentLang]}</h2>
                    <p ${editable(`subtitle.${currentLang}`)} class="text-base sm:text-xl lg:text-2xl muted-text leading-relaxed font-semibold">${slide.subtitle[currentLang]}</p>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1 reorder-group">
                        ${slide.cards.map((c, idx) => `
                            <div class="p-4 sm:p-5 rounded-2xl accent-box border border-gray-300/60 shadow-sm reorder-item">
                                <i class="fa-solid ${c.icon} text-2xl sm:text-3xl secondary-text mb-2 ${getSmartIconClass(c.icon)}"></i>
                                <h4 ${editable(`cards.${idx}.title.${currentLang}`)} class="font-extrabold text-base lg:text-lg mb-1 contrast-card-title">${c.title[currentLang]}</h4>
                                <p ${editable(`cards.${idx}.desc.${currentLang}`)} class="text-xs sm:text-sm lg:text-base muted-text font-medium">${c.desc[currentLang]}</p>
                                ${reorderControls}
                            </div>
                        `).join('')}
                    </div>
                </div>
                <div class="lg:col-span-6 anim-item anim-delay-2 ${imgOrder}">
                    <div class="rounded-3xl overflow-hidden shadow-xl border-4 border-white/80 aspect-[16/10] max-h-[430px] w-full">
                        ${renderReplaceableImage(slide.image, currentSlide, 'image', 'Protein Nutrition')}
                    </div>
                </div>
            </div>
        `;
    }

    // 5. PROTEIN HIERARCHY (AMINO ACIDS -> PEPTIDES -> PROTEINS)
    else if (slide.type === 'protein-hierarchy') {
        html = `
            <div class="text-center max-w-5xl mx-auto mb-5 anim-item">
                <h2 ${editable(`title.${currentLang}`)} class="text-2xl sm:text-4xl lg:text-5xl font-extrabold anim-text-shimmer mb-1.5">${slide.title[currentLang]}</h2>
                <p ${editable(`subtitle.${currentLang}`)} class="text-sm sm:text-lg lg:text-xl muted-text font-semibold">${slide.subtitle[currentLang]}</p>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch reorder-group anim-item anim-delay-2">
                ${slide.stages.map((st, idx) => {
                    const svgVisual = idx === 0
                        ? `<svg class="w-full h-24" viewBox="0 0 220 70" fill="none">
                                <circle cx="45" cy="35" r="17" fill="#0284c7"/><text x="45" y="40" text-anchor="middle" fill="#fff" font-size="12" font-weight="bold">AA</text>
                                <circle cx="110" cy="24" r="17" fill="#0d9488"/><text x="110" y="29" text-anchor="middle" fill="#fff" font-size="12" font-weight="bold">AA</text>
                                <circle cx="175" cy="40" r="17" fill="#d97706"/><text x="175" y="45" text-anchor="middle" fill="#fff" font-size="12" font-weight="bold">AA</text>
                           </svg>`
                        : idx === 1
                        ? `<svg class="w-full h-24" viewBox="0 0 220 70" fill="none">
                                <line x1="35" y1="35" x2="185" y2="35" stroke="#475569" stroke-width="4" stroke-dasharray="4 2"/>
                                <circle cx="35" cy="35" r="14" fill="#0284c7"/>
                                <circle cx="72" cy="35" r="14" fill="#0d9488"/>
                                <circle cx="110" cy="35" r="14" fill="#d97706"/>
                                <circle cx="148" cy="35" r="14" fill="#7c3aed"/>
                                <circle cx="185" cy="35" r="14" fill="#db2777"/>
                           </svg>`
                        : `<svg class="w-full h-24" viewBox="0 0 220 70" fill="none">
                                <path d="M25 48 C 45 10, 75 65, 105 22 C 135 -8, 155 68, 195 28" stroke="#0369a1" stroke-width="8" stroke-linecap="round" fill="none"/>
                                <path d="M35 28 C 65 65, 110 8, 145 50 C 168 65, 185 18, 200 35" stroke="#0d9488" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.9"/>
                                <circle cx="105" cy="22" r="8" fill="#d97706"/>
                                <circle cx="145" cy="50" r="8" fill="#db2777"/>
                           </svg>`;
                    return `
                        <div class="p-5 sm:p-6 rounded-3xl accent-box border-2 border-gray-300/70 shadow-md flex flex-col justify-between reorder-item relative">
                            <div>
                                <div class="flex items-center justify-between mb-2.5">
                                    <span class="px-3 py-1 rounded-full primary-bg text-white text-xs sm:text-sm font-extrabold">${st.step} • ${st.badge[currentLang]}</span>
                                    ${idx < 2 ? '<i class="fa-solid fa-arrow-right secondary-text text-xl hidden md:inline"></i>' : '<i class="fa-solid fa-check-double text-emerald-600 text-xl"></i>'}
                                </div>
                                <div class="bg-white/95 light-surface rounded-2xl p-2 mb-3.5 border border-gray-200/80">
                                    <div class="sim3 sim-mol" data-sim="mol" data-p='{"k":${Math.min(idx, 2)}}'>${svgVisual}</div>
                                </div>
                                <h3 ${editable(`stages.${idx}.title.${currentLang}`)} class="font-extrabold text-lg sm:text-xl lg:text-2xl primary-text mb-2">${st.title[currentLang]}</h3>
                                <p ${editable(`stages.${idx}.desc.${currentLang}`)} class="text-sm sm:text-base lg:text-[17px] muted-text leading-relaxed mb-3.5 font-medium">${st.desc[currentLang]}</p>
                            </div>
                            <div class="p-3 rounded-xl bg-white/90 light-surface border border-gray-300/70 text-xs sm:text-sm lg:text-base font-bold secondary-text">
                                <i class="fa-solid fa-wand-magic-sparkles mr-1.5"></i>
                                <span ${editable(`stages.${idx}.example.${currentLang}`)}>${st.example[currentLang]}</span>
                            </div>
                            ${reorderControls}
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }

    // 6. ESSENTIAL VS NON-ESSENTIAL AMINO ACIDS (WITH ALL 20 NAMES)
    else if (slide.type === 'amino-acids') {
        html = `
            <div class="text-center max-w-5xl mx-auto mb-3.5 anim-item">
                <h2 ${editable(`title.${currentLang}`)} class="text-2xl sm:text-4xl lg:text-[42px] font-extrabold anim-text-shimmer mb-1">${slide.title[currentLang]}</h2>
                <p ${editable(`subtitle.${currentLang}`)} class="text-sm sm:text-base lg:text-lg muted-text font-semibold">${slide.subtitle[currentLang]}</p>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 anim-item anim-delay-2">
                <!-- 9 Essential Amino Acids -->
                <div class="p-4 sm:p-5 rounded-3xl bg-emerald-50 light-surface border-2 border-emerald-500/80 shadow-md">
                    <div class="flex items-center justify-between mb-3">
                        <h3 ${editable(`essentialTitle.${currentLang}`)} class="font-extrabold text-base sm:text-lg lg:text-xl text-emerald-950 hi-emerald flex items-center gap-2.5">
                            <span class="w-9 h-9 rounded-xl bg-emerald-700 text-white flex items-center justify-center text-base font-black">9</span>
                            <span>${slide.essentialTitle[currentLang]}</span>
                        </h3>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        ${slide.essentialList.map((aa, idx) => `
                            <div class="p-2.5 sm:p-3 rounded-xl bg-white light-surface border border-emerald-300 shadow-sm flex flex-col justify-between">
                                <span class="text-xs sm:text-sm lg:text-[15px] font-extrabold text-emerald-950 hi-emerald leading-snug">${idx + 1}. ${aa.name}</span>
                                <span class="mt-1.5 inline-block w-fit px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${aa.tag.includes('BCAA') ? 'bg-amber-600 text-white' : 'bg-emerald-700 text-white'}">${aa.tag}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <!-- 11 Non-Essential Amino Acids -->
                <div class="p-4 sm:p-5 rounded-3xl bg-sky-50 light-surface border-2 border-sky-400/90 shadow-md">
                    <div class="flex items-center justify-between mb-3">
                        <h3 ${editable(`nonEssentialTitle.${currentLang}`)} class="font-extrabold text-base sm:text-lg lg:text-xl text-sky-950 hi-sky flex items-center gap-2.5">
                            <span class="w-9 h-9 rounded-xl bg-sky-700 text-white flex items-center justify-center text-base font-black">11</span>
                            <span>${slide.nonEssentialTitle[currentLang]}</span>
                        </h3>
                    </div>
                    <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        ${slide.nonEssentialList.map((aa, idx) => `
                            <div class="p-2.5 rounded-xl bg-white light-surface border ${aa.cond ? 'border-purple-400' : 'border-sky-300'} shadow-sm">
                                <span class="text-xs sm:text-sm lg:text-[14px] font-extrabold block leading-snug text-slate-900">${idx + 1}. ${aa.name}</span>
                                ${aa.cond ? `<span class="text-[11px] font-extrabold text-purple-800 hi-purple">Conditional*</span>` : `<span class="text-[11px] font-semibold muted-text">Body-made</span>`}
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>

            <div class="mt-3.5 p-3.5 rounded-2xl primary-bg text-white text-xs sm:text-sm lg:text-base font-bold text-center shadow anim-item anim-delay-3">
                <i class="fa-solid fa-lightbulb text-amber-300 mr-1.5"></i>
                <span ${editable(`bottomTip.${currentLang}`)}>${slide.bottomTip[currentLang]}</span>
            </div>
        `;
    }

    // 7. FUNCTIONS GRID (6 CARDS)
    else if (slide.type === 'functions-grid') {
        html = `
            <div class="mb-5 ${arrangement === 'centered' ? 'text-center' : ''} anim-item">
                <h2 ${editable(`title.${currentLang}`)} class="text-2xl sm:text-4xl lg:text-5xl font-extrabold anim-text-shimmer mb-1.5">${slide.title[currentLang]}</h2>
                <p ${editable(`subtitle.${currentLang}`)} class="text-sm sm:text-lg lg:text-xl muted-text font-semibold">${slide.subtitle[currentLang]}</p>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 reorder-group anim-item anim-delay-2">
                ${slide.items.map((item, idx) => `
                    <div class="p-5 rounded-2xl accent-box border border-gray-300/70 shadow-sm hover:shadow-md transition flex items-start gap-4 reorder-item">
                        <div class="w-14 h-14 rounded-2xl ${item.color} flex items-center justify-center text-2xl shrink-0 shadow-sm ${getSmartIconClass(item.icon)}">
                            <i class="fa-solid ${item.icon}"></i>
                        </div>
                        <div class="flex-grow">
                            <h3 ${editable(`items.${idx}.title.${currentLang}`)} class="font-extrabold text-base sm:text-lg lg:text-xl mb-1 contrast-card-title">${item.title[currentLang]}</h3>
                            <p ${editable(`items.${idx}.desc.${currentLang}`)} class="text-sm sm:text-base lg:text-[16px] muted-text leading-relaxed font-medium">${item.desc[currentLang]}</p>
                            ${reorderControls}
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    // 8. TRENDING PROTEINS IN MEDIA (WITH PHOTOS)
    else if (slide.type === 'trending-proteins') {
        html = `
            <div class="mb-3.5 ${arrangement === 'centered' ? 'text-center' : ''} anim-item">
                <h2 ${editable(`title.${currentLang}`)} class="text-2xl sm:text-4xl lg:text-[42px] font-extrabold anim-text-shimmer mb-1">${slide.title[currentLang]}</h2>
                <p ${editable(`subtitle.${currentLang}`)} class="text-sm sm:text-base lg:text-lg muted-text font-semibold">${slide.subtitle[currentLang]}</p>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 reorder-group anim-item anim-delay-2">
                ${slide.proteins.map((p, idx) => `
                    <div class="rounded-2xl accent-box border border-gray-300/70 shadow-sm hover:shadow-md transition overflow-hidden flex flex-col justify-between reorder-item">
                        <div class="h-28 sm:h-32 w-full relative">
                            ${renderReplaceableImage(p.image || '/img/photos/1546069901-ba9599a7e63c-500.webp', currentSlide, `proteins.${idx}.image`, p.name[currentLang])}
                            <span class="absolute bottom-2 left-2 px-3 py-0.5 rounded-full text-xs font-extrabold shadow ${p.badgeColor}">${p.badge[currentLang]}</span>
                            <span class="absolute top-2 left-2 w-8 h-8 rounded-full bg-white/90 text-gray-900 flex items-center justify-center shadow text-sm">
                                <i class="fa-solid ${p.icon} primary-text"></i>
                            </span>
                        </div>
                        <div class="p-3.5 flex-grow flex flex-col justify-between">
                            <div>
                                <h3 ${editable(`proteins.${idx}.name.${currentLang}`)} class="font-extrabold text-base sm:text-lg lg:text-xl mb-0.5 contrast-card-title">${p.name[currentLang]}</h3>
                                <p ${editable(`proteins.${idx}.source.${currentLang}`)} class="text-xs sm:text-sm font-extrabold secondary-text mb-1">${p.source[currentLang]}</p>
                                <p ${editable(`proteins.${idx}.desc.${currentLang}`)} class="text-xs sm:text-sm lg:text-[15px] muted-text leading-snug font-medium">${p.desc[currentLang]}</p>
                            </div>
                            ${reorderControls}
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    // 9-13. DEDICATED PROTEIN DEEP-DIVE SLIDES (WHEY, CASEIN, COLLAGEN, GLUTEN, PLANT + AMINO ACID BREAKDOWN)
    else if (slide.type === 'protein-deepdive') {
        const imgOrder = arrangement === 'reversed' ? 'lg:order-2' : 'lg:order-1';
        const infoOrder = arrangement === 'reversed' ? 'lg:order-1' : 'lg:order-2';
        const themeMap = {
            sky: { pill: 'bg-sky-700 text-white', border: 'border-sky-500', meta: 'bg-sky-700 text-white', bar: 'bg-sky-700 text-white', aminoBg: 'bg-sky-50 border-sky-400', chip: 'bg-sky-700 text-white' },
            indigo: { pill: 'bg-indigo-700 text-white', border: 'border-indigo-500', meta: 'bg-indigo-700 text-white', bar: 'bg-indigo-700 text-white', aminoBg: 'bg-indigo-50 border-indigo-400', chip: 'bg-indigo-700 text-white' },
            pink: { pill: 'bg-pink-700 text-white', border: 'border-pink-500', meta: 'bg-pink-700 text-white', bar: 'bg-pink-700 text-white', aminoBg: 'bg-pink-50 border-pink-400', chip: 'bg-pink-700 text-white' },
            amber: { pill: 'bg-amber-700 text-white', border: 'border-amber-500', meta: 'bg-amber-700 text-white', bar: 'bg-amber-700 text-white', aminoBg: 'bg-amber-50 border-amber-400', chip: 'bg-amber-700 text-white' },
            emerald: { pill: 'bg-emerald-700 text-white', border: 'border-emerald-500', meta: 'bg-emerald-700 text-white', bar: 'bg-emerald-700 text-white', aminoBg: 'bg-emerald-50 border-emerald-400', chip: 'bg-emerald-700 text-white' }
        };
        const accent = themeMap[slide.accentTheme] || themeMap.sky;
        const ap = slide.aminoProfile;

        html = `
            <div class="mb-3 anim-item">
                <div class="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs sm:text-sm font-extrabold mb-1.5 shadow-sm ${accent.pill}">
                    <i class="fa-solid ${slide.icon}"></i>
                    <span ${editable(`badge.${currentLang}`)}>${slide.badge[currentLang]}</span>
                </div>
                <h2 ${editable(`title.${currentLang}`)} class="text-2xl sm:text-4xl lg:text-[42px] font-extrabold anim-text-shimmer leading-tight">${slide.title[currentLang]}</h2>
                <p ${editable(`subtitle.${currentLang}`)} class="text-sm sm:text-base lg:text-lg muted-text font-semibold mt-0.5">${slide.subtitle[currentLang]}</p>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch mb-3">
                <div class="lg:col-span-4 anim-item anim-delay-1 flex flex-col gap-3 ${imgOrder}">
                    <div class="rounded-3xl overflow-hidden shadow-lg border-4 border-white/80 aspect-[16/10] lg:aspect-[4/3] max-h-[240px] w-full">
                        ${renderReplaceableImage(slide.image, currentSlide, 'image', slide.title[currentLang])}
                    </div>
                    ${ap ? `
                        <div class="p-3.5 rounded-2xl border-2 ${accent.aminoBg} light-surface shadow-sm flex-grow">
                            <div class="text-xs sm:text-sm font-extrabold uppercase tracking-wide mb-2 flex items-center gap-1.5 contrast-card-title">
                                <i class="fa-solid fa-dna primary-text"></i>
                                <span ${editable(`aminoProfile.title.${currentLang}`)}>${ap.title[currentLang]}</span>
                            </div>
                            <div class="flex flex-wrap gap-1.5 mb-2">
                                ${ap.acids.map((a, aIdx) => `
                                    <span ${editable(`aminoProfile.acids.${aIdx}`)} class="px-2.5 py-1 rounded-lg text-xs sm:text-[13px] font-extrabold shadow-sm ${accent.chip}">${a}</span>
                                `).join('')}
                            </div>
                            <p ${editable(`aminoProfile.note.${currentLang}`)} class="text-xs sm:text-sm font-bold leading-snug muted-text">${ap.note[currentLang]}</p>
                        </div>
                    ` : ''}
                </div>

                <div class="lg:col-span-8 flex flex-col justify-between gap-3 anim-item anim-delay-2 ${infoOrder}">
                    <div>
                        <div ${editable(`variantsTitle.${currentLang}`)} class="text-xs sm:text-sm font-extrabold uppercase tracking-wider muted-text mb-2">${slide.variantsTitle[currentLang]}</div>
                        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 reorder-group">
                            ${slide.variants.map((v, idx) => `
                                <div class="p-4 rounded-2xl accent-box border-t-4 ${accent.border} shadow-md flex flex-col justify-between reorder-item">
                                    <div>
                                        <span class="inline-block px-2.5 py-0.5 rounded-full text-xs font-extrabold mb-2 ${accent.meta}">${v.meta}</span>
                                        <h3 ${editable(`variants.${idx}.name.${currentLang}`)} class="font-extrabold text-base lg:text-lg mb-1.5 contrast-card-title">${v.name[currentLang]}</h3>
                                        <p ${editable(`variants.${idx}.desc.${currentLang}`)} class="text-xs sm:text-sm lg:text-[15px] muted-text leading-relaxed font-medium">${v.desc[currentLang]}</p>
                                    </div>
                                    ${reorderControls}
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <div class="p-3.5 sm:p-4 rounded-2xl ${accent.bar} text-sm sm:text-base lg:text-[17px] font-bold shadow-md flex items-center gap-3 anim-item anim-delay-3">
                        <i class="fa-solid fa-lightbulb text-amber-300 text-xl shrink-0"></i>
                        <span ${editable(`takeaway.${currentLang}`)}>${slide.takeaway[currentLang]}</span>
                    </div>
                </div>
            </div>
        `;
    }

    // 14. INTERACTIVE VEG / NON-VEG PROTEIN FOODS EXPLORER (Per 100g vs Per Serving + Side Photo & Nutrition Panel)
    else if (slide.type === 'interactive-foods') {
        const foods = slide.foods || [];
        const filteredFoods = foods.filter(f => foodCategoryFilter === 'all' || f.category === foodCategoryFilter);
        const activeFood = filteredFoods.find(f => f.id === selectedFoodId) || filteredFoods[0];
        const statDefs = slide.stats || [
            { key: 'protein', label: 'Protein', unit: 'g', color: 'sky' },
            { key: 'kcal', label: 'Kcal', unit: '', color: 'amber' },
            { key: 'carbs', label: 'Carbs', unit: 'g', color: 'emerald' },
            { key: 'fat', label: 'Fat', unit: 'g', color: 'rose' },
            { key: 'fibre', label: 'Fibre', unit: 'g', color: 'purple' }
        ];
        const STAT_COLORS = {
            sky: 'bg-sky-50 border-sky-300', amber: 'bg-amber-50 border-amber-300', emerald: 'bg-emerald-50 border-emerald-300',
            rose: 'bg-rose-50 border-rose-300', purple: 'bg-purple-50 border-purple-300', orange: 'bg-orange-50 border-orange-300', teal: 'bg-teal-50 border-teal-300'
        };
        const STAT_LABEL = {
            sky: 'text-sky-800 hi-sky', amber: 'text-amber-800 hi-amber', emerald: 'text-emerald-800 hi-emerald',
            rose: 'text-rose-800 hi-rose', purple: 'text-purple-800 hi-purple', orange: 'text-orange-800 hi-amber', teal: 'text-teal-800 hi-emerald'
        };
        const STAT_VALUE = {
            sky: 'text-sky-950 hi-sky', amber: 'text-amber-950 hi-amber', emerald: 'text-emerald-950 hi-emerald',
            rose: 'text-rose-950 hi-rose', purple: 'text-purple-950 hi-purple', orange: 'text-orange-950 hi-amber', teal: 'text-teal-950 hi-emerald'
        };
        const barKey = slide.barKey || 'protein';
        const barMax = foodUnitMode === '100g' ? ((slide.barMax && slide.barMax.per100g) || 52) : ((slide.barMax && slide.barMax.perServing) || 38);
        const statOf = f => foodUnitMode === '100g' ? f.per100g : f.perServing;
        const stats = statOf(activeFood);
        const showMacroBar = ['protein', 'carbs', 'fat'].every(k => typeof stats[k] === 'number') && !slide.noMacroBar;
        const totalMacroG = Math.max((stats.protein || 0) + (stats.carbs || 0) + (stats.fat || 0), 1);
        const pPct = Math.round(((stats.protein || 0) / totalMacroG) * 100);
        const cPct = Math.round(((stats.carbs || 0) / totalMacroG) * 100);
        const fPct = Math.max(0, 100 - pPct - cPct);
        const barDef = statDefs.find(s => s.key === barKey) || statDefs[0];
        const cols = statDefs.length >= 5 ? 'grid-cols-5' : (statDefs.length === 4 ? 'grid-cols-4' : 'grid-cols-3');
        const T = (hi, en) => currentLang === 'hi' ? hi : en;

        html = `
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-2.5 mb-3 anim-item">
                <div>
                    <h2 ${editable(`title.${currentLang}`)} class="text-2xl sm:text-3xl lg:text-4xl font-extrabold anim-text-shimmer leading-tight">${slide.title[currentLang]}</h2>
                    <p ${editable(`subtitle.${currentLang}`)} class="text-xs sm:text-sm lg:text-base muted-text font-semibold">${slide.subtitle[currentLang]}</p>
                </div>

                <div class="flex flex-wrap items-center gap-2 shrink-0">
                    <div class="inline-flex rounded-xl bg-gray-200 p-1 text-xs sm:text-sm font-bold">
                        <button data-action="setFoodCategory" data-arg="all" class="px-3 py-1 rounded-lg transition ${foodCategoryFilter === 'all' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-700 hover:text-gray-900'}">
                            ${T('सभी', 'All')} (${foods.length})
                        </button>
                        <button data-action="setFoodCategory" data-arg="veg" class="px-3 py-1 rounded-lg transition flex items-center gap-1.5 ${foodCategoryFilter === 'veg' ? 'bg-emerald-700 text-white shadow-sm' : 'text-emerald-900 hover:bg-emerald-100'}">
                            <span class="w-2.5 h-2.5 rounded-full ${foodCategoryFilter === 'veg' ? 'bg-white' : 'bg-emerald-600'}"></span>
                            ${T('शाकाहारी', 'Veg')}
                        </button>
                        <button data-action="setFoodCategory" data-arg="nonveg" class="px-3 py-1 rounded-lg transition flex items-center gap-1.5 ${foodCategoryFilter === 'nonveg' ? 'bg-rose-700 text-white shadow-sm' : 'text-rose-900 hover:bg-rose-100'}">
                            <span class="w-2.5 h-2.5 rounded-full ${foodCategoryFilter === 'nonveg' ? 'bg-white' : 'bg-rose-600'}"></span>
                            ${T('मांसाहारी', 'Non-Veg')}
                        </button>
                    </div>

                    <div class="inline-flex rounded-xl primary-bg p-1 text-xs sm:text-sm font-bold shadow-md">
                        <button data-action="setFoodUnitMode" data-arg="serving" class="px-3.5 py-1 rounded-lg transition ${foodUnitMode === 'serving' ? 'bg-white text-gray-900 shadow' : 'text-white hover:bg-white/10'}">
                            <i class="fa-solid fa-bowl-food mr-1"></i>${T('प्रति सर्विंग', 'Per Serving')}
                        </button>
                        <button data-action="setFoodUnitMode" data-arg="100g" class="px-3.5 py-1 rounded-lg transition ${foodUnitMode === '100g' ? 'bg-white text-gray-900 shadow' : 'text-white hover:bg-white/10'}">
                            <i class="fa-solid fa-scale-balanced mr-1"></i>${T('प्रति 100g', 'Per 100g')}
                        </button>
                    </div>
                </div>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <!-- Left: Clickable Food Cards -->
                <div class="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-2.5 lg:max-h-[420px] lg:overflow-y-auto pr-1">
                    ${filteredFoods.map(food => {
                        const fStats = statOf(food);
                        const isSelected = food.id === activeFood.id;
                        const barWidth = Math.max(3, Math.min(100, Math.round(((fStats[barKey] || 0) / barMax) * 100)));
                        return `
                            <button ${vwAct('selectFoodItem', String(food.id))} class="text-left p-3 rounded-2xl accent-box border-2 transition cursor-pointer ${isSelected ? 'food-card-active' : 'border-gray-300/70 hover:border-sky-500'}">
                                <div class="flex items-center justify-between mb-1.5">
                                    <div class="w-10 h-10 rounded-xl bg-gradient-to-br ${food.color} text-white flex items-center justify-center text-xl shadow-sm">
                                        ${food.emoji}
                                    </div>
                                    <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold ${food.category === 'veg' ? 'bg-emerald-700 text-white' : 'bg-rose-700 text-white'}">
                                        ${food.category === 'veg' ? 'VEG' : 'NON-VEG'}
                                    </span>
                                </div>
                                <div class="font-extrabold text-sm lg:text-[15px] leading-tight truncate contrast-card-title">${food.name[currentLang]}</div>
                                <div class="flex items-baseline justify-between mt-1">
                                    <span class="text-lg font-black primary-text">${fStats[barKey]}${barDef.unit}</span>
                                    <span class="text-xs muted-text font-bold">${fStats.kcal} kcal</span>
                                </div>
                                <div class="w-full h-2 bg-gray-200 rounded-full overflow-hidden mt-1.5">
                                    <div class="h-full bg-gradient-to-r ${food.color} rounded-full transition-all duration-300" style="width: ${barWidth}%"></div>
                                </div>
                            </button>
                        `;
                    }).join('')}
                </div>

                <!-- Right: Side Nutrition Breakdown Panel with Real Photo -->
                <div class="lg:col-span-5 p-4 rounded-3xl bg-white light-surface border-2 border-sky-400 shadow-xl space-y-3">
                    <div class="flex items-center gap-3.5 border-b border-gray-200 pb-3">
                        <div class="w-20 h-20 rounded-2xl overflow-hidden shadow-md shrink-0 relative border-2 border-white">
                            <img src="${esc(safeImg(activeFood.image))}" alt="${esc(activeFood.name[currentLang])}" data-fallback="${esc('https://placehold.co/200x200/0369a1/ffffff?text=' + encodeURIComponent(activeFood.emoji))}" class="w-full h-full object-cover">
                            <span class="absolute bottom-1 right-1 bg-white/90 rounded-md px-1 text-sm shadow">${activeFood.emoji}</span>
                        </div>
                        <div class="min-w-0">
                            <div class="flex items-center gap-1.5 flex-wrap">
                                <span class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${activeFood.category === 'veg' ? 'bg-emerald-700 text-white' : 'bg-rose-700 text-white'}">
                                    ${activeFood.category === 'veg' ? T('शाकाहारी', 'VEG') : T('मांसाहारी', 'NON-VEG')}
                                </span>
                                <span class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-sky-700 text-white">
                                    ${foodUnitMode === '100g' ? T('प्रति 100g', 'Per 100g') : T('प्रति सर्विंग', 'Per Serving')}
                                </span>
                            </div>
                            <h3 class="font-extrabold text-lg sm:text-xl leading-tight mt-1 contrast-card-title">${activeFood.name[currentLang]}</h3>
                            <p class="text-xs sm:text-sm muted-text font-bold">${foodUnitMode === '100g' ? T('मानक मात्रा: 100 ग्राम', 'Standard Weight: 100g') : activeFood.servingLabel[currentLang]}</p>
                        </div>
                    </div>

                    <div class="grid ${cols} gap-1.5 text-center">
                        ${statDefs.map(s => `
                            <div class="p-2 rounded-xl ${STAT_COLORS[s.color] || STAT_COLORS.sky} light-surface border">
                                <div class="text-[10px] sm:text-xs font-extrabold ${STAT_LABEL[s.color] || STAT_LABEL.sky} uppercase">${s.label}</div>
                                <div class="text-base sm:text-lg font-black ${STAT_VALUE[s.color] || STAT_VALUE.sky}">${stats[s.key]}${s.unit}</div>
                            </div>
                        `).join('')}
                    </div>

                    ${showMacroBar ? `
                    <div>
                        <div class="flex justify-between text-xs font-extrabold mb-1">
                            <span class="text-sky-800 hi-sky">Protein ${pPct}%</span>
                            <span class="text-emerald-800 hi-emerald">Carbs ${cPct}%</span>
                            <span class="text-rose-800 hi-rose">Fat ${fPct}%</span>
                        </div>
                        <div class="w-full h-3.5 rounded-full overflow-hidden flex bg-gray-200 shadow-inner">
                            <div class="bg-sky-600 h-full transition-all duration-300" style="width: ${pPct}%"></div>
                            <div class="bg-emerald-600 h-full transition-all duration-300" style="width: ${cPct}%"></div>
                            <div class="bg-rose-600 h-full transition-all duration-300" style="width: ${fPct}%"></div>
                        </div>
                    </div>` : ''}

                    <div class="p-3 rounded-2xl accent-box border border-gray-300/70">
                        <div class="text-xs font-extrabold uppercase tracking-wider primary-text mb-0.5">
                            <i class="fa-solid fa-capsules mr-1"></i>${T('मुख्य विटामिन और मिनरल्स', 'Key Vitamins & Minerals')}
                        </div>
                        <div class="text-sm sm:text-base font-bold contrast-card-title">${activeFood.micros[currentLang]}</div>
                    </div>

                    <div class="p-3 rounded-2xl bg-emerald-50 light-surface border-l-4 border-emerald-600 text-xs sm:text-sm font-bold text-emerald-950 hi-emerald">
                        <i class="fa-solid fa-star text-amber-500 mr-1.5"></i>${activeFood.tip[currentLang]}
                    </div>
                </div>
            </div>
        `;
    }

    // 10 & 14. SPLIT SLIDE (Muscle Building & Supplements)
    else if (slide.type === 'split') {
        const imgOrder = arrangement === 'reversed' ? 'lg:order-2' : 'lg:order-1';
        const listOrder = arrangement === 'reversed' ? 'lg:order-1' : 'lg:order-2';

        html = `
            <div class="mb-4 ${arrangement === 'centered' ? 'text-center' : ''} anim-item">
                <h2 ${editable(`title.${currentLang}`)} class="text-2xl sm:text-4xl lg:text-5xl font-extrabold anim-text-shimmer mb-1">${slide.title[currentLang]}</h2>
                <p ${editable(`subtitle.${currentLang}`)} class="text-sm sm:text-lg lg:text-xl muted-text font-semibold">${slide.subtitle[currentLang]}</p>
            </div>
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div class="lg:col-span-5 anim-item anim-delay-1 ${imgOrder}">
                    <div class="rounded-3xl overflow-hidden shadow-lg border-4 border-white/80 aspect-[4/3] max-h-[390px] w-full">
                        ${renderReplaceableImage(slide.image, currentSlide, 'image', 'Topic visual')}
                    </div>
                </div>
                <div class="lg:col-span-7 space-y-4 reorder-group anim-item anim-delay-2 ${listOrder}">
                    ${slide.points.map((p, idx) => `
                        <div class="flex items-start gap-4 p-4 sm:p-5 rounded-2xl accent-box border border-gray-300/70 shadow-sm reorder-item">
                            <div class="w-12 h-12 rounded-2xl primary-bg text-white flex items-center justify-center shrink-0 text-xl shadow-md ${getSmartIconClass(p.icon)}">
                                <i class="fa-solid ${p.icon}"></i>
                            </div>
                            <div class="flex-grow">
                                <h3 ${editable(`points.${idx}.heading.${currentLang}`)} class="font-extrabold text-lg sm:text-xl mb-1 contrast-card-title">${p.heading[currentLang]}</h3>
                                <p ${editable(`points.${idx}.text.${currentLang}`)} class="text-sm sm:text-base lg:text-[17px] muted-text leading-relaxed font-medium">${p.text[currentLang]}</p>
                                ${reorderControls}
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
            ${slide.takeaway ? `
            <div class="mt-4 p-3.5 sm:p-4 rounded-2xl primary-bg text-white text-sm sm:text-base lg:text-[17px] font-bold shadow-md flex items-center gap-3 anim-item anim-delay-3">
                <i class="fa-solid fa-lightbulb text-amber-300 text-xl shrink-0"></i>
                <span ${editable(`takeaway.${currentLang}`)}>${slide.takeaway[currentLang]}</span>
            </div>` : ''}
        `;
    }

    // 11. LIFE STAGES (OLD AGE & PREGNANCY WITH PHOTOS)
    else if (slide.type === 'life-stages') {
        html = `
            <div class="text-center max-w-5xl mx-auto mb-4 anim-item">
                <h2 ${editable(`title.${currentLang}`)} class="text-2xl sm:text-4xl lg:text-[42px] font-extrabold anim-text-shimmer mb-1">${slide.title[currentLang]}</h2>
                <p ${editable(`subtitle.${currentLang}`)} class="text-sm sm:text-base lg:text-lg muted-text font-semibold">${slide.subtitle[currentLang]}</p>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-5 anim-item anim-delay-2">
                <!-- Old Age Card -->
                <div class="rounded-3xl bg-sky-50 light-surface border-2 border-sky-400 shadow-lg overflow-hidden flex flex-col justify-between">
                    <div class="h-36 sm:h-40 w-full relative">
                        ${renderReplaceableImage(slide.leftCard.image || '/img/photos/1511632765486-a01980e01a18-700.webp', currentSlide, 'leftCard.image', 'Healthy Aging')}
                        <span ${editable(`leftCard.badge.${currentLang}`)} class="absolute bottom-2.5 left-3 px-3.5 py-1 rounded-full bg-sky-700 text-white text-xs sm:text-sm font-extrabold shadow">${slide.leftCard.badge[currentLang]}</span>
                    </div>
                    <div class="p-5 flex-grow">
                        <div class="flex items-center justify-between gap-2 mb-2">
                            <h3 ${editable(`leftCard.title.${currentLang}`)} class="text-xl lg:text-2xl font-extrabold text-sky-950 hi-sky">${slide.leftCard.title[currentLang]}</h3>
                            <i class="fa-solid ${slide.leftCard.icon} text-2xl text-sky-700 hi-sky sym-float"></i>
                        </div>
                        <div class="inline-block px-3.5 py-1 rounded-xl bg-sky-700 text-white text-xs sm:text-sm font-extrabold mb-3 shadow-sm">
                            <i class="fa-solid fa-bullseye mr-1.5"></i><span ${editable(`leftCard.target.${currentLang}`)}>${slide.leftCard.target[currentLang]}</span>
                        </div>
                        <ul class="space-y-2 text-sm sm:text-base lg:text-[16px] font-medium">
                            ${slide.leftCard.points.map((pt, idx) => `
                                <li class="flex items-start gap-2.5">
                                    <i class="fa-solid fa-circle-check text-sky-700 hi-sky mt-1 shrink-0"></i>
                                    <span ${editable(`leftCard.points.${idx}.${currentLang}`)}>${pt[currentLang]}</span>
                                </li>
                            `).join('')}
                        </ul>
                    </div>
                </div>

                <!-- Pregnancy Card -->
                <div class="rounded-3xl bg-rose-50 light-surface border-2 border-rose-400 shadow-lg overflow-hidden flex flex-col justify-between">
                    <div class="h-36 sm:h-40 w-full relative">
                        ${renderReplaceableImage(slide.rightCard.image || '/img/photos/1490645935967-10de6ba17061-700.webp', currentSlide, 'rightCard.image', 'Pregnancy Nutrition')}
                        <span ${editable(`rightCard.badge.${currentLang}`)} class="absolute bottom-2.5 left-3 px-3.5 py-1 rounded-full bg-rose-700 text-white text-xs sm:text-sm font-extrabold shadow">${slide.rightCard.badge[currentLang]}</span>
                    </div>
                    <div class="p-5 flex-grow">
                        <div class="flex items-center justify-between gap-2 mb-2">
                            <h3 ${editable(`rightCard.title.${currentLang}`)} class="text-xl lg:text-2xl font-extrabold text-rose-950 hi-rose">${slide.rightCard.title[currentLang]}</h3>
                            <i class="fa-solid ${slide.rightCard.icon} text-2xl text-rose-700 hi-rose sym-heartbeat"></i>
                        </div>
                        <div class="inline-block px-3.5 py-1 rounded-xl bg-rose-700 text-white text-xs sm:text-sm font-extrabold mb-3 shadow-sm">
                            <i class="fa-solid fa-bullseye mr-1.5"></i><span ${editable(`rightCard.target.${currentLang}`)}>${slide.rightCard.target[currentLang]}</span>
                        </div>
                        <ul class="space-y-2 text-sm sm:text-base lg:text-[16px] font-medium">
                            ${slide.rightCard.points.map((pt, idx) => `
                                <li class="flex items-start gap-2.5">
                                    <i class="fa-solid fa-circle-check text-rose-700 hi-rose mt-1 shrink-0"></i>
                                    <span ${editable(`rightCard.points.${idx}.${currentLang}`)}>${pt[currentLang]}</span>
                                </li>
                            `).join('')}
                        </ul>
                    </div>
                </div>
            </div>
        `;
    }

    // 12. DEFICIENCY SIGNS GRID
    else if (slide.type === 'deficiency-grid') {
        html = `
            <div class="mb-5 ${arrangement === 'centered' ? 'text-center' : ''} anim-item">
                <h2 ${editable(`title.${currentLang}`)} class="text-2xl sm:text-4xl lg:text-5xl font-extrabold anim-text-shimmer mb-1.5">${slide.title[currentLang]}</h2>
                <p ${editable(`subtitle.${currentLang}`)} class="text-sm sm:text-lg lg:text-xl muted-text font-semibold">${slide.subtitle[currentLang]}</p>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 reorder-group anim-item anim-delay-2">
                ${slide.signs.map((s, idx) => `
                    <div class="p-5 rounded-2xl accent-box border-l-4 border-rose-600 shadow-md flex items-start gap-4 reorder-item">
                        <div class="w-12 h-12 rounded-xl bg-rose-600 text-white flex items-center justify-center text-xl shrink-0 shadow ${getSmartIconClass(s.icon)}">
                            <i class="fa-solid ${s.icon}"></i>
                        </div>
                        <div>
                            <h3 ${editable(`signs.${idx}.title.${currentLang}`)} class="font-extrabold text-base sm:text-lg lg:text-xl mb-1 contrast-card-title">${s.title[currentLang]}</h3>
                            <p ${editable(`signs.${idx}.desc.${currentLang}`)} class="text-sm sm:text-base muted-text leading-relaxed font-medium">${s.desc[currentLang]}</p>
                            ${reorderControls}
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    // 13. WHY INDIAN DIETS ARE PROTEIN DEFICIENT (WITH THALI PHOTOS)
    else if (slide.type === 'indian-diet-gap') {
        html = `
            <div class="mb-4 anim-item">
                <h2 ${editable(`title.${currentLang}`)} class="text-2xl sm:text-4xl lg:text-[42px] font-extrabold anim-text-shimmer mb-1">${slide.title[currentLang]}</h2>
                <p ${editable(`subtitle.${currentLang}`)} class="text-sm sm:text-base lg:text-lg font-extrabold text-amber-800 hi-amber">${slide.subtitle[currentLang]}</p>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-4 anim-item anim-delay-1">
                ${slide.reasons.map((r, idx) => `
                    <div class="p-4 rounded-2xl accent-box border border-gray-300/70 shadow-sm flex items-start gap-3.5">
                        <div class="w-12 h-12 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0 text-lg shadow">
                            <i class="fa-solid ${r.icon}"></i>
                        </div>
                        <div>
                            <h3 ${editable(`reasons.${idx}.title.${currentLang}`)} class="font-extrabold text-base sm:text-lg mb-0.5 contrast-card-title">${r.title[currentLang]}</h3>
                            <p ${editable(`reasons.${idx}.desc.${currentLang}`)} class="text-sm sm:text-base muted-text leading-snug font-medium">${r.desc[currentLang]}</p>
                        </div>
                    </div>
                `).join('')}
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 anim-item anim-delay-2">
                <div class="p-3.5 rounded-2xl bg-red-50 light-surface border-2 border-red-400 flex items-center gap-3.5 shadow-sm">
                    <div class="w-16 h-16 rounded-xl overflow-hidden shrink-0 border-2 border-white shadow">
                        ${renderReplaceableImage(slide.thaliCompare.oldImg || '/img/photos/1589302168068-964664d93dc0-300.webp', currentSlide, 'thaliCompare.oldImg', 'Typical Thali')}
                    </div>
                    <div class="flex items-start gap-2.5">
                        ${renderLoopingCrossSVG()}
                        <div>
                            <div ${editable(`thaliCompare.oldTitle.${currentLang}`)} class="font-extrabold text-sm sm:text-base text-red-900 hi-red">${slide.thaliCompare.oldTitle[currentLang]}</div>
                            <div ${editable(`thaliCompare.oldItems.${currentLang}`)} class="text-xs sm:text-sm text-red-950 font-semibold mt-0.5">${slide.thaliCompare.oldItems[currentLang]}</div>
                        </div>
                    </div>
                </div>
                <div class="p-3.5 rounded-2xl bg-emerald-50 light-surface border-2 border-emerald-500 flex items-center gap-3.5 shadow-sm">
                    <div class="w-16 h-16 rounded-xl overflow-hidden shrink-0 border-2 border-white shadow">
                        ${renderReplaceableImage(slide.thaliCompare.newImg || '/img/photos/1546069901-ba9599a7e63c-300.webp', currentSlide, 'thaliCompare.newImg', 'Smart Protein Thali')}
                    </div>
                    <div class="flex items-start gap-2.5">
                        ${renderLoopingTickSVG()}
                        <div>
                            <div ${editable(`thaliCompare.newTitle.${currentLang}`)} class="font-extrabold text-sm sm:text-base text-emerald-900 hi-emerald">${slide.thaliCompare.newTitle[currentLang]}</div>
                            <div ${editable(`thaliCompare.newItems.${currentLang}`)} class="text-xs sm:text-sm text-emerald-950 font-semibold mt-0.5">${slide.thaliCompare.newItems[currentLang]}</div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // 15. PROTEIN MYTHS VS FACTS
    else if (slide.type === 'myths-facts') {
        html = `
            <div class="mb-3.5 anim-item">
                <h2 ${editable(`title.${currentLang}`)} class="text-2xl sm:text-4xl font-extrabold anim-text-shimmer mb-0.5">${slide.title[currentLang]}</h2>
                <p ${editable(`subtitle.${currentLang}`)} class="text-sm sm:text-base lg:text-lg muted-text font-semibold">${slide.subtitle[currentLang]}</p>
            </div>
            <div class="space-y-2.5 reorder-group anim-item anim-delay-2">
                ${slide.myths.map((m, idx) => `
                    <div class="grid grid-cols-1 md:grid-cols-11 gap-2.5 items-center p-2.5 rounded-2xl accent-box border border-gray-300/70 shadow-sm reorder-item">
                        <div class="md:col-span-5 flex items-center gap-3 bg-red-50 light-surface text-red-950 p-3 rounded-xl border border-red-300">
                            ${renderLoopingCrossSVG()}
                            <div>
                                <span class="text-[11px] font-extrabold uppercase text-red-700 hi-red block">${currentLang === 'hi' ? 'भ्रम (MYTH)' : 'MYTH'}</span>
                                <span ${editable(`myths.${idx}.myth.${currentLang}`)} class="font-extrabold text-sm sm:text-base">${m.myth[currentLang]}</span>
                            </div>
                        </div>
                        <div class="md:col-span-1 text-center secondary-text text-xl">
                            <i class="fa-solid fa-arrow-right-long hidden md:inline"></i>
                            <i class="fa-solid fa-arrow-down md:hidden"></i>
                        </div>
                        <div class="md:col-span-5 flex items-center gap-3 bg-emerald-50 light-surface text-emerald-950 p-3 rounded-xl border border-emerald-300">
                            ${renderLoopingTickSVG()}
                            <div>
                                <span class="text-[11px] font-extrabold uppercase text-emerald-700 hi-emerald block">${currentLang === 'hi' ? 'सच (FACT)' : 'FACT'}</span>
                                <span ${editable(`myths.${idx}.fact.${currentLang}`)} class="font-bold text-sm sm:text-base">${m.fact[currentLang]}</span>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    else if (slide.type === 'comparison-intro') {
        const leftOrd = arrangement === 'reversed' ? 'md:order-2' : 'md:order-1';
        const rightOrd = arrangement === 'reversed' ? 'md:order-1' : 'md:order-2';

        html = `
            <div class="text-center max-w-3xl mx-auto mb-5 anim-item">
                <h2 ${editable(`title.${currentLang}`)} class="text-2xl sm:text-4xl font-extrabold anim-text-shimmer mb-1">${slide.title[currentLang]}</h2>
                <p ${editable(`subtitle.${currentLang}`)} class="text-sm sm:text-base muted-text">${slide.subtitle[currentLang]}</p>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 reorder-group anim-item anim-delay-2">
                <div class="rounded-3xl bg-amber-50/90 border-2 border-amber-300 text-amber-950 shadow-lg overflow-hidden flex flex-col justify-between reorder-item ${leftOrd}">
                    <div class="h-48 sm:h-52 w-full">
                        ${renderReplaceableImage(slide.leftCard.image, currentSlide, 'leftCard.image', 'Option 1')}
                    </div>
                    <div class="p-5">
                        <div class="flex items-center justify-between mb-2">
                            <span ${editable(`leftCard.badge.${currentLang}`)} class="px-3 py-1 rounded-full bg-amber-200 text-amber-900 text-xs font-bold anim-badge-glow">${slide.leftCard.badge[currentLang]}</span>
                            <i class="fa-solid ${slide.leftCard.icon} text-xl text-amber-600 ${getSmartIconClass(slide.leftCard.icon)}"></i>
                        </div>
                        <h3 ${editable(`leftCard.title.${currentLang}`)} class="text-xl font-extrabold mb-1.5">${slide.leftCard.title[currentLang]}</h3>
                        <p ${editable(`leftCard.desc.${currentLang}`)} class="text-sm text-amber-900/80 leading-relaxed">${slide.leftCard.desc[currentLang]}</p>
                        ${reorderControls}
                    </div>
                </div>

                <div class="rounded-3xl bg-emerald-50/90 border-2 border-emerald-300 text-emerald-950 shadow-lg overflow-hidden flex flex-col justify-between reorder-item ${rightOrd}">
                    <div class="h-48 sm:h-52 w-full">
                        ${renderReplaceableImage(slide.rightCard.image, currentSlide, 'rightCard.image', 'Option 2')}
                    </div>
                    <div class="p-5">
                        <div class="flex items-center justify-between mb-2">
                            <span ${editable(`rightCard.badge.${currentLang}`)} class="px-3 py-1 rounded-full bg-emerald-200 text-emerald-900 text-xs font-bold anim-badge-glow">${slide.rightCard.badge[currentLang]}</span>
                            <i class="fa-solid ${slide.rightCard.icon} text-xl text-emerald-600 ${getSmartIconClass(slide.rightCard.icon)}"></i>
                        </div>
                        <h3 ${editable(`rightCard.title.${currentLang}`)} class="text-xl font-extrabold mb-1.5">${slide.rightCard.title[currentLang]}</h3>
                        <p ${editable(`rightCard.desc.${currentLang}`)} class="text-sm text-emerald-900/80 leading-relaxed">${slide.rightCard.desc[currentLang]}</p>
                        ${reorderControls}
                    </div>
                </div>
            </div>
        `;
    }

    // SLIDE TYPE: 6-PHOTO GALLERY GRID
    else if (slide.type === 'photo-grid') {
        const gridCols = arrangement === 'reversed' ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';
        html = `
            <div class="mb-4 ${arrangement === 'centered' ? 'text-center' : ''} anim-item">
                <h2 ${editable(`title.${currentLang}`)} class="text-2xl sm:text-3xl md:text-4xl font-extrabold anim-text-shimmer mb-1">${slide.title[currentLang]}</h2>
                <p ${editable(`subtitle.${currentLang}`)} class="text-sm sm:text-base muted-text">${slide.subtitle[currentLang]}</p>
            </div>
            <div class="grid ${gridCols} gap-3.5 reorder-group anim-item anim-delay-2">
                ${slide.items.map((item, idx) => {
                    let badgeColor = item.status === 'good' ? 'bg-emerald-600 text-white' : (item.status === 'limit' ? 'bg-red-600 text-white' : 'bg-amber-500 text-white');
                    let badgeText = item.status === 'good' ? (currentLang === 'hi' ? 'उत्तम ✓' : 'Healthy ✓') : (item.status === 'limit' ? (currentLang === 'hi' ? 'कम खाएं ⚠' : 'Limit ⚠') : (currentLang === 'hi' ? 'थोड़ा लें' : 'Moderate'));
                    return `
                        <div class="rounded-2xl accent-box border border-gray-200/60 shadow-sm hover:shadow-md transition overflow-hidden flex flex-col justify-between reorder-item">
                            <div class="h-32 sm:h-36 w-full relative">
                                ${renderReplaceableImage(item.image, currentSlide, `items.${idx}.image`, item.title[currentLang])}
                                <span class="absolute bottom-2 left-2 px-2.5 py-0.5 rounded-full text-[11px] font-bold shadow anim-badge-glow ${badgeColor}">${badgeText}</span>
                            </div>
                            <div class="p-3">
                                <h3 ${editable(`items.${idx}.title.${currentLang}`)} class="font-bold text-sm sm:text-base mb-0.5">${item.title[currentLang]}</h3>
                                <p ${editable(`items.${idx}.desc.${currentLang}`)} class="text-xs muted-text leading-snug">${item.desc[currentLang]}</p>
                                ${reorderControls}
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }

    // SLIDE TYPE: COMPARISON TABLE
    else if (slide.type === 'table') {
        html = `
            <div class="mb-5 ${arrangement === 'centered' ? 'text-center' : ''} anim-item">
                <h2 ${editable(`title.${currentLang}`)} class="text-2xl sm:text-3xl md:text-4xl font-extrabold anim-text-shimmer mb-1">${slide.title[currentLang]}</h2>
                <p ${editable(`subtitle.${currentLang}`)} class="text-sm sm:text-base muted-text">${slide.subtitle[currentLang]}</p>
            </div>
            <div class="overflow-x-auto rounded-2xl border border-gray-200/70 shadow-md anim-item anim-delay-2">
                <table class="w-full text-left border-collapse">
                    <thead>
                        <tr class="primary-bg text-white text-xs sm:text-sm uppercase">
                            <th ${editable(`headers.${currentLang}.0`)} class="p-4 font-bold">${slide.headers[currentLang][0]}</th>
                            <th ${editable(`headers.${currentLang}.1`)} class="p-4 font-bold bg-amber-600/90">${slide.headers[currentLang][1]}</th>
                            <th ${editable(`headers.${currentLang}.2`)} class="p-4 font-bold bg-emerald-700/90">${slide.headers[currentLang][2]}</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-200/50 text-xs sm:text-sm">
                        ${slide.rows.map((r, idx) => `
                            <tr class="accent-box hover:opacity-95 transition">
                                <td ${editable(`rows.${idx}.c1.${currentLang}`)} class="p-4 font-bold">${r.c1[currentLang]}</td>
                                <td ${editable(`rows.${idx}.c2.${currentLang}`)} class="p-4 table-col-warn">${r.c2[currentLang]}</td>
                                <td ${editable(`rows.${idx}.c3.${currentLang}`)} class="p-4 table-col-good">${r.c3[currentLang]}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    // SLIDE TYPE: VISUAL SMART SWAPS (With Looping Hand-Drawn Red Cross & Green Tick SVGs)
    else if (slide.type === 'swaps') {
        html = `
            <div class="mb-4 ${arrangement === 'centered' ? 'text-center' : ''} anim-item">
                <h2 ${editable(`title.${currentLang}`)} class="text-2xl sm:text-3xl md:text-4xl font-extrabold anim-text-shimmer mb-1">${slide.title[currentLang]}</h2>
                <p ${editable(`subtitle.${currentLang}`)} class="text-sm sm:text-base muted-text">${slide.subtitle[currentLang]}</p>
            </div>
            <div class="space-y-3 reorder-group anim-item anim-delay-2">
                ${slide.swaps.map((s, idx) => `
                    <div class="grid grid-cols-1 sm:grid-cols-11 gap-3 items-center p-3 rounded-2xl accent-box border border-gray-200/60 shadow-sm reorder-item">
                        <div class="sm:col-span-5 flex items-center gap-3 bg-red-50 text-red-900 p-2.5 rounded-xl border border-red-200 anim-bg-breathe">
                            <div class="w-14 h-14 rounded-lg overflow-hidden shrink-0 ${s.badImg ? '' : 'bg-white/80 flex items-center justify-center text-3xl'}">
                                ${s.badImg ? renderReplaceableImage(s.badImg, currentSlide, `swaps.${idx}.badImg`, 'Unhealthy choice') : (s.badEmoji || '🍽️')}
                            </div>
                            <div class="flex items-center gap-2.5">
                                ${renderLoopingCrossSVG()}
                                <span ${editable(`swaps.${idx}.bad.${currentLang}`)} class="font-semibold text-xs sm:text-sm">${s.bad[currentLang]}</span>
                            </div>
                        </div>
                        <div class="sm:col-span-1 text-center secondary-text text-xl">
                            <i class="fa-solid fa-arrow-right-long hidden sm:inline sym-nudge-right"></i>
                            <i class="fa-solid fa-arrow-down sm:hidden sym-float"></i>
                        </div>
                        <div class="sm:col-span-5 flex items-center gap-3 bg-emerald-50 text-emerald-900 p-2.5 rounded-xl border border-emerald-200 anim-bg-breathe">
                            <div class="w-14 h-14 rounded-lg overflow-hidden shrink-0 ${s.goodImg ? '' : 'bg-white/80 flex items-center justify-center text-3xl'}">
                                ${s.goodImg ? renderReplaceableImage(s.goodImg, currentSlide, `swaps.${idx}.goodImg`, 'Healthy choice') : (s.goodEmoji || '🍽️')}
                            </div>
                            <div class="flex items-center gap-2.5">
                                ${renderLoopingTickSVG()}
                                <span ${editable(`swaps.${idx}.good.${currentLang}`)} class="font-bold text-xs sm:text-sm">${s.good[currentLang]}</span>
                            </div>
                        </div>
                        ${isEditMode ? `<div class="sm:col-span-11">${reorderControls}</div>` : ''}
                    </div>
                `).join('')}
            </div>
        `;
    }


    // 16. CONCLUSION & RULES
    else if (slide.type === 'conclusion') {
        html = `
            <div class="mb-4 anim-item">
                <h2 ${editable(`title.${currentLang}`)} class="text-2xl sm:text-4xl lg:text-5xl font-extrabold anim-text-shimmer mb-1">${slide.title[currentLang]}</h2>
                <p ${editable(`subtitle.${currentLang}`)} class="text-sm sm:text-lg lg:text-xl muted-text font-semibold">${slide.subtitle[currentLang]}</p>
            </div>
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center mb-4">
                <div class="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4 reorder-group anim-item anim-delay-1">
                    ${slide.rules.map((rule, idx) => `
                        <div class="p-4 sm:p-5 rounded-2xl accent-box border border-gray-300/70 shadow-sm flex items-start gap-3.5 reorder-item">
                            <span class="text-3xl font-black secondary-text">${rule.num}</span>
                            <div class="flex-grow">
                                <h3 ${editable(`rules.${idx}.title.${currentLang}`)} class="font-extrabold text-base sm:text-lg lg:text-xl mb-1 contrast-card-title">${rule.title[currentLang]}</h3>
                                <p ${editable(`rules.${idx}.desc.${currentLang}`)} class="text-sm sm:text-base muted-text leading-relaxed font-medium">${rule.desc[currentLang]}</p>
                                ${reorderControls}
                            </div>
                        </div>
                    `).join('')}
                </div>
                <div class="lg:col-span-4 anim-item anim-delay-2">
                    <div class="rounded-3xl overflow-hidden shadow-lg border-4 border-white/80 aspect-[4/3]">
                        ${renderReplaceableImage(slide.image, currentSlide, 'image', 'Balanced Nutrition')}
                    </div>
                </div>
            </div>
            <div class="p-4 rounded-2xl primary-bg text-white text-center font-extrabold text-base sm:text-lg lg:text-xl shadow-lg anim-item anim-delay-3">
                <i class="fa-solid fa-face-smile-beam mr-2 sym-shine"></i>
                <span ${editable(`closing.${currentLang}`)}>${slide.closing[currentLang]}</span>
            </div>
        `;
    }

    // QUOTE / CUSTOM SLIDE
    else if (slide.type === 'quote') {
        html = `
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div class="lg:col-span-7 space-y-5 anim-item">
                    <div class="w-14 h-14 rounded-2xl primary-bg text-white flex items-center justify-center text-3xl shadow"><i class="fa-solid fa-quote-left"></i></div>
                    <h2 ${editable(`title.${currentLang}`)} class="text-3xl sm:text-4xl lg:text-5xl font-extrabold anim-text-shimmer leading-snug">${slide.title[currentLang]}</h2>
                    <p ${editable(`subtitle.${currentLang}`)} class="text-base sm:text-xl lg:text-2xl muted-text leading-relaxed font-medium">${slide.subtitle[currentLang]}</p>
                    <div class="p-5 rounded-2xl accent-box border-l-4 border-sky-600">
                        <p ${editable(`highlight.${currentLang}`)} class="text-base sm:text-lg font-extrabold contrast-card-title">${slide.highlight[currentLang]}</p>
                    </div>
                </div>
                <div class="lg:col-span-5 anim-item anim-delay-2">
                    <div class="rounded-3xl overflow-hidden shadow-xl border-4 border-white aspect-[4/3]">
                        ${renderReplaceableImage(slide.image, currentSlide, 'image', 'Wellness Tip')}
                    </div>
                </div>
            </div>
        `;
    }

    // 17. COMMUNITY CLOSING
    else if (slide.type === 'community-closing') {
        html = `
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div class="lg:col-span-7 space-y-4 anim-item">
                    <div class="inline-flex items-center gap-2 px-5 py-2 rounded-full primary-bg text-white text-sm sm:text-base font-extrabold shadow-md">
                        <i class="fa-solid fa-leaf text-amber-300 sym-sway"></i>
                        <span ${editable('brandName')}>${slide.brandName}</span>
                        <span class="opacity-60">•</span>
                        <span ${editable(`badge.${currentLang}`)} class="font-semibold text-sky-100">${slide.badge[currentLang]}</span>
                    </div>
                    <h2 ${editable(`title.${currentLang}`)} class="text-3xl sm:text-4xl lg:text-5xl font-extrabold anim-text-shimmer leading-tight">${slide.title[currentLang]}</h2>
                    <p ${editable(`motivation.${currentLang}`)} class="text-sm sm:text-base lg:text-lg muted-text leading-relaxed font-semibold">${slide.motivation[currentLang]}</p>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                        ${slide.highlights.map((h, idx) => `
                            <div class="p-3.5 rounded-2xl accent-box border border-gray-300/70 shadow-sm flex items-center gap-3">
                                <div class="w-10 h-10 rounded-xl primary-bg text-white flex items-center justify-center shrink-0 text-base shadow">
                                    <i class="fa-solid ${h.icon}"></i>
                                </div>
                                <span ${editable(`highlights.${idx}.text.${currentLang}`)} class="text-xs sm:text-sm font-extrabold leading-snug contrast-card-title">${h.text[currentLang]}</span>
                            </div>
                        `).join('')}
                    </div>
                    <div class="p-4 sm:p-5 rounded-2xl bg-sky-50 light-surface border-2 border-sky-400 space-y-3">
                        <p ${editable(`ctaHeading.${currentLang}`)} class="text-xs sm:text-sm lg:text-base font-extrabold uppercase tracking-wide primary-text">${slide.ctaHeading[currentLang]}</p>
                        <div class="flex flex-wrap gap-3">
                            <a href="https://vedikawellness.com/" target="_blank" rel="noopener noreferrer" data-edit-guard class="inline-flex items-center gap-2 px-6 py-3 rounded-xl primary-bg hover:opacity-90 text-white font-extrabold text-sm sm:text-base shadow-md transition">
                                <i class="fa-solid fa-globe text-amber-300"></i>
                                <span ${editable('website')}>${slide.website}</span>
                            </a>
                            <a href="https://wa.me/918193989452" target="_blank" rel="noopener noreferrer" data-edit-guard class="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-green-700 hover:bg-green-800 text-white font-extrabold text-sm sm:text-base shadow-md transition">
                                <i class="fa-brands fa-whatsapp text-xl"></i>
                                <span ${editable('phone')}>${slide.phone}</span>
                            </a>
                        </div>
                    </div>
                </div>
                <div class="lg:col-span-5 anim-item anim-delay-2">
                    <div class="rounded-3xl overflow-hidden shadow-xl border-4 border-white aspect-[4/3]">
                        ${renderReplaceableImage(slide.image, currentSlide, 'image', 'Wellness Community')}
                    </div>
                </div>
            </div>
        `;
    }

    else if (window.VW_EXTRA && VW_EXTRA[slide.type]) {
        html = VW_EXTRA[slide.type](slide, { editable, renderReplaceableImage, reorderControls, arrangement });
    }

    return html;
}

function openLayoutModal() { document.getElementById('layout-modal').classList.remove('hidden'); }
function closeLayoutModal() { document.getElementById('layout-modal').classList.add('hidden'); }
function setSlideArrangement(mode) {
    slidesData[currentSlide].arrangement = mode;
    saveStateToBrowser();
    renderSlide();
    closeLayoutModal();
    showToast('Slide layout updated!');
}
function convertSlideTemplate(newType) {
    const old = slidesData[currentSlide];
    const converted = createTemplateSlide(newType);
    if (old.tag) converted.tag = old.tag;
    if (old.title && converted.title) converted.title = old.title;
    if (old.subtitle && converted.subtitle) converted.subtitle = old.subtitle;
    slidesData[currentSlide] = converted;
    saveStateToBrowser();
    renderSlide();
    closeLayoutModal();
    showToast('Slide template switched!');
}

function createTemplateSlide(layoutType) {
    if (layoutType === 'split') {
        return {
            type: 'split',
            arrangement: 'default',
            tag: { hi: 'नई स्लाइड • Custom', en: 'New Slide • Custom' },
            title: { hi: 'यहाँ अपना शीर्षक लिखें', en: 'Write Your Slide Title Here' },
            subtitle: { hi: 'यहाँ उप-शीर्षक लिखें', en: 'Write your subtitle here' },
            image: '/img/photos/1546069901-ba9599a7e63c-800.webp',
            points: [
                { icon: 'fa-check', heading: { hi: 'पहला मुख्य बिंदु', en: 'First Key Point' }, text: { hi: 'विवरण यहाँ लिखें।', en: 'Add description here.' } },
                { icon: 'fa-star', heading: { hi: 'दूसरा मुख्य बिंदु', en: 'Second Key Point' }, text: { hi: 'विवरण यहाँ लिखें।', en: 'Add description here.' } },
                { icon: 'fa-heart', heading: { hi: 'तीसरा मुख्य बिंदु', en: 'Third Key Point' }, text: { hi: 'विवरण यहाँ लिखें।', en: 'Add description here.' } }
            ]
        };
    }
    return {
        type: 'quote',
        arrangement: 'default',
        tag: { hi: 'मुख्य संदेश • Key Message', en: 'Key Message' },
        title: { hi: '“छोटी रोज़ की आदतें मजबूत सेहत बनाती हैं।”', en: '“Small daily habits build strong health.”' },
        subtitle: { hi: 'यहाँ कोई प्रेरणादायक संदेश या टिप लिखें।', en: 'Add an inspiring message or tip here.' },
        highlight: { hi: 'आज का संकल्प: एक छोटा सुधार आज ही शुरू करें!', en: 'Today’s Action: Start one small improvement today!' },
        image: '/img/photos/1490645935967-10de6ba17061-800.webp'
    };
}

function openAddSlideModal() { document.getElementById('add-slide-modal').classList.remove('hidden'); }
function closeAddSlideModal() { document.getElementById('add-slide-modal').classList.add('hidden'); }
function insertNewSlide(layoutType) {
    slidesData.splice(currentSlide + 1, 0, createTemplateSlide(layoutType));
    currentSlide++;
    saveStateToBrowser();
    closeAddSlideModal();
    if (!isEditMode) toggleEditMode();
    else renderSlide();
    showToast(currentLang === 'hi' ? 'नई स्लाइड जोड़ दी गई है!' : 'New Slide Added!');
}

function deleteCurrentSlide() {
    if (slidesData.length <= 1) {
        showToast('Cannot delete the only slide!');
        return;
    }
    slidesData.splice(currentSlide, 1);
    if (currentSlide >= slidesData.length) currentSlide = slidesData.length - 1;
    saveStateToBrowser();
    renderSlide();
    showToast(currentLang === 'hi' ? 'स्लाइड हटा दी गई' : 'Slide Deleted');
}

// Photo Replacement Logic
let activeSlideIndex = null;
let activeFieldPath = null;

function openPhotoModal(slideIdx, fieldPath) {
    activeSlideIndex = slideIdx;
    activeFieldPath = fieldPath;
    document.getElementById('photo-url-input').value = '';
    document.getElementById('photo-file-input').value = '';
    document.getElementById('photo-modal').classList.remove('hidden');
}
function closePhotoModal() { document.getElementById('photo-modal').classList.add('hidden'); }

function setNestedImage(slideIdx, path, newSrc) {
    updateNestedField(slideIdx, path, newSrc);
    const sl = slidesData[slideIdx]; if (sl && sl.sim) { sl.sim = [].concat(sl.sim).filter(x => (x.at || 'image') !== path); saveStateToBrowser(); } /* the new photo takes the place of the 3D scene */
    renderSlide();
    closePhotoModal();
    showToast(currentLang === 'hi' ? 'फोटो सफलतापूर्वक बदल दी गई!' : 'Photo updated & auto-saved!');
}

function handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        setNestedImage(activeSlideIndex, activeFieldPath, e.target.result);
    };
    reader.readAsDataURL(file);
}

function applyPhotoUrl() {
    const url = document.getElementById('photo-url-input').value.trim();
    if (url) setNestedImage(activeSlideIndex, activeFieldPath, url);
}

// Save / Export JSON & Standalone Clean Webpage
// =========================================================
// SAVE / EXPORT MODAL (owner backup + reader exports live in export.js)
// =========================================================
function openSaveModal() { document.getElementById('save-modal').classList.remove('hidden'); }
function closeSaveModal() { document.getElementById('save-modal').classList.add('hidden'); }

// The backup file has exactly the same shape as classes/topics/<slug>.json,
// so an edited backup can be dropped straight into the repository.
function topicSnapshot() {
    return Object.assign({}, clone(TOPIC), { slides: clone(slidesData), theme: currentTheme, bgAnim: currentBgAnim });
}
function exportBackupJSON() {
    const blob = new Blob([JSON.stringify(topicSnapshot(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${TOPIC.slug}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Topic file downloaded! Save it as classes/topics/' + TOPIC.slug + '.json');
}
function importBackupJSON(event) {
    const file = event.target.files[0];
    if (!file) return;
    if (!confirm('Only import a backup file that you exported yourself from this page. Continue?')) { event.target.value = ''; return; }
    const reader = new FileReader();
    reader.onload = e => {
        try {
            const parsed = JSON.parse(e.target.result);
            const slides = parsed.slides || parsed.slidesData;
            if (Array.isArray(slides) && slides.length) {
                slidesData = cleanSlides(slides);
                if (parsed.theme || parsed.currentTheme) setTheme(parsed.theme || parsed.currentTheme, false);
                if (parsed.bgAnim || parsed.currentBgAnim) setBgAnimation(parsed.bgAnim || parsed.currentBgAnim, false);
                currentSlide = 0;
                saveStateToBrowser();
                renderSlide();
                closeSaveModal();
                showToast('Backup loaded!');
            } else showToast('Invalid backup file.');
        } catch { showToast('Invalid backup file.'); }
    };
    reader.readAsText(file);
}

// Present Mode
function enterPresentMode() {
    if (viewMode === 'article') setViewMode('slides');
    if (isEditMode) toggleEditMode();
    document.getElementById('theme-drawer').classList.add('hidden');
    document.body.classList.add('present-mode');
    document.addEventListener('mousemove', presentFootHover);
    document.addEventListener('touchstart', presentFootHover, { passive: true });
    if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
    if (window.bgMotionEngine) setTimeout(() => window.bgMotionEngine.resize(), 150);
    showToast(currentLang === 'hi' ? 'प्रेज़ेंट मोड • बाहर निकलने के लिए Esc दबाएँ' : 'Present Mode Active • Press Esc to exit');
}
function presentFootHover(e) {
    const p = e.touches ? e.touches[0] : e;
    const near = window.innerHeight - p.clientY < 90;
    document.body.classList.toggle('show-foot', near);
}
function exitPresentMode() {
    document.body.classList.remove('present-mode', 'show-foot');
    document.removeEventListener('mousemove', presentFootHover);
    document.removeEventListener('touchstart', presentFootHover);
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
    if (window.bgMotionEngine) setTimeout(() => window.bgMotionEngine.resize(), 150);
}
document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement && document.body.classList.contains('present-mode')) exitPresentMode();
    if (window.bgMotionEngine) setTimeout(() => window.bgMotionEngine.resize(), 150);
});

// =========================================================
// SLIDE / QUIZ RENDERING & NAVIGATION
// =========================================================
const $id = id => document.getElementById(id);

function renderSlide() {
    if (viewMode === 'article') { renderArticle(); return; }
    const contentDiv = $id('slide-content');
    const tagEl = $id('slide-tag');
    const topRightEl = $id('slide-top-right');
    const progressEl = $id('progress-bar');
    const total = totalSteps();
    const quiz = isQuizStep();
    const slide = slidesData[currentSlide];

    const label = quiz ? (currentLang === 'hi' ? 'अभ्यास क्विज़ • Practice Quiz' : 'Practice Quiz')
                       : ((slide.tag && slide.tag[currentLang]) || L2(slide.title) || '');
    tagEl.textContent = `${currentSlide + 1} / ${total} • ${label}`;
    tagEl.classList.add('anim-badge-glow');
    topRightEl.innerHTML = `<span class="px-3 py-1 rounded-full accent-box primary-text font-bold text-xs border border-gray-200/70 shadow-sm"><i class="fa-solid ${TOPIC.icon || 'fa-dna'} mr-1 sym-float"></i> ${currentLang === 'hi' ? 'स्वास्थ्य शिक्षा' : 'Health education'}</span>`;
    progressEl.style.width = `${((currentSlide + 1) / total) * 100}%`;

    contentDiv.classList.remove('animate-slide');
    void contentDiv.offsetWidth;
    contentDiv.classList.add('animate-slide');

    contentDiv.innerHTML = quiz ? VWQuiz.render() : buildSlideHTML(slide);
    contentDiv.scrollTop = 0;
    if (window.VW_EXTRA && VW_EXTRA._after) VW_EXTRA._after(quiz ? null : slide);
    VWQuiz.recordView(currentSlide);
    updateNavigationUI();
    if (!EXPORTED && history.replaceState) { try { history.replaceState(null, '', location.pathname + location.search + '#' + (currentSlide + 1)); } catch (e) {} }
    if (window.VWInk) VWInk.onSlide();
}

function renderArticle() {
    const box = $id('article-view');
    $id('slide-content').innerHTML = '';          // keep element ids unique (quiz box lives in the article now)
    box.innerHTML = VWArticle.html();
    VWQuiz.recordView(slidesData.length - 1);
    updateNavigationUI();
}

function setViewMode(mode, shouldSave = true) {
    if (mode === 'article' && isEditMode) toggleEditMode();
    viewMode = mode;
    document.body.classList.toggle('view-article', mode === 'article');
    $id('slide-main').classList.toggle('hidden', mode === 'article');
    $id('article-view').classList.toggle('hidden', mode !== 'article');
    $id('slide-footer').classList.toggle('hidden', mode === 'article');
    document.querySelectorAll('[data-view-btn]').forEach(b => {
        const on = b.getAttribute('data-view-btn') === mode;
        b.classList.toggle('view-on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (shouldSave) { prefs.view = mode; saveStateToBrowser(); }
    if (mode === 'slides' && window.bgMotionEngine) setTimeout(() => window.bgMotionEngine.resize(), 60);
    window.scrollTo(0, 0);
    renderSlide();
}

function updateNavigationUI() {
    const total = totalSteps();
    const quiz = isQuizStep();
    $id('prev-btn').disabled = currentSlide === 0;
    $id('next-btn').disabled = currentSlide === total - 1;
    $id('prev-text').textContent = currentLang === 'hi' ? 'पिछली स्लाइड' : 'Previous';
    const nextIsQuiz = hasQuiz() && currentSlide === quizAt() - 1;
    $id('next-text').textContent = nextIsQuiz ? (currentLang === 'hi' ? 'क्विज़ शुरू करें' : 'Take the Quiz') : (currentLang === 'hi' ? 'अगली स्लाइड' : 'Next Slide');

    const dotsContainer = $id('slide-dots');
    let dots = slidesData.map((_, index) => `
        <button ${vwAct('goToSlide', index)} aria-label="Slide ${index + 1}" class="w-6 h-6 sm:w-7 sm:h-7 rounded-full text-[11px] font-bold transition flex items-center justify-center shrink-0 ${index === currentSlide ? 'primary-bg text-white scale-110 shadow' : 'bg-gray-200/70 text-gray-700 hover:bg-gray-300'}">
            ${index + 1}
        </button>
    `).join('');
    if (hasQuiz() && quizAt() === slidesData.length) {
        dots += `<button ${vwAct('goToSlide', slidesData.length)} aria-label="Quiz" title="Quiz" class="w-6 h-6 sm:w-7 sm:h-7 rounded-full text-[11px] font-bold transition flex items-center justify-center shrink-0 ${quiz ? 'bg-amber-500 text-white scale-110 shadow' : 'bg-amber-100 text-amber-800 hover:bg-amber-200'}"><i class="fa-solid fa-circle-question"></i></button>`;
    }
    dotsContainer.innerHTML = dots;
    const active = dotsContainer.children[currentSlide];
    if (active && active.scrollIntoView) { try { active.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {} }
}
function nextSlide() { if (currentSlide < totalSteps() - 1) { currentSlide++; renderSlide(); } }
function prevSlide() { if (currentSlide > 0) { currentSlide--; renderSlide(); } }
function goToSlide(index) {
    if (viewMode === 'article') setViewMode('slides', false);
    currentSlide = Math.max(0, Math.min(totalSteps() - 1, index));
    renderSlide();
}

// Labels of the page chrome (buttons, export dialog) in both languages
const UI_TEXT = {
    'back-text': ['हेल्थ क्लासेस', 'Health Classes'],
    'view-slides-text': ['स्लाइड', 'Slides'],
    'view-article-text': ['लेख', 'Article'],
    'export-btn-text': ['शेयर', 'Share'],
    'present-text': ['प्रेज़ेंट', 'Present'],
    'export-title': ['इस क्लास को शेयर करें', 'Share this class'],
    'export-intro': ['सेव करें, प्रिंट करें या ऑफ़लाइन दिखाएँ। सब कुछ आपके डिवाइस पर, आपकी चुनी भाषा में बनता है।', 'Keep it, print it or present it offline. Everything is created on your device in your current language.'],
    'ex-soc-t': ['सोशल मीडिया पर शेयर', 'Share on Social Media'],
    'ex-soc-d': ['व्हाट्सएप, फ़ेसबुक, X, लिंक्डइन और भी', 'WhatsApp, Facebook, X, LinkedIn and more'],
    'ex-link': ['लिंक कॉपी करें', 'Copy link'],
    'ex-link-d': ['इसे कहीं भी पेस्ट करें', 'Paste it anywhere you like'],
    'ex-pdf-a': ['PDF: लेख (A4, खड़ा)', 'PDF: Article (A4, portrait)'],
    'ex-pdf-a-d': ['पढ़ने और प्रिंट के लिए सबसे अच्छा', 'Best for reading and printing'],
    'ex-pdf-s': ['PDF: स्लाइड (A4, लेटा)', 'PDF: Slides (A4, landscape)'],
    'ex-pdf-s-d': ['हर पेज पर एक स्लाइड, जैसी दिखती है वैसी', 'One slide per page, exactly as shown'],
    'ex-ppt': ['पावरपॉइंट (.pptx)', 'PowerPoint (.pptx)'],
    'ex-ppt-d': ['क्विज़ और नोट्स के साथ एडिट होने वाली स्लाइड', 'Editable slides with quiz and notes'],
    'ex-html': ['वेब पेज (.html)', 'Web page (.html)'],
    'ex-html-d': ['एक फ़ाइल, पूरी इंटरैक्टिव, WhatsApp या ईमेल पर भेजें', 'One file, fully interactive, share on WhatsApp or email']
};
function applyChromeText() {
    const i = currentLang === 'hi' ? 0 : 1;
    Object.keys(UI_TEXT).forEach(id => { const el = document.getElementById(id); if (el) el.textContent = UI_TEXT[id][i]; });
}

function toggleLanguage() {
    const alt = altLink(currentLang === 'hi' ? 'en' : 'hi');
    if (alt) { try { localStorage.setItem('vw-lang', currentLang === 'hi' ? 'en' : 'hi'); } catch (e) {} location.href = alt.getAttribute('href').replace(/^\w+:\/\/[^\/]+/, '') + location.search + location.hash; return; }
    currentLang = currentLang === 'hi' ? 'en' : 'hi';
    $id('lang-btn-text').textContent = currentLang === 'hi' ? 'English' : 'हिंदी';
    document.documentElement.lang = currentLang;
    applyChromeText();
    try { localStorage.setItem('vw-lang', currentLang); } catch (e) {}
    saveStateToBrowser();
    showToast(currentLang === 'hi' ? 'भाषा हिंदी में बदल दी गई है' : 'Switched to English');
    renderSlide();
}

function toggleEditMode() {
    if (!AUTHOR) return;
    if (!isEditMode && viewMode === 'article') setViewMode('slides', false);
    if (!isEditMode && isQuizStep()) currentSlide = 0;
    isEditMode = !isEditMode;
    document.body.classList.toggle('edit-mode', isEditMode);
    const btn = $id('edit-mode-btn');
    const banner = $id('edit-banner');
    if (isEditMode) {
        btn.classList.replace('bg-blue-50', 'bg-amber-500');
        btn.classList.replace('text-blue-700', 'text-white');
        $id('edit-btn-text').textContent = 'Done';
        banner.classList.remove('hidden');
    } else {
        btn.classList.replace('bg-amber-500', 'bg-blue-50');
        btn.classList.replace('text-white', 'text-blue-700');
        $id('edit-btn-text').textContent = 'Edit';
        banner.classList.add('hidden');
        saveStateToBrowser();
    }
    renderSlide();
}

function moveElement(btn, direction) {
    const item = btn.closest('.reorder-item');
    const parent = item.parentElement;
    if (direction === -1 && item.previousElementSibling) parent.insertBefore(item, item.previousElementSibling);
    else if (direction === 1 && item.nextElementSibling) parent.insertBefore(item.nextElementSibling, item);
}

// =========================================================
// THEME, MOTION, FONT & COLOUR CONTROLS (for every reader)
// =========================================================
const ALL_THEMES = ['theme-vedika', 'theme-wellness', 'theme-vibrant', 'theme-ocean', 'theme-coral', 'theme-dark'];
const ALL_ANIMS = ['bg-anim-orbs', 'bg-anim-symbols', 'bg-anim-none', 'bg-anim-clouds', 'bg-anim-waves', 'bg-anim-bubbles', 'bg-anim-abstract', 'bg-anim-lines', 'bg-anim-snowfall', 'bg-anim-leaves'];

function toggleThemeDrawer() { $id('theme-drawer').classList.toggle('hidden'); }
function setTheme(themeName, shouldSave = true) {
    currentTheme = themeName;
    document.body.classList.remove(...ALL_THEMES);
    document.body.classList.add(themeName);
    // a manual colour override belongs to the previous theme
    if (shouldSave) { prefs.theme = themeName; delete prefs.colors; ['--primary-color', '--secondary-color'].forEach(v => document.documentElement.style.removeProperty(v)); saveStateToBrowser(); showToast(currentLang === 'hi' ? 'थीम बदल गई!' : 'Theme Updated!'); }
}
function setBgAnimation(animClass, shouldSave = true) {
    currentBgAnim = animClass;
    document.body.classList.remove(...ALL_ANIMS);
    if (animClass !== 'bg-anim-none') document.body.classList.add(animClass);
    if (window.bgMotionEngine) window.bgMotionEngine.setMode(animClass);
    if (shouldSave) { prefs.bgAnim = animClass; saveStateToBrowser(); showToast(currentLang === 'hi' ? 'बैकग्राउंड इफ़ेक्ट बदल गया!' : 'Background Motion Updated!'); }
}
function setBgFxOpacity(val, shouldSave = true) {
    bgFxOpacity = parseFloat(val);
    document.documentElement.style.setProperty('--bg-fx-opacity', bgFxOpacity);
    const slider = $id('bg-opacity-slider');
    const label = $id('bg-opacity-val');
    if (slider) slider.value = bgFxOpacity;
    if (label) label.textContent = `${Math.round(bgFxOpacity * 100)}%`;
    if (window.bgMotionEngine) window.bgMotionEngine.opacityMultiplier = bgFxOpacity;
    if (shouldSave) saveStateToBrowser();
}
function setBgFxSpeed(val, shouldSave = true) {
    bgFxSpeed = parseFloat(val);
    document.documentElement.style.setProperty('--bg-fx-speed', bgFxSpeed);
    const slider = $id('bg-speed-slider');
    const label = $id('bg-speed-val');
    if (slider) slider.value = bgFxSpeed;
    if (label) label.textContent = `${bgFxSpeed.toFixed(1)}x`;
    if (window.bgMotionEngine) window.bgMotionEngine.speedMultiplier = bgFxSpeed;
    if (shouldSave) saveStateToBrowser();
}
function changeFont(fontFamily, shouldSave = true) {
    document.documentElement.style.setProperty('--font-family', fontFamily);
    const sel = $id('font-selector');
    if (sel) sel.value = fontFamily;
    if (shouldSave) { prefs.font = fontFamily; saveStateToBrowser(); showToast(currentLang === 'hi' ? 'फॉन्ट बदल गया!' : 'Font Updated!'); }
}
function toggleTextAnimations(silent) {
    fxEnabled = !fxEnabled;
    document.body.classList.toggle('fx-enabled', fxEnabled);
    const btn = $id('fx-toggle-btn');
    if (btn) {
        btn.textContent = fxEnabled ? 'ON' : 'OFF';
        btn.className = fxEnabled ? 'px-3 py-1 rounded-full text-xs font-bold bg-emerald-600 text-white' : 'px-3 py-1 rounded-full text-xs font-bold bg-gray-300 text-gray-700';
    }
    if (silent === true) return;
    saveStateToBrowser();
    renderSlide();
}
function applyCustomColor(cssVar, hexColor) {
    document.documentElement.style.setProperty(cssVar, hexColor);
    prefs.colors = Object.assign(prefs.colors || {}, { [cssVar]: hexColor });
    saveStateToBrowser();
}
function resetLookAndFeel() {
    prefs = {};
    try { localStorage.removeItem(PREFS_KEY); } catch (e) {}
    ['--primary-color', '--secondary-color'].forEach(v => document.documentElement.style.removeProperty(v));
    setTheme(DEFAULT_THEME, false);
    setBgAnimation(DEFAULT_ANIM, false);
    setBgFxOpacity(0.75, false);
    setBgFxSpeed(1.0, false);
    changeFont(DEFAULT_FONT, false);
    if (!fxEnabled) toggleTextAnimations(true);
    showToast(currentLang === 'hi' ? 'डिज़ाइन रीसेट हुआ' : 'Design reset');
    renderSlide();
}
function resetPresentation() {
    if (!AUTHOR) return resetLookAndFeel();
    try { localStorage.removeItem(EDIT_KEY); } catch (e) {}
    slidesData = clone(DEFAULT_SLIDES);
    resetLookAndFeel();
    currentSlide = 0;
    if (isEditMode) toggleEditMode();
    renderSlide();
    showToast('Presentation Reset!');
}

function showToast(msg) {
    const toast = $id('toast');
    toast.textContent = msg;
    toast.classList.remove('opacity-0');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => { toast.classList.add('opacity-0'); }, 2200);
}

// Subtle Canvas Motion Graphics Engine (Clouds, Waves, Bubbles, Snowfall, Leaves, Abstract, Lines)
class CanvasMotionEngine {
    constructor(canvasIds) {
        this.canvases = canvasIds.map(id => document.getElementById(id)).filter(Boolean);
        this.mode = 'bg-anim-orbs';
        this.particles = [];
        this.time = 0;
        this.opacityMultiplier = bgFxOpacity;
        this.speedMultiplier = bgFxSpeed;
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        this.canvases.forEach(c => {
            const rect = c.parentElement.getBoundingClientRect();
            c.width = Math.max(rect.width, 300);
            c.height = Math.max(rect.height, 200);
        });
        this.initParticles();
    }

    setMode(mode) {
        this.mode = mode;
        this.initParticles();
        if (!this.isCanvasMode()) {
            this.canvases.forEach(c => {
                const ctx = c.getContext('2d');
                ctx.clearRect(0, 0, c.width, c.height);
            });
        }
    }

    isCanvasMode() {
        return [
            'bg-anim-clouds', 'bg-anim-waves', 'bg-anim-bubbles',
            'bg-anim-snowfall', 'bg-anim-leaves', 'bg-anim-abstract', 'bg-anim-lines'
        ].includes(this.mode);
    }

    getColors() {
        const styles = getComputedStyle(document.body);
        const primary = styles.getPropertyValue('--primary-color').trim() || '#059669';
        const secondary = styles.getPropertyValue('--secondary-color').trim() || '#d97706';
        const isDark = document.body.classList.contains('theme-dark');
        return { primary, secondary, isDark };
    }

    initParticles() {
        this.particles = [];
        if (!this.isCanvasMode()) return;

        if (this.mode === 'bg-anim-clouds') {
            for (let i = 0; i < 8; i++) {
                this.particles.push({
                    x: Math.random() * 1400,
                    y: 40 + Math.random() * 620,
                    scale: 0.7 + Math.random() * 1.1,
                    speed: 0.25 + Math.random() * 0.35,
                    alpha: 0.25 + Math.random() * 0.2
                });
            }
        } else if (this.mode === 'bg-anim-bubbles') {
            for (let i = 0; i < 24; i++) {
                this.particles.push({
                    x: Math.random() * 1400,
                    y: Math.random() * 900,
                    r: 8 + Math.random() * 24,
                    speed: 0.35 + Math.random() * 0.7,
                    wobble: Math.random() * Math.PI * 2,
                    alpha: 0.16 + Math.random() * 0.18
                });
            }
        } else if (this.mode === 'bg-anim-snowfall') {
            for (let i = 0; i < 42; i++) {
                this.particles.push({
                    x: Math.random() * 1400,
                    y: Math.random() * 900,
                    r: 2 + Math.random() * 4.5,
                    speed: 0.45 + Math.random() * 0.9,
                    drift: Math.random() * Math.PI * 2,
                    alpha: 0.35 + Math.random() * 0.4
                });
            }
        } else if (this.mode === 'bg-anim-leaves') {
            for (let i = 0; i < 18; i++) {
                this.particles.push({
                    x: Math.random() * 1400,
                    y: Math.random() * 900,
                    size: 10 + Math.random() * 12,
                    speedY: 0.45 + Math.random() * 0.65,
                    speedX: (Math.random() - 0.5) * 0.5,
                    angle: Math.random() * Math.PI * 2,
                    spin: (Math.random() - 0.5) * 0.025,
                    useSecondary: i % 3 === 0
                });
            }
        } else if (this.mode === 'bg-anim-abstract') {
            for (let i = 0; i < 12; i++) {
                this.particles.push({
                    x: Math.random() * 1400,
                    y: Math.random() * 850,
                    size: 28 + Math.random() * 48,
                    vx: (Math.random() - 0.5) * 0.4,
                    vy: (Math.random() - 0.5) * 0.4,
                    angle: Math.random() * Math.PI * 2,
                    spin: (Math.random() - 0.5) * 0.008,
                    sides: [3, 4, 5, 6][i % 4],
                    useSecondary: i % 2 === 0
                });
            }
        }
    }

    drawFrame() {
        this.time += 0.015 * this.speedMultiplier;
        if (this.isCanvasMode()) {
            const colors = this.getColors();
            this.canvases.forEach((c, idx) => {
                const ctx = c.getContext('2d');
                const w = c.width;
                const h = c.height;
                ctx.clearRect(0, 0, w, h);
                const opacityScale = (idx === 1 ? 0.65 : 1) * (this.opacityMultiplier / 0.75);

                if (this.mode === 'bg-anim-clouds') this.drawClouds(ctx, w, h, colors, opacityScale);
                else if (this.mode === 'bg-anim-waves') this.drawWaves(ctx, w, h, colors, opacityScale);
                else if (this.mode === 'bg-anim-bubbles') this.drawBubbles(ctx, w, h, colors, opacityScale);
                else if (this.mode === 'bg-anim-snowfall') this.drawSnowfall(ctx, w, h, colors, opacityScale);
                else if (this.mode === 'bg-anim-leaves') this.drawLeaves(ctx, w, h, colors, opacityScale);
                else if (this.mode === 'bg-anim-abstract') this.drawAbstract(ctx, w, h, colors, opacityScale);
                else if (this.mode === 'bg-anim-lines') this.drawLines(ctx, w, h, colors, opacityScale);
            });
        }
        requestAnimationFrame(() => this.drawFrame());
    }

    drawClouds(ctx, w, h, colors, scaleAlpha) {
        this.particles.forEach(p => {
            p.x += p.speed * 0.5 * this.speedMultiplier;
            if (p.x > w + 180) p.x = -180;
            ctx.save();
            ctx.translate(p.x, p.y % h);
            ctx.scale(p.scale, p.scale);
            ctx.fillStyle = colors.isDark ? `rgba(255,255,255,${0.09 * scaleAlpha})` : `rgba(255,255,255,${p.alpha * scaleAlpha * 1.4})`;
            ctx.beginPath();
            ctx.arc(0, 0, 34, 0, Math.PI * 2);
            ctx.arc(32, -12, 42, 0, Math.PI * 2);
            ctx.arc(70, -4, 34, 0, Math.PI * 2);
            ctx.arc(36, 12, 36, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });
    }

    drawWaves(ctx, w, h, colors, scaleAlpha) {
        for (let layer = 0; layer < 3; layer++) {
            ctx.save();
            ctx.beginPath();
            const baseY = h * (0.68 + layer * 0.11);
            const amp = 18 + layer * 10;
            const freq = 0.004 + layer * 0.0015;
            ctx.moveTo(0, h);
            for (let x = 0; x <= w; x += 18) {
                const y = baseY + Math.sin(x * freq + this.time * (1.2 + layer * 0.35) + layer * 2) * amp;
                ctx.lineTo(x, y);
            }
            ctx.lineTo(w, h);
            ctx.closePath();
            ctx.globalAlpha = (0.14 - layer * 0.025) * scaleAlpha;
            ctx.fillStyle = layer % 2 === 0 ? colors.primary : colors.secondary;
            ctx.fill();
            ctx.restore();
        }
    }

    drawBubbles(ctx, w, h, colors, scaleAlpha) {
        this.particles.forEach(p => {
            p.y -= p.speed * 0.6 * this.speedMultiplier;
            p.wobble += 0.02 * this.speedMultiplier;
            if (p.y < -40) { p.y = h + 40; p.x = Math.random() * w; }
            const bx = p.x + Math.sin(p.wobble) * 14;
            ctx.save();
            ctx.globalAlpha = p.alpha * scaleAlpha;
            ctx.strokeStyle = colors.isDark ? '#e2e8f0' : colors.primary;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(bx, p.y, p.r, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = '#ffffff';
            ctx.globalAlpha = p.alpha * 0.55 * scaleAlpha;
            ctx.beginPath();
            ctx.arc(bx - p.r * 0.32, p.y - p.r * 0.32, p.r * 0.22, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });
    }

    drawSnowfall(ctx, w, h, colors, scaleAlpha) {
        this.particles.forEach(p => {
            p.y += p.speed * 0.55 * this.speedMultiplier;
            p.drift += 0.015 * this.speedMultiplier;
            if (p.y > h + 15) { p.y = -15; p.x = Math.random() * w; }
            const sx = p.x + Math.sin(p.drift) * 18;
            ctx.save();
            ctx.globalAlpha = p.alpha * scaleAlpha;
            ctx.fillStyle = colors.isDark ? '#f8fafc' : '#ffffff';
            ctx.shadowColor = colors.primary;
            ctx.shadowBlur = 4;
            ctx.beginPath();
            ctx.arc(sx, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });
    }

    drawLeaves(ctx, w, h, colors, scaleAlpha) {
        this.particles.forEach(p => {
            p.y += p.speedY * 0.55 * this.speedMultiplier;
            p.x += (Math.sin(this.time + p.angle) * 0.6 + p.speedX) * this.speedMultiplier;
            p.angle += p.spin * this.speedMultiplier;
            if (p.y > h + 30) { p.y = -30; p.x = Math.random() * w; }
            if (p.x > w + 30) p.x = -30;
            if (p.x < -30) p.x = w + 30;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.angle);
            ctx.globalAlpha = 0.24 * scaleAlpha;
            ctx.fillStyle = p.useSecondary ? colors.secondary : colors.primary;
            ctx.beginPath();
            ctx.ellipse(0, 0, p.size, p.size * 0.48, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(-p.size * 0.8, 0);
            ctx.lineTo(p.size * 0.8, 0);
            ctx.stroke();
            ctx.restore();
        });
    }

    drawAbstract(ctx, w, h, colors, scaleAlpha) {
        this.particles.forEach(p => {
            p.x += p.vx * this.speedMultiplier;
            p.y += p.vy * this.speedMultiplier;
            p.angle += p.spin * this.speedMultiplier;
            if (p.x > w + 70) p.x = -70;
            if (p.x < -70) p.x = w + 70;
            if (p.y > h + 70) p.y = -70;
            if (p.y < -70) p.y = h + 70;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.angle);
            ctx.globalAlpha = 0.16 * scaleAlpha;
            ctx.strokeStyle = p.useSecondary ? colors.secondary : colors.primary;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            for (let i = 0; i < p.sides; i++) {
                const a = (i / p.sides) * Math.PI * 2;
                const px = Math.cos(a) * p.size;
                const py = Math.sin(a) * p.size;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.stroke();
            ctx.restore();
        });
    }

    drawLines(ctx, w, h, colors, scaleAlpha) {
        for (let i = 0; i < 6; i++) {
            ctx.save();
            ctx.beginPath();
            const yBase = (h / 7) * (i + 1);
            ctx.globalAlpha = 0.18 * scaleAlpha;
            ctx.strokeStyle = i % 2 === 0 ? colors.primary : colors.secondary;
            ctx.lineWidth = 1.8;
            for (let x = 0; x <= w; x += 20) {
                const y = yBase + Math.sin(x * 0.005 + this.time * 1.1 + i * 0.9) * 24;
                if (x === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
            ctx.restore();
        }
    }
}

// tail placeholder


// =========================================================
// KEYBOARD, TOUCH & START-UP
// =========================================================
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        if (document.body.classList.contains('present-mode')) { exitPresentMode(); return; }
        ['theme-drawer', 'layout-modal', 'save-modal', 'photo-modal', 'add-slide-modal', 'export-modal'].forEach(id => { const el = $id(id); if (el) el.classList.add('hidden'); });
        return;
    }
    if (isEditMode || viewMode === 'article') return;
    const t = e.target;
    if (t && (/INPUT|SELECT|TEXTAREA/.test(t.tagName) || t.isContentEditable)) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') nextSlide();
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') prevSlide();
    else if (e.key === 'Home') goToSlide(0);
    else if (e.key === 'End') goToSlide(totalSteps() - 1);
});

let touchStartX = 0, touchStartY = 0;
function bindTouch() {
    const stage = $id('slide-stage');
    stage.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].screenX; touchStartY = e.changedTouches[0].screenY; }, { passive: true });
    stage.addEventListener('touchend', e => {
        if (isEditMode || viewMode === 'article') return;
        if (e.target.closest && e.target.closest('input[type=range], canvas, svg.vw-draggable')) return;
        const dx = touchStartX - e.changedTouches[0].screenX;
        const dy = touchStartY - e.changedTouches[0].screenY;
        if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy)) return;
        if (dx > 0) nextSlide(); else prevSlide();
    }, { passive: true });
}

function initClass() {
    window.bgMotionEngine = new CanvasMotionEngine(['page-motion-canvas', 'slide-motion-canvas']);
    loadStateFromBrowser();
    window.bgMotionEngine.setMode(currentBgAnim);
    window.bgMotionEngine.drawFrame();
    const m = location.hash.match(/^#(\d+)$/);
    if (m) currentSlide = Math.max(0, Math.min(totalSteps() - 1, parseInt(m[1], 10) - 1));
    if (location.hash === '#article') viewMode = 'article';
    document.documentElement.lang = currentLang;
    $id('lang-btn-text').textContent = currentLang === 'hi' ? 'English' : 'हिंदी';
    applyChromeText();
    if (EXPORTED) { const eb = $id('export-btn'); if (eb) eb.remove(); }
    bindTouch();
    setViewMode(viewMode, false);
}
window.addEventListener('hashchange', () => {
    const m = location.hash.match(/^#(\d+)$/);
    if (m && viewMode === 'slides') { currentSlide = Math.max(0, Math.min(totalSteps() - 1, parseInt(m[1], 10) - 1)); renderSlide(); }
});
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initClass);
else initClass();
