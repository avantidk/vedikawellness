#!/usr/bin/env node
/* One self-contained, unbranded HTML file of a class, for events without internet.
     node tools/build-offline.mjs sugar out.html      (run "npm run build" first)
   Photos, fonts, icons, 3D scenes and scripts are all inside the file. */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { transformSync, buildSync } from 'esbuild';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const [slug = 'sugar', out = 'offline.html'] = process.argv.slice(2);
const topic = JSON.parse(rd(`classes/topics/${slug}.json`)), people = JSON.parse(rd('classes/topics/testimonials.json')), extra = JSON.parse(rd('tools/offline.json'))[slug];
/* a deck can have its own slides, style, script and 3D scenes in tools/offline/<slug>.* */
const own = fs.existsSync(path.join(ROOT, `tools/offline/${slug}.json`)) ? JSON.parse(rd(`tools/offline/${slug}.json`)) : null;

/* slides: animated title, introduction, the lesson, quiz, thanks */
const person = (name, skipPhotos = [], tag = { en: 'Introduction', hi: 'परिचय' }) => {
  const p = structuredClone(people.slides.find(s => s.title && s.title.en === name)); p.tag = tag;
  for (const k of ['beforePhotos', 'afterPhotos']) p[k] = p[k].filter((_, i) => !skipPhotos.includes(i));
  return p;
};
const fromTopic = ({ from, set }) => {
  const s = structuredClone(topic.slides.find(x => x.type === from));
  for (const [k, v] of Object.entries(set || {})) { const a = k.split('.'), l = a.pop(); a.reduce((o, x) => o[x], s)[l] = v; }
  return s;
};
const skip = new Set(['front-branding', 'brand-vibrant', 'community-closing']);
topic.slides = own ? own.slides.map(s => s.intro ? person(s.intro, s.skipPhotos, s.tag) : s.from ? fromTopic(s) : s)
  : [extra.cover, person(extra.intro, extra.skipPhotos), ...topic.slides.filter(s => !skip.has(s.type)), { type: 'quiz', tag: { en: 'Practice Quiz', hi: 'अभ्यास क्विज़' } }, extra.thanks];
if (own?.summary) topic.summary = own.summary;
for (const [i, q] of Object.entries(own?.quiz || {})) topic.quiz[i] = q;
const ANIM = own?.anim || 'bg-anim-orbs';
topic.theme = 'theme-ocean'; topic.image = '';

