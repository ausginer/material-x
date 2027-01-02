// Is the bar's position stable inside one long task, while a scroll is under way? node .plan/reviews/tabs-scroll-2/probes/long-task.ts <builds dir> <engine>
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
console.log('## long task', engine, browser.version());
const server = await serveSite(resolve(builds, 'M0', 'pass'), FIXTURE_BASE);
for (const how of engine === 'chromium'
  ? ['gesture', 'smooth']
  : engine === 'webkit'
    ? ['wheel', 'smooth']
    : ['smooth'])
  for (const define of [false, true])
    for (let run = 0; run < 4; run++) {
      const page = await openState(browser, server.url + 'scroll/', 'held', {
        width: 1280,
        height: 900,
      });
      const host = page.locator('mx-link-tabs');
      await host.hover();
      const box = await host.boundingBox();
      const reading = host.evaluate(
        async (el, [how, define]) => {
          const bar = el.shadowRoot!.querySelector('.bar')!;
          const frame = () => new Promise(requestAnimationFrame);
          if (how === 'smooth') bar.scrollTo({ left: 220, behavior: 'smooth' });
          const end = performance.now() + 4000;
          while (bar.scrollLeft === 0 && performance.now() < end) await frame();
          const seen = [bar.scrollLeft];
          let writes = 0;
          const { scrollTo } = Element.prototype;
          Element.prototype.scrollTo = function (this: Element, ...a: any) {
            writes += 1;
            return (scrollTo as any).apply(this, a);
          } as any;
          if (define) (window as any).__defineHeld('mx-link-tab');
          // The rest of the task takes 150 ms and lays the page out again and again.
          const stop = performance.now() + 150;
          let turn = 0;
          while (performance.now() < stop) {
            (el as HTMLElement).style.paddingBottom = (turn++ % 2) + 'px';
            const at = bar.scrollLeft;
            if (at !== seen.at(-1)) seen.push(at);
          }
          await Promise.resolve();
          const micro = bar.scrollLeft;
          let to = micro;
          for (let still = 0; still < 30; still++) {
            await frame();
            if (bar.scrollLeft !== to) {
              still = 0;
              to = bar.scrollLeft;
            }
          }
          return (
            'in the task ' +
            seen.map(Math.round).join(',') +
            ' ; after it ' +
            Math.round(micro) +
            ' ; writes ' +
            writes +
            ' ; ends at ' +
            Math.round(to)
          );
        },
        [how, define] as const,
      );
      if (how === 'wheel') await page.mouse.wheel(150, 0);
      if (how === 'gesture') {
        const cdp = await page.context().newCDPSession(page);
        void cdp
          .send('Input.synthesizeScrollGesture', {
            x: box.x + 200,
            y: box.y + 20,
            xDistance: -160,
            speed: 300,
            gestureSourceType: 'mouse',
            preventFling: true,
          })
          .catch(() => {});
      }
      console.log(
        [how, define ? 'tab defined' : 'nothing defined', await reading].join(
          ' ; ',
        ),
      );
      await page.context().close();
    }
await server.close();
await browser.close();
