// Renders m3.material.io pages in Chromium and prints every text node, in
// light and shadow DOM, that mentions a licence, copyright, terms or
// attribution, with the hrefs of the links in its element. Prints the
// footer's links too. Run: node .plan/spec-copy-1/probes/licence.mjs
import { createRequire } from 'node:module';
const { chromium } = createRequire(
  new URL('../../../package.json', import.meta.url),
)('playwright');
const urls = process.argv.slice(2).length
  ? process.argv.slice(2)
  : [
      'https://m3.material.io/get-started',
      'https://m3.material.io/',
      'https://m3.material.io/components/switch/specs',
    ];
const browser = await chromium.launch();
const page = await browser.newPage();
for (const url of urls) {
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(4000);
  const found = await page.evaluate(() => {
    const out = new Set();
    const re =
      /licen[cs]e|copyright|©|creative commons|cc by|apache|terms|attribution/i;
    const walk = (n) => {
      if (n.nodeName === 'SCRIPT' || n.nodeName === 'STYLE') return;
      if (n.nodeType === 3 && re.test(n.textContent)) {
        const el =
          n.parentElement?.closest('p,li,div,footer,span') ?? n.parentElement;
        const links = [...(el?.querySelectorAll('a') ?? [])].map(
          (a) => `${a.textContent.trim()} -> ${a.href}`,
        );
        out.add(
          `${el?.textContent.replace(/\s+/g, ' ').trim().slice(0, 400)}${links.length ? `\n      links: ${links.join(' | ')}` : ''}`,
        );
      }
      if (n.shadowRoot) walk(n.shadowRoot);
      for (const c of n.childNodes) walk(c);
    };
    walk(document.body);
    return [...out];
  });
  console.log(`===== ${url}`);
  for (const f of found) console.log(`  - ${f}`);
}
await browser.close();