const MIME = { '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
/* the file name stays in the address, because the CSS fits product photos by their path */
const data = f => `data:${MIME[path.extname(f)]};f=${f.replace(ROOT, '').replace(/[^\w./-]/g, '')};base64,${fs.readFileSync(f).toString('base64')}`;
const inl = o => typeof o === 'string' ? (/^(\.\.\/\.\.)?\/img\/\S+$/.test(o) ? data(path.join(ROOT, o.replace(/^(\.\.)+\/\.\.|^\.\.\/\.\./, ''))) : o) : Array.isArray(o) ? o.map(inl) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, inl(v)])) : o;
const get = (u, bin) => execFileSync('curl', ['-fsSL', '-A', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36', u], { maxBuffer: 1e8, encoding: bin ? 'buffer' : 'utf8' });
let fonts = get('https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700;800;900&family=Noto+Sans+Devanagari:wght@400..900&display=swap');
fonts = fonts.split('/*').filter(b => /^ (latin|devanagari) \*\//.test(b)).map(b => b.replace(/^[^@]*/, '').replace(/url\((https:[^)]+)\)/, (m, u) => `url(data:font/woff2;base64,${get(u, true).toString('base64')})`)).join('\n');
const fa = rd('classes/vendor/fa/all.min.css').replace(/url\((['"]?)(?!data:)([^)'"]+)\1\)/g, (m, q, p) => { const f = path.join(ROOT, 'classes/vendor/fa', p.split(/[?#]/)[0]); return fs.existsSync(f) && f.endsWith('.woff2') ? `url(${data(f)})` : 'url(data:,)'; });
const noBrand = s => s.replace(/theme-vedika/g, 'theme-amber').replace(/https:\/\/vedikawellness\.com/g, '').replace(/https:\/\/wa\.me\/918193989452/g, '#').replace(/vedikawellness\.com/g, '').replace(/\?text=Vedika\+Health\+and\+Wellness/g, '').replace(/Vedika Health and Wellness/g, '').replace(/वेदिका हेल्थ एंड वेलनेस/g, '').replace(/(By )?Coach Nikhil Kamboj( • )?/g, '').replace(/(द्वारा )?कोच निखिल कंबोज( • )?/g, '');
const css = s => transformSync(s, { loader: 'css', minify: true }).code;
const js = s => transformSync(s, { loader: 'js', minifyWhitespace: true, minifySyntax: true, legalComments: 'none' }).code.replace(/<\/script/gi, '<\\/script');
const styles = fonts + css(rd('classes/tailwind.css')) + fa + css(rd('classes/classes.css').replace(/url\((['"]?)(\.\.\/|\/)img\/[^)]*\)/g, 'none')) + (own ? css(rd(`tools/offline/${slug}.css`)) : '');
const scripts = ['vendor/qrcode.js', 'engine.js', 'slides-extra.js', 'quiz.js', 'article.js', 'annotate.js', ...(own ? [] : ['sim3d.js'])].map(f => js(rd('classes/' + f).replace(/(['"`])\/img\/photos\/[^'"`]+\1/g, '$1data:,$1')));
if (own) scripts.push(js(rd(`tools/offline/${slug}.js`)), buildSync({ entryPoints: [path.join(ROOT, `tools/offline/${slug}-sim.js`)], bundle: true, minify: true, format: 'iife', target: 'es2020', legalComments: 'none', write: false }).outputFiles[0].text.replace(/<\/script/gi, '<\\/script'));
const cfg = { exported: true, plain: true, base: '', topic: inl(topic), next: null, state: { slidesData: undefined, currentTheme: 'theme-ocean', currentBgAnim: ANIM, currentLang: process.argv[4] || 'en', fxEnabled: true } };
cfg.state = { currentTheme: 'theme-ocean', currentBgAnim: ANIM, currentLang: process.argv[4] || 'en', fxEnabled: true };

let body = rd(`classes/${slug}/index.html`).match(/<body[\s\S]*<\/body>/)[0];
body = body.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<noscript>[\s\S]*?<\/noscript>/g, '').replace(/<section id="lesson-notes"[\s\S]*?<\/section>\s*(?=<!-- Present)/, '').replace(/<!--[\s\S]*?-->/g, '')
  .replace(/<a href="\.\.\/"[\s\S]*?<\/a>/, '').replace(/<a href="\.\.\/\.\.\/"[^>]*>[^<]*<\/a>/g, '').replace(/<button data-action="VWExport\.openModal"[\s\S]*?<\/button>/, '');
if (own) body = body.replace(/(<button data-action="setBgAnimation" data-arg=")bg-anim-orbs("[^>]*>)[^<]*<\/button>/, (m, a, b) => `${a}bg-anim-sea${b}🌊 Live Sea</button>${a}bg-anim-rain${b}🌧️ Sea + Rain</button>${m}`);
const title = `${topic.title.en}`;
const html = noBrand(`<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>${title}</title>
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">${topic.emoji || "💧"}</text></svg>`)}">
<style>${styles}</style></head>
${body.replace('</body>', '')}<script>window.VW_CLASS=${JSON.stringify(cfg).replace(/</g, '\\u003c')}</script>
${scripts.map(s => `<script>${s}</script>`).join('\n')}
</body></html>`);
const text = html.replace(/base64,[A-Za-z0-9+/=]+/g, ''), bad = text.match(/.{0,50}(vedika|वेदिका|819398|kamboj|कंबोज|herbalife).{0,40}/gi);
if (bad) { console.error('✖ brand text left in the file:', bad); process.exit(1); }
fs.writeFileSync(out, html);
console.log(`✔ ${out}: ${topic.slides.length} slides, ${(html.length / 1e6).toFixed(1)} MB. Addresses left in the file:`, [...new Set(text.match(/(?:src|href)="(?!data:|#)[^"$]+/g) || [])].slice(0, 8));
