// Loads one m3.material.io page in Chromium and lists what it requests:
// method, status, content type, size and URL. Saves each JSON or HTML
// response body, untouched, under the output directory, which must be new
// and empty, outside the tree: the bodies are untrusted downloads.
// Run: node .plan/spec-copy-1/probes/page-load.mjs <url> <out-dir>
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
const { chromium } = createRequire(
  new URL('../../../package.json', import.meta.url),
)('playwright');
const [url, out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
if (readdirSync(out).length) throw new Error(`${out} is not empty`);
const browser = await chromium.launch();
const page = await browser.newPage();
const rows = [];
let n = 0;
page.on('response', async (r) => {
  const type = r.headers()['content-type'] ?? '';
  let size = '';
  try {
    const body = await r.body();
    size = body.length;
    if (/json|html/i.test(type)) {
      const file = `${String(n++).padStart(3, '0')}.${/json/i.test(type) ? 'json' : 'html'}`;
      writeFileSync(join(out, file), body);
      size += ` -> ${file}`;
    }
  } catch {}
  rows.push(
    `${r.request().method()} ${r.status()} ${type.split(';')[0]} ${size} ${r.url()}`,
  );
});
await page.goto(url, { waitUntil: 'networkidle' });
await page.waitForTimeout(5000);
console.log(rows.join('\n'));
await browser.close();
