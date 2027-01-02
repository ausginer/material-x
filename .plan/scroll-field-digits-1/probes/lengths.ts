/**
 * Which lengths of a style sheet follow a text that a phone's browser enlarges,
 * in Chromium with a phone emulated.
 *
 * Run it from the repository: `node .plan/scroll-field-digits-1/probes/lengths.ts`.
 */
import { createRequire } from 'node:module';

const require = createRequire(
  new URL('../../../packages/material-x/package.json', import.meta.url),
);
// oxlint-disable-next-line typescript/no-unsafe-type-assertion
const { chromium } = require('playwright') as typeof import('playwright');

const UNITS = [
  '1em',
  '1ex',
  '1cap',
  '1ch',
  '1ic',
  '1lh',
  '1rem',
  '1rex',
  '1rcap',
  '1rch',
  '1ric',
  '1rlh',
];
const LINES = ['52px', '1.25', 'normal'];

const browser = await chromium.launch();
console.log(`chromium ${browser.version()}, a phone emulated, 412x915`);

for (const own of ['the text of its parent', 'text-size-adjust: none']) {
  for (const line of LINES) {
    const readings: number[][] = [];

    for (const percent of [100, 200]) {
      const context = await browser.newContext({
        viewport: { width: 412, height: 915 },
        isMobile: true,
        hasTouch: true,
      });
      const page = await context.newPage();
      await page.setContent(
        `<!doctype html><meta name=viewport content="width=device-width">
        <style>
          html { text-size-adjust: ${percent}%; }
          body { font-family: monospace; }
          .box { font-size: 57px; line-height: ${line}; ${own.startsWith('text-') ? own : ''} }
          .box div { block-size: 10px; overflow: clip; }
        </style>
        <div class="box">${UNITS.map((unit) => `<div style="inline-size: ${unit}">8</div>`).join('')}
        <p style="margin: 0; inline-size: max-content">8</p></div>`,
      );
      await page.waitForTimeout(200);
      // A later change of the styles computes the lengths again.
      const first = await read(page);
      await page.evaluate(() => {
        document.querySelector<HTMLElement>('.box')!.style.letterSpacing =
          '1px';
      });
      await page.waitForTimeout(200);
      await page.evaluate(() => {
        document.querySelector<HTMLElement>('.box')!.style.letterSpacing = '';
      });
      await page.waitForTimeout(200);
      const second = await read(page);
      if (String(first) !== String(second)) {
        console.log(`  not stable at ${percent}%: ${first} / ${second}`);
      }
      readings.push(second);
      await context.close();
    }

    console.log(`\n57px, line-height: ${line}, ${own}: at 100% -> at 200%`);
    [...UNITS, 'the height of a line'].forEach((unit, index) => {
      const [before, after] = readings.map((reading) => reading[index]!);
      console.log(
        `  ${unit}: ${before} -> ${after}${before === after ? '' : '  FOLLOWS'}`,
      );
    });
  }
}

await browser.close();

async function read(page: import('playwright').Page): Promise<number[]> {
  return await page.evaluate(() => [
    ...[...document.querySelectorAll('.box div')].map(
      (box) => +box.getBoundingClientRect().width.toFixed(1),
    ),
    +document
      .querySelector('.box p')!
      .getBoundingClientRect()
      .height.toFixed(1),
  ]);
}
