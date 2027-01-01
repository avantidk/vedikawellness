#!/usr/bin/env node
/* =====================================================================
   Builds the Hindi copies of the site's pages under /hi/.

     node tools/build-hi.mjs     (build-studio.mjs and build-classes.mjs run it at the end)

   Every English page listed in tools/hi-meta.json gets a copy at /hi/<path>/
   that opens in Hindi, with its own Hindi title and description. Both versions
   get hreflang links to each other, and the Hindi URLs are added to sitemap.xml.
   Edit the English page, then run the build: never edit files under /hi/ by hand.
   ===================================================================== */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(f, 'utf8');
const SITE = 'https://' + (fs.existsSync(path.join(ROOT, 'CNAME')) ? read(path.join(ROOT, 'CNAME')).trim() : 'vedikawellness.com');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const META = JSON.parse(read(path.join(ROOT, 'tools', 'hi-meta.json')));
const PAGES = Object.keys(META);
const file = p => path.join(ROOT, p.slice(1), 'index.html');
const MIRRORED = new Set(PAGES);

const ALT_RE = /<link rel="alternate" hreflang="[^"]*" href="[^"]*">\n?/g;
const alternates = p => [
  `<link rel="alternate" hreflang="en" href="${SITE}${p}">`,
  `<link rel="alternate" hreflang="hi" href="${SITE}/hi${p}">`,
  `<link rel="alternate" hreflang="x-default" href="${SITE}${p}">`
].join('\n') + '\n';
const addAlternates = (html, p) => {
  html = html.replace(ALT_RE, '');
  if (!/<link rel="canonical"[^>]*>\n?/.test(html)) throw new Error(p + ': no canonical link');
  return html.replace(/(<link rel="canonical"[^>]*>\n?)/, m => (m.endsWith('\n') ? m : m + '\n') + alternates(p));
};
const setHtmlTag = (html, lang) => html.replace(/<html\b[^>]*>/, tag => {
  tag = tag.replace(/\s(lang|data-lang|data-page-lang)="[^"]*"/g, '');
  const extra = lang === 'hi' ? ' lang="hi" data-lang="hi" data-page-lang="hi"' : ' lang="en" data-lang="en" data-page-lang="en"';
  return tag.replace('<html', '<html' + extra);
});

/* Relative URLs in the English page point to files next to it; the Hindi copy
   lives one folder deeper, so every relative URL becomes a root path, and links
   to pages that have a Hindi copy go to that copy. */
function rewriteUrls(html, p) {
  const here = new URL(SITE + p);
  const fix = (tag, attr, val) => {
    if (tag === 'a' && attr === 'href' && val.startsWith(SITE + '/')) { const u = new URL(val); if (MIRRORED.has(u.pathname)) return '/hi' + u.pathname + u.search + u.hash; }
    if (!val || /^(#|[a-z][a-z0-9+.-]*:|\/\/|\{\{|\$\{)/i.test(val)) return val;
    const u = new URL(val, here);
    if (u.origin !== here.origin) return val;
    let out = u.pathname + u.search + u.hash;
    if (tag === 'a' && MIRRORED.has(u.pathname)) out = '/hi' + out;
    return out;
  };
  return html.replace(/<([a-zA-Z][\w-]*)(\s[^<>]*?)?>/g, (m, tag, attrs) => {
    if (!attrs) return m;
    const t = tag.toLowerCase();
    const a2 = attrs.replace(/(\s)(href|src|poster|action|data-src)="([^"]*)"/g, (mm, sp, attr, val) => `${sp}${attr}="${fix(t, attr, val)}"`)
      .replace(/(\s)srcset="([^"]*)"/g, (mm, sp, val) => `${sp}srcset="${val.split(',').map(part => {
        const [u, ...rest] = part.trim().split(/\s+/); return [fix(t, 'srcset', u), ...rest].join(' ');
      }).join(', ')}"`);
    return '<' + tag + a2 + '>';
  });
}

/* Structured data on a Hindi copy describes the Hindi URL, in Hindi. */
const ORG_TYPES = new Set(['Organization', 'LocalBusiness', 'Person', 'HealthAndBeautyBusiness']);
const strip = s => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
function hindiJsonLd(json, p, html) {
  let d; try { d = JSON.parse(json); } catch (e) { return json; }
  const [title, desc] = META[p];
  const short = title.split(' | ')[0];
  const local = u => {
    if (typeof u !== 'string' || !u.startsWith(SITE + '/') || u.startsWith(SITE + '/hi/')) return u;
    const q = new URL(u); return MIRRORED.has(q.pathname) ? SITE + '/hi' + q.pathname + q.hash : u;
  };
  const walk = (o, top) => {
    if (Array.isArray(o)) return o.forEach(x => walk(x, false));
    if (!o || typeof o !== 'object') return;
    const types = [].concat(o['@type'] || []);
    if (types.some(t => ORG_TYPES.has(t))) return;                 // the business keeps one address
    for (const k of ['url', 'mainEntityOfPage', 'item', '@id']) if (typeof o[k] === 'string') o[k] = local(o[k]);
    if (types.includes('ListItem') && typeof o.name === 'string') {
      const item = typeof o.item === 'string' ? o.item.replace(SITE, '') : '';
      const pth = item.replace(/^\/hi\//, '/'), CRUMB = { '/': 'होम', '/classes/': 'हेल्थ क्लास', '/studio/': 'वेलनेस स्टूडियो' };
      o.name = CRUMB[pth] || (META[pth] ? META[pth][0].split(' | ')[0] : o.name);
    }
    if (top) {
      if ('inLanguage' in o) o.inLanguage = 'hi';
      if (types.some(t => /Article|BlogPosting/.test(t))) { o.headline = short; if (o.description) o.description = desc; }
      if (types.some(t => /WebApplication|CollectionPage|WebPage/.test(t))) { if (o.name) o.name = short; if (o.description) o.description = desc; }
      if (types.includes('FAQPage')) {
        const qa = [...html.matchAll(/<summary>[\s\S]*?<span class="hi" lang="hi">([\s\S]*?)<\/span><\/summary>([\s\S]*?)<\/details>/g)]
          .map(m => [strip(m[1]), strip([...m[2].matchAll(/<span class="hi" lang="hi">([\s\S]*?)<\/span>/g)].map(x => x[1]).join(' '))]);
        if (Array.isArray(o.mainEntity) && qa.length === o.mainEntity.length && qa.every(x => x[0] && x[1]))
          o.mainEntity.forEach((q, i) => { q.name = qa[i][0]; if (q.acceptedAnswer) q.acceptedAnswer.text = qa[i][1]; });
        else console.warn('⚠ ' + p + ': Hindi FAQ answers not found, FAQ data left in English');
      }
    }
    for (const [k, v] of Object.entries(o)) if (v && typeof v === 'object') walk(v, false);
  };
  if (Array.isArray(d)) d.forEach(x => walk(x, true)); else if (d['@graph']) d['@graph'].forEach(x => walk(x, true)); else walk(d, true);
  return JSON.stringify(d).replace(/</g, '\\u003c');
}

function hindiCopy(html, p) {
  const [title, desc] = META[p];
  const hiUrl = `${SITE}/hi${p}`;
  html = setHtmlTag(html, 'hi');
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(desc)}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(title)}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(desc)}`)
    .replace(/(<meta property="og:locale" content=")[^"]*/, '$1hi_IN')
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${hiUrl}`)
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${hiUrl}`);
  html = html.replace(/(<meta property="og:site_name" content=")[^"]*/, '$1वेदिका हेल्थ एंड वेलनेस');
  html = html.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g, (m, a, json, b) => a + hindiJsonLd(json, p, html) + b);
  html = rewriteUrls(html, p);
  // class pages: their scripts load files from CFG.base and slide photos from ../../img/
  html = html.replace(/"base":"\.\.\/"/g, '"base":"/classes/"').replace(/"\.\.\/\.\.\/img\//g, '"/img/');
  // the English half of each bilingual snippet is hidden on this page: leave it out
  html = html.replace(/>([^<>]*)<!--hi:([\s\S]*?):hi-->/g, (m, a, x) => '>' + ((/^\S{1,8} (?=[A-Z])/u.exec(a) || [''])[0].match(/[^\x00-\x7F]/) ? a.split(' ')[0] + ' ' : '') + x);
  html = html.replace(/<span class="en">([^<]*)<\/span>(?=<span class="hi" lang="hi">)/g, '');
  // links that scripts add later are sent to the Hindi copies by hi.js
  html = html.replace('</head>', '<script src="/hi.js" defer></script>\n</head>');
  return html;
}

let n = 0;
for (const p of PAGES) {
  const f = file(p);
  if (!fs.existsSync(f)) { console.error('✖ hi-meta.json lists ' + p + ' but ' + path.relative(ROOT, f) + ' does not exist'); process.exit(1); }
  let en = read(f);
  en = addAlternates(setHtmlTag(en, 'en'), p);
  fs.writeFileSync(f, en);
  const out = path.join(ROOT, 'hi', p.slice(1), 'index.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, hindiCopy(en, p));
  n++;
}

/* hi.js: on Hindi pages, links to pages that have a Hindi copy go to that copy */
fs.writeFileSync(path.join(ROOT, 'hi.js'), `/* Generated by tools/build-hi.mjs. On /hi/ pages, links to pages that have a Hindi copy go to that copy. */
(function () {
  var PAGES = ${JSON.stringify(PAGES)};
  function fix(e) {
    var a = e.target && e.target.closest && e.target.closest('a[href]');
    if (!a || a.origin !== location.origin || a.pathname.indexOf('/hi/') === 0 || PAGES.indexOf(a.pathname) < 0) return;
    a.href = '/hi' + a.pathname + a.search + a.hash;
  }
  ['mousedown', 'touchstart', 'focusin', 'click'].forEach(function (t) { document.addEventListener(t, fix, true); });
})();
`);

/* sitemap: one Hindi URL for each English one */
const sm = path.join(ROOT, 'sitemap.xml');
let x = read(sm).replace(/<url><loc>[^<]*\/hi\/[^<]*<\/loc>[^\n]*<\/url>\n?/g, '');
const add = [];
for (const p of PAGES) {
  const m = x.match(new RegExp(`<url><loc>${SITE.replace(/\./g, '\\.')}${p.replace(/\//g, '\\/')}<\\/loc><lastmod>([^<]*)<\\/lastmod>`));
  add.push(`<url><loc>${SITE}/hi${p}</loc>${m ? `<lastmod>${m[1]}</lastmod>` : ''}</url>`);
}
x = x.replace('</urlset>', add.join('\n') + '\n</urlset>');
/* each page names its other-language copy and its main picture */
x = x.replace(/<urlset[^>]*>/, '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">');
x = x.replace(/<url><loc>([^<]*)<\/loc>([^\n]*)<\/url>/g, (m, loc, rest) => {
  const p = loc.replace(SITE, '').replace(/^\/hi\//, '/');
  rest = rest.replace(/<xhtml:link[^>]*\/>|<image:image>.*?<\/image:image>/g, '');
  const html = fs.existsSync(file(p)) ? read(file(p)) : '', img = (html.match(/<meta property="og:image" content="([^"]*)"/) || [])[1];
  return `<url><loc>${loc}</loc>${rest}${MIRRORED.has(p) ? [['en', p], ['hi', '/hi' + p], ['x-default', p]].map(a => `<xhtml:link rel="alternate" hreflang="${a[0]}" href="${SITE}${a[1]}"/>`).join('') : ''}${img ? `<image:image><image:loc>${img}</image:loc></image:image>` : ''}</url>`;
});
fs.writeFileSync(sm, x);
console.log(`✔ Hindi pages built: ${n} page(s) under /hi/`);

/* then the Content-Security-Policy tag on every page */
await import('./build-csp.mjs');
