/**
 * Verifies DOM IDs and builds a classic non-module js/bundle.js so the app works
 * BOTH when opened directly via file:// (double-click index.html) AND over HTTP/PWA.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const calcSrc = fs.readFileSync(path.join(root, 'js', 'calculator.js'), 'utf8');
const i18nSrc = fs.readFileSync(path.join(root, 'js', 'i18n.js'), 'utf8');
const appSrc = fs.readFileSync(path.join(root, 'js', 'app.js'), 'utf8');

// Verify all static $('id') references exist in index.html or are dynamically rendered in app.js
const ids = [...new Set([...appSrc.matchAll(/\$\('([^']+)'\)/g)].map((m) => m[1]))];
const missing = ids.filter(
  (id) => !html.includes(`id="${id}"`) && !appSrc.includes(`id="${id}"`)
);
if (missing.length > 0) {
  console.error('MISSING DOM IDs:', missing);
  process.exit(1);
}
console.log(`DOM ID check passed (${ids.length} IDs verified).`);

// Strip ES module export/import syntax cleanly to produce a browser-safe IIFE bundle
const cleanCalc = calcSrc.replace(/^export\s+/gm, '');
const cleanI18n = i18nSrc.replace(/^export\s+/gm, '');
const cleanApp = appSrc
  .replace(/import\s*\{[\s\S]*?\}\s*from\s*['"]\.\/calculator\.js['"];?\s*/, '')
  .replace(/import\s*\{[\s\S]*?\}\s*from\s*['"]\.\/i18n\.js['"];?\s*/, '');

const bundle = `/* Auto-generated classic script bundle for file:// and HTTP/PWA compatibility */
(function () {
'use strict';

// --- calculator.js ---
${cleanCalc}

// --- i18n.js ---
${cleanI18n}

// --- app.js ---
${cleanApp}
})();
`;

const outPath = path.join(root, 'js', 'bundle.js');
fs.writeFileSync(outPath, bundle, 'utf8');
console.log(`Built ${outPath} (${bundle.length} bytes).`);
