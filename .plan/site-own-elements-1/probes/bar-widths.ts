/*
 * The architect's probe for #1278: where Home's bar "Recolor this page" puts
 * its parts at each width of the window. It reads the built site.
 *
 * Run from the repository's root, after a build of the site:
 *   node .plan/site-own-elements-1/probes/bar-widths.ts [a CSS file to add] [a directory for pictures]
 */
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { serveSite } from '../../../packages/site/tests/support/serve.ts';
import {
  DIST,
  ENGINE,
  launchBrowser,
  openPage,
  waitForChrome,
} from '../../../packages/site/tests/support/site.ts';

const [css, pictures] = process.argv.slice(2);
const server = await serveSite(DIST);
const browser = await launchBrowser();
const page = await openPage(browser, { viewport: { width: 800, height: 900 } });

await page.goto(server.url);
await waitForChrome(page);
await page.waitForFunction(() => !document.querySelector(':not(:defined)'));

if (css) {
  await page.addStyleTag({ content: await readFile(css, 'utf8') });
}

let last = '';

for (let width = 320; width <= 1440; width += 10) {
  await page.setViewportSize({ width, height: 900 });
  const lines = await page.evaluate(() => {
    const parts = [
      ['label', '.recolor-label'],
      ['seeds', '.recolor .seeds'],
      ['variants', '.recolor mx-connected-button-group'],
      ['dark', '.recolor .dark'],
      ['text', '.recolor .selection'],
    ].map(([name, selector]) => {
      const box = document.querySelector(selector!)!.getBoundingClientRect();
      return { name, middle: (box.top + box.bottom) / 2, left: box.left };
    });
    const rows: Array<{ middle: number; names: string[] }> = [];

    for (const { name, middle } of parts.sort(
      (a, b) => a.middle - b.middle || a.left - b.left,
    )) {
      const row = rows.find((r) => Math.abs(r.middle - middle) < 8);

      if (row) {
        row.names.push(name!);
      } else {
        rows.push({ middle, names: [name!] });
      }
    }

    const bar = document.querySelector('.recolor')!.getBoundingClientRect();
    return (
      `${rows.map(({ names }) => names.join(' ')).join(' / ')} | overflow ${document.documentElement.scrollWidth > innerWidth}` +
      ` | height ${Math.round(bar.height)}`
    );
  });

  if (lines !== last) {
    process.stdout.write(`${ENGINE} ${width}px: ${lines}\n`);
    last = lines;
  }

  if (pictures && [360, 600, 700, 800, 900, 1000, 1280].includes(width)) {
    await page
      .locator('.recolor')
      .screenshot({ path: join(pictures, `${ENGINE}-${width}.png`) });
  }
}

await browser.close();
await server.close();
