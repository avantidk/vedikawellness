#!/usr/bin/env node
/* =====================================================================
   Builds the "Health Classes" section of the website.

     npm install          (once)
     npm run build        (every time a topic is added or changed)

   Input : classes/topics/<slug>.json   one file per topic (slides + quiz + details)
   Output: classes/index.html           the index of all topics
           classes/<slug>/index.html    one page per topic
           classes/tailwind.css         utility styles used by the slides
           classes/catalog.json         list of topics (for other tools)
           sitemap.xml                  topic URLs are refreshed
   ===================================================================== */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// first trim Font Awesome to the icons the classes use (tools/build-icons.mjs)
await import('./build-icons.mjs');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const C = p => path.join(ROOT, 'classes', p);
const T = p => path.join(ROOT, 'tools', 'templates', p);
const read = f => fs.readFileSync(f, 'utf8');
const write = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const hash = f => crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex').slice(0, 8);
const safeJSON = o => JSON.stringify(o).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const bi = (o, cls = '') => `<span class="en">${esc(o.en)}</span><span class="hi" lang="hi">${esc(o.hi || o.en)}</span>`;
const SITE = 'https://' + (fs.existsSync(path.join(ROOT, 'CNAME')) ? read(path.join(ROOT, 'CNAME')).trim() : 'vedikawellness.com');
const abs = u => (u && u.startsWith('/') && !u.startsWith('//') ? SITE + u : u || '');
const TODAY = new Date().toISOString().slice(0, 10);

/* ---------------------------------------------------------------- topics */
function loadTopics() {
  const dir = C('topics');
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.json') && !f.startsWith('_')).sort();
  const topics = files.map(f => {
    const t = JSON.parse(read(path.join(dir, f)));
    const where = `classes/topics/${f}`;
    const fail = m => { console.error(`\n✖ ${where}: ${m}\n`); process.exit(1); };
    if (!t.slug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(t.slug)) fail('"slug" must be lowercase letters, numbers and dashes');
    if (t.slug + '.json' !== f) fail(`file name must match the slug ("${t.slug}.json")`);
    for (const k of ['title', 'summary', 'category']) if (!t[k] || !t[k].en) fail(`"${k}" needs an "en" text (and a "hi" text)`);
    if (!Array.isArray(t.slides) || !t.slides.length) fail('"slides" is empty');
    t.slides.forEach((s, i) => { if (!s.type) fail(`slide ${i + 1} has no "type"`); });
    if (!Array.isArray(t.quiz) || t.quiz.length !== 5) console.warn(`⚠ ${where}: the quiz should have exactly 5 questions (has ${(t.quiz || []).length})`);
    (t.quiz || []).forEach((q, i) => {
      if (!q.q || !Array.isArray(q.options) || q.options.length < 2 || typeof q.answer !== 'number' || q.answer >= q.options.length || !q.explain)
        fail(`quiz question ${i + 1} needs "q", "options", a valid "answer" index and "explain"`);
    });
    t.categoryKey = t.categoryKey || t.category.en.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return t;
  });
  const slugs = new Set();
  topics.forEach(t => { if (slugs.has(t.slug)) { console.error('Duplicate slug ' + t.slug); process.exit(1); } slugs.add(t.slug); });
  topics.sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || a.slug.localeCompare(b.slug));
  return topics;
}

