// Does a browser scroll again, at once, after an item is added, removed or resized
// while it settles at a stop? A plain snap container, without a component:
// node late-snap.mjs <chromium|firefox|webkit>. The scroll position is read in each frame.
import { createRequire } from 'node:module';

const playwright = createRequire(
  new URL('../../../package.json', import.meta.url),
)('playwright');
const engine = process.argv[2];
const browser = await playwright[engine].launch();
console.log('== ' + engine + ' ' + browser.version() + ', headless');
const page = await browser.newPage({ viewport: { width: 700, height: 400 } });
await page.setContent(`<style>
  #c { inline-size: 412px; block-size: 200px; overflow: auto hidden;
    scroll-snap-type: inline mandatory; scroll-padding-inline: 16px }
  #s { display: grid; grid-auto-flow: column; grid-auto-columns: var(--w, 186px);
    column-gap: 8px; box-sizing: border-box; inline-size: max-content;
    block-size: 100%; padding-inline: 16px 210px }
  #s > * { scroll-snap-align: start; background: #ccc }
</style><div id="c"><div id="s"></div></div>`);
const box = await page.locator('#c').boundingBox();
await page.mouse.move(box.x + 200, box.y + 100);

for (const change of [
  'nothing',
  'added first',
  'the first removed',
  'wider cells',
])
  for (const how of ['wheel', 'smooth scroll']) {
    const lines = [];
    for (let run = 0; run < 10; run++) {
      await page.evaluate(async () => {
        const c = document.querySelector('#c');
        const s = document.querySelector('#s');
        s.style.removeProperty('--w');
        s.replaceChildren(
          ...Array.from({ length: 12 }, () => document.createElement('div')),
        );
        c.scrollTo({ left: 2 * 194, behavior: 'instant' });
        await new Promise((r) => setTimeout(r, 300));
        globalThis.track = [];
        globalThis.on = true;
        const tick = () => {
          track.push(c.scrollLeft);
          if (on) requestAnimationFrame(tick);
        };
        tick();
      });
      if (how === 'wheel')
        for (let i = 0; i < 12; i++) {
          void page.mouse.wheel(12, 0);
          await new Promise((r) => setTimeout(r, 16));
        }
      else
        await page.evaluate(() =>
          document
            .querySelector('#c')
            .scrollTo({ left: 4 * 194, behavior: 'smooth' }),
        );
      await page.waitForTimeout(run * 20);
      const at = await page.evaluate((change) => {
        const s = document.querySelector('#s');
        if (change === 'added first') s.prepend(document.createElement('div'));
        if (change === 'the first removed') s.firstElementChild.remove();
        if (change === 'wider cells') s.style.setProperty('--w', '250px');
        // The re-snap that comes with the change isn't counted.
        void document.querySelector('#c').scrollLeft;
        return track.length;
      }, change);
      // LATER=1 lays the container out again once the scroll has come to rest.
      await page.waitForTimeout(600);
      if (process.env.LATER)
        await page.evaluate(() => {
          document.querySelector('#s').lastElementChild.style.paddingTop =
            '1px';
        });
      await page.waitForTimeout(300);
      const { track, end } = await page.evaluate(() => {
        on = false;
        const [a, b] = document.querySelector('#s').children;
        return { track, end: track.at(-1) / (b.offsetLeft - a.offsetLeft) };
      });
      const steps = track
        .slice(at + 2)
        .map((v, i) => Math.abs(v - track[at + 1 + i]));
      lines.push(Math.max(0, ...steps).toFixed(0) + '@' + +end.toFixed(2));
    }
    console.log(
      how +
        ', ' +
        change +
        ': the greatest step of the scroll after it, and the stop at rest: ' +
        lines.join(' '),
    );
  }
await browser.close();
