// Probe for the date pickers plan (#936): a scroll container over every month between two bounds, whose months are a
// few elements of the template that move to where the user looks, in Playwright's Chromium, Firefox and WebKit, one
// engine at a time.
//
// node .plan/date-pickers-1/probes/scroller.ts [chromium|firefox|webkit ...]
//
// horizontal: the modal picker's months, a pool of 3, one month per page with mandatory snapping, in both directions;
// vertical: the range picker's months, a pool of 6, without snapping.
// Readings: the first place; after a smooth step of one month; after a jump of 700 months; after a wheel; after quick
// steps. For each: the month that the scroll position names, whether an element shows it there, and how many frames
// showed no element at the container's centre. A first run without the move of the elements before a jump stayed at
// month 0 in the three engines, with mandatory snapping.
import { chromium, firefox, webkit } from 'playwright';

const engines = { chromium, firefox, webkit };
const names = (
  process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(engines)
) as Array<keyof typeof engines>;

const html = (
  axis: 'x' | 'y',
  dir: string,
) => `<!doctype html><html dir="${dir}"><style>
  .s { position: relative; inline-size: 336px; block-size: ${axis === 'x' ? 288 : 700}px; overflow: auto; overscroll-behavior: contain;
       ${axis === 'x' ? 'scroll-snap-type: x mandatory; scrollbar-width: none;' : ''} }
  .c { position: relative; ${axis === 'x' ? 'inline-size: calc(2412 * 336px); block-size: 288px;' : 'block-size: calc(2412 * 350px);'} }
  .m { position: absolute; inline-size: 336px; block-size: ${axis === 'x' ? 288 : 350}px; background: #eee; font: 40px sans-serif;
       ${axis === 'x' ? 'inset-inline-start: calc(var(--i) * 336px); scroll-snap-align: start; scroll-snap-stop: always;' : 'inset-block-start: calc(var(--i) * 350px);'} }
</style><div class="s" id="s"><div class="c">${'<div class="m"></div>'.repeat(axis === 'x' ? 3 : 6)}</div></div>
<script>{
  const s = document.getElementById('s');
  const pool = [...document.querySelectorAll('.m')];
  const size = ${axis === 'x' ? 336 : 350};
  const pos = () => Math.abs(${axis === 'x' ? 's.scrollLeft' : 's.scrollTop'}) / size;
  const place = (at = pos()) => {
    const first = Math.max(0, ${axis === 'x' ? 'Math.round(at)' : 'Math.floor(at)'} - 1);
    for (let i = first; i < first + pool.length; i++) {
      const el = pool[i % pool.length];
      if (el.textContent !== String(i)) { el.textContent = i; el.style.setProperty('--i', i); }
    }
  };
  s.addEventListener('scroll', () => place());
  const sign = ${axis === 'x' && dir === 'rtl' ? -1 : 1};
  // A mandatory snap returns to the nearest month that has an element, so a jump first moves the elements there.
  window.jump = (i, behavior) => {
    if (behavior === 'instant') place(i);
    s.scrollTo({ ${axis === 'x' ? 'left' : 'top'}: sign * i * size, behavior });
  };
  window.read = () => {
    const r = s.getBoundingClientRect();
    const el = document.elementFromPoint(r.x + r.width / 2, r.y + Math.min(r.height / 2, 150));
    return { pos: +pos().toFixed(2), shown: el && el.className === 'm' ? el.textContent : 'none' };
  };
  window.settle = async () => {
    let same = 0, last = -1, blank = 0, frames = 0;
    while (same < 12 && frames < 400) {
      await new Promise(requestAnimationFrame);
      frames++;
      const { pos: p, shown } = read();
      if (shown === 'none') blank++;
      same = p === last ? same + 1 : 0;
      last = p;
    }
    return { ...read(), blank, frames };
  };
  jump(1500, 'instant');
}</script>`;

for (const name of names) {
  const browser = await engines[name].launch();
  const page = await browser.newPage();
  for (const [axis, dir] of [
    ['x', 'ltr'],
    ['x', 'rtl'],
    ['y', 'ltr'],
  ] as const) {
    await page.setContent(html(axis, dir));
    const settle = () => page.evaluate('settle()');
    const say = async (label: string) =>
      console.log(
        `${name} ${axis} ${dir} ${label}: ${JSON.stringify(await settle())}`,
      );
    await say('first');
    await page.evaluate("jump(1501, 'smooth')");
    await say('smooth +1');
    await page.evaluate("jump(800, 'instant')");
    await say('jump 800');
    const box = (await page.locator('#s').boundingBox())!;
    await page.mouse.move(box.x + 100, box.y + 100);
    await page.mouse.wheel(
      axis === 'x' ? (dir === 'rtl' ? -200 : 200) : 0,
      axis === 'x' ? 0 : 900,
    );
    await say('wheel');
    await page.evaluate("jump(900, 'instant')");
    await settle();
    for (let i = 1; i <= 5; i++) {
      await page.evaluate(`jump(900 + ${i}, 'smooth')`);
      await page.waitForTimeout(60);
    }
    await say('5 quick steps from 900');
  }
  await browser.close();
}
