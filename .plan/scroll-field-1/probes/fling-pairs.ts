// The row that compares a fling of the field with one of a plain scroll container (#956): do two plain containers go equally far,
// and does the field leave the browser's way? The swipe is that of tests/support/browser-commands.ts.
//   node .plan/scroll-field-1/probes/fling-pairs.ts [snap]
// With `snap`, the browser snaps the field, as P1 had it, which shortens a fling.
// @ts-nocheck
import { resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { chromium } from 'playwright';
import { rolldown } from 'rolldown';

const RUNS = Number(process.env.RUNS ?? 20);
const isSnapped = process.argv[2] === 'snap';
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

const swipe = async (x, y, way, duration) => {
  const steps = Math.ceil(duration / 8);
  const start = Date.now();
  let late = 0;
  for (let k = 0; k <= steps; k += 1) {
    await sleep(Math.max(0, start + k * 8 - Date.now()));
    late = Math.max(late, Date.now() - start - k * 8);
    await cdp.send('Input.dispatchTouchEvent', {
      type: k ? 'touchMove' : 'touchStart',
      touchPoints: [{ x, y: y + (way * k) / steps, id: 0 }],
      timestamp: (start + k * 8) / 1000,
    });
  }
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchEnd',
    touchPoints: [],
    timestamp: (start + steps * 8) / 1000,
  });
  return late;
};
let rowFails = 0;
let plainFails = 0;
for (let i = 0; i < RUNS; i += 1) {
  const at = await page.evaluate(async (snap) => {
    box.replaceChildren();
    window.all = [];
    for (const name of ['plain', 'plain', 'field']) {
      let s;
      if (name === 'plain') {
        s = document.createElement('div');
        s.style.cssText =
          'inline-size:120px;block-size:120px;overflow:hidden scroll;overscroll-behavior:contain';
        s.innerHTML = '<div style="block-size:104000px"></div>';
        box.append(s);
      } else {
        const f = document.createElement('mx-scroll-field');
        f.setAttribute('max', 2000);
        f.setAttribute('value', 1000);
        box.append(f);
        window.f = f;
        s = f.shadowRoot.querySelector('.scroller');
        if (snap) {
          s.style.scrollSnapType = 'y mandatory';
          for (const row of s.children) row.style.scrollSnapAlign = 'center';
        }
      }
      all.push(s);
    }
    await new Promise((r) => setTimeout(r, 400));
    window.from = all.map((s) => s.scrollTop);
    window.own = [];
    const scrollTo = all[2].scrollTo.bind(all[2]);
    all[2].scrollTo = (o) => {
      own.push(
        o.behavior +
          ' at ' +
          ((all[2].scrollTop - from[2]) / 52).toFixed(2) +
          ' to ' +
          ((o.top - from[2]) / 52).toFixed(2),
      );
      scrollTo(o);
    };
    return all.map((s) => {
      const b = s.getBoundingClientRect();
      return [b.x + b.width / 2, b.y + b.height / 2];
    });
  }, isSnapped);
  const late = [];
  const ways = [];
  for (const k of [0, 1, 2]) {
    late.push(await swipe(...at[k], -200, 30));
    ways.push(
      await page.evaluate(
        (n) =>
          new Promise((r) => {
            const s = all[n];
            let top = s.scrollTop;
            let since = performance.now();
            const tick = () => {
              if (s.scrollTop !== top) {
                top = s.scrollTop;
                since = performance.now();
              }
              if (performance.now() - since > 500) r((top - from[n]) / 52);
              else requestAnimationFrame(tick);
            };
            tick();
          }),
        k,
      ),
    );
  }
  const { value, own } = await page.evaluate(() => ({ value: f.value, own }));
  rowFails += value !== 1000 + Math.round(ways[0]);
  plainFails += Math.round(ways[1]) !== Math.round(ways[0]);
  console.log(
    `plain ${ways[0].toFixed(2)} | plain ${ways[1].toFixed(2)} | field ${value - 1000}, its own scrolls: ${own.join(', ')} | events late by up to ${late.join(', ')}ms`,
  );
}
console.log(
  `# of ${RUNS}: the field isn't on the first container's row in ${rowFails}, the second container in ${plainFails}`,
);
await browser.close();
process.exit(0);
