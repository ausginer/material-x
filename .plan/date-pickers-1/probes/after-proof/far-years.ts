// The architect's probe for proof-3 of the feature proof, 2026-12-28: does the calendar show a date far from 1900 to 2100?
//
// node far-years.ts <chromium|firefox|webkit> <checkout> <cache directory>
//
// The checkout has its packages installed and @ydinjs/core built. Each case sets `value`, which widens the calendar, opens the
// dialog, and reads the shown month's place against the scroll container's, and whether the selected day is inside it. Then it
// presses "previous" once, waits, and reads the month's name and place again.
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [engine, checkout, cacheDir] = process.argv.slice(2);
const tree = resolve(checkout);
const root = tree + '/packages/material-x/';
const require = createRequire(tree + '/package.json');
const playwright = await import(
  pathToFileURL(require.resolve('playwright')).href
);
const { createServer } = await import(
  tree + '/node_modules/vite/dist/node/index.js'
);
const server = await createServer({
  configFile: root + 'vite.config.ts',
  configLoader: 'native',
  root,
  cacheDir: resolve(cacheDir),
  logLevel: 'error',
  server: { port: 0, fs: { strict: false }, hmr: false, watch: null },
});
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await (playwright.default ?? playwright)[engine].launch();
console.log(engine, browser.version());

for (const value of [
  '2025-08-17',
  '1850-01-15',
  '2150-06-20',
  '3000-06-15',
  '4500-06-15',
  '7000-06-15',
  '9999-12-31',
  '0001-01-01',
]) {
  const page = await browser.newPage({
    viewport: { width: 412, height: 780 },
    reducedMotion: 'reduce',
  });
  await page.goto(url + 'package.json');
  await page.setContent('<!doctype html><html lang="en-US"><body></body>');
  await page.addScriptTag({
    type: 'module',
    url: url + 'src/date-picker/modal-date-picker.ts',
  });
  await page.waitForFunction(() => customElements.get('mx-modal-date-picker'));
  const read = () =>
    page.evaluate(() => {
      const { shadowRoot } = document.querySelector('#x');
      const scroller = shadowRoot.querySelector('.months');
      const box = scroller.getBoundingClientRect();
      const month = scroller.querySelector('.month:not([inert]):not([hidden])');
      const day = scroller
        .querySelector('[aria-selected=true]')
        ?.getBoundingClientRect();
      return {
        month: month?.ariaLabel,
        off: month && Math.round(month.getBoundingClientRect().left - box.left),
        selectedInView:
          !!day && day.left >= box.left - 1 && day.right <= box.right + 1,
        scrollWidth: scroller.scrollWidth,
      };
    });
  try {
    await page.evaluate((date) => {
      const picker = document.createElement('mx-modal-date-picker');
      picker.id = 'x';
      document.body.append(picker);
      picker.value = date;
      picker.showModal();
    }, value);
    await page.waitForTimeout(500);
    const opened = await read();
    await page.evaluate(() =>
      document
        .querySelector('#x')
        .shadowRoot.querySelector('.previous')
        .shadowRoot.querySelector('button')
        .click(),
    );
    await page.waitForTimeout(500);
    console.log(
      value,
      JSON.stringify(opened),
      'after previous:',
      JSON.stringify(await read()),
    );
  } catch (error) {
    console.log(value, String(error).split('\n')[0]);
  }
  await page.close();
}
await browser.close();
await server.close();
