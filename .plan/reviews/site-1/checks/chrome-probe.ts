// Probe for the review of #569: per-element chrome boxes before and after the
// upgrade, the Apple shortcut, a second shortcut while open, and the code font.
// Usage: node probe.ts <engine>
import { createRequire } from 'node:module';
import { serveSite } from '/workspaces/worktrees/f/packages/site/tests/support/serve.ts';

const require = createRequire(
  '/workspaces/worktrees/f/packages/site/package.json',
);
const playwright = require('playwright') as typeof import('playwright');
const onlyBoxes = process.argv[3] === 'boxes';
const engine = (process.argv[2] ?? 'chromium') as
  | 'chromium'
  | 'firefox'
  | 'webkit';
const browser = await (engine === 'chromium'
  ? playwright.chromium.launch({ channel: 'chromium' })
  : playwright[engine].launch());
const server = await serveSite('/workspaces/worktrees/f/packages/site/dist');

const SELECTORS = [
  'mx-top-app-bar',
  'mx-top-app-bar > .logo',
  'mx-top-app-bar > mx-search-bar',
  'mx-top-app-bar > mx-icon-button.search',
  'mx-top-app-bar > mx-link-button:nth-of-type(1)',
  'mx-top-app-bar > mx-link-button:nth-of-type(2)',
  'mx-top-app-bar > mx-switch-icon-button',
  'mx-top-app-bar > mx-link-button:nth-of-type(3)',
  'mx-navigation-rail',
  'mx-navigation-rail > mx-link-fab',
  'mx-navigation-rail > mx-navigation-item:nth-of-type(1)',
  'mx-navigation-rail > mx-navigation-item:nth-of-type(2)',
  'mx-navigation-bar',
  'mx-navigation-bar > mx-navigation-item:nth-of-type(1)',
  'mx-navigation-bar > mx-navigation-item:nth-of-type(2)',
  'main',
];

async function boxes(scripts: boolean, path: string, width: number) {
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
        'mx-top-app-bar',
        'mx-navigation-rail',
        'mx-navigation-bar',
        'mx-link-fab',
        'mx-link-button',
        'mx-search-bar',
      ].every((n) => customElements.get(n)),
    );
  }
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  const result: Record<string, string> = {};
  for (const selector of SELECTORS) {
    result[selector] = await page.locator(selector).evaluate((element) => {
      const display = getComputedStyle(element).display;
      // A host with `display: contents` draws its shadow root's first element.
      const drawn =
        display === 'contents'
          ? (element.shadowRoot?.firstElementChild ?? element)
          : element;
      const r = drawn.getBoundingClientRect();
      return display === 'none'
        ? 'none'
        : `${display === 'contents' ? '(contents) ' : ''}${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)}`;
    });
  }
  await context.close();
  return result;
}

for (const [path, width] of [
  ['components/', 1280],
  ['', 1280],
  ['components/', 700],
  ['components/', 599],
] as const) {
  const [off, on] = [
    await boxes(false, path, width),
    await boxes(true, path, width),
  ];
  console.log(
    `\n# boxes /${path} at ${width}px: selector | scripts off | scripts on`,
  );
  for (const selector of SELECTORS) {
    const mark = off[selector] === on[selector] ? ' ' : '≠';
    console.log(`${mark} ${selector} | ${off[selector]} | ${on[selector]}`);
  }
}

async function apple(width: number) {
  const context = await browser.newContext({
    viewport: { width, height: 800 },
    userAgent:
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',
  });
  const page = await context.newPage();
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`${server.url}roadmap/`);
  await page.waitForFunction(
    () =>
      customElements.get('mx-search-view') &&
      customElements.get('mx-search-bar'),
  );
  const isOpen = () =>
    page
      .locator('mx-search-view')
      .evaluate((v) => v.shadowRoot!.querySelector('dialog')!.open);
  const declared = await page.evaluate(() => ({
    bar: document
      .querySelector('mx-search-bar')!
      .getAttribute('aria-keyshortcuts'),
    kbd: document.querySelector('mx-search-bar kbd')!.textContent,
    iconButton: document
      .querySelector('mx-icon-button.search')!
      .getAttribute('aria-keyshortcuts'),
  }));
  await page.keyboard.press('Control+K');
  const openAfterControl = await isOpen();
  if (openAfterControl) await page.keyboard.press('Escape');
  await page.keyboard.press('Meta+K');
  const openAfterMeta = await isOpen();
  await page.keyboard.press('Meta+K');
  const openAfterSecondMeta = await isOpen();
  console.log(
    `\n# Apple UA at ${width}px`,
    JSON.stringify({
      declared,
      openAfterControl,
      openAfterMeta,
      openAfterSecondMeta,
      errors,
    }),
  );
  await context.close();
}
if (!onlyBoxes) {
  await apple(1280);
  await apple(599);
}

if (!onlyBoxes) {
  const context = await browser.newContext();
  const page = await context.newPage();
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`${server.url}components/`);
  await page.waitForFunction(() => customElements.get('mx-search-view'));
  await page.keyboard.press('Control+K');
  await page.keyboard.press('Control+K');
  const open = await page
    .locator('mx-search-view')
    .evaluate((v) => v.shadowRoot!.querySelector('dialog')!.open);
  const code = await page
    .locator('main code')
    .evaluate((c) => getComputedStyle(c).fontFamily);
  const userAgent = await page.evaluate(() => navigator.userAgent);
  console.log(
    '\n# Ctrl+K twice, and the code font',
    JSON.stringify({ open, errors, code, userAgent }),
  );
  await context.close();
}

await browser.close();
await server.close();
