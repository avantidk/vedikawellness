#!/usr/bin/env node
/* Builds one page per Wellness Studio tool and the "More tools" strip on /studio/.
   Run with:  npm run build   (or  node tools/build-studio.mjs)
   Also builds the /studio/ hub page. The page shell (header, menu, footer) is copied from studio/index.html, so edit that file's shell for site-wide changes;
   the hub content is regenerated every run, and the three core tools' markup lives in tools/templates/studio-*.html. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://' + fs.readFileSync(path.join(ROOT, 'CNAME'), 'utf8').trim();
const bi = (en, hi) => `<span class="en">${en}</span><span class="hi" lang="hi">${hi}</span>`;
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

/* The three core tools: their markup lives in tools/templates/studio-*.html and they share the studio code in script.js */
const CORE = [
  { dir: 'health-check/', tpl: 'health', g: 1, k: 'health', c: '#0d7a4c', en: 'Health Check (BMI / BMR)', hi: 'हेल्थ चेक (BMI / BMR)', actions: true,
    title: 'Health Check: BMI, BMR, Ideal Weight & Daily Calorie Calculator | Vedika Wellness',
    desc: 'Free BMI and BMR calculator with Indian BMI ranges. See your ideal weight, daily calories for fat loss or healthy gain, water and protein needs, and waist-to-height ratio.',
    h1: ['Health Check: BMI, BMR and daily calories', 'हेल्थ चेक: BMI, BMR और रोज़ की कैलोरी'], sub: ['Enter your details to see your BMI on the Indian scale, BMR, ideal weight, calories, water and protein.', 'अपनी जानकारी भरें और भारतीय मानक पर BMI, BMR, आदर्श वजन, कैलोरी, पानी और प्रोटीन देखें।'],
    card: ['BMI on the Indian scale, BMR, ideal weight and daily calorie targets.', 'भारतीय मानक पर BMI, BMR, आदर्श वजन और रोज़ की कैलोरी।'],
    tags: [['BMI & BMR', 'BMI और BMR'], ['Ideal weight', 'आदर्श वजन'], ['Water & protein', 'पानी और प्रोटीन']] },
  { dir: 'thali-calculator/', tpl: 'plate', g: 1, k: 'plate', c: '#c2410c', en: 'Thali Calorie Calculator', hi: 'थाली कैलोरी कैलकुलेटर', actions: true,
    title: 'Indian Thali Calorie Calculator: Roti, Dal, Rice & Sabzi | Vedika Wellness',
    desc: 'Build your Indian thali with roti, rice, dal, sabzi and chai and see calories, protein, carbs, fat and fibre. Compare ready-made plates side by side.',
    h1: ['Indian Thali Calorie Calculator', 'भारतीय थाली कैलोरी कैलकुलेटर'], sub: ['Drag or tap foods onto the thali to see calories, protein, carbs, fat and fibre for your plate.', 'भोजन को थाली पर खींचें या टैप करें और अपनी थाली की कैलोरी, प्रोटीन, कार्ब्स, फैट और फाइबर देखें।'],
    card: ['Build an Indian plate and see calories, protein, carbs, fat and fibre.', 'भारतीय थाली बनाएं और कैलोरी, प्रोटीन, कार्ब्स, फैट, फाइबर देखें।'],
    tags: [['Drag & drop thali', 'थाली बनाएं'], ['Macros', 'पोषण'], ['Compare plates', 'थाली तुलना']] },
  { dir: 'nutrition-sheet/', tpl: 'sheet', g: 1, k: 'sheet', c: '#2563eb', en: 'Nutrition Sheet', hi: 'न्यूट्रिशन शीट', actions: false,
    title: 'Indian Food Nutrition Sheet: Protein, Fibre & Calories Table | Vedika Wellness',
    desc: 'Searchable table of everyday Indian foods with calories, protein, carbs, fat and fibre. Filter high-protein, high-fibre and low-calorie foods and sort any column.',
    h1: ['Self-help nutrition sheet', 'सेल्फ-हेल्प न्यूट्रिशन शीट'], sub: ['Search everyday Indian foods, filter high-protein or high-fibre picks and sort by any nutrient.', 'रोज़ के भारतीय भोजन खोजें, हाई-प्रोटीन या हाई-फाइबर चुनें और किसी भी पोषक तत्व से क्रम लगाएं।'],
    card: ['Searchable table of Indian foods: calories, protein, fibre and more.', 'भारतीय भोजन की तालिका: कैलोरी, प्रोटीन, फाइबर और भी।'],
    tags: [['Search & sort', 'खोजें और क्रम'], ['High protein', 'हाई प्रोटीन'], ['Printable', 'प्रिंट करें']] }
];
const GROUPS = [
  { g: 1, en: 'Health & nutrition', hi: 'सेहत और पोषण', sen: 'Know your numbers and what is on your plate.', shi: 'अपने नंबर और अपनी थाली को समझें।' },
  { g: 2, en: 'Trackers & fitness', hi: 'ट्रैकर और फिटनेस', sen: 'Track sugar, salt and BP, and move better.', shi: 'चीनी, नमक और BP ट्रैक करें, और सही एक्सरसाइज़ करें।' }
];
/* line icons (same set as the site menu in script.js) */
const ICONS = {
  health: '<path d="M3 12h4l2-5 4 10 2-5h6"/>',
  plate: '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="3.5"/>',
  sheet: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/>',
  sugar: '<path d="M7 8h10l-1.2 12.2a1 1 0 0 1-1 .8H9.2a1 1 0 0 1-1-.8zM6 8h12M14 8l1.5-5H18"/><path d="M8 13h8"/>',
  salt: '<path d="M8 9h8l1 11a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/><circle cx="11" cy="5" r=".4"/><circle cx="13" cy="5" r=".4"/><path d="M10 15h4"/>',
  burn: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  muscle: '<path d="M14.4 14.4 9.6 9.6M18.66 21.49a2 2 0 1 1-2.83-2.83l-1.77 1.77a2 2 0 1 1-2.83-2.83l6.36-6.36a2 2 0 1 1 2.83 2.83l-1.77 1.77a2 2 0 1 1 2.83 2.83zM21.5 21.5l-1.4-1.4M3.9 3.9 2.5 2.5M6.4 12.77a2 2 0 1 1-2.83-2.83l1.77-1.77a2 2 0 1 1-2.83-2.83l2.83-2.83a2 2 0 1 1 2.83 2.83l1.77-1.77a2 2 0 1 1 2.83 2.83z"/>'
};
ICONS.inside = '<path d="M10 3h4v3c0 1 2 2 2 4v10a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V10c0-2 2-3 2-4z"/><path d="M8 13h8"/><circle cx="17.5" cy="16.5" r="2.5"/><path d="m19.3 18.3 2 2"/>';
const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>`;
const TOOLS = [
  { dir: 'whats-inside/', g: 1, k: 'inside', c: '#c2255c', tags: [['15 drinks','15 पेय'],['Jams & sauces','जैम और सॉस'],['Every ingredient','हर सामग्री'],['Real amounts','असली मात्रा']], root: 'insideRoot', js: 'inside.js', e: '🔍', en: "What's Inside", hi: 'अंदर क्या है',
    title: "What's Inside Coke, Frooti, Sting, Kissan Jam, Ketchup and More: Ingredients and Safe Amount | Vedika Wellness",
    desc: 'See the real ingredient list of 15 popular Indian drinks (Coke, Pepsi, Thums Up, Sprite, 7Up, Limca, Mountain Dew, Fanta, Mirinda, Appy Fizz, Frooti, Maaza, Slice, Real, Sting) plus jams and sauces (Kissan Jam, Mapro Jam, Kissan Ketchup, Maggi Hot & Sweet), how much is safe, and how much water, sugar, fruit, salt, acid and caffeine is in each, separated out in a clear bottle.',
    h1: ["What's inside the bottle?", 'बोतल के अंदर क्या है?'], sub: ['Drinks, jams and sauces as you buy them, next to the same pack with every ingredient separated and measured.', 'पेय, जैम और सॉस जैसे आप खरीदते हैं, उनके बगल में वही पैक जिसमें हर सामग्री अलग करके नापी गई है।'],
    card: ['Real ingredient lists and the amount of each, shown in a clear bottle.', 'असली सामग्री सूची और हर चीज़ की मात्रा, एक पारदर्शी बोतल में।'] },
  { dir: 'sugar/', g: 2, k: 'sugar', c: '#db2777', tags: [['16 drinks','16 पेय'],['WHO limit','WHO सीमा'],['Smart swaps','बेहतर विकल्प']], root: 'sugarRoot', js: 'tools.js', e: '🥤', en: 'Sugar in Drinks', hi: 'पेय में छिपी चीनी',
    title: 'Sugar in Drinks Calculator: Chai, Cola, Juice & Lassi | Vedika Wellness',
    desc: 'Find out how much hidden sugar is in your daily chai, cold drink, juice, lassi and shakes. See teaspoons, calories and sugar per year against the WHO limit.',
    h1: ['How much sugar did you drink today?', 'आज आपने कितनी चीनी पी?'], sub: ['Tap the drinks you had and see the hidden sugar as teaspoons and sugar cubes.', 'जो पेय पिए उन पर टैप करें और छिपी चीनी चम्मच और क्यूब में देखें।'],
    card: ['16 Indian drinks, sugar cubes, WHO limit and smart swaps.', '16 भारतीय पेय, चीनी के क्यूब, WHO सीमा और बेहतर विकल्प।'] },
  { dir: 'salt-bp/', g: 2, k: 'salt', c: '#0891b2', tags: [['Sodium meter','सोडियम मीटर'],['BP log','BP लॉग'],['Trend chart','चार्ट']], root: 'saltRoot', js: 'tools.js', e: '🧂', en: 'Salt & BP Tracker', hi: 'नमक और BP ट्रैकर',
    title: 'Salt & BP Tracker: Daily Sodium Calculator and BP Log | Vedika Wellness',
    desc: 'Count the hidden salt in pickle, papad, snacks and packet foods against the 5 g a day limit, and keep a simple blood pressure log with a chart.',
    h1: ['Salt and blood pressure tracker', 'नमक और ब्लड प्रेशर ट्रैकर'], sub: ['Add what you ate to see your sodium for the day, then log your BP readings and watch the trend.', 'जो खाया उसे जोड़कर दिन का सोडियम देखें, फिर अपनी BP रीडिंग लिखें और रुझान देखें।'],
    card: ['18 foods, sodium meter, and a BP log with chart.', '18 खाद्य, सोडियम मीटर और चार्ट के साथ BP लॉग।'] },
  { dir: 'workout-burn/', g: 2, k: 'burn', c: '#ea580c', tags: [['37 exercises','37 एक्सरसाइज़'],['Reps or minutes','रेप्स या मिनट'],['Your weight','आपका वजन']], root: 'burnRoot', js: 'tools.js', e: '🔥', en: 'Workout Calorie Burn', hi: 'वर्कआउट कैलोरी बर्न',
    title: 'Workout Calorie Burn Calculator: Reps and Minutes to Calories | Vedika Wellness',
    desc: 'How many calories do 20 push-ups, a Surya Namaskar or 30 minutes of walking burn? Pick exercises, enter reps or minutes and get calories for your weight.',
    h1: ['How many calories did you burn?', 'आपने कितनी कैलोरी बर्न की?'], sub: ['Pick exercises, enter reps or minutes, and build your workout total.', 'एक्सरसाइज़ चुनें, रेप्स या मिनट भरें और अपने वर्कआउट का कुल देखें।'],
    card: ['37 exercises from push-ups to Surya Namaskar.', 'पुश-अप से सूर्य नमस्कार तक 37 एक्सरसाइज़।'] },
  { dir: 'muscle-explorer/', g: 2, k: 'muscle', c: '#7c3aed', tags: [['50 moves','50 मूव'],['Yoga asanas','योगासन'],['Form tips','सही तरीका']], root: 'movesRoot', js: 'workout.js', e: '💪', en: 'Muscle Explorer', hi: 'मसल एक्सप्लोरर',
    title: 'Muscle Explorer: 50 Exercises and Yoga Asanas with Animated Form Guide | Vedika Wellness',
    desc: 'Animated guide to 50 exercises and yoga asanas for shoulders, core, legs, biceps, triceps, arms, back and yoga. See the muscles worked, correct form and common mistakes.',
    h1: ['Muscle Explorer: see the move, the muscles and the mistakes', 'मसल एक्सप्लोरर: मूवमेंट, मांसपेशियां और गलतियां'], sub: ['Choose a muscle group and watch the animated figure show the correct form.', 'मांसपेशी समूह चुनें और सही तरीका चलती आकृति में देखें।'],
    card: ['50 animated moves, targeted muscles, steps and mistakes.', '50 एनिमेटेड मूव, काम करने वाली मांसपेशियां, तरीका और गलतियां।'] }
];

const ALL = CORE.concat(TOOLS);
const idx = read('studio/index.html');
const mainAt = idx.indexOf('<main id="main">');
const head0 = idx.slice(0, mainAt);
const ctaAt = idx.indexOf('<div class="cta-row');
const tail0 = idx.slice(ctaAt);
const T = f => read('tools/templates/' + f);
/* green "book a call" band: opened here, closed by the shared tail (its cta-row ends with </div></section>) */
const BAND = () => T('studio-cta.html');

/* relative URLs need one more "../" in a sub-folder */
const deeper = html => html.replace(/\b(href|src)="(?!https?:|mailto:|tel:|#|data:|\/|\.\.\/\.\.\/)([^"]*)"/g, (m, a, u) => `${a}="../${u}"`);
const setMeta = (html, t, url) => html
  .replace(/<title>[\s\S]*?<\/title>/, `<title>${t.title.replace(/&/g, '&amp;')}</title>`)
  .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${t.desc}">`)
  .replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`)
  .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${t.title.replace(/&/g, '&amp;')}">`)
  .replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${t.desc}">`)
  .replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`);
const withToolsCss = (html, href) => html.includes('tools.css') ? html : html.replace('</head>', `<link rel="stylesheet" href="${href}">\n</head>`);

/* strip of all 7 tools shown on every tool page */
function switcher(cur) {
  const a = t => `<a href="../${t.dir}" style="--c:${t.c}"${cur === t.dir ? ' aria-current="page" class="on"' : ''}><span class="sw-ic">${icon(t.k)}</span>${bi(t.en, t.hi)}</a>`;
  return `<nav class="st-switch" aria-label="Wellness Studio tools"><a class="sw-home" href="../">${bi('← All tools', '← सभी टूल्स')}</a>${ALL.map(a).join('')}</nav>`;
}
/* one Share button that opens a menu (summary pages get Download and Copy data too) */
const SVG = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICO = {
  print: '<use href="#i-print"/>', download: '<use href="#i-download"/>', copy: '<use href="#i-copy"/>',
  link: '<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
  wa: '<path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.3z"/><path d="M9 8.5c.3 2.6 2.6 5.3 5.5 6l1.3-1.3-1.8-1-1 .8c-1-.4-2-1.4-2.5-2.5l.8-1-1-1.8z"/>',
  social: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
  tg: '<path d="m21 4-18 7 6 2 2 6 3-4 5 4z"/><path d="m9 13 9-7"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>'
};
function shareMenu(full) {
  const item = (attr, ic, en, hi, den, dhi) => `<button type="button" class="sh-item" role="menuitem" ${attr}>${SVG(ICO[ic])}<span><b>${bi(en, hi)}</b><small>${bi(den, dhi)}</small></span></button>`;
  const items = full ? [
    item('id="actPrint"', 'print', 'Print / PDF', 'प्रिंट / PDF', 'Print or save as PDF', 'प्रिंट करें या PDF सेव करें'),
    item('id="actDownload"', 'download', 'Download', 'डाउनलोड', 'Save your summary as a file', 'अपना सारांश फ़ाइल में सेव करें'),
    item('id="actCopy"', 'copy', 'Copy data', 'डेटा कॉपी करें', 'Copy your results as text', 'अपने नतीजे टेक्स्ट में कॉपी करें'),
  ] : [
    item('data-act="print"', 'print', 'Print / PDF', 'प्रिंट / PDF', 'Print or save as PDF', 'प्रिंट करें या PDF सेव करें'),
    item('data-act="copy-link"', 'link', 'Copy link', 'लिंक कॉपी करें', 'Copy this page link', 'इस पेज का लिंक कॉपी करें'),
  ];
  items.push(item('data-act="social" aria-expanded="false" aria-controls="shSoc"', 'social', 'Share on Social Media', 'सोशल मीडिया पर शेयर', 'WhatsApp, Facebook, X, LinkedIn and more', 'व्हाट्सएप, फ़ेसबुक, X, लिंक्डइन और भी'));
  const net = (k, label, glyph) => `<button type="button" class="sh-net n-${k}" data-net="${k}" role="menuitem"${k === 'more' ? ' hidden' : ''}><i aria-hidden="true">${glyph}</i><span>${label}</span></button>`;
  const soc = `<div class="sh-soc" id="shSoc" hidden>
        ${net('wa', 'WhatsApp', SVG(ICO.wa))}${net('fb', 'Facebook', '<b>f</b>')}${net('x', 'X', '<b>𝕏</b>')}${net('li', 'LinkedIn', '<b>in</b>')}${net('tg', 'Telegram', SVG(ICO.tg))}${net('mail', 'Email', SVG(ICO.mail))}${net('more', 'More', SVG(ICO.more))}
      </div>`;
  return `<div class="st-tools"><div class="st-share">
    <button type="button" class="st-btn primary sh-btn" aria-haspopup="menu" aria-expanded="false" aria-controls="shareMenu"><svg class="ic" aria-hidden="true"><use href="#i-share"/></svg><span>${bi('Share', 'शेयर')}</span><svg class="ic sh-caret" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
    <div class="sh-menu" id="shareMenu" role="menu" hidden>
      ${items.join('\n      ')}
      ${soc}
    </div>
  </div></div>`;
}

/* tool pages */
for (const t of ALL) {
  const url = `${SITE}/studio/${t.dir}`;
  const ld = { '@context': 'https://schema.org', '@type': 'WebApplication', name: t.en, url, applicationCategory: 'HealthApplication', operatingSystem: 'Any', description: t.desc, offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' }, publisher: { '@type': 'Organization', name: 'Vedika Health & Wellness' } };
  let head = withToolsCss(setMeta(deeper(head0), t, url), '../tools.css');
  head = head.replace('</head>', `<script type="application/ld+json">${JSON.stringify(ld)}</script>\n</head>`);
  const tools = shareMenu(!!(t.tpl && t.actions));
  const content = t.tpl ? `<div class="st-pane">\n${T(`studio-${t.tpl}.html`)}</div>\n${deeper(T('studio-data.html'))}` : `<div id="${t.root}"></div>\n`;
  const body = `<main id="main">
