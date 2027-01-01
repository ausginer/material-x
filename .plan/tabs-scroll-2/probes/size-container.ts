/*
 * Puts the scrollable tabs of the rows' fixture in an element with and without
 * `container-type: inline-size`, scrolls their bar before the upgrade, and reads
 * where it is 30 frames after it.
 *
 *   node .plan/tabs-scroll-2/probes/size-container.ts <the fixture's build `pass`>
 */
import { resolve } from 'node:path';
import { chromium, firefox, webkit } from 'playwright';
import { serveSite } from '../../../packages/site/tests/support/serve.ts';
import {
  FIXTURE_BASE,
  openState,
} from '../../../packages/site/tests/support/snapshot.ts';

const server = await serveSite(resolve(process.argv[2]!), FIXTURE_BASE);

for (const [name, launch] of [
  ['chromium', () => chromium.launch({ channel: 'chromium' })],
  ['firefox', () => firefox.launch()],
  ['webkit', () => webkit.launch()],
] as const) {
  const browser = await launch();
  console.log(name, browser.version());

  for (const selector of ['mx-link-tabs', 'mx-tabs']) {
    for (const type of ['normal', 'inline-size']) {
      for (const order of ['containers', 'items'] as const) {
        const page = await openState(browser, `${server.url}scroll/`, 'held', {
          width: 1280,
          height: 900,
        });
        const [before, after] = await page.evaluate(
          async (given) => {
            const host = document.querySelector(given.selector)!;
            const parent = document.createElement('div');
            parent.style.containerType = given.type;
            host.replaceWith(parent);
            parent.append(host);

            const bar = () => host.shadowRoot!.querySelector('.bar')!;
            const frames = async (count: number) => {
              for (let turn = 0; turn < count; turn += 1) {
                await new Promise(requestAnimationFrame);
              }
            };

            // The fixture's mx-tabs is in right-to-left text.
            bar().scrollLeft =
              getComputedStyle(host).direction === 'rtl' ? -40 : 40;
            await frames(5);
            const scrolled = bar().scrollLeft;
            window.__release!(given.order);
            await frames(30);

            return [scrolled, bar().scrollLeft];
          },
          { selector, type, order },
        );
        console.log(
          `  ${selector}, container-type ${type}, ${order} first: ${before} -> ${after}`,
        );
        await page.context().close();
      }
    }
  }

  await browser.close();
}

await server.close();
