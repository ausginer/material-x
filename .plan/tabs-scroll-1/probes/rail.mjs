// Where the upgrade leaves a scrolled rail: node rail.mjs, after a run of the site's rows, in
// Chromium. Each line is the position before the upgrade, in the first frame and 30 frames later,
// for a scroll by the mouse's wheel and for one by script.
import { resolve } from 'node:path';

const support = '../../../packages/site/tests/support';
const { serveSite } = await import(support + '/serve.ts');
const { launchBrowser, DIST } = await import(support + '/site.ts');
const { BUILDS, openState } = await import(support + '/snapshot.ts');

const browser = await launchBrowser();
for (const [name, dist, base, path] of [
  ['the site', DIST, undefined, 'components/'],
  ['the fixture', resolve(BUILDS, 'pass'), '/fixture/', 'scroll/'],
]) {
  const server = await serveSite(dist, base);
  for (const how of ['wheel', 'script']) {
    for (const order of ['containers', 'items']) {
      for (const to of [20, 80]) {
        const page = await openState(browser, server.url + path, 'held', {
          width: 1280,
          height: name === 'the site' ? 260 : 900,
        });
        const rail = page.locator('mx-navigation-rail').first();
        if (how === 'wheel') {
          await rail.hover();
          await page.mouse.wheel(0, to);
        } else {
          await rail.evaluate((element, top) => {
            element.scrollTop = top;
          }, to);
        }
        await page.waitForTimeout(600);
        const positions = await rail.evaluate(async (element, chosen) => {
          const frame = () => new Promise(requestAnimationFrame);
          const result = [element.scrollTop];
          window.__release(chosen);
          await frame();
          await new Promise((resolve) =>
            new ResizeObserver(resolve).observe(element),
          );
          result.push(element.scrollTop);
          for (let turn = 0; turn < 30; turn += 1) await frame();
          return [...result, element.scrollTop];
        }, order);
        console.log(
          name + ', ' + how + ', ' + order + ' first: ' + positions.join(' > '),
        );
        await page.context().close();
      }
    }
  }
  await server.close();
}
await browser.close();
