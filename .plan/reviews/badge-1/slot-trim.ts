// Recheck probe for owner-1: where the large badge's slot box and text sit in
// the badge's 16px box, with the slot's `text-box` trim and without it.
//
// node slot-trim.ts <packages/material-x, built> <engine>
//   engine: chromium | firefox | webkit
//
// For `3` and `999+` it prints, against the badge's border box:
//   slot   - the slot's box, top and bottom gaps;
//   range  - the text range's box (the content area, not the ink).
// `untrimmed` adds `slot { text-box: normal; }` to each badge's shadow root.
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, firefox, webkit } from 'playwright';
import { rolldown } from 'rolldown';

const [MX, ENGINE] = process.argv.slice(2) as [string, string];

const dir = await mkdtemp(join(tmpdir(), 'slot-trim-'));
const entry = join(dir, 'entry.js');
await writeFile(entry, `import ${JSON.stringify(join(MX, 'badge/badge.js'))};`);
const build = await rolldown({ input: entry, platform: 'browser' });
const { output } = await build.generate({ format: 'iife' });
const code = output
  .filter((c) => c.type === 'chunk')
  .map((c) => (c as { code: string }).code)
  .join('\n');
const file = join(dir, 'index.html');
await writeFile(
  file,
  `<!doctype html><html><head><meta charset="utf-8">
<style>body { font-family: Roboto; margin: 24px; }</style></head><body>
<p><mx-badge>3</mx-badge> <mx-badge>999+</mx-badge></p>
<p class="u"><mx-badge>3</mx-badge> <mx-badge>999+</mx-badge></p>
<script>${code}</script>
<script>
for (const b of document.querySelectorAll('.u mx-badge')) {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync('slot { text-box: normal; }');
  b.shadowRoot.adoptedStyleSheets = [...b.shadowRoot.adoptedStyleSheets, sheet];
}
</script></body></html>`,
);

const engines = { chromium, firefox, webkit } as const;
const browser = await engines[ENGINE as keyof typeof engines].launch();
const page = await browser.newPage();
await page.goto(pathToFileURL(file).href);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(200);
const rows = await page.evaluate(() => {
  const r = (n: number) => Math.round(n * 1000) / 1000;
  return [...document.querySelectorAll('mx-badge')].map((b) => {
    const host = b.getBoundingClientRect();
    const slot = b.shadowRoot!.querySelector('slot')!.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(b);
    const text = range.getBoundingClientRect();
    return `${b.closest('.u') ? 'untrimmed' : 'trimmed  '} ${b.textContent!.padEnd(4)} host h ${r(host.height)}; slot top +${r(slot.top - host.top)} bottom +${r(host.bottom - slot.bottom)} h ${r(slot.height)}; range top +${r(text.top - host.top)} bottom +${r(host.bottom - text.bottom)}`;
  });
});
const supports = await page.evaluate(() =>
  CSS.supports('text-box', 'trim-both cap alphabetic'),
);
console.log(
  `# ${ENGINE}, CSS.supports('text-box', 'trim-both cap alphabetic'): ${supports}`,
);
for (const row of rows) console.log(row);
await browser.close();
await rm(dir, { recursive: true, force: true });
