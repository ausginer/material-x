/*
 * What makes WebKit move the bar of scrollable tabs in a size container. In place
 * of material-x's tab, each `mx-link-tab` of the rows' fixture upgrades to a class
 * that only attaches a copy of its declarative root. It reads the bar after that
 * upgrade, with a listener for one event on an element that isn't in the document,
 * and with a box in the bar that keeps its content wide.
 *
 *   node .plan/tabs-scroll-2/probes/cause.ts <the fixture's build `pass`>
 */
import { resolve } from 'node:path';
import { webkit } from 'playwright';
import { serveSite } from '../../../packages/site/tests/support/serve.ts';

const server = await serveSite(resolve(process.argv[2]!), '/fixture/');
const browser = await webkit.launch();
console.log('webkit', browser.version());

for (const type of ['inline-size', 'normal']) {
  for (const [event, isWide] of [
    [null, false],
    ['click', false],
    ['slotchange', false],
    ['pointerdown', false],
    ['pointerup', false],
    ['pointerdown', true],
  ] as const) {
    const page = await browser.newPage();
    await page.addInitScript(() => {
      const define = customElements.define.bind(customElements);
      // The page's own definitions never happen.
      customElements.define = () => {};
      Object.assign(window, { defineNow: define });
    });
    await page.goto(`${server.url}scroll/`);
    const result = await page.evaluate(
      async (given) => {
        const host = document.querySelector('mx-link-tabs')!;
        const parent = document.createElement('div');
        parent.style.containerType = given.type;
        host.replaceWith(parent);
        parent.append(host);

        if (given.isWide) {
          const sheet = document.createElement('style');
          sheet.textContent =
            "mx-link-tabs::part(bar)::after { content: ''; flex: none; inline-size: 2000px; }";
          document.head.append(sheet);
        }

        const bar = host.shadowRoot!.querySelector('.bar')!;
        bar.scrollLeft = 40;

        for (let turn = 0; turn < 5; turn += 1) {
          await new Promise(requestAnimationFrame);
        }

        const before = bar.scrollLeft;

        if (given.event) {
          document.createElement('div').addEventListener(given.event, () => {});
        }

        (
          window as unknown as { defineNow: typeof customElements.define }
        ).defineNow(
          'mx-link-tab',
          class extends HTMLElement {
            constructor() {
              super();
              const copy = [...this.shadowRoot!.childNodes].map((node) =>
                node.cloneNode(true),
              );
              this.attachShadow({ mode: 'open' }).append(...copy);
            }
          },
        );

        return `${before} -> ${bar.scrollLeft}`;
      },
      { type, event, isWide },
    );
    console.log(
      `  container-type ${type}, ${event ? `a ${event} listener` : 'no listener'}${isWide ? ', a wide box in the bar' : ''}: ${result}`,
    );
    await page.close();
  }
}

await browser.close();
await server.close();
