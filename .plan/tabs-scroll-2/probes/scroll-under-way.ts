/*
 * Defines the tab alone while the visitor's wheel scroll of a bar is still under
 * way, outside a size container, and reads where the bar ends and the calls of
 * `scrollTo` on a bar. Three variants: the write as it is, no write, and a write
 * only where the bar isn't at the kept position any more.
 *
 *   node .plan/tabs-scroll-2/probes/scroll-under-way.ts <the fixture's build `pass`>
 */
import { resolve } from 'node:path';
import { chromium, firefox, webkit } from 'playwright';
import { serveSite } from '../../../packages/site/tests/support/serve.ts';
import {
  FIXTURE_BASE,
  openState,
} from '../../../packages/site/tests/support/snapshot.ts';

const server = await serveSite(resolve(process.argv[2]!), FIXTURE_BASE);

for (const type of [chromium, firefox, webkit]) {
  // Playwright turns smooth scrolling off in Chromium and Firefox.
  const browser = await type.launch(
    type === chromium
      ? {
          args: ['--enable-smooth-scrolling'],
          ignoreDefaultArgs: ['--disable-smooth-scrolling'],
        }
      : type === firefox
        ? {
            firefoxUserPrefs: {
              'general.smoothScroll': true,
              'general.smoothScroll.mouseWheel.durationMinMS': 400,
              'general.smoothScroll.mouseWheel.durationMaxMS': 600,
            },
          }
        : {},
  );
  console.log(type.name(), browser.version());

  for (const container of ['normal', 'inline-size']) {
    for (const variant of ['as it is', 'no write', 'only a moved bar']) {
      const results: string[] = [];

      for (let run = 0; run < 3; run += 1) {
        const page = await openState(browser, `${server.url}scroll/`, 'held', {
          width: 1280,
          height: 900,
        });
        await page.evaluate(
          (given) => {
            const host = document.querySelector('mx-link-tabs')!;
            const parent = document.createElement('div');
            parent.style.containerType = given.container;
            host.replaceWith(parent);
            parent.append(host);
            const { scrollTo } = Element.prototype;
            Object.assign(window, { writes: 0 });
            Element.prototype.scrollTo = function (
              this: Element,
              options: ScrollToOptions,
            ) {
              if (
                given.variant === 'no write' ||
                (given.variant === 'only a moved bar' &&
                  this.scrollLeft === options.left)
              ) {
                return;
              }

              (window as unknown as { writes: number }).writes += 1;
              scrollTo.call(this, options);
            } as typeof scrollTo;
            const bar = host.shadowRoot!.querySelector('.bar')!;
            // Defines the tab in the first frame that reads a scrolled bar.
            const wait = () => {
              if (bar.scrollLeft === 0) {
                requestAnimationFrame(wait);
                return;
              }

              const at = bar.scrollLeft;
              window.__defineHeld!('mx-link-tab');
              Object.assign(window, { at });
            };
            wait();
          },
          { container, variant },
        );
        await page.locator('mx-link-tabs').hover();
        await page.mouse.wheel(150, 0);
        await page.waitForTimeout(1500);
        results.push(
          await page.evaluate(() => {
            const { at, writes } = window as unknown as {
              at: number;
              writes: number;
            };
            const bar = document
              .querySelector('mx-link-tabs')!
              .shadowRoot!.querySelector('.bar')!;
            return `${at} -> ${bar.scrollLeft} (${writes})`;
          }),
        );
        await page.context().close();
      }

      console.log(
        `  container-type ${container}, ${variant}: defined at -> ends at (writes): ${results.join(', ')}`,
      );
    }
  }

  await browser.close();
}

await server.close();
