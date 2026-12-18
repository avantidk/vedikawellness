#!/usr/bin/env node
/* Builds one page per Wellness Studio tool and the "More tools" strip on /studio/.
   Run with:  npm run build   (or  node tools/build-studio.mjs)
   The page shell (header, menu, footer) is copied from studio/index.html, so edit that file for site-wide changes. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://' + fs.readFileSync(path.join(ROOT, 'CNAME'), 'utf8').trim();
const bi = (en, hi) => `<span class="en">${en}</span><span class="hi" lang="hi">${hi}</span>`;
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

const CORE = [
  { href: '#health', e: '🩺', en: 'Health Check (BMI / BMR)', hi: 'हेल्थ चेक (BMI / BMR)' },
  { href: '#plate', e: '🍛', en: 'Thali Calorie Calculator', hi: 'थाली कैलोरी कैलकुलेटर' },
  { href: '#sheet', e: '📋', en: 'Nutrition Sheet', hi: 'न्यूट्रिशन शीट' }
];
const TOOLS = [
  { dir: 'sugar/', root: 'sugarRoot', js: 'tools.js', e: '🥤', en: 'Sugar in Drinks', hi: 'पेय में छिपी चीनी',
    title: 'Sugar in Drinks Calculator: Chai, Cola, Juice & Lassi | Vedika Wellness',
    desc: 'Find out how much hidden sugar is in your daily chai, cold drink, juice, lassi and shakes. See teaspoons, calories and sugar per year against the WHO limit.',
    h1: ['How much sugar did you drink today?', 'आज आपने कितनी चीनी पी?'], sub: ['Tap the drinks you had and see the hidden sugar as teaspoons and sugar cubes.', 'जो पेय पिए उन पर टैप करें और छिपी चीनी चम्मच और क्यूब में देखें।'],
    card: ['16 Indian drinks, sugar cubes, WHO limit and smart swaps.', '16 भारतीय पेय, चीनी के क्यूब, WHO सीमा और बेहतर विकल्प।'] },
  { dir: 'salt-bp/', root: 'saltRoot', js: 'tools.js', e: '🧂', en: 'Salt & BP Tracker', hi: 'नमक और BP ट्रैकर',
    title: 'Salt & BP Tracker: Daily Sodium Calculator and BP Log | Vedika Wellness',
    desc: 'Count the hidden salt in pickle, papad, snacks and packet foods against the 5 g a day limit, and keep a simple blood pressure log with a chart.',
    h1: ['Salt and blood pressure tracker', 'नमक और ब्लड प्रेशर ट्रैकर'], sub: ['Add what you ate to see your sodium for the day, then log your BP readings and watch the trend.', 'जो खाया उसे जोड़कर दिन का सोडियम देखें, फिर अपनी BP रीडिंग लिखें और रुझान देखें।'],
    card: ['18 foods, sodium meter, and a BP log with chart.', '18 खाद्य, सोडियम मीटर और चार्ट के साथ BP लॉग।'] },
  { dir: 'workout-burn/', root: 'burnRoot', js: 'tools.js', e: '🔥', en: 'Workout Calorie Burn', hi: 'वर्कआउट कैलोरी बर्न',
    title: 'Workout Calorie Burn Calculator: Reps and Minutes to Calories | Vedika Wellness',
    desc: 'How many calories do 20 push-ups, a Surya Namaskar or 30 minutes of walking burn? Pick exercises, enter reps or minutes and get calories for your weight.',
    h1: ['How many calories did you burn?', 'आपने कितनी कैलोरी बर्न की?'], sub: ['Pick exercises, enter reps or minutes, and build your workout total.', 'एक्सरसाइज़ चुनें, रेप्स या मिनट भरें और अपने वर्कआउट का कुल देखें।'],
    card: ['37 exercises from push-ups to Surya Namaskar.', 'पुश-अप से सूर्य नमस्कार तक 37 एक्सरसाइज़।'] },
  { dir: 'muscle-explorer/', root: 'movesRoot', js: 'workout.js', e: '💪', en: 'Muscle Explorer', hi: 'मसल एक्सप्लोरर',
    title: 'Muscle Explorer: 50 Exercises and Yoga Asanas with Animated Form Guide | Vedika Wellness',
    desc: 'Animated guide to 50 exercises and yoga asanas for shoulders, core, legs, biceps, triceps, arms, back and yoga. See the muscles worked, correct form and common mistakes.',
    h1: ['Muscle Explorer: see the move, the muscles and the mistakes', 'मसल एक्सप्लोरर: मूवमेंट, मांसपेशियां और गलतियां'], sub: ['Choose a muscle group and watch the animated figure show the correct form.', 'मांसपेशी समूह चुनें और सही तरीका चलती आकृति में देखें।'],
    card: ['50 animated moves, targeted muscles, steps and mistakes.', '50 एनिमेटेड मूव, काम करने वाली मांसपेशियां, तरीका और गलतियां।'] }
];

const idx = read('studio/index.html');
const mainAt = idx.indexOf('<main id="main">');
const head0 = idx.slice(0, mainAt);
const ctaAt = idx.indexOf('<div class="cta-row');
const tail0 = idx.slice(ctaAt);

/* relative URLs need one more "../" in a sub-folder */
const deeper = html => html.replace(/\b(href|src)="(?!https?:|mailto:|tel:|#|data:|\/|\.\.\/\.\.\/)([^"]*)"/g, (m, a, u) => `${a}="../${u}"`);
const setMeta = (html, t) => html
  .replace(/<title>[\s\S]*?<\/title>/, `<title>${t.title.replace(/&/g, '&amp;')}</title>`)
  .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${t.desc}">`)
  .replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${SITE}/studio/${t.dir}">`)
  .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${t.title.replace(/&/g, '&amp;')}">`)
  .replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${t.desc}">`)
  .replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${SITE}/studio/${t.dir}">`);

