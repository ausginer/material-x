// The last recheck's recheck-3-2 (#956): the row of the events takes the time of the last scroll in a listener that runs after the
// field's own, whose timer has begun by then. How far are the two apart, and what does the row read?
//   node .plan/scroll-field-1/probes/rest-clock.ts [webkit|chromium|firefox] [ms that a listener between the two takes]
// @ts-nocheck
import { resolve } from 'node:path';
import * as playwright from 'playwright';
import { rolldown } from 'rolldown';

const [, , engine = 'webkit', delay = '0'] = process.argv;
const RUNS = Number(process.env.RUNS ?? 10);
const bundle = await rolldown({
  input: resolve('packages/material-x/scroll-field/scroll-field.js'),
  platform: 'browser',
});
const { output } = await bundle.generate({ format: 'esm' });
const code = output.map((chunk) => chunk.code ?? '').join('\n');
const browser = await playwright[engine].launch(
  engine === 'chromium' ? { channel: 'chromium' } : {},
);
const page = await browser.newPage({ viewport: { width: 900, height: 600 } });
await page.setContent(
  '<!doctype html><html lang="en"><body style="margin:0"><div id="box" style="padding:100px"></div>',
);
await page.addScriptTag({ content: code, type: 'module' });
await page.waitForFunction(() => customElements.get('mx-scroll-field'));
console.log(
  '# ' + engine + ' ' + browser.version() + ', a listener of ' + delay + 'ms',
);
let fails = 0;
let soundFails = 0;
for (let i = 0; i < RUNS; i += 1) {
  const at = await page.evaluate(async (ms) => {
    const f = document.createElement('mx-scroll-field');
    f.setAttribute('value', '40');
    f.setAttribute('max', '1000');
    box.replaceChildren(f);
    const s = f.shadowRoot.querySelector('.scroller');
    window.t = { before: 0, after: 0, changed: 0, changes: 0, scrolls: 0 };
    // Runs before the field's own listener, because it captures above it.
    f.shadowRoot.addEventListener(
      'scroll',
      () => {
        t.before = performance.now();
      },
      { capture: true },
    );
    if (ms)
      s.addEventListener('scroll', () => {
        const from = performance.now();
        while (performance.now() - from < ms);
      });
    // The row's own.
    s.addEventListener('scroll', () => {
      t.after = performance.now();
      t.scrolls += 1;
    });
    f.addEventListener('change', () => {
      t.changed = performance.now();
      t.changes += 1;
    });
    await new Promise((r) => setTimeout(r, 400));
    const b = s.getBoundingClientRect();
    return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
  }, Number(delay));
  await page.mouse.move(at.x, at.y);
  for (let k = 0; k < 40; k += 1) {
    await page.mouse.wheel(0, 120);
    await page.waitForTimeout(100);
  }
  await page.waitForTimeout(1200);
  const { before, after, changed, changes } = await page.evaluate(() => t);
  const row = changed - after;
  const sound = changed - before;
  if (row < 195) fails += 1;
  if (sound < 195) soundFails += 1;
  console.log(
    changes +
      " change | from the row's listener " +
      row.toFixed(0) +
      "ms | from before the field's " +
      sound.toFixed(0) +
      'ms',
  );
}
console.log(
  '# below 195ms: ' +
    fails +
    ' of ' +
    RUNS +
    " by the row's listener, " +
    soundFails +
    " from before the field's",
);
await browser.close();
process.exit(0);
