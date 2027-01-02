/*
 * What a library that scrolls the page back after an upgrade does to a page that
 * scrolls itself in the task of the upgrade, as a module does that imports the
 * elements and then shows a part of the page. The library reads the position
 * before it replaces the first declarative root, and a microtask puts it back when
 * the page's height hasn't changed. The page has no size container.
 *
 *   node .plan/page-anchor-1/probes/restore-cost.ts
 */
import { chromium, firefox, webkit } from 'playwright';

for (const type of [chromium, firefox, webkit]) {
  const browser = await type.launch();
  const results: string[] = [];

  for (const restores of [false, true]) {
    const page = await browser.newPage({
      viewport: { width: 800, height: 600 },
    });
    await page.setContent(
      '<!doctype html><x-item></x-item><p id="part" style="margin-top:3000px">part</p><div style="height:2000px"></div>',
    );
    results.push(
      await page.evaluate(async (given) => {
        document
          .querySelector('x-item')!
          .attachShadow({ mode: 'open' }).innerHTML = 'item';
        customElements.define(
          'x-item',
          class extends HTMLElement {
            constructor() {
              super();
              const root = document.documentElement;
              const before = [scrollY, root.scrollHeight];
              this.shadowRoot!.innerHTML = 'item';
              if (given) {
                queueMicrotask(() => {
                  if (
                    root.scrollHeight === before[1] &&
                    scrollY !== before[0]
                  ) {
                    scrollTo(0, before[0]!);
                  }
                });
              }
            }
          },
        );
        // The page's own code, after its imports.
        document.querySelector('#part')!.scrollIntoView();
        await new Promise(requestAnimationFrame);
        await new Promise(requestAnimationFrame);
        return `${given ? 'with' : 'without'} the library's scroll, the page is at ${Math.round(scrollY)}`;
      }, restores),
    );
    await page.close();
  }

  console.log(`${type.name()} ${browser.version()}: ${results.join('; ')}`);
  await browser.close();
}
