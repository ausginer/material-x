/*
 * Presses a swatch of Home's bar before the page's scripts run, and lets go
 * after its elements are defined. It reads which seed is chosen, whether the
 * radio is still the same node, and the bar's text. The seeds have no element
 * of their own in the build that it reads.
 *
 * node .plan/site-own-elements-1/probes/held-press.ts <dist>
 */
import { resolve } from 'node:path';
import { chromium, firefox, webkit } from 'playwright';
import { serveSite } from '../../../packages/site/tests/support/serve.ts';

const dist = resolve(process.argv[2]!);

for (const [name, launch] of [
  ['chromium', () => chromium.launch({ channel: 'chromium' })],
  ['firefox', () => firefox.launch()],
  ['webkit', () => webkit.launch()],
] as const) {
  const release = Promise.withResolvers<void>();
  const server = await serveSite(dist, '/', {
    hold: (path) => (path.endsWith('.js') ? release.promise : undefined),
  });
  const browser = await launch();
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
  });

  await page.goto(`${server.url}material-x/`, { waitUntil: 'commit' });
  const blue = page.locator('.recolor input[value="blue"]');
  const box = (await blue.boundingBox())!;
  await blue.evaluate((radio) => {
    Object.assign(window, { pressed: radio });
  });
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();

  const read = () =>
    page.evaluate(() => ({
      defined: !document.querySelector('.recolor :not(:defined)'),
      seed: document.querySelector<HTMLInputElement>(
        '.recolor input[type="radio"]:checked',
      )!.value,
      same:
        document.querySelector('.recolor input[value="blue"]') ===
        (window as unknown as { pressed: Element }).pressed,
      text: document.querySelector('.recolor .selection')!.textContent!.trim(),
    }));
  const held = await read();

  release.resolve();
  await page.waitForFunction(
    () => !document.querySelector('.recolor :not(:defined)'),
  );
  await page.waitForTimeout(500);
  const upgraded = await read();

  await page.mouse.up();
  await page.waitForTimeout(500);
  console.log(name);
  console.log('  held, before the scripts:', JSON.stringify(held));
  console.log('  held, after the upgrade: ', JSON.stringify(upgraded));
  console.log('  let go:                  ', JSON.stringify(await read()));
  await browser.close();
  await server.close();
}
