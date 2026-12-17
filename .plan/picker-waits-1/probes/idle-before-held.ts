/**
 * When Playwright reports networkidle on the first page of a new browser,
 * against the page's DOMContentLoaded, at which the page sends a request that
 * never gets an answer. It opens /components/ as PK2's row does. Run it from
 * packages/site, after a build:
 *
 *   SITE_ENGINE=<engine> node ../../.plan/picker-waits-1/probes/idle-before-held.ts
 */
import { serveSite } from '../../../packages/site/tests/support/serve.ts';
import {
  DIST,
  ENGINE,
  launchBrowser,
  openPage,
} from '../../../packages/site/tests/support/site.ts';

const server = await serveSite(DIST);

for (let load = 0; load < 12; load += 1) {
  // oxlint-disable-next-line no-await-in-loop -- one browser at a time
  const browser = await launchBrowser();
  // oxlint-disable-next-line no-await-in-loop -- one browser at a time
  const page = await openPage(browser, {
    viewport: { width: 1280, height: 800 },
    colorScheme: 'light',
  });
  // oxlint-disable-next-line no-await-in-loop -- one browser at a time
  await page.route('**/held', () => {});
  // oxlint-disable-next-line no-await-in-loop -- one browser at a time
  await page.addInitScript(() => {
    addEventListener('DOMContentLoaded', () => {
      void fetch('held').catch(() => {});
    });
  });
  const start = performance.now();
  const since = () => Math.round(performance.now() - start) + ' ms';
  let held = 'not sent';
  page.on('request', (request) => {
    if (request.url().endsWith('/held')) {
      held = since();
    }
  });
  const idle = page
    .goto(server.url + 'components/', { waitUntil: 'commit' })
    .then(() => page.waitForLoadState('networkidle', { timeout: 8000 }))
    .then(since, () => 'not in 8 s');
  // oxlint-disable-next-line no-await-in-loop -- one browser at a time
  const reported = await idle;
  console.log(
    ENGINE +
      ', load ' +
      load +
      ': networkidle ' +
      reported +
      ', the held request ' +
      held,
  );
  // oxlint-disable-next-line no-await-in-loop -- one browser at a time
  await browser.close();
}

await server.close();
