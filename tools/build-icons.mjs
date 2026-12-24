#!/usr/bin/env node
/* =====================================================================
   Trims Font Awesome to the icons the Health Classes use.

     node tools/build-icons.mjs     (build-classes.mjs runs it first)

   The full icon set is about 340 KB of fonts and CSS on every class page.
   This reads the full set from node_modules/@fortawesome/fontawesome-free,
   finds every "fa-<name>" in the class code, topics and templates, and writes
   classes/vendor/fa/all.min.css and webfonts/*.woff2 with only those icons.

   New icon in a topic or in the code? Just run the build again. An icon that
   only exists in an owner's unsaved edits (?edit=1) shows as a blank square
   until it is saved into classes/topics/ and the site is rebuilt.
   ===================================================================== */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'node_modules', '@fortawesome', 'fontawesome-free');
const OUT = path.join(ROOT, 'classes', 'vendor', 'fa');

if (!fs.existsSync(path.join(SRC, 'css', 'all.min.css'))) {
  console.warn('⚠ Font Awesome icons not trimmed: run npm install first (classes/vendor/fa left as it is)');
} else {
  let subsetFont;
  try { subsetFont = (await import('subset-font')).default; } catch (e) {
    console.warn('⚠ Font Awesome icons not trimmed: run npm install first (subset-font is missing)');
  }
  if (subsetFont) await build(subsetFont);
}

async function build(subsetFont) {
  /* 1. every fa-<name> the classes can show */
  const files = [];
  const add = (dir, re) => { for (const f of fs.readdirSync(path.join(ROOT, dir))) if (re.test(f)) files.push(path.join(ROOT, dir, f)); };
  add('classes', /\.(js|json)$/);
  add('classes/topics', /\.json$/);
  files.push(path.join(ROOT, 'tools', 'templates', 'topic.html'), path.join(ROOT, 'tools', 'build-classes.mjs'));
  const used = new Set();
  for (const f of files) for (const m of fs.readFileSync(f, 'utf8').matchAll(/\bfa-([a-z0-9]+(?:-[a-z0-9]+)*)/g)) used.add(m[1]);

  /* 2. CSS: keep the base rules, and the icon rules for the names in use */
  let css = fs.readFileSync(path.join(SRC, 'css', 'all.min.css'), 'utf8');
  const codepoints = new Set();
  css = css.replace(/([^{}]+)\{--fa:"\\([0-9a-f]+)"\}/g, (m, sel, cp) => {
    const keep = sel.split(',').filter(s => { const n = s.trim().match(/^\.fa-([a-z0-9-]+)$/); return n && used.has(n[1]); });
    if (!keep.length) return '';
    codepoints.add(parseInt(cp, 16));
    return `${keep.join(',')}{--fa:"\\${cp}"}`;
  });
  // only the Font Awesome 6 faces, woff2 only, next to this CSS file (no v4/v5 compatibility fonts)
  css = css.replace(/@font-face\{[^}]*\}/g, face => {
    if (!/font-family:"Font Awesome 6 (Free|Brands)"/.test(face)) return '';
    return face.replace(/src:[^;}]*/, s => 'src:' + s.match(/url\(\.\.\/webfonts\/[^)]+\.woff2\) format\("woff2"\)/)[0].replace('../webfonts/', 'webfonts/'));
  });

  /* 3. fonts with just those glyphs */
  const text = String.fromCodePoint(...codepoints);
  fs.mkdirSync(path.join(OUT, 'webfonts'), { recursive: true });
  let before = 0, after = 0;
  for (const f of ['fa-solid-900.woff2', 'fa-brands-400.woff2', 'fa-regular-400.woff2']) {
    const full = fs.readFileSync(path.join(SRC, 'webfonts', f));
    const small = await subsetFont(full, text, { targetFormat: 'woff2' });
    fs.writeFileSync(path.join(OUT, 'webfonts', f), small);
    before += full.length; after += small.length;
  }
  fs.writeFileSync(path.join(OUT, 'all.min.css'), css);
  console.log(`✔ Font Awesome trimmed to ${codepoints.size} icons: fonts ${Math.round(before / 1024)} KB → ${Math.round(after / 1024)} KB, CSS ${Math.round(css.length / 1024)} KB`);
}
