// A page that writes the next even number in each `input` of a finger's drag (#956, recheck-2-1): how many pixels does each number
// take, and what decides whether a drag of 5 rows from 40 ends on 54 or 56? Each run says how far the scroll position was from the
// written number's place at each `input`.
//   node .plan/scroll-field-1/probes/even-drag.ts
// @ts-nocheck
import { resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { chromium } from 'playwright';
import { rolldown } from 'rolldown';

const RUNS = Number(process.env.RUNS ?? 20);
const bundle = await rolldown({
  input: resolve('packages/material-x/scroll-field/scroll-field.js'),
  platform: 'browser',
});
const { output } = await bundle.generate({ format: 'esm' });
const code = output.map((chunk) => chunk.code ?? '').join('\n');
const browser = await chromium.launch({ channel: 'chromium' });
const page = await (
  await browser.newContext({
    viewport: { width: 900, height: 600 },
    hasTouch: true,
  })
).newPage();
await page.setContent(
  '<!doctype html><html lang="en"><body style="margin:0;padding-top:300px"><div id="box" style="display:flex;gap:40px"></div>',
);
await page.addScriptTag({ content: code, type: 'module' });
await page.waitForFunction(() => customElements.get('mx-scroll-field'));
console.log('# chromium ' + browser.version());
const cdp = await page.context().newCDPSession(page);

const CASES = [
  { step: 5, gap: 'frames' },
  { step: 5, gap: 16 },
  { step: 1, gap: 'frames' },
  { step: 26, gap: 'frames' },
];
for (const { step, gap } of CASES) {
  const all = [];
  for (let i = 0; i < RUNS; i += 1) {
    const [x, y] = await page.evaluate(async () => {
      const f = document.createElement('mx-scroll-field');
      f.setAttribute('value', 40);
      f.setAttribute('max', 1000);
      box.replaceChildren(f);
      window.f = f;
      window.s = f.shadowRoot.querySelector('.scroller');
      window.ways = [];
      await new Promise((r) => setTimeout(r, 400));
      let last = s.scrollTop;
      f.addEventListener('input', () => {
        ways.push(Math.round(s.scrollTop - last));
        f.value = Math.ceil(f.value / 2) * 2;
        last = s.scrollTop;
      });
      const b = s.getBoundingClientRect();
      return [b.x + b.width / 2, b.y + b.height / 2];
    });
    const touch = (type, way) =>
      cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: type === 'touchEnd' ? [] : [{ x, y: y - way }],
      });
    await touch('touchStart', 0);
    for (let way = step; way <= 260; way += step) {
      await touch('touchMove', way);
      if (gap === 'frames')
        await page.evaluate(
          () =>
            new Promise((r) =>
              requestAnimationFrame(() => requestAnimationFrame(r)),
            ),
        );
      else await sleep(gap);
    }
    await sleep(100);
    await touch('touchEnd', 0);
    await sleep(600);
    all.push(await page.evaluate(() => f.value + ' [' + ways.join(' ') + ']'));
  }
  console.log(
    `${step}px each ${gap === 'frames' ? 'two frames' : gap + 'ms'} | ` +
      Object.entries(Object.groupBy(all, String))
        .map(([k, v]) => k + ' x' + v.length)
        .join('; '),
  );
}
await browser.close();
process.exit(0);
