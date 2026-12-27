// The lists in the sheet of the stories and of the site's playground, on the
// sheet's color (Q5), in both schemes. Build material-x, the site and Storybook
// first, then run it with node from packages/site, whose playwright it uses. It
// writes the pictures to ../checks/list-fill/ and prints the colors that it reads.
import { mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { serveSite } from '../../../packages/site/tests/support/serve.ts';

const ROOT = new URL('../../../', import.meta.url);
const OUT = new URL('../checks/list-fill/', import.meta.url);
const { chromium } = createRequire(new URL('packages/site/package.json', ROOT))(
  'playwright',
);

/** The background of the sheet's box and of each kind of item in the page. */
function readColors(): unknown {
  const color = (element: Element) => {
    const box = element.shadowRoot!.querySelector('.host');
    const colors = [element, box].map((each) =>
      each ? getComputedStyle(each).backgroundColor : 'none',
    );

    return colors.join(' / ');
  };
  const sheet = document.querySelector('mx-bottom-sheet')!;
  const items = [...sheet.querySelectorAll('mx-list > *')];
  const behind = [...document.querySelectorAll('mx-list > *')].find(
    (item) => !sheet.contains(item),
  );
  const first = items[0]!;
  const reading = {
    sheet: getComputedStyle(sheet.shadowRoot!.querySelector('dialog')!)
      .backgroundColor,
    items: [...new Set(items.map(color))],
    behind: behind && color(behind),
  };
  first.toggleAttribute('selected', true);
  const selected = color(first);
  first.toggleAttribute('selected', false);

  return { ...reading, selected };
}

await mkdir(OUT, { recursive: true });
const storybook = await serveSite(
  new URL('.docs/storybook', ROOT).pathname,
  '/material-x/storybook/',
);
const site = await serveSite(new URL('packages/site/dist', ROOT).pathname);
const browser = await chromium.launch();

for (const scheme of ['light', 'dark'] as const) {
  const story = (id: string) =>
    `${storybook.url}iframe.html?id=bottom-sheet--${id}&viewMode=story&globals=theme:${scheme}`;
  const pages = [
    ['actions', story('actions'), 'mx-button'],
    ['long-list', story('long-list'), 'mx-button'],
    ['player', story('player'), 'mx-button'],
    ['page-controls', story('page-controls'), 'mx-button'],
    ['site', `${site.url}components/bottom-sheets/`, '.playground-show'],
  ] as const;

  for (const [name, url, opener] of pages) {
    const page = await browser.newPage({
      viewport: { width: 412, height: 800 },
      colorScheme: scheme,
    });
    await page.goto(url);
    await page.locator(opener).first().click();
    await page.locator('mx-bottom-sheet dialog[open]').waitFor();
    await page.evaluate(() => document.fonts.ready);
    // The slide, and the ripple of the press.
    await page.waitForTimeout(1500);
    await page.screenshot({
      path: new URL(`${name}-${scheme}.png`, OUT).pathname,
    });
    console.log(scheme, name, JSON.stringify(await page.evaluate(readColors)));
    await page.close();
  }
}

await browser.close();
await storybook.close();
await site.close();
