/*
 * Reads what a visitor meets in the picker of two builds of the site, and prints
 * where the builds differ: the accessibility tree, the focus order, the ring
 * and the texts after each step, each frame of a closing, and the bar with
 * scripts off.
 *
 * node .plan/reviews/site-own-elements-1/probes/parity.ts <engine> <before> <after>
 */
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { chromium, firefox, webkit, type Browser, type Page } from 'playwright';
import { serveSite } from '../../../../packages/site/tests/support/serve.ts';

const [engine = 'chromium', before, after] = process.argv.slice(2);
const launch = {
  chromium: () => chromium.launch({ channel: 'chromium' }),
  firefox: () => firefox.launch(),
  webkit: () => webkit.launch(),
}[engine]!;

/** The focused swatch, the ring of each one, the checked seed and the texts. */
const readState = (page: Page) =>
  page.evaluate(() =>
    ['.recolor', '#picker'].map((part) => {
      const root = document.querySelector(part)!;
      return {
        part,
        rings: Array.from(root.querySelectorAll('.swatch'), (swatch) => {
          const { outlineStyle, outlineColor } = getComputedStyle(swatch);
          const layer = getComputedStyle(
            swatch.querySelector('.shape')!,
            '::after',
          ).opacity;
          return `${swatch.querySelector('input')!.value}${swatch.querySelector('input')!.checked ? '*' : ''}${swatch.contains(document.activeElement) ? ' focus' : ''} ${outlineStyle} ${outlineStyle === 'none' ? '' : outlineColor} ${layer}`;
        }),
        texts: Array.from(root.querySelectorAll('.selection'), (line) =>
          line.textContent.trim(),
        ),
        open: root.matches(':popover-open'),
        active: document.activeElement?.localName,
      };
    }),
  );

