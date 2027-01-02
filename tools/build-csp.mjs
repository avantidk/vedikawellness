#!/usr/bin/env node
/* =====================================================================
   Adds a Content-Security-Policy <meta> tag to every page of the site.

     node tools/build-csp.mjs    (runs at the end of every build, after build-hi.mjs)

   Scripts may only come from this site. Inline <script> blocks are allowed by
   their SHA-256 hash, which this file works out from each page, so after editing
   an inline script just run the build again. Inline event handlers (onclick="")
   would need 'unsafe-inline', so the build stops if a page has one: use
   data-action="" instead (see the EVENT DELEGATION notes in classes/engine.js).
   ===================================================================== */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKIP_DIRS = new Set(['node_modules', 'tools', '.git', 'vendor']);

const IMG = "'self' data: blob: https://images.unsplash.com https://placehold.co";
const policy = (scriptSrc, video) => [
  "default-src 'self'",
  // only class pages with videos may load the YouTube player
  ...(video ? ["frame-src 'self' https://www.youtube-nocookie.com"] : []),
  `script-src ${scriptSrc}`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  `img-src ${IMG}`,
  // class pages fetch slide photos to put them into PowerPoint and PDF files
  "connect-src 'self' https://images.unsplash.com https://placehold.co",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'"
].join('; ');

function pages(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') || SKIP_DIRS.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) pages(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

const META_RE = /<meta http-equiv="Content-Security-Policy" content="[^"]*">\n?/g;
let n = 0;
for (const f of pages(ROOT)) {
  let html = fs.readFileSync(f, 'utf8').replace(META_RE, '');
  if (!/<meta charset="utf-8">/i.test(html)) continue;            // not a full page
  const handler = html.match(/<[a-z][^>]*\son[a-z]+\s*=/i);
  if (handler) {
    console.error(`\n✖ ${path.relative(ROOT, f)}: inline event handler in ${handler[0].slice(0, 120)}…\n  Use data-action="" (see classes/engine.js) so the page needs no 'unsafe-inline'.\n`);
    process.exit(1);
  }
  let scriptSrc = "'self'";
  const hashes = new Set();
  for (const m of html.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g)) {
    const attrs = m[1] || '';
    if (/\ssrc=/.test(attrs)) continue;
    const type = (attrs.match(/\stype="([^"]*)"/) || [])[1];
    if (type && !/^(text|application)\/(java|ecma)script$|^module$/.test(type)) continue;   // JSON data blocks are not run
    hashes.add(`'sha256-${crypto.createHash('sha256').update(m[2], 'utf8').digest('base64')}'`);
  }
  if (hashes.size) scriptSrc += ' ' + [...hashes].join(' ');
  html = html.replace(/(<meta charset="utf-8">)\n?/i, `$1\n<meta http-equiv="Content-Security-Policy" content="${policy(scriptSrc, html.includes('"type":"fl-videos"'))}">\n`);
  fs.writeFileSync(f, html);
  n++;
}
console.log(`✔ Content-Security-Policy added to ${n} page(s)`);
