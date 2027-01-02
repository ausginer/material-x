/*
 * Scrolls a page of the site past one prerendered element that is in an element
 * with `container-type: inline-size`, upgrades the page's elements in one task,
 * and reads how far the content below the element has moved in the window, and the
 * page's scroll position. One run for each outermost element of each component
 * page, without the site's own frame.
 *
 *   node .plan/tabs-scroll-2/probes/page-move-elements.ts <the site's build> [<engine> [<the value of overflow-anchor on the root>]]
 */
import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import playwright from 'playwright';
import { serveSite } from '../../../packages/site/tests/support/serve.ts';
import { openState } from '../../../packages/site/tests/support/snapshot.ts';

const dist = resolve(process.argv[2]!);
const engine = (process.argv[3] ?? 'webkit') as 'webkit';
const anchor = process.argv[4] ?? 'auto';
const server = await serveSite(dist, '/');
const browser = await playwright[engine].launch();
console.log(engine, browser.version(), `overflow-anchor: ${anchor}`);
const pages = readdirSync(`${dist}/material-x/components`, {
  withFileTypes: true,
}).filter((entry) => entry.isDirectory());
const seen = new Set<string>();

for (const { name } of pages) {
  const url = `${server.url}material-x/components/${name}/`;

  for (const type of engine === 'webkit' && anchor === 'auto'
    ? ['inline-size', 'normal']
    : ['inline-size']) {
    const page = await openState(browser, url, 'held', {
      width: 1280,
      height: 900,
    });
    const names = await page.evaluate(() => [
      ...new Set(
        [...document.querySelectorAll('main *')]
          .filter(
            (element) =>
              element.shadowRoot &&
              element.localName.startsWith('mx-') &&
              !element.parentElement!.closest(
                'mx-tabs, mx-link-tabs, [popover], dialog',
              ) &&
              element.getBoundingClientRect().height > 0,
          )
          .map((element) => element.localName),
      ),
    ]);
    await page.context().close();

    for (const element of names) {
      if (seen.has(`${element} ${type}`)) {
        continue;
      }

      seen.add(`${element} ${type}`);
      const test = await openState(browser, url, 'held', {
        width: 1280,
        height: 900,
      });
      const result = await test.evaluate(
        async (given) => {
          const host = [
            ...document.querySelectorAll<HTMLElement>(`main ${given.element}`),
          ].find((each) => each.shadowRoot && each.offsetHeight > 0)!;
          // The element and a tall box are the page's whole content.
          const parent = document.createElement('div');
          parent.style.containerType = given.type;
          const below = document.createElement('div');
          below.style.blockSize = '4000px';
          parent.append(host);
          document.body.replaceChildren(parent, below);
          document.body.style.cssText = 'display: block; margin: 100px 8px 0';
          document.documentElement.style.overflowAnchor = given.anchor;

          const frames = async (count: number) => {
            for (let turn = 0; turn < count; turn += 1) {
              await new Promise(requestAnimationFrame);
            }
          };

          await frames(5);
          scrollTo(0, parent.getBoundingClientRect().bottom + scrollY + 100);
          await frames(5);
          const before = [scrollY, below.getBoundingClientRect().top];
          const height = parent.offsetHeight;
          window.__release!(given.order);
          await frames(30);

          return {
            page: scrollY - before[0]!,
            content: below.getBoundingClientRect().top - before[1]!,
            height: [height, parent.offsetHeight],
          };
        },
        { element, type, anchor, order: 'containers' as const },
      );
      console.log(
        `  ${type} ${element}: page ${result.page}, content ${result.content}, height ${result.height.join(' -> ')}`,
      );
      await test.context().close();
    }
  }
}

await browser.close();
await server.close();
