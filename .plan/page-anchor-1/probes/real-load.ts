/*
 * Opens a page of the site's build as a visitor on a slow connection does: its
 * scripts arrive late. The page is scrolled before they do, by a part of its
 * height, and the probe reads how far the content in view has moved 1 s after the
 * last script. `VARIANT` is one of:
 * - `no-touch`: no listener for a pointer or a touch event, which Safari's own
 *   builds don't count as a change of style, as far as their source says;
 * - `anchor-off`: from the first prerendered root that an upgrade replaces until a
 *   microtask has laid the page out, the page has `overflow-anchor: none`;
 * - `restore`: that microtask scrolls the page back where it was before the first
 *   root was replaced, when the page's height hasn't changed;
 * - `keep-height`: each prerendered element has its own height as an inline
 *   `min-height` from before its root is replaced until the second frame after it.
 *   The time in brackets is what the reads of the heights take, for a whole load;
 * - `site-anchor-off`: the page has `overflow-anchor: none` always;
 * - `site-no-container`: the code cards and Home's tiles have no size container
 *   around them.
 *
 *   [VARIANT=<it>] node .plan/page-anchor-1/probes/real-load.ts <the site's build> <engine> <the pages' paths>...
 */
import { resolve } from 'node:path';
import { serveSite } from '../../../packages/site/tests/support/serve.ts';
import { openPage } from '../../../packages/site/tests/support/site.ts';

// Another version of Playwright brings another WebKit.
const { default: playwright } = (await import(
  process.env.PLAYWRIGHT ?? 'playwright'
)) as typeof import('playwright');

const [dist, engine, ...paths] = process.argv.slice(2);
const variant = process.env.VARIANT ?? 'as it is';
const browser = await playwright[engine as 'webkit'].launch();
console.log(engine, browser.version(), variant);

for (const path of paths) {
  for (const width of [1280, 360]) {
    const results: string[] = [];

    for (const part of [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]) {
      const gate = Promise.withResolvers<void>();
      const server = await serveSite(resolve(dist!), '/', {
        hold: (file) => (file.endsWith('.js') ? gate.promise : undefined),
      });
      const page = await openPage(browser, {
        viewport: { width, height: 800 },
      });
      await page.addInitScript((given) => {
        if (given === 'no-touch') {
          const add = EventTarget.prototype.addEventListener;
          EventTarget.prototype.addEventListener = function (
            this: EventTarget,
            ...args: Parameters<typeof add>
          ) {
            if (!/^(?:pointer|touch|wheel)/u.test(args[0])) {
              add.apply(this, args);
            }
          } as typeof add;
        }

        if (given === 'keep-height') {
          const { attachShadow } = Element.prototype;
          Object.assign(window, { cost: 0, reads: 0 });
          const store = window as unknown as { cost: number; reads: number };
          Element.prototype.attachShadow = function (this: HTMLElement, init) {
            if (this.shadowRoot) {
              const start = performance.now();
              const { height } = this.getBoundingClientRect();
              store.cost += performance.now() - start;
              store.reads += 1;
              const { minHeight, boxSizing } = this.style;
              this.style.boxSizing = 'border-box';
              this.style.minHeight = `${height}px`;
              requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                  this.style.minHeight = minHeight;
                  this.style.boxSizing = boxSizing;
                });
              });
            }
            return attachShadow.call(this, init);
          } as typeof attachShadow;
        }

        if (given === 'restore') {
          const { attachShadow } = Element.prototype;
          let isPending = false;
          Element.prototype.attachShadow = function (this: Element, init) {
            if (this.shadowRoot && !isPending) {
              isPending = true;
              const root = document.documentElement;
              const before = [scrollY, root.scrollHeight] as const;
              queueMicrotask(() => {
                isPending = false;
                if (root.scrollHeight === before[1] && scrollY !== before[0]) {
                  scrollTo({ top: before[0], behavior: 'instant' });
                }
              });
            }
            return attachShadow.call(this, init);
          };
        }

        if (given === 'anchor-off') {
          const { attachShadow } = Element.prototype;
          Element.prototype.attachShadow = function (this: Element, init) {
            const { style } = document.documentElement;
            if (this.shadowRoot && !style.overflowAnchor) {
              style.overflowAnchor = 'none';
              queueMicrotask(() => {
                document.body.getBoundingClientRect();
                style.overflowAnchor = '';
              });
            }
            return attachShadow.call(this, init);
          };
        }
      }, variant);
      await page.goto(`${server.url}${path}`, { waitUntil: 'commit' });
      await page.waitForTimeout(1200);
      await page.evaluate((given) => {
        const sheet = document.createElement('style');
        sheet.textContent =
          {
            'site-anchor-off': 'html { overflow-anchor: none; }',
            'site-no-container':
              '.code-card, .home-coverage { container-type: normal !important; }',
          }[given] ?? '';
        document.head.append(sheet);
      }, variant);
      await page.waitForTimeout(300);
      await page.evaluate((given) => {
        const root = document.scrollingElement!;
        scrollTo(0, (root.scrollHeight - innerHeight) * given);
      }, part);
      await page.waitForTimeout(300);
      const read = async (isFirst: boolean) =>
        await page.evaluate((first) => {
          const store = window as unknown as { seen: Element };
          if (first) {
            store.seen = [
              ...document.querySelectorAll(
                'main p, main h2, main h3, main pre, main td, main li',
              ),
            ].find((element) => {
              const { top, height } = element.getBoundingClientRect();
              return top > 100 && height > 0;
            })!;
          }
          return {
            y: scrollY,
            top: store.seen?.getBoundingClientRect().top ?? NaN,
            full: document.scrollingElement!.scrollHeight,
            cost: (window as unknown as { cost?: number }).cost,
            reads: (window as unknown as { reads?: number }).reads,
            waiting: [...document.querySelectorAll('*')].filter((element) =>
              element.matches(':not(:defined)'),
            ).length,
          };
        }, isFirst);
      const before = await read(true);
      gate.resolve();
      await page
        .waitForFunction(
          () => !document.querySelector(':not(:defined)'),
          undefined,
          { timeout: 20000 },
        )
        .catch(() => {});
      await page.waitForTimeout(1000);
      const after = await read(false);
      results.push(
        `${part}: ${Math.round(after.top - before.top)}${after.full === before.full ? '' : ` (height ${before.full} -> ${after.full})`}${after.waiting ? ' (not all upgraded)' : ''}${after.cost === undefined ? '' : ` [${Math.round(after.cost)} ms, ${after.reads} reads]`}`,
      );
      await page.context().close();
      await server.close();
    }

    console.log(`  ${path} ${width}px: ${results.join(', ')}`);
  }
}

await browser.close();
