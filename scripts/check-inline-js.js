const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync('index.html', 'utf8');
const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]).filter(Boolean);
if (!scripts.length) throw new Error('No inline JavaScript found');
for (const [i, source] of scripts.entries()) new vm.Script(source, { filename: `index-inline-${i + 1}.js` });
const manifest = JSON.parse(fs.readFileSync('manifest.webmanifest', 'utf8'));
for (const icon of manifest.icons || []) {
  if (!fs.existsSync(icon.src.replace(/^\.\//, ''))) throw new Error(`Missing manifest icon: ${icon.src}`);
}
const required = ['debt-form', 'debt-term', 'debt-paid', 'btn-export-json', 'file-import-json', 'btn-export-csv', 'file-import-csv'];
for (const id of required) if (!html.includes(`id="${id}"`)) throw new Error(`Missing required control: ${id}`);
if (!html.includes('max="600"')) throw new Error('Expected 600-installment limit is missing');
if (!fs.existsSync('sw.js')) throw new Error('Missing service worker');
console.log(`PASS: ${scripts.length} inline script(s), manifest/icons, key controls, and service worker structure.`);
