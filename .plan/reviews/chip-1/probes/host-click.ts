// Feature-proof probe for #690: what a page's `click` listener on each chip's host receives when the page calls the
// host's `click()`, as HTMLElement.click() is the platform's programmatic activation. Compared with mx-button and
// mx-switch-button.
// node host-click.ts <packages/material-x, built> <engine>
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, firefox, webkit } from 'playwright';
import { rolldown } from 'rolldown';

const [MX, ENGINE] = process.argv.slice(2) as [string, string];
const MODULES = [
  'chip/assist-chip.js',
  'chip/filter-chip.js',
  'chip/input-chip.js',
  'chip/suggestion-chip.js',
  'button/button.js',
  'button/switch-button.js',
];
const dir = await mkdtemp(join(tmpdir(), 'chip-host-click-'));
await writeFile(
  join(dir, 'entry.js'),
  MODULES.map((m) => `import ${JSON.stringify(join(MX, m))};`).join('\n'),
);
const build = await rolldown({
  input: join(dir, 'entry.js'),
  platform: 'browser',
});
const { output } = await build.generate({ format: 'iife' });
const code = output
  .filter((c) => c.type === 'chunk')
  .map((c) => (c as { code: string }).code)
  .join('\n');
const file = join(dir, 'index.html');
await writeFile(
  file,
  `<!doctype html><body>
<mx-assist-chip>A</mx-assist-chip><mx-filter-chip>F</mx-filter-chip>
<mx-input-chip removelabel="Remove I">I</mx-input-chip><mx-input-chip removeonly removelabel="Remove R">R</mx-input-chip>
<mx-suggestion-chip>S</mx-suggestion-chip><mx-button>B</mx-button><mx-switch-button>W</mx-switch-button>
<script>${code}</script></body>`,
);
const browser = await { chromium, firefox, webkit }[
  ENGINE as 'chromium'
]!.launch();
const page = await browser.newPage();
await page.goto(pathToFileURL(file).href);
await page.waitForTimeout(200);
const reads = await page.evaluate(() =>
  [...document.body.children]
    .filter((e) => e.localName.startsWith('mx-'))
    .map((host) => {
      const log: string[] = [];
      for (const type of ['click', 'input', 'change', 'remove']) {
        host.addEventListener(type, () => log.push(type));
      }
      (host as HTMLElement).click();
      return `${host.localName}${host.hasAttribute('removeonly') ? '[removeonly]' : ''}: ${JSON.stringify(log)}`;
    }),
);
console.log(
  `# ${ENGINE}: events at the host's listeners after host.click()\n${reads.join('\n')}`,
);
await browser.close();
