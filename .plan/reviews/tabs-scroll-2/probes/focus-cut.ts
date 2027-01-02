// How much of a tab that the page focuses in the task of its definition is out of view: node .plan/reviews/tabs-scroll-2/probes/focus-cut.ts <builds dir> <engine>
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { serveSite } from '../../../../packages/site/tests/support/serve.ts';
import {
  openState,
  FIXTURE_BASE,
} from '../../../../packages/site/tests/support/snapshot.ts';
const pw = createRequire(
  new URL('../../../../packages/site/package.json', import.meta.url),
)('playwright');
const [, , builds, engine] = process.argv;
const browser = await pw[engine].launch(
  engine === 'chromium' ? { channel: 'chromium' } : {},
);
console.log('## focus', engine, browser.version());
for (const v of ['M1', 'M0']) {
  const server = await serveSite(resolve(builds, v, 'pass'), FIXTURE_BASE);
  const page = await openState(browser, server.url + 'scroll/', 'held', {
    width: 1280,
    height: 900,
  });
  await page.locator('mx-link-tabs').hover();
  await page.mouse.wheel(60, 0);
  await page.waitForTimeout(700);
  console.log(
    v === 'M1' ? 'without the read' : 'the unit',
    await page.evaluate(async () => {
      const el = document.querySelector('mx-link-tabs')!;
      const last = el.lastElementChild as HTMLElement;
      (window as any).__defineHeld('mx-link-tab');
      last.focus();
      for (let i = 0; i < 30; i++) await new Promise(requestAnimationFrame);
      (window as any).__defineHeld('mx-link-tabs');
      for (let i = 0; i < 30; i++) await new Promise(requestAnimationFrame);
      const b = el.shadowRoot!.querySelector('.bar')!;
      const t = last
        .shadowRoot!.querySelector('.host')!
        .getBoundingClientRect();
      return (
        'bar at ' +
        b.scrollLeft +
        ', the focused tab is ' +
        Math.round(t.width) +
        'px wide, ' +
        Math.round(t.right - b.getBoundingClientRect().right) +
        'px past the edge of the bar, focused: ' +
        (document.activeElement === last)
      );
    }),
  );
  await server.close();
}
await browser.close();