/* ---------------------------------------------------------------- tailwind */
function buildTailwind() {
  if (!fs.existsSync(path.join(ROOT, 'node_modules', 'tailwindcss'))) { console.error('Run "npm install" first.'); process.exit(1); }
  execFileSync(process.execPath, [path.join(ROOT, 'node_modules', 'tailwindcss', 'lib', 'cli.js'), '-c', 'tailwind.config.js', '-i', 'tools/tailwind-input.css', '-o', 'classes/tailwind.css', '--minify'], { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'] });
}

/* ---------------------------------------------------------------- topic pages */
const PAGE_LEFT = [6, 20, 38, 56, 74, 88], PAGE_DUR = [24, 28, 22, 26, 25, 21], PAGE_DEL = [-2, -10, -5, -14, -8, -17];
const SLIDE_LEFT = [10, 34, 62, 85], SLIDE_DUR = [18, 20, 17, 19], SLIDE_DEL = [-3, -9, -6, -12];
function symbols(list, left, dur, del, inSlide) {
  return list.slice(0, left.length).map((ic, i) => `        <i class="fa-solid ${esc(ic)} bg-symbol" style="left: ${left[i]}%;${inSlide ? ' bottom: 0;' : ''} --sym-dur: ${dur[i]}s; animation-delay: ${del[i]}s;"></i>`).join('\n');
}

/* Plain-text copy of the lesson, shown before engine.js draws the slides
   (and to search engines and readers without JavaScript). */
const SEO = JSON.parse(read(T('../class-seo.json')));
function lessonText(t) {
  const isText = o => o && typeof o === 'object' && !Array.isArray(o) && typeof o.en === 'string';
  const SKIP = new Set(['sim', 'tag', 'image', 'icon', 'arrangement', 'type', 'website', 'phone', 'brandName', 'badge', 'num', 'color', 'emoji', 'aria', 'curve', 'frontTag', 'backTag', 'p', 'when', 'samples', 'picks', 'bars', 'eat', 'front', 'top']);
  const seen = new Set();
  const collect = (v, out) => {
    if (isText(v)) { const k = v.en.trim(); if (k && !seen.has(k)) { seen.add(k); out.push(v); } return; }
    if (Array.isArray(v)) v.forEach(x => collect(x, out));
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (!SKIP.has(k)) collect(x, out);
  };
  const parts = [];
  const list = out => { let h = '', li = []; const flush = () => { if (li.length) h += li.length > 1 ? `<ul>${li.map(x => `<li>${x}</li>`).join('')}</ul>` : `<p>${li[0]}</p>`; li = []; }; out.forEach(o => { if (o.en.length < 90) li.push(bi(o)); else { flush(); h += `<p>${bi(o)}</p>`; } }); flush(); return h; };
  t.slides.forEach(sl => {
    if (['front-branding', 'brand-vibrant', 'disclaimer', 'community-closing', 'poll', 'hours-poll', 'sources'].includes(sl.type)) return;
    const head = [sl.title, sl.heading, sl.tag].find(isText);
    if (head) seen.add(head.en.trim());
    const out = []; collect(sl, out);
    if (!head && !out.length) return;
    parts.push(`<section>${head ? `<h2>${bi(head)}</h2>` : ''}${list(out)}</section>`);
  });
  return parts.join('\n');
}
/* The same lesson as ordinary text under the player: it stays on the page, so readers
   and search engines get every slide, plus links to the other classes. */
/* One language per page: the Hindi waits in a comment, and build-hi.mjs swaps it in. */
const oneLang = h => h.replace(/<span class="en">([\s\S]*?)<\/span><span class="hi" lang="hi">([\s\S]*?)<\/span>/g, (m, e, x) => `${e}<!--hi:${x.replace(/--/g, '- -')}:hi-->`);
function lessonNotes(t, topics) {
  const others = topics.filter(x => x !== t);
  return oneLang(`<section id="lesson-notes" class="ln no-export" aria-label="Lesson text"><div class="ln-in">
<nav class="ln-crumb" aria-label="Breadcrumb"><a href="../../">${bi({ en: 'Home', hi: 'होम' })}</a> › <a href="../">${bi({ en: 'Health Classes', hi: 'हेल्थ क्लास' })}</a> › <span>${bi(t.title)}</span></nav>
<h2 class="ln-h">${bi({ en: 'Read this lesson: ' + t.title.en, hi: 'यह पाठ पढ़ें: ' + t.title.hi })}</h2>
<p class="ln-lead">${bi(t.summary)}</p>
<p class="ln-by">${bi({ en: 'By Nikhil Kamboj, Vedika Health and Wellness. General education, not medical advice.', hi: 'निखिल कंबोज, वेदिका हेल्थ एंड वेलनेस। सामान्य जानकारी, डॉक्टरी सलाह नहीं।' })} <time datetime="${esc(t.date || TODAY)}">${esc(t.date || TODAY)}</time></p>
<div class="ln-body">${lessonText(t)}</div>
<h2 class="ln-h">${bi({ en: 'More free health classes', hi: 'और फ्री हेल्थ क्लास' })}</h2>
<ul class="ln-more">${others.map(o => `<li><a href="../${esc(o.slug)}/"><b>${esc(o.emoji || '')} ${bi(o.title)}</b><span>${bi(o.summary)}</span></a></li>`).join('')}</ul>
<p class="ln-cta"><a href="../../book/">${bi({ en: 'Book a free consultation', hi: 'फ्री सलाह बुक करें' })}</a> <a href="../../studio/">${bi({ en: 'Try the wellness tools', hi: 'वेलनेस टूल आज़माएँ' })}</a></p>
</div></section>`);
}

/* The first slide's photo is the biggest thing on screen, but the engine only adds it
   after all the class scripts have run: tell the browser about it straight away. */
function preloadFirstImage(t) {
  const first = JSON.stringify((t.slides || [])[0] || {});
  const m = first.match(/"(\/img\/[^"]+\.(?:webp|jpe?g|png))"/);
  return m ? `<link rel="preload" as="image" href="${esc(m[1])}" fetchpriority="high">\n` : '';
}
function topicPage(t, i, topics, v) {
  const next = topics[i + 1] || null;
  const url = `${SITE}/classes/${t.slug}/`;
  const cfg = { base: '../', sim: hash(C('sim3d.js')), topic: t, next: next ? { slug: next.slug, title: next.title } : null };
  const seo = SEO[t.slug] || { en: [t.title.en, t.summary.en] };
  const jsonld = { '@context': 'https://schema.org', '@graph': [{
    '@type': ['Article', 'LearningResource'], '@id': url + '#lesson', headline: seo.en[0], alternativeHeadline: t.title.en, description: seo.en[1], image: abs(t.image),
    inLanguage: ['en', 'hi'], dateModified: TODAY, datePublished: t.date || TODAY, mainEntityOfPage: url, url, isAccessibleForFree: true,
    learningResourceType: ['Presentation', 'Quiz'], educationalLevel: 'Beginner', timeRequired: `PT${t.minutes || 10}M`, about: t.title.en.split(':')[0],
    author: { '@type': 'Person', name: 'Nikhil Kamboj', url: SITE + '/about/' },
    publisher: { '@type': 'Organization', name: 'Vedika Health and Wellness', url: SITE + '/', logo: { '@type': 'ImageObject', url: SITE + '/img/apple-touch-icon.png' } }
  }, { '@type': 'BreadcrumbList', itemListElement: [['Home', SITE + '/'], ['Health Classes', SITE + '/classes/'], [t.title.en, url]].map((x, n) => ({ '@type': 'ListItem', position: n + 1, name: x[0], item: x[1] })) }] };
  const syms = (t.symbols && t.symbols.length ? t.symbols : ['fa-leaf', 'fa-seedling', 'fa-heart-pulse', 'fa-bowl-food']);
  const map = {
    TITLE_EN: esc(t.title.en), SEO_TITLE: esc(seo.en[0]), LESSON_NOTES: lessonNotes(t, topics), TITLE_BI: bi(t.title), DESC_EN: esc(seo.en[1]), CANONICAL: url, OG_IMAGE: esc(abs(t.image)),
    JSONLD: safeJSON(jsonld), THEME_CLASS: t.theme || 'theme-wellness', ICON: esc(t.icon || 'fa-leaf'),
    PAGE_SYMBOLS: symbols(syms, PAGE_LEFT, PAGE_DUR, PAGE_DEL, false), SLIDE_SYMBOLS: symbols(syms, SLIDE_LEFT, SLIDE_DUR, SLIDE_DEL, true),
    LESSON_TEXT: `<div class="lesson-static"><h2>${bi(t.title)}</h2><p>${bi(t.summary)}</p></div>`, CONFIG_JSON: safeJSON(cfg), PRELOAD: preloadFirstImage(t), ...v
  };
  return read(T('topic.html')).replace(/\{\{([A-Z_]+)\}\}/g, (m, k) => { if (!(k in map)) throw new Error('Unknown placeholder ' + m); return map[k]; });
}


/* ---------------------------------------------------------------- cards */
const PALETTES = [['#0f766e', '#34d399'], ['#d97706', '#fcd34d'], ['#4d7c0f', '#fde047'], ['#7c3aed', '#c4b5fd'], ['#be123c', '#fda4af'], ['#0369a1', '#7dd3fc']];
function coverArt(t) {
  const c = t.cover || {};
  let h = 0; for (const ch of t.categoryKey + t.slug) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const pal = c.from ? [c.from, c.to] : PALETTES[h % PALETTES.length];
  const em = (c.emojis && c.emojis.length ? c.emojis : [t.emoji || '🥗']).slice(0, 6);
  const main = t.emoji || em[0];
  const pos = [[8, 14], [78, 10], [14, 66], [82, 62], [46, 6], [48, 74]];
  const floats = em.map((e, i) => `<i style="left:${pos[i][0]}%;top:${pos[i][1]}%;animation-delay:${-i * 1.3}s">${esc(e)}</i>`).join('');
  return `<div class="hc-art" style="--c1:${pal[0]};--c2:${pal[1]}" aria-hidden="true">${floats}<b>${esc(main)}</b></div>`;
}
function topicCard(t, prefix) {
  const search = [t.title.en, t.title.hi, t.summary.en, t.summary.hi, t.category.en, t.category.hi, ...(t.tags || [])].join(' ').toLowerCase();
  const level = t.level ? `<span>🎯 ${bi(t.level)}</span>` : '';
  return `<a class="card hc-card reveal in" href="${prefix}${esc(t.slug)}/" data-slug="${esc(t.slug)}" data-cat="${esc(t.categoryKey)}" data-search="${esc(search)}">
  <div class="hc-cover">${coverArt(t)}<span class="hc-tag">${bi(t.category)}</span><span class="hc-done">${bi({ en: 'Completed ✓', hi: 'पूरा ✓' })}</span></div>
  <div class="hc-body">
    <div class="hc-meta"><span>⏱ ${t.minutes || 10} ${bi({ en: 'min', hi: 'मिनट' })}</span><span>🖼 ${t.slides.length} ${bi({ en: 'slides', hi: 'स्लाइड' })}</span>${level}</div>
    <h3>${bi(t.title)}</h3>
    <p>${bi(t.summary)}</p>
    <div class="hc-prog" aria-hidden="true"><i></i></div>
    <div class="hc-badges"><span>${bi({ en: 'Slides + Article', hi: 'स्लाइड + लेख' })}</span><span>${bi({ en: '5-question quiz', hi: '5 प्रश्नों का क्विज़' })}</span><span>PDF · PPT · HTML</span><span>${bi({ en: 'Best score', hi: 'सर्वश्रेष्ठ' })}: <b class="hc-best">–</b></span></div>
  </div>
</a>`;
}

/* ---------------------------------------------------------------- home page section */
/* before/after slideshow, made from the stories in topics/testimonials.json */
function homeStories(topics) {
  const t = topics.find(x => x.slug === 'testimonials'); if (!t) return '';
  const src = p => esc('/' + p.replace(/^(\.\.\/)+/, '').replace(/^\//, ''));
  const list = t.slides.filter(s => s.type === 'transformation');
  const side = (s, k) => { const L = s[k + 'Photos'].map(p => p.image); return `<figure class="st-side ${k}"><div class="st-ph"><img src="${src(L[0])}" alt="${esc(s.title.en)}: ${k}" width="560" height="800" loading="lazy" decoding="async">${L.slice(1).map(x => `<img data-later="${src(x)}" alt="" width="560" height="800">`).join('')}<span class="st-tag">${bi(k === 'before' ? { en: 'Before', hi: 'पहले' } : { en: 'After', hi: 'बाद में' })}</span></div><figcaption><b>${s[k].kg} ${bi({ en: 'kg', hi: 'किलो' })}</b><span>${bi(s[k].date)}</span></figcaption></figure>`; };
  return `<!-- HOME-STORIES:START (generated by tools/build-classes.mjs from classes/topics/testimonials.json) -->
<section class="section st-home" id="stories"><div class="container"><div class="section-head reveal"><p class="eyebrow">${bi({ en: 'Real people · Real results', hi: 'असली लोग · असली बदलाव' })}</p><h2 class="title">${bi({ en: 'Before and After: See It for Yourself', hi: 'पहले और बाद: खुद देखिए' })}</h2></div>
<div class="st-show reveal" id="stShow" role="group" aria-roledescription="carousel" aria-label="Before and after stories">
${list.map((s, i) => `<article class="st-one${i ? '' : ' on'}" aria-hidden="${i ? 'true' : 'false'}"><div class="st-pair">${side(s, 'before')}<div class="st-lost"><small>${bi({ en: 'Lost', hi: 'घटा' })}</small><b>${s.before.kg - s.after.kg}</b><span>${bi({ en: 'kg', hi: 'किलो' })}</span></div>${side(s, 'after')}</div>
<div class="st-say"><h3>${bi(s.title)}</h3><p class="st-role">${bi(s.role)}</p><blockquote>${bi(s.quote)}</blockquote><ul>${s.after.items.slice(0, 3).map(x => `<li>${bi(x)}</li>`).join('')}</ul></div></article>`).join('\n')}
<div class="st-nav"><button type="button" class="st-btn-nav" data-step="-1" aria-label="Previous story">‹</button><div class="st-dots">${list.map((s, i) => `<button type="button" data-go="${i}" aria-label="${esc(s.title.en)}"${i ? '' : ' class="on"'}></button>`).join('')}</div><button type="button" class="st-btn-nav" data-step="1" aria-label="Next story">›</button></div></div>
<p class="st-note">${bi({ en: 'Individual results vary from person to person.', hi: 'हर व्यक्ति के परिणाम अलग होते हैं।' })} <a class="more" href="classes/testimonials/">${bi({ en: 'See all stories →', hi: 'सभी कहानियाँ देखें →' })}</a></p></div></section>
<!-- HOME-STORIES:END -->`;
}
function updateHome(topics) {
  const f = path.join(ROOT, 'index.html');
  let h = read(f);
  const sec = `<!-- HEALTH-CLASSES:START (generated by tools/build-classes.mjs, do not edit) -->
<section class="section mint hc-home"><div class="container"><div class="section-head reveal"><p class="eyebrow">${bi({ en: 'New · Learn & Practice', hi: 'नया · सीखें और परखें' })}</p><h2 class="title">${bi({ en: 'Health Classes: Learn Nutrition the Easy Way', hi: 'हेल्थ क्लासेस: पोषण आसान तरीके से सीखें' })}</h2><p class="sub">${bi({ en: 'Interactive lessons in Hindi and English. Read as slides or article, try the tools, take a 5-question quiz and download as PDF, PPT or web page.', hi: 'हिंदी और अंग्रेज़ी में इंटरैक्टिव पाठ। स्लाइड या लेख में पढ़ें, टूल्स आज़माएं, 5 प्रश्नों का क्विज़ दें और PDF, PPT या वेब पेज में डाउनलोड करें।' })}</p></div>
<div class="hc-grid">
${topics.slice(0, 6).map(t => topicCard(t, 'classes/').replace(/ data-search="[^"]*"/, '')).join('\n')}
</div>
<p class="center"><a class="more" href="classes/">${bi({ en: 'Open all Health Classes →', hi: 'सभी हेल्थ क्लासेस खोलें →' })}</a></p></div></section>
<!-- HEALTH-CLASSES:END -->`;
  h = h.replace(/data-sim-src="[^"]*"/, `data-sim-src="/classes/sim3d.js?v=${hash(C('sim3d.js'))}"`);
  h = h.replace(/<!-- HOME-STORIES:START[\s\S]*?HOME-STORIES:END -->\n?/, '').replace(/(<section class="hero[\s\S]*?<\/section>)\n?/, (m, a) => a + '\n' + homeStories(topics) + '\n');
  h = h.replace(/<!-- HEALTH-CLASSES:START[\s\S]*?HEALTH-CLASSES:END -->\n?/, '');
  if (!h.includes('classes/hub.css')) h = h.replace('</head>', '<link rel="stylesheet" href="classes/hub.css">\n</head>');
  const marker = '<section class="section "><div class="container"><div class="section-head reveal"><p class="eyebrow"><span class="en">Simple Nutrition Reads';
  if (!h.includes(marker)) { console.warn('⚠ homepage marker not found; home section not updated'); return; }
  h = h.replace(marker, sec + '\n' + marker);
  write(f, h);
}

/* ---------------------------------------------------------------- hub page */
function hubPage(topics, legacy, v) {
  const cats = [];
  topics.forEach(t => { if (!cats.find(c => c.key === t.categoryKey)) cats.push({ key: t.categoryKey, name: t.category }); });
  const chips = `<button type="button" data-cat="all" aria-pressed="true">${bi({ en: 'All', hi: 'सभी' })}</button>` +
    cats.map(c => `<button type="button" data-cat="${esc(c.key)}" aria-pressed="false">${bi(c.name)}</button>`).join('');
  const cards = topics.map(t => topicCard(t, '')).join('\n');
  const quick = legacy.length ? `<div class="hc-quick"><h2>${bi({ en: 'Quick reads', hi: 'छोटे लेख' })}</h2><div class="hc-grid">` + legacy.map(a => `<a class="card hc-card reveal in" href="${esc(a.href)}">
  <div class="hc-cover">${a.image ? `<img src="${esc(a.image)}" alt="" width="640" height="427" loading="lazy" decoding="async">` : ''}<span class="hc-tag">${bi(a.category)}</span></div>
  <div class="hc-body" style="padding-top:1.2rem"><div class="hc-meta"><span>📖 ${a.minutes} ${bi({ en: 'min read', hi: 'मिनट पढ़ें' })}</span></div><h3>${bi(a.title)}</h3><p>${bi(a.summary)}</p></div></a>`).join('\n') + `</div></div>` : '';
  const meta = {
    title: 'Health Classes: Interactive Nutrition Lessons',
    desc: 'Free interactive health classes in Hindi and English on protein, carbs, fats, fibre, water, sleep, muscles, sugar, food labels and diabetes: slides or article, a short quiz, and PDF or PowerPoint downloads.'
  };
  const head = `<title>${meta.title}</title>
<meta name="description" content="${meta.desc}">
<link rel="canonical" href="${SITE}/classes/">
<meta property="og:type" content="website"><meta property="og:site_name" content="Vedika Health and Wellness"><meta property="og:locale" content="en_IN"><meta name="twitter:card" content="summary_large_image">
<meta property="og:title" content="${meta.title}"><meta property="og:description" content="${meta.desc}">
<meta property="og:url" content="${SITE}/classes/"><meta property="og:image" content="${SITE}/img/og/hero-thali.jpg">
<meta name="theme-color" content="#2f7a35">
<script type="application/ld+json">${safeJSON({ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Health Classes', url: SITE + '/classes/', description: meta.desc, hasPart: topics.map(t => ({ '@type': 'Article', headline: t.title.en, url: `${SITE}/classes/${t.slug}/` })) })}</script>`;
  const top = read(T('site-top.html')).replace('{{HEAD_META}}', head).replace('</head>', `<link rel="stylesheet" href="hub.css?v=${v.V_HUBCSS}">\n</head>`);
  const main = `<main id="main">
<section class="page-hero"><div class="blob b1"></div><div class="blob b2"></div><div class="container"><p class="eyebrow">${bi({ en: 'Learn at your own pace', hi: 'अपनी गति से सीखें' })}</p><h1>${bi({ en: 'Health Classes', hi: 'हेल्थ क्लासेस' })}</h1><p>${bi({ en: 'Short interactive lessons on food and health. Read them as slides or as an article, test yourself with a quick quiz, and download them as PDF, PowerPoint or a web page.', hi: 'खाने और सेहत पर छोटे इंटरैक्टिव पाठ। इन्हें स्लाइड या लेख की तरह पढ़ें, छोटे क्विज़ से खुद को परखें और PDF, PowerPoint या वेब पेज में डाउनलोड करें।' })}</p></div></section>
<section class="section"><div class="container">
  <div class="hc-tools">
    <div class="hc-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="hcSearch" type="search" placeholder="Search classes · क्लास खोजें" aria-label="Search classes" autocomplete="off"></div>
    <div class="hc-chips" role="group" aria-label="Category">${chips}</div>
  </div>
  <p class="hc-count"><span id="hcCount">${topics.length}</span> ${bi({ en: 'classes', hi: 'क्लासेस' })}</p>
  <div class="hc-grid" id="hcGrid">
${cards}
  </div>
  <p class="hc-empty" id="hcEmpty">${bi({ en: 'No class matches your search yet. More classes are coming soon.', hi: 'आपकी खोज से कोई क्लास नहीं मिली। और क्लासेस जल्दी आ रही हैं।' })}</p>
  ${quick}
  <p class="hc-soon">${bi({ en: 'New classes are added regularly. Follow us on YouTube and Instagram to hear first.', hi: 'नई क्लासेस लगातार जुड़ती रहती हैं। सबसे पहले जानने के लिए यूट्यूब और इंस्टाग्राम पर जुड़ें।' })}</p>
</div></section>
</main>`;
  const bottom = read(T('site-bottom.html')).replace('<script src="../script.js" defer></script>', `<script src="hub.js?v=${v.V_HUBJS}" defer></script>\n<script src="../script.js" defer></script>`);
  return top + '\n' + main + '\n' + bottom;
}

/* ---------------------------------------------------------------- sitemap */
function updateSitemap(topics) {
  const f = path.join(ROOT, 'sitemap.xml');
  let x = read(f);
  x = x.replace(/<url><loc>[^<]*\/classes\/[^<]*<\/loc>[^\n]*<\/url>\n?/g, '');
  const urls = [`${SITE}/classes/`, ...topics.map(t => `${SITE}/classes/${t.slug}/`)];
  const add = urls.map(u => `<url><loc>${u}</loc><lastmod>${TODAY}</lastmod></url>`).join('\n') + '\n';
  x = x.replace('</urlset>', add + '</urlset>');
  write(f, x);
}

/* ---------------------------------------------------------------- run */
function main() {
  const topics = loadTopics();
  const legacy = fs.existsSync(C('legacy.json')) ? JSON.parse(read(C('legacy.json'))) : [];
  buildTailwind();
  const v = {
    V_TAILWIND: hash(C('tailwind.css')), V_CSS: hash(C('classes.css')), V_ENGINE: hash(C('engine.js')), V_EXTRA: hash(C('slides-extra.js')),
    V_QUIZ: hash(C('quiz.js')), V_ARTICLE: hash(C('article.js')), V_ANNOTATE: hash(C('annotate.js')), V_EXPORT: hash(C('export.js')), V_HUBCSS: hash(C('hub.css')), V_HUBJS: hash(C('hub.js'))
  };
  topics.forEach((t, i) => write(C(`${t.slug}/index.html`), topicPage(t, i, topics, v)));
  write(C('index.html'), hubPage(topics, legacy, v));
  write(C('catalog.json'), JSON.stringify(topics.map(t => ({ slug: t.slug, title: t.title, summary: t.summary, category: t.category, minutes: t.minutes, slides: t.slides.length, quiz: (t.quiz || []).length, url: `/classes/${t.slug}/` })), null, 1) + '\n');
  updateSitemap(topics);
  updateHome(topics);
  console.log(`✔ Health Classes built: ${topics.length} topic(s)`);
  topics.forEach(t => console.log(`   • /classes/${t.slug}/  (${t.slides.length} slides, ${(t.quiz || []).length} quiz questions)`));
}
main();

/* Hindi copies of every page under /hi/ */
await import('./build-hi.mjs');
