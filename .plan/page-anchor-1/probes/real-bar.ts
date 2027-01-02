/*
 * Opens _Get started_ and, in a second part, the rows' fixture with its tabs in a
 * size container, as a visitor on a slow connection does: the scripts arrive
 * late. A bar is scrolled by 40 before they do, and read 1 s after.
 * `VARIANT=no-touch` leaves out each listener for a pointer or a touch event,
 * which Safari's own builds don't count as a change of style, as far as their
 * source says.
 *
 *   [VARIANT=no-touch] node .plan/page-anchor-1/probes/real-bar.ts <the site's build> <the fixture's build `pass`>
 */
import { resolve } from 'node:path';
import { serveSite } from '../../../packages/site/tests/support/serve.ts';
import { openPage } from '../../../packages/site/tests/support/site.ts';

// Another version of Playwright brings another WebKit.
const { default: playwright } = (await import(
  process.env.PLAYWRIGHT ?? 'playwright'
)) as typeof import('playwright');
const [site, fixture] = process.argv.slice(2);
const variant = process.env.VARIANT ?? 'as it is';
const browser = await playwright.webkit.launch();
console.log('webkit', browser.version(), variant);

for (const [dist, base, path, selector] of [
  [site, '/', 'material-x/get-started/', '.code-card mx-tabs'],
  [fixture, '/fixture/', 'scroll/', 'mx-link-tabs'],
  [fixture, '/fixture/', 'scroll/', 'mx-tabs'],
] as const) {
  const results: string[] = [];

  for (let run = 0; run < 3; run += 1) {
    const gate = Promise.withResolvers<void>();
    const server = await serveSite(resolve(dist!), base, {
      hold: (file) => (file.endsWith('.js') ? gate.promise : undefined),
    });
    const page = await openPage(browser, {
      viewport: { width: 320, height: 800 },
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
    }, variant);
    await page.goto(`${server.url}${path}`, { waitUntil: 'commit' });
    await page.waitForTimeout(1200);
    const read = async (isFirst: boolean) =>
      await page.evaluate(
        ([given, first]) => {
          const host = document.querySelector(given)!;
          if (first) {
            if (!host.closest('.code-card')) {
              const parent = document.createElement('div');
              parent.style.containerType = 'inline-size';
              host.replaceWith(parent);
              parent.append(host);
            }
            host.shadowRoot!.querySelector('.bar')!.scrollLeft =
              getComputedStyle(host).direction === 'rtl' ? -40 : 40;
          }
          return host.shadowRoot!.querySelector('.bar')!.scrollLeft;
        },
        [selector, isFirst] as const,
      );
    const before = await read(true);
    await page.waitForTimeout(300);
    gate.resolve();
    await page.waitForFunction(
      (given) => customElements.get(document.querySelector(given)!.localName),
      selector,
      { timeout: 20000 },
    );
    await page.waitForTimeout(1000);
    results.push(`${before} -> ${await read(false)}`);
    await page.context().close();
    await server.close();
  }

  console.log(`  ${path} ${selector}: ${results.join(', ')}`);
}

await browser.close();
