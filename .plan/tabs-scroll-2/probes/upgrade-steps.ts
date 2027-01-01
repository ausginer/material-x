/*
 * Scrolls the tab bar of Get started's first card before the page's scripts
 * run, on a build of the site, and reads where it is before the definition of
 * `mx-tab`, before that of `mx-tabs`, and a second after the upgrade. Then it
 * does the same with the card's `container-type` set to `normal`.
 *
 *   node .plan/tabs-scroll-2/probes/upgrade-steps.ts <the site's build> [<runs>]
 */
import { resolve } from 'node:path';
import { chromium, firefox, webkit } from 'playwright';
import { serveSite } from '../../../packages/site/tests/support/serve.ts';

declare global {
  interface Window {
    steps: string[];
  }
}

const dist = resolve(process.argv[2]!);
const runs = Number(process.argv[3] ?? 2);

for (const [name, launch] of [
  ['chromium', () => chromium.launch({ channel: 'chromium' })],
  ['firefox', () => firefox.launch()],
  ['webkit', () => webkit.launch()],
] as const) {
  const browser = await launch();
  console.log(name, browser.version());

  for (const type of ['inline-size', 'normal']) {
    for (let run = 0; run < runs; run += 1) {
      const gate = Promise.withResolvers<void>();
      const server = await serveSite(dist, '/', {
        hold: (path) => (path.endsWith('.js') ? gate.promise : undefined),
      });
      const page = await browser.newPage({
        viewport: { width: 320, height: 800 },
      });
      await page.addInitScript(() => {
        window.steps = [];
        const define = customElements.define.bind(customElements);

        customElements.define = (element, ...rest) => {
          if (element === 'mx-tab' || element === 'mx-tabs') {
            const bar = document
              .querySelector('mx-tabs')!
              .shadowRoot!.querySelector('.bar')!;
            window.steps.push(`before ${element} ${bar.scrollLeft}`);
          }

          define(element, ...rest);
        };
      });
      await page.goto(`${server.url}material-x/get-started/`, {
        waitUntil: 'commit',
      });
      await page.locator('#next').waitFor();
      await page.addStyleTag({
        content: `.code-card { container-type: ${type} !important; }`,
      });
      const bar = page.locator('mx-tabs [part="bar"]').first();
      await bar.evaluate((element) => {
        element.scrollLeft = 40;
      });
      await page.waitForTimeout(200);
      gate.resolve();
      await page.waitForFunction(() =>
        document.querySelector('mx-tabs')!.matches(':defined'),
      );
      await page.waitForTimeout(1000);
      const steps = await page.evaluate(() => window.steps);
      const end = await bar.evaluate((element) => element.scrollLeft);
      console.log(
        `  container-type ${type}: ${[...steps, `end ${end}`].join(', ')}`,
      );
      await page.close();
      await server.close();
    }
  }

  await browser.close();
}