<section class="st"><div class="container">
<header class="st-head">
  <div class="st-head-text"><span class="st-kicker">${bi('Vedika Wellness Studio', 'वेदिका वेलनेस स्टूडियो')}</span>
  <h1>${bi(t.h1[0], t.h1[1])}</h1>
  <p class="st-sub">${bi(t.sub[0], t.sub[1])}</p></div>
  ${tools}
</header>
${switcher(t.dir)}
${content}<p class="st-disc">${bi('For general awareness only, not medical advice.', 'केवल सामान्य जानकारी के लिए, चिकित्सीय सलाह नहीं।')}</p>
</div></section>
`;
  let tail = deeper(tail0);
  if (t.js) tail = tail.replace('<script src="../../script.js" defer></script>', `<script src="../../script.js" defer></script>\n<script src="../${t.js}" defer></script>`);
  const out = path.join(ROOT, 'studio', t.dir, 'index.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, head + body + BAND() + tail);
}

/* /studio/ : the hub that lists every tool */
const card = t => `<a class="hub-card" href="${t.dir}" style="--c:${t.c}">
  <span class="hub-ic">${icon(t.k)}</span>
  <span class="hub-tx"><h3>${bi(t.en, t.hi)}</h3><p>${bi(t.card[0], t.card[1])}</p>
  <span class="hub-tags">${t.tags.map(x => `<span>${bi(x[0], x[1])}</span>`).join('')}</span></span>
  <span class="hub-go">${bi('Open tool', 'टूल खोलें')} <span aria-hidden="true">→</span></span></a>`;
const hub = `<main id="main">
<script>/* old links like /studio/#plate go to the tool's own page */(function(){var m={health:'health-check/',plate:'thali-calculator/',sheet:'nutrition-sheet/'}[location.hash.slice(1)];if(m)location.replace(m)})();</script>
<section class="st st-hub"><div class="container">
<header class="hub-hero">
  <span class="st-kicker">${bi('Free interactive Indian nutrition tools', 'मुफ्त इंटरैक्टिव भारतीय न्यूट्रिशन टूल')}</span>
  <h1>${bi('Vedika Wellness Studio', 'वेदिका वेलनेस स्टूडियो')}</h1>
  <p class="st-sub">${bi('Eight simple tools to check your numbers, understand your plate and build healthier everyday habits.', 'अपने नंबर जांचने, अपनी थाली समझने और रोज़ की अच्छी आदतें बनाने के लिए आठ आसान टूल।')}</p>
  <ul class="hub-facts"><li><b>8</b>${bi('free tools', 'मुफ्त टूल')}</li><li><b>0</b>${bi('sign-ups', 'साइन-अप')}</li><li><b>EN/हिं</b>${bi('both languages', 'दोनों भाषाएं')}</li><li><b>100%</b>${bi('private on your phone', 'आपके फ़ोन पर निजी')}</li></ul>
