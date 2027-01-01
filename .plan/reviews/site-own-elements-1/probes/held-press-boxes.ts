/*
 * Presses a swatch of Home's bar before the page's scripts run and lets go
 * after its elements are defined, as SW-3 does, and reads where the swatch is
 * at both times, and what is under the pointer as it is let go.
 *
 * node .plan/reviews/site-own-elements-1/probes/held-press-boxes.ts <dist>...
 */
import { resolve } from 'node:path';
import { chromium, firefox, webkit } from 'playwright';
import { serveSite } from '../../../../packages/site/tests/support/serve.ts';

for (const dist of process.argv.slice(2)) {
  for (const [name, launch] of [
    ['chromium', () => chromium.launch({ channel: 'chromium' })],
    ['firefox', () => firefox.launch()],
    ['webkit', () => webkit.launch()],
  ] as const) {
    const release = Promise.withResolvers<void>();
    const server = await serveSite(resolve(dist), '/', {
      hold: (path) => (path.endsWith('.js') ? release.promise : undefined),
    });
    const browser = await launch();
    const page = await browser.newPage({
      viewport: { width: 1280, height: 900 },
    });
    await page.goto(`${server.url}material-x/`, { waitUntil: 'commit' });
    const blue = page.locator('.recolor input[value="blue"]');
    await blue.hover();
    const pressed = (await blue.boundingBox())!;
    const point = {
      x: pressed.x + pressed.width / 2,
      y: pressed.y + pressed.height / 2,
    };
    await page.mouse.down();
    release.resolve();
    await page.waitForFunction(
      () => !document.querySelector('.recolor :not(:defined)'),
    );
    await page.waitForTimeout(1000);
    const upgraded = (await blue.boundingBox())!;
    const under = await page.evaluate(({ x, y }) => {
      const element = document.elementFromPoint(x, y);

      return `${element?.localName} ${element?.getAttribute('value') ?? element?.className}`;
    }, point);
    await page.mouse.up();
    await page.waitForTimeout(500);
    const chosen = await page
      .locator('.recolor input[type="radio"]:checked')
      .getAttribute('value');
    console.log(
      `${dist.split('/').pop()}, ${name}: pressed at y ${pressed.y.toFixed(1)}, after the upgrade at y ${upgraded.y.toFixed(1)}, x moved ${(upgraded.x - pressed.x).toFixed(1)}; under the pointer: ${under}; chosen: ${chosen}`,
    );
    await browser.close();
    await server.close();
  }
}
