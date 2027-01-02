/*
 * Scrolls the page of the rows' fixture past its first tabs, in WebKit, upgrades
 * the elements, and reads the page's scroll position 30 frames later. No bar is
 * scrolled. The tabs are in an element with and without `container-type: inline-size`.
 *
 *   node .plan/tabs-scroll-2/probes/page-move.ts <the fixture's build `pass`>...
 */
import { resolve } from 'node:path';
import { webkit } from 'playwright';
import { serveSite } from '../../../packages/site/tests/support/serve.ts';
import {
  FIXTURE_BASE,
  openState,
} from '../../../packages/site/tests/support/snapshot.ts';

const browser = await webkit.launch();
console.log('webkit', browser.version());

for (const dist of process.argv.slice(2)) {
  const server = await serveSite(resolve(dist), FIXTURE_BASE);
  console.log(dist);

  for (const type of ['normal', 'inline-size']) {
    for (const order of ['containers', 'items'] as const) {
      const page = await openState(browser, `${server.url}scroll/`, 'held', {
        width: 1280,
        height: 900,
      });
      const [before, after] = await page.evaluate(
        async (given) => {
          const host = document.querySelector('mx-link-tabs')!;
          const parent = document.createElement('div');
          parent.style.containerType = given.type;
          host.replaceWith(parent);
          parent.append(host);

          const frames = async (count: number) => {
            for (let turn = 0; turn < count; turn += 1) {
              await new Promise(requestAnimationFrame);
            }
          };

          scrollTo(0, 200);
          await frames(5);
          const scrolled = scrollY;
          window.__release!(given.order);
          await frames(30);

          return [scrolled, scrollY];
        },
        { type, order },
      );
      console.log(
        `  container-type ${type}, ${order} first: page ${before} -> ${after}`,
      );
      await page.context().close();
    }
  }

  await server.close();
}

await browser.close();
