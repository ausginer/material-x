// Probe for the recheck of #569 at 0e6172d7c: RD-139 property 4's boxes on
// every page and at widths G5 doesn't measure, by G5's own definition (each
// edge within 1px, a `display: contents` host by its shadow root's first
// element), plus the code font and the platform's shortcut on both entry points.
// Usage: node recheck-probe.ts <engine>
import { createRequire } from 'node:module';
import { setTimeout } from 'node:timers/promises';
import { serveSite } from '/workspaces/worktrees/f/packages/site/tests/support/serve.ts';

const require = createRequire(
  '/workspaces/worktrees/f/packages/site/package.json',
);
const playwright = require('playwright') as typeof import('playwright');
type Page = import('playwright').Page;
const engine = (process.argv[2] ?? 'chromium') as
  | 'chromium'
  | 'firefox'
  | 'webkit';
const browser = await (engine === 'chromium'
  ? playwright.chromium.launch({ channel: 'chromium' })
  : playwright[engine].launch());
const server = await serveSite('/workspaces/worktrees/f/packages/site/dist');

// G5's CHROME_PARTS, verbatim.
const CHROME_PARTS = [
  'main',
  'mx-top-app-bar',
  'mx-top-app-bar > .logo',
  'mx-top-app-bar > [slot="trail"]',
  'mx-navigation-rail',
  'mx-navigation-rail > *',
  'mx-navigation-bar',
  'mx-navigation-bar > *',
];
type Edges = readonly [number, number, number, number] | null;

async function fonts(page: Page): Promise<void> {
  while ((await page.evaluate(() => document.fonts.status)) !== 'loaded') {
    await setTimeout(50);
  }
}

async function open(scripts: boolean, path: string, width: number) {
  const context = await browser.newContext({
    javaScriptEnabled: scripts,
    viewport: { width, height: 800 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  await page.goto(`${server.url}${path}`);
  if (scripts) {
    await page.waitForFunction(() =>
      [
        'mx-navigation-bar',
        'mx-navigation-item',
        'mx-navigation-rail',
        'mx-search-bar',
        'mx-search-view',
        'mx-switch-icon-button',
        'mx-top-app-bar',
        'mx-link-fab',
        'mx-link-button',
        'mx-icon-button',
      ].every((name) => customElements.get(name)),
    );
  }
  await fonts(page);
  return page;
}

function read(page: Page): Promise<Record<string, Edges>> {
  return page.evaluate((selectors) => {
    const boxes: Record<string, Edges> = {};
    for (const selector of selectors) {
      for (const [index, element] of document
        .querySelectorAll(selector)
        .entries()) {
        const { display } = getComputedStyle(element);
        const drawn =
          display === 'contents'
            ? element.shadowRoot!.firstElementChild!
            : element;
        const { left, top, right, bottom } = drawn.getBoundingClientRect();
        const name = element.className
          ? `${element.localName}.${element.className}`
          : element.localName;
        boxes[`${selector} #${index} (${name})`] =
          display === 'none' ? null : [left, top, right, bottom];
      }
    }
    return boxes;
  }, CHROME_PARTS);
}

const round = (edges: Edges) =>
  edges ? edges.map((edge) => Math.round(edge * 10) / 10).join(',') : 'none';

const PAGES = [
  '',
  'components/',
  'spec/',
  'roadmap/',
  'get-started/',
  '404.html',
];
const WIDTHS = [360, 599, 600, 700, 839, 840, 1000, 1280, 1600];
let checked = 0;
let shifted = 0;

console.log(`# ${engine}: boxes, scripts off vs on, every page and width`);
for (const path of PAGES) {
  for (const width of WIDTHS) {
    const [off, on] = await Promise.all([
      open(false, path, width),
      open(true, path, width),
    ]);
    const [before, after] = await Promise.all([read(off), read(on)]);
    await Promise.all([off.context().close(), on.context().close()]);
    for (const [part, edges] of Object.entries(after)) {
      if (!edges) continue;
      checked += 1;
      const was = before[part];
      if (!was?.every((edge, index) => Math.abs(edge - edges[index]!) <= 1)) {
        shifted += 1;
        console.log(
          `≠ /${path} ${width}px ${part}: off ${round(was ?? null)} | on ${round(edges)}`,
        );
      }
    }
  }
}
console.log(
  `# ${checked} displayed parts checked, ${shifted} shifted over 1px`,
);

console.log(`\n# ${engine}: code font on /components/`);
{
  const page = await open(true, 'components/', 1280);
  console.log(
    await page.evaluate(async () => {
      const code = document.querySelector('main code')!;
      const family = getComputedStyle(code).fontFamily;
      return `family ${family}; Roboto Mono 400 loaded: ${document.fonts.check('16px "Roboto Mono"')}, faces ${[...document.fonts].filter((face) => face.family.includes('Roboto Mono') && face.status === 'loaded').length}`;
    }),
  );
  await page.context().close();
}

console.log(
  `\n# ${engine}: navigator.platform and the declared shortcut, unmodified context`,
);
for (const width of [1280, 599]) {
  const page = await open(true, 'roadmap/', width);
  console.log(
    width,
    await page.evaluate(() => ({
      platform: navigator.platform,
      bar: document
        .querySelector('mx-search-bar')!
        .getAttribute('aria-keyshortcuts'),
      button: document
        .querySelector('mx-icon-button.search')!
        .getAttribute('aria-keyshortcuts'),
      kbd: document.querySelector('mx-search-bar kbd')!.textContent!.trim(),
    })),
  );
  await page.context().close();
}

console.log(
  `\n# ${engine}: scripts off, what waitForFonts' first poll reads right after goto (20 loads of /components/ at 1280px)`,
);
{
  const seen: Record<string, number> = {};
  for (let run = 0; run < 20; run += 1) {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 1280, height: 800 },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    await page.goto(`${server.url}components/`);
    // The same read as waitForFonts' first poll, then the faces at that moment.
    const first = await page.evaluate(() => ({
      status: document.fonts.status,
      faces: [...document.fonts]
        .map((face) => `${face.family}:${face.status}`)
        .filter((entry) => !entry.endsWith(':unloaded')).length,
      loadedFaces: [...document.fonts].filter(
        (face) => face.status === 'loaded',
      ).length,
    }));
    await fonts(page);
    const settled = await page.evaluate(
      () =>
        [...document.fonts].filter((face) => face.status === 'loaded').length,
    );
    const key = `first status ${first.status}, faces loaded then ${first.loadedFaces}, after the wait ${settled}`;
    seen[key] = (seen[key] ?? 0) + 1;
    await context.close();
  }
  for (const [key, count] of Object.entries(seen))
    console.log(`${count}× ${key}`);
}

await browser.close();
await server.close();