function switcher(cur, prefix) {
  const core = CORE.map(c => `<a href="${prefix}${c.href}"><i>${c.e}</i>${bi(c.en, c.hi)}</a>`);
  const more = TOOLS.map(t => `<a href="${prefix === '' ? t.dir : '../' + t.dir}"${cur === t.dir ? ' aria-current="page" class="on"' : ''}><i>${t.e}</i>${bi(t.en, t.hi)}</a>`);
  return `<nav class="st-switch" aria-label="Wellness Studio tools">${core.concat(more).join('')}</nav>`;
}

/* tool pages */
for (const t of TOOLS) {
  const ld = { '@context': 'https://schema.org', '@type': 'WebApplication', name: t.en, url: `${SITE}/studio/${t.dir}`, applicationCategory: 'HealthApplication', operatingSystem: 'Any', description: t.desc, offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' }, publisher: { '@type': 'Organization', name: 'Vedika Health & Wellness' } };
  let head = setMeta(deeper(head0), t);
  head = head.replace('</head>', `<link rel="stylesheet" href="../tools.css">\n<script type="application/ld+json">${JSON.stringify(ld)}</script>\n</head>`);
  const wa = `https://wa.me/?text=${encodeURIComponent(t.en + ' | Vedika Wellness Studio ' + SITE + '/studio/' + t.dir)}`;
  const body = `<main id="main">
<section class="st"><div class="container">
<header class="st-head">
  <div class="st-head-text"><span class="st-kicker">${bi('Vedika Wellness Studio', 'वेदिका वेलनेस स्टूडियो')}</span>
  <h1>${bi(t.h1[0], t.h1[1])}</h1>
  <p class="st-sub">${bi(t.sub[0], t.sub[1])}</p></div>
  <div class="st-tools"><a class="st-btn primary" href="${wa}" target="_blank" rel="noopener">${bi('Share on WhatsApp', 'व्हाट्सएप पर शेयर')}</a></div>
</header>
${switcher(t.dir, '../')}
<div id="${t.root}"></div>
<p class="st-disc">${bi('For general awareness only, not medical advice.', 'केवल सामान्य जानकारी के लिए, चिकित्सीय सलाह नहीं।')}</p>
</div></section>
`;
  let tail = deeper(tail0).replace(/<script type="application\/json" id="foodData">[\s\S]*?<\/script>\n?/, '');
  tail = tail.replace('<script src="../../script.js" defer></script>', `<script src="../../script.js" defer></script>\n<script src="../${t.js}" defer></script>`);
  const out = path.join(ROOT, 'studio', t.dir, 'index.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, head + body + tail);
}

/* "More tools" strip on /studio/ */
const cards = TOOLS.map(t => `<a class="st-more-card" href="${t.dir}"><i>${t.e}</i><div><b>${bi(t.en, t.hi)}</b><small>${bi(t.card[0], t.card[1])}</small></div><span aria-hidden="true">→</span></a>`).join('');
const strip = `<!-- MORE-TOOLS:START (generated by tools/build-studio.mjs) -->
<section class="st-more"><h2 class="st-sub-h">${bi('More free tools', 'और मुफ्त टूल्स')}</h2><div class="st-more-grid">${cards}</div></section>
<!-- MORE-TOOLS:END -->
`;
let page = idx.replace(/<!-- MORE-TOOLS:START[\s\S]*?MORE-TOOLS:END -->\n?/, '');
page = page.replace('<p class="st-disc">', strip + '<p class="st-disc">');
if (!page.includes('tools.css')) page = page.replace('</head>', '<link rel="stylesheet" href="tools.css">\n</head>');
fs.writeFileSync(path.join(ROOT, 'studio/index.html'), page);

/* sitemap */
const sm = path.join(ROOT, 'sitemap.xml');
let x = fs.readFileSync(sm, 'utf8').replace(/<url><loc>[^<]*\/studio\/[^<]+<\/loc>[^\n]*<\/url>\n?/g, '');
const today = new Date().toISOString().slice(0, 10);
x = x.replace('</urlset>', TOOLS.map(t => `<url><loc>${SITE}/studio/${t.dir}</loc><lastmod>${today}</lastmod></url>`).join('\n') + '\n</urlset>');
fs.writeFileSync(sm, x);
console.log('✔ Studio tool pages built: ' + TOOLS.map(t => '/studio/' + t.dir).join(', '));
