/*
 * Opens _Get started_ of the site's build in WebKit, scrolls it to several
 * places before the elements upgrade, and reads how far the content in view has
 * moved in the window 30 frames after the upgrade. The page is as the site has
 * it, with its code cards, which are size containers.
 *
 *   node .plan/tabs-scroll-2/probes/page-move-site.ts <the site's build>
 */
import { resolve } from 'node:path';
import { chromium, webkit } from 'playwright';
import { serveSite } from '../../../packages/site/tests/support/serve.ts';
import { openState } from '../../../packages/site/tests/support/snapshot.ts';

const server = await serveSite(resolve(process.argv[2]!), '/');

for (const type of [webkit, chromium]) {
  const browser = await type.launch();
  console.log(type.name(), browser.version());

  for (const width of [1280, 360]) {
    for (const part of [0.25, 0.5, 0.75]) {
      const page = await openState(
        browser,
        `${server.url}material-x/get-started/`,
        'held',
        { width, height: 800 },
      );
      const result = await page.evaluate(async (given) => {
        const frames = async (count: number) => {
          for (let turn = 0; turn < count; turn += 1) {
            await new Promise(requestAnimationFrame);
          }
        };
        const root = document.scrollingElement!;
        scrollTo(0, (root.scrollHeight - innerHeight) * given);
        await frames(5);
        const cards = [...document.querySelectorAll('.code-card')].filter(
          (card) => card.getBoundingClientRect().bottom < 0,
        ).length;
        const seen = [
          ...document.querySelectorAll('main p, main h2, main pre'),
        ].find((element) => {
          const { top, height } = element.getBoundingClientRect();
          return top > 100 && height > 0;
        })!;
        const before = [scrollY, seen.getBoundingClientRect().top];
        window.__release!('containers');
        await frames(30);

        return `${cards} code cards above the view, page ${Math.round(before[0]!)} -> ${Math.round(scrollY)}, content moved ${Math.round(seen.getBoundingClientRect().top - before[1]!)}`;
      }, part);
      console.log(`  ${width}px, scrolled to ${part}: ${result}`);
      await page.context().close();
    }
  }

  await browser.close();
}

await server.close();
