/*
 * Puts an icon in each scrollable tab of the rows' fixture, and the tabs in an
 * element with `container-type: inline-size`. It scrolls the bar to its end before
 * the upgrade, defines `mx-icon`, then the tab, then the container, and reads the
 * bar after each.
 *
 *   node .plan/tabs-scroll-2/probes/icon-first.ts <the fixture's build `pass`>
 */
import { resolve } from 'node:path';
import { chromium, firefox, webkit } from 'playwright';
import { serveSite } from '../../../packages/site/tests/support/serve.ts';

declare global {
  interface Window {
    defineHeld: (name: string) => void;
  }
}

const server = await serveSite(resolve(process.argv[2]!), '/fixture/');

for (const [name, launch] of [
  ['chromium', () => chromium.launch({ channel: 'chromium' })],
  ['firefox', () => firefox.launch()],
  ['webkit', () => webkit.launch()],
] as const) {
  const browser = await launch();
  console.log(name, browser.version());

  for (const [container, tab] of [
    ['mx-link-tabs', 'mx-link-tab'],
    ['mx-tabs', 'mx-tab'],
  ] as const) {
    for (const hasReads of [true, false]) {
      const page = await browser.newPage();
      await page.addInitScript(() => {
        const define = customElements.define.bind(customElements);
        const held = new Map<string, CustomElementConstructor>();

        customElements.define = (element, constructor) => {
          held.set(element, constructor);
        };
        window.defineHeld = (element) => {
          define(element, held.get(element)!);
        };
      });
      await page.goto(`${server.url}scroll/`);
      const result = await page.evaluate(
        async (given) => {
          const host = document.querySelector(given.container)!;
          const parent = document.createElement('div');
          parent.style.containerType = 'inline-size';
          host.replaceWith(parent);
          parent.append(host);

          // An icon of the rail, with its declarative root.
          const icon = document.querySelector('mx-navigation-item mx-icon')!;

          for (const item of host.querySelectorAll(given.tab)) {
            // `attachShadow` would make a root that the upgrade can't replace.
            const holder = document.createElement('div');
            holder.setHTMLUnsafe(
              `<mx-icon><template shadowrootmode="open">${icon.shadowRoot!.innerHTML}</template>${icon.textContent}</mx-icon>`,
            );
            item.prepend(holder.firstElementChild!);
          }

          const bar = () => host.shadowRoot!.querySelector('.bar')!;
          const frames = async (count: number) => {
            for (let turn = 0; turn < count; turn += 1) {
              await new Promise(requestAnimationFrame);
            }
          };
          const read = () =>
            `${bar().scrollLeft} of ${bar().scrollWidth - bar().clientWidth}`;

          bar().scrollLeft =
            getComputedStyle(host).direction === 'rtl' ? -9999 : 9999;
          await frames(5);
          const steps = [`scrolled ${read()}`];

          for (const element of ['mx-icon', given.tab, given.container]) {
            window.defineHeld(element);

            if (given.hasReads) {
              steps.push(`${element} ${read()}`);
            }
          }

          await frames(30);

          if (host.querySelector('mx-icon:not(:defined)')) {
            throw new Error('An icon did not upgrade');
          }

          return [...steps, `end ${read()}`].join(', ');
        },
        { container, tab, hasReads },
      );
      console.log(`  ${container}: ${result}`);
      await page.close();
    }
  }

  await browser.close();
}

await server.close();
