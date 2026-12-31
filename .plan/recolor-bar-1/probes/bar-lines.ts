/*
 * The probe for #1278: which parts of Home's bar "Recolor this page" share a
 * line at each width of the window, and whether a build draws the bar as an
 * earlier build does.
 *
 * Run from the repository's root, with the output of two builds of the site:
 *   SITE_ENGINE=firefox node .plan/recolor-bar-1/probes/bar-lines.ts <before> <after>
 */
import { resolve } from 'node:path';
import { setTimeout } from 'node:timers/promises';
import type { Browser, Page } from 'playwright';
import { serveSite } from '../../../packages/site/tests/support/serve.ts';
import {
  ENGINE,
  launchBrowser,
  openPage,
  waitForChrome,
} from '../../../packages/site/tests/support/site.ts';

const COMPARED = [320, 360, 370, 440, 490, 494, 495, 499, 1200, 1280, 1440];

async function openHome(
  browser: Browser,
  url: string,
  colorScheme: 'light' | 'dark',
): Promise<Page> {
  const page = await openPage(browser, {
    viewport: { width: 1280, height: 900 },
    colorScheme,
  });
  await page.goto(url);
  await waitForChrome(page);
  await page.waitForFunction(() => !document.querySelector(':not(:defined)'));
  return page;
}

async function drawBar(page: Page, width: number): Promise<string> {
  await page.setViewportSize({ width, height: 900 });
  // A resize can start a transition of the buttons' sizes.
  await setTimeout(400);
  const picture = await page
    .locator('.recolor')
    .screenshot({ animations: 'disabled' });
  return picture.toString('base64');
}

function readLines(page: Page): Promise<string> {
  return page.evaluate(() => {
    const lines: Array<{ middle: number; names: string[] }> = [];

    for (const [name, selector] of [
      ['label', '.recolor-label'],
      ['seeds', '.recolor .seeds'],
      ['variants', '.recolor mx-connected-button-group'],
      ['dark', '.recolor .dark'],
      ['text', '.recolor .selection'],
    ] as const) {
      const { top, bottom } = document
        .querySelector(selector)!
        .getBoundingClientRect();
      const middle = (top + bottom) / 2;
      const line = lines.find((other) => Math.abs(other.middle - middle) < 8);

      if (line) {
        line.names.push(name);
      } else {
        lines.push({ middle, names: [name] });
      }
    }

    return `${lines.map(({ names }) => names.join(' ')).join(' / ')} | overflow ${document.documentElement.scrollWidth > innerWidth}`;
  });
}

const [before, after] = await Promise.all(
  process.argv.slice(2, 4).map((dist) => serveSite(resolve(dist))),
);
const browser = await launchBrowser();

for (const colorScheme of ['light', 'dark'] as const) {
  const pages = [
    await openHome(browser, before!.url, colorScheme),
    await openHome(browser, after!.url, colorScheme),
  ];

  for (const width of COMPARED) {
    const [earlier, later] = [
      await drawBar(pages[0]!, width),
      await drawBar(pages[1]!, width),
    ];
    process.stdout.write(
      `${ENGINE} ${colorScheme} ${width}px: ${earlier === later ? 'the same pixels' : 'other pixels'}\n`,
    );
  }

  await Promise.all(pages.map((page) => page.context().close()));
}

const page = await openHome(browser, after!.url, 'light');
let last = '';

for (let width = 320; width <= 1440; width += 1) {
  await page.setViewportSize({ width, height: 900 });
  const lines = await readLines(page);

  if (lines !== last) {
    process.stdout.write(`${ENGINE} ${width}px: ${lines}\n`);
    last = lines;
  }
}

await browser.close();
await Promise.all([before!.close(), after!.close()]);
