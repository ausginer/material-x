// The fixture's page /scroll/ with its elements defined in two tasks, 30 frames apart, as separate
// modules define them: node separate-frames.mjs [<engine>], after a run of the site's rows, which
// builds the fixture. Each line reads the position before the first task, in the first frame after
// each of the two, and 30 frames after the last one.
import { resolve } from 'node:path';

process.env.SITE_ENGINE = process.argv[2] ?? 'chromium';
const support = '../../../packages/site/tests/support';
const { serveSite } = await import(support + '/serve.ts');
const { launchBrowser, openPage, waitForFonts } = await import(
  support + '/site.ts'
);
const { BUILDS } = await import(support + '/snapshot.ts');

const server = await serveSite(resolve(BUILDS, 'pass'), '/fixture/');
const browser = await launchBrowser();
console.log('== ' + process.env.SITE_ENGINE + ' ' + browser.version());

for (const [selector, container, items, wheel] of [
  ['mx-link-tabs', 'mx-link-tabs', 'mx-link-tab', 150],
  ['mx-tabs', 'mx-tabs', 'mx-tab', -150],
  // To the end of the scroll, where any loss of width moves the bar.
  ['mx-link-tabs', 'mx-link-tabs', 'mx-link-tab', 5000],
  ['mx-tabs', 'mx-tabs', 'mx-tab', -5000],
  ['mx-navigation-rail', 'mx-navigation-rail', 'mx-navigation-item', 80],
  ['mx-navigation-rail', 'mx-navigation-rail', 'mx-navigation-item', 5000],
]) {
  for (const order of [
    [container, items],
    [items, container],
  ]) {
    const page = await openPage(browser, {
      viewport: { width: 1280, height: 900 },
    });
    await page.addInitScript(() => {
      const held = new Map();
      const define = customElements.define.bind(customElements);
      customElements.define = (name, constructor) =>
        held.set(name, constructor);
      window.__define = (name) => define(name, held.get(name));
    });
    await page.goto(server.url + 'scroll/');
    await waitForFonts(page);
    const host = page.locator(selector);
    await host.hover();
    await (selector === 'mx-navigation-rail'
      ? page.mouse.wheel(0, wheel)
      : page.mouse.wheel(wheel, 0));
    await page.waitForTimeout(700);
    const readings = await host.evaluate(async (element, names) => {
      const frame = () => new Promise(requestAnimationFrame);
      const read = () => {
        const scroller = element.shadowRoot.querySelector('.bar') ?? element;
        return Math.round(scroller.scrollLeft || scroller.scrollTop);
      };
      const drawn = async () => {
        await frame();
        await new Promise((resolve) => {
          const observer = new ResizeObserver(() => {
            observer.disconnect();
            resolve();
          });
          observer.observe(document.documentElement);
        });
      };
      const result = [read()];
      for (const name of names) {
        window.__define(name);
        await drawn();
        result.push(read());
        for (let turn = 0; turn < 30; turn += 1) await frame();
      }
      result.push(read());
      return result;
    }, order);
    console.log(order.join(', then ') + ': ' + readings.join(' > '));
    await page.context().close();
  }
}
await browser.close();
await server.close();
