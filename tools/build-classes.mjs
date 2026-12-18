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

function topicPage(t, i, topics, v) {
  const next = topics[i + 1] || null;
  const url = `${SITE}/classes/${t.slug}/`;
  const cfg = { base: '../', topic: t, next: next ? { slug: next.slug, title: next.title } : null };
  const jsonld = {
    '@context': 'https://schema.org', '@type': 'Article', headline: t.title.en, description: t.summary.en, image: t.image,
    inLanguage: ['en', 'hi'], dateModified: t.date || TODAY, datePublished: t.date || TODAY, mainEntityOfPage: url,
    author: { '@type': 'Person', name: 'Nikhil Kamboj' },
    publisher: { '@type': 'Organization', name: 'Vedika Health & Wellness', url: SITE + '/' }
  };
  const syms = (t.symbols && t.symbols.length ? t.symbols : ['fa-leaf', 'fa-seedling', 'fa-heart-pulse', 'fa-bowl-food']);
  const map = {
    TITLE_EN: esc(t.title.en), DESC_EN: esc(t.summary.en), CANONICAL: url, OG_IMAGE: esc(t.image || ''),
    JSONLD: safeJSON(jsonld), THEME_CLASS: t.theme || 'theme-wellness', ICON: esc(t.icon || 'fa-leaf'),
    PAGE_SYMBOLS: symbols(syms, PAGE_LEFT, PAGE_DUR, PAGE_DEL, false), SLIDE_SYMBOLS: symbols(syms, SLIDE_LEFT, SLIDE_DUR, SLIDE_DEL, true),
    CONFIG_JSON: safeJSON(cfg), ...v
  };
  return read(T('topic.html')).replace(/\{\{([A-Z_]+)\}\}/g, (m, k) => { if (!(k in map)) throw new Error('Unknown placeholder ' + m); return map[k]; });
}

/* ---------------------------------------------------------------- hub page */
function hubPage(topics, legacy, v) {
  const cats = [];
  topics.forEach(t => { if (!cats.find(c => c.key === t.categoryKey)) cats.push({ key: t.categoryKey, name: t.category }); });
  const chips = `<button type="button" data-cat="all" aria-pressed="true">${bi({ en: 'All', hi: 'सभी' })}</button>` +
    cats.map(c => `<button type="button" data-cat="${esc(c.key)}" aria-pressed="false">${bi(c.name)}</button>`).join('');
  const cards = topics.map(t => {
    const search = [t.title.en, t.title.hi, t.summary.en, t.summary.hi, t.category.en, t.category.hi, ...(t.tags || [])].join(' ').toLowerCase();
    const level = t.level ? `<span>🎯 ${bi(t.level)}</span>` : '';
    return `<a class="card hc-card reveal in" href="${esc(t.slug)}/" data-slug="${esc(t.slug)}" data-cat="${esc(t.categoryKey)}" data-search="${esc(search)}">
  <div class="hc-cover">${t.image ? `<img src="${esc(t.image)}" alt="" width="640" height="400" loading="lazy" decoding="async">` : ''}<span class="hc-tag">${bi(t.category)}</span><span class="hc-done">${bi({ en: 'Completed ✓', hi: 'पूरा ✓' })}</span><span class="hc-ico" aria-hidden="true">${esc(t.emoji || '🥗')}</span></div>
  <div class="hc-body">
    <div class="hc-meta"><span>⏱ ${t.minutes || 10} ${bi({ en: 'min', hi: 'मिनट' })}</span><span>🖼 ${t.slides.length} ${bi({ en: 'slides', hi: 'स्लाइड' })}</span>${level}</div>
    <h3>${bi(t.title)}</h3>
    <p>${bi(t.summary)}</p>
    <div class="hc-prog" aria-hidden="true"><i></i></div>
    <div class="hc-badges"><span>${bi({ en: 'Slides + Article', hi: 'स्लाइड + लेख' })}</span><span>${bi({ en: '5-question quiz', hi: '5 प्रश्नों का क्विज़' })}</span><span>PDF · PPT · HTML</span><span>${bi({ en: 'Best score', hi: 'सर्वश्रेष्ठ' })}: <b class="hc-best">–</b></span></div>
  </div>
</a>`;
  }).join('\n');
  const quick = legacy.length ? `<div class="hc-quick"><h2>${bi({ en: 'Quick reads', hi: 'छोटे लेख' })}</h2><div class="hc-grid">` + legacy.map(a => `<a class="card hc-card reveal in" href="${esc(a.href)}">
  <div class="hc-cover">${a.image ? `<img src="${esc(a.image)}" alt="" width="640" height="427" loading="lazy" decoding="async">` : ''}<span class="hc-tag">${bi(a.category)}</span></div>
  <div class="hc-body" style="padding-top:1.2rem"><div class="hc-meta"><span>📖 ${a.minutes} ${bi({ en: 'min read', hi: 'मिनट पढ़ें' })}</span></div><h3>${bi(a.title)}</h3><p>${bi(a.summary)}</p></div></a>`).join('\n') + `</div></div>` : '';
  const meta = {
    title: 'Health Classes: Interactive Nutrition &amp; Wellness Lessons | Vedika Wellness',
    desc: 'Free interactive health classes in Hindi and English: slides or article, a 5-question quiz at the end, and downloads as PDF, PowerPoint or web page. Protein, carbohydrates, fats and more.'
  };
  const head = `<title>${meta.title}</title>
<meta name="description" content="${meta.desc}">
<link rel="canonical" href="${SITE}/classes/">
<meta property="og:type" content="website"><meta property="og:site_name" content="Vedika Health &amp; Wellness"><meta property="og:locale" content="en_IN"><meta name="twitter:card" content="summary_large_image">
<meta property="og:title" content="${meta.title}"><meta property="og:description" content="${meta.desc}">
<meta property="og:url" content="${SITE}/classes/"><meta property="og:image" content="${SITE}/img/hero-thali.webp">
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
    V_QUIZ: hash(C('quiz.js')), V_ARTICLE: hash(C('article.js')), V_EXPORT: hash(C('export.js')), V_HUBCSS: hash(C('hub.css')), V_HUBJS: hash(C('hub.js'))
  };
  topics.forEach((t, i) => write(C(`${t.slug}/index.html`), topicPage(t, i, topics, v)));
  write(C('index.html'), hubPage(topics, legacy, v));
  write(C('catalog.json'), JSON.stringify(topics.map(t => ({ slug: t.slug, title: t.title, summary: t.summary, category: t.category, minutes: t.minutes, slides: t.slides.length, quiz: (t.quiz || []).length, url: `/classes/${t.slug}/` })), null, 1) + '\n');
  updateSitemap(topics);
  console.log(`✔ Health Classes built: ${topics.length} topic(s)`);
  topics.forEach(t => console.log(`   • /classes/${t.slug}/  (${t.slides.length} slides, ${(t.quiz || []).length} quiz questions)`));
}
main();
