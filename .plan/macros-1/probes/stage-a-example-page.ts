// The example page in Chromium, on Vite's dev server and as built: clicks the
// button twice and reads what the page prints.
//
// Run from packages/macros, after `aube exec just example` has built the page,
// with the dev server on port 5391 and `vite preview` on port 5392:
//   vite --config example/vite.config.ts --port 5391 --strictPort &
//   vite preview --config example/vite.config.ts --port 5392 --strictPort &
//   node ../../.plan/macros-1/probes/stage-a-example-page.ts
import { chromium } from 'playwright';

const browser = await chromium.launch();
try {
  for (const url of ['http://localhost:5391/', 'http://localhost:5392/']) {
    // oxlint-disable-next-line no-await-in-loop
    const page = await browser.newPage();
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(String(error)));
    // oxlint-disable-next-line no-await-in-loop
    await page.goto(url);
    // oxlint-disable-next-line no-await-in-loop
    await page.click('#increment');
    // oxlint-disable-next-line no-await-in-loop
    await page.click('#increment');
    // oxlint-disable-next-line no-await-in-loop
    const text = (await page.textContent('#out')) ?? '';
    console.log(
      `== ${url}\n${text.split('\nthe class')[0]}\npage errors: ${errors.length > 0 ? errors.join('; ') : 'none'}`,
    );
  }
} finally {
  await browser.close();
}
