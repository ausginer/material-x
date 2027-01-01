// The last recheck's recheck-3-1 (#956): a page disables the field and enables it again under a finger that stays down.
//   node .plan/scroll-field-1/probes/enabled-finger.ts [head|trial]
// With `trial`, a finger's move also tells an enabled field that the finger is down. A reading, and no code to copy.
// @ts-nocheck
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { rolldown } from 'rolldown';

const [, , variant = 'head'] = process.argv;
const RUNS = Number(process.env.RUNS ?? 5);
const ROW = 52;
const FROM = '() => {\n      // Each move is an act of the user';
const source = readFileSync(
  'packages/material-x/src/scroll-field/hooks/useScrolling.ts',
  'utf8',
);
if (!source.includes(FROM)) throw new Error('the listener has changed');
const trial = source
  .replace(
    FROM,
    () =>
      '() => {\n      isTouched ||= !scroller.inert;\n      // Each move is an act of the user',
  )
  .replace("'../rows.ts'", "'../rows.js'")
  .replace('--_places', '--mx-ty')
  .replace('--_middle', '--mx-tz');
const bundle = await rolldown({
  input: resolve('packages/material-x/scroll-field/scroll-field.js'),
  platform: 'browser',
  plugins: [
    {
      name: 'variant',
      load(id) {
        if (variant === 'trial' && id.endsWith('/hooks/useScrolling.js'))
          return { code: trial, moduleType: 'ts' };
      },
    },
  ],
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
  '<!doctype html><html lang="en"><body style="margin:0"><div id="box" style="padding:100px"></div>',
);
await page.addScriptTag({ content: code, type: 'module' });
await page.waitForFunction(() => customElements.get('mx-scroll-field'));
console.log('# chromium ' + browser.version() + ', ' + variant);
const cdp = await page.context().newCDPSession(page);
const wait = (ms) => page.waitForTimeout(ms);

let at;
const touch = (type, y = at.y) => {
  at.y = y;
  return cdp.send('Input.dispatchTouchEvent', {
    type,
    touchPoints: type === 'touchEnd' ? [] : [{ x: at.x, y }],
  });
};
const go = async (way) => {
  for (let left = way; left > 0; left -= 4) {
    await touch('touchMove', at.y - Math.min(4, left));
    await wait(16);
  }
};
const note = (name) =>
  page.evaluate(
    (n) => log.push(n + ' at ' + (s.scrollTop / 52).toFixed(2)),
    name,
  );
const start = async (act) => {
  at = await page.evaluate(async (text) => {
    const f = document.createElement('mx-scroll-field');
    f.setAttribute('value', '40');
    f.setAttribute('max', '1000');
    box.replaceChildren(f);
    window.s = f.shadowRoot.querySelector('.scroller');
    window.log = [];
    let done = false;
    for (const t of ['input', 'change'])
      f.addEventListener(t, () => log.push(t + ' ' + f.value));
    f.addEventListener('input', () => {
      if (f.value === 42 && !done) {
        done = true;
        new Function('f', text)(f);
      }
    });
    await new Promise((r) => setTimeout(r, 400));
    const b = s.getBoundingClientRect();
    return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
  }, act);
};
const ENABLE =
  'f.disabled = true; setTimeout(() => { f.disabled = false; }, 50);';
const CASES = {
  'no page: rests between two numbers, goes on, lifts': ['', true],
  'disabled for 50ms at 42: the same': [ENABLE, true],
  'disabled for 50ms at 42, and the finger rests at once': [ENABLE, false],
  'disabled at 42 and not enabled, the finger goes on': [
    'f.disabled = true;',
    true,
  ],
};
for (const [title, [act, isGoingOn]] of Object.entries(CASES)) {
  const all = [];
  for (let i = 0; i < RUNS; i += 1) {
    await start(act);
    await touch('touchStart');
    await go(1.9 * ROW);
    if (isGoingOn) {
      for (const way of [1.8 * ROW, 1.4 * ROW]) {
        await go(way);
        await note('RESTS');
        await wait(500);
        await note('RESTED');
      }
    } else {
      await wait(500);
      await note('RESTED');
    }
    await touch('touchEnd');
    await page.evaluate(() => log.push('LIFTED'));
    await wait(900);
    await note('END');
    all.push(await page.evaluate(() => log.join(', ')));
  }
  console.log(
    title +
      Object.entries(Object.groupBy(all, String))
        .map(([k, v]) => '\n    x' + v.length + ' ' + k)
        .join(''),
  );
}
await browser.close();
process.exit(0);