</header>
${GROUPS.map(g => `<section class="hub-group" aria-labelledby="hg${g.g}">
  <div class="hub-gh"><h2 id="hg${g.g}">${bi(g.en, g.hi)}</h2><p>${bi(g.sen, g.shi)}</p></div>
  <div class="hub-grid">${ALL.filter(t => t.g === g.g).map(card).join('\n')}</div>
</section>`).join('\n')}
<p class="st-disc">${bi('For general awareness only – not medical advice.', 'केवल सामान्य जानकारी के लिए – यह चिकित्सा सलाह नहीं है।')}</p>
</div></section>
`;
const hubMeta = { title: 'Vedika Wellness Studio: 8 Free Indian Health & Nutrition Tools', desc: 'Free BMI and BMR check, Indian thali calorie calculator, nutrition sheet, sugar in drinks, salt and BP tracker, workout calorie burn and muscle explorer. No sign-up needed.' };
fs.writeFileSync(path.join(ROOT, 'studio/index.html'), withToolsCss(setMeta(head0, hubMeta, `${SITE}/studio/`), 'tools.css') + hub + BAND() + tail0);

/* sitemap */
const sm = path.join(ROOT, 'sitemap.xml');
let x = fs.readFileSync(sm, 'utf8').replace(/<url><loc>[^<]*\/studio\/[^<]+<\/loc>[^\n]*<\/url>\n?/g, '');
const today = new Date().toISOString().slice(0, 10);
x = x.replace('</urlset>', ALL.map(t => `<url><loc>${SITE}/studio/${t.dir}</loc><lastmod>${today}</lastmod></url>`).join('\n') + '\n</urlset>');
fs.writeFileSync(sm, x);
console.log('✔ Studio built: /studio/ hub + ' + ALL.map(t => '/studio/' + t.dir).join(', '));
