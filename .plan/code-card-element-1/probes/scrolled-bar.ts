/*
 * Scrolls the tab bar of Get started's first card before the page's scripts
 * run, on a build of the site, and reads where it is after the upgrade.
 *
 *   node .plan/code-card-element-1/probes/scrolled-bar.ts <dist> [<runs>]
 */
import { resolve } from 'node:path';
import { chromium, firefox, webkit } from 'playwright';
import { serveSite } from '../../../packages/site/tests/support/serve.ts';

const dist = resolve(process.argv[2]!);
const runs = Number(process.argv[3] ?? 3);

for (const [name, launch] of [
  ['chromium', () => chromium.launch({ channel: 'chromium' })],
  ['firefox', () => firefox.launch()],
  ['webkit', () => webkit.launch()],
] as const) {
  const browser = await launch();
  console.log(name, browser.version());

  for (const width of [320, 360]) {
    for (let run = 0; run < runs; run += 1) {
      const gate = Promise.withResolvers<void>();
      const server = await serveSite(dist, '/', {
        hold: (path) => (path.endsWith('.js') ? gate.promise : undefined),
      });
      const page = await browser.newPage({ viewport: { width, height: 800 } });
      await page.goto(`${server.url}material-x/get-started/`, {
        waitUntil: 'commit',
      });
      await page.locator('#next').waitFor();
      const bar = page.locator('mx-tabs [part="bar"]').first();
      const read = () =>
        bar.evaluate((element) => [
          element.scrollLeft,
          element.scrollWidth - element.clientWidth,
        ]);
      await bar.evaluate((element) => {
        element.scrollLeft = 40;
      });
      await page.waitForTimeout(200);
      const before = await read();
      gate.resolve();
      await page.waitForFunction(() =>
        document.querySelector('mx-tabs')!.matches(':defined'),
      );
      await page.waitForTimeout(1000);
      console.log(
        `  ${width}px: [position, room] before ${JSON.stringify(before)}, after ${JSON.stringify(await read())}`,
      );
      await page.close();
      await server.close();
    }
  }

  await browser.close();
}