async function readBuild(browser: Browser, dist: string) {
  const server = await serveSite(dist);
  const found: Record<string, unknown> = {};
  const open = async (path: string, options = {}) => {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 900 },
      ...options,
    });
    await page.route('**/*', (route) =>
      new URL(route.request().url()).hostname === '127.0.0.1'
        ? route.continue()
        : route.abort(),
    );
    await page.goto(server.url + path);
    return page;
  };
  const ready = async (page: Page) => {
    await page.waitForFunction(() => !document.querySelector(':not(:defined)'));
    await page.emulateMedia({ reducedMotion: 'reduce' });
  };
  const openPicker = async (page: Page) => {
    await page.locator('mx-icon-button.palette').click();
    await page.waitForFunction(() =>
      document.querySelector('#picker')!.matches(':popover-open'),
    );
  };
  const still = (page: Page) => page.waitForTimeout(700);

  for (const [name, path] of [
    ['home', 'material-x/'],
    ['drag', 'projects/drag/'],
  ] as const) {
    const page = await open(path);
    await ready(page);
    const isHome = name === 'home';
    const note = async (step: string) => {
      await still(page);
      found[`${name}: ${step}`] = await (isHome
        ? readState(page)
        : page.evaluate(() =>
            Array.from(document.querySelectorAll('#picker .swatch'), (swatch) =>
              [
                swatch.querySelector('input')!.value,
                swatch.querySelector('input')!.checked,
                getComputedStyle(swatch).outlineStyle,
              ].join(),
            ).concat(
              Array.from(
                document.querySelectorAll('#picker .selection'),
                (line) => line.textContent.trim(),
              ),
            ),
          ));
    };

    if (isHome) {
      found['home: tree of the bar'] = await page
        .locator('.recolor')
        .ariaSnapshot();
      await page.locator('.recolor .swatch').nth(1).click();
      await note('a press in the bar');
      await page.keyboard.press('ArrowRight');
      await note('an arrow key in the bar');
      await page.keyboard.press('Tab');
      await note('Tab out of the bar');
      await page.keyboard.press('Shift+Tab');
      await note('Tab back to the bar');
      await page.locator('.recolor .swatch').nth(0).click();
      await note('a press after the arrow key');
      await page.keyboard.press('ArrowLeft');
      await page.keyboard.press('ArrowLeft');
      await note('two arrow keys to the left');
    }

    await openPicker(page);
    await note('opened');
    found[`${name}: tree of the popover`] = await page
      .locator('#picker')
      .ariaSnapshot();
    await page.keyboard.press('ArrowRight');
    await note('an arrow key in the popover');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Shift+Tab');
    await note('Tab out and back in the popover');
    await page.locator('#picker label.dark').click();
    await page.locator('#picker .swatch').nth(2).hover();
    await note('a press beside the group after an arrow key');

    for (const [way, close] of [
      ['Escape', () => page.keyboard.press('Escape')],
      [
        'the palette icon',
        () => page.locator('mx-icon-button.palette').click(),
      ],
      ['a press outside', () => page.mouse.click(400, 880)],
    ] as const) {
      if (
        !(await page
          .locator('#picker')
          .evaluate((popover) => popover.matches(':popover-open')))
      ) {
        await openPicker(page);
      }
      await note(`reopened before ${way}`);
      await page.keyboard.press('ArrowRight');
      await still(page);
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      // Each frame that draws the popover once it isn't open.
      await page.evaluate(() => {
        const popover = document.querySelector<HTMLElement>('#picker')!;
        const seen: string[] = [];
        (window as unknown as { __seen: string[] }).__seen = seen;
        let last = '';
        const read = () => {
          if (!popover.matches(':popover-open')) {
            const isDrawn = getComputedStyle(popover).display !== 'none';
            const rings = Array.from(
              popover.querySelectorAll('.swatch'),
              (swatch) =>
                `${getComputedStyle(swatch).outlineStyle}${swatch.contains(document.activeElement) ? ' focus' : ''}`,
            );
            const now = isDrawn ? rings.join() : 'not drawn';
            if (now !== last) seen.push(now);
            last = now;
          }
          requestAnimationFrame(read);
        };
        requestAnimationFrame(read);
      });
      await close();
      await page.waitForTimeout(900);
      found[`${name}: the frames after ${way}`] = await page.evaluate(
        () => (window as unknown as { __seen: string[] }).__seen,
      );
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await note(`closed by ${way}`);
    }
    found[`${name}: stored`] = await page.evaluate(() =>
      Object.keys(localStorage).map((key) =>
        localStorage.getItem(key)!.slice(0, 80),
      ),
    );
    await page.context().close();
  }

  {
    const page = await open('material-x/', { javaScriptEnabled: false });
    await page.waitForTimeout(500);
    found['home without scripts: tree'] = await page
      .locator('.recolor')
      .ariaSnapshot();
    found['home without scripts: picture'] = createHash('sha256')
      .update(await page.locator('.recolor').screenshot())
      .digest('hex')
      .slice(0, 12);
    await page.context().close();
  }

  {
    const page = await open('material-x/', { forcedColors: 'active' });
    await ready(page);
    await page.evaluate(() => document.fonts.ready);
    await still(page);
    found['home in forced colors: picture'] = createHash('sha256')
      .update(await page.locator('.recolor').screenshot())
      .digest('hex')
      .slice(0, 12);
    await page.context().close();
  }

  await server.close();
  return found;
}

const browser = await launch();
const one = await readBuild(browser, resolve(before!));
const two = await readBuild(browser, resolve(after!));
await browser.close();

const keys = Object.keys(one);
let different = keys.join() === Object.keys(two).join() ? 0 : 1;

for (const key of keys) {
  const [a, b] = [one[key], two[key]].map((value) => JSON.stringify(value));
  if (a !== b) {
    different += 1;
    console.log(`DIFFERENT  ${key}\n  before ${a}\n  after  ${b}`);
  }
}

console.log(`${engine}: ${keys.length} readings, ${different} different`);
if (process.argv[5]) console.log(JSON.stringify(one, null, 1));
