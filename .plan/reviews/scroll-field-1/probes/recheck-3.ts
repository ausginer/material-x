// The last recheck's readings (#956): a finger that goes on in Chromium while the page writes the value, the list, the disabling or
// the zoom, at random moments and at fixed ones. The finger is a dispatched touch, and a notch is Playwright's.
//   node .plan/reviews/scroll-field-1/probes/recheck-3.ts [head|before] [a part of the titles]
// With `before`, the field scrolls by `useScrolling.ts` of 20ec0fcae, without the repair of recheck-2-1.
// @ts-nocheck
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { rolldown } from 'rolldown';

const [, , variant = 'head', only = ''] = process.argv;
const OLD = execFileSync(
  'git',
  [
    'show',
    '20ec0fcae:packages/material-x/src/scroll-field/hooks/useScrolling.ts',
  ],
  { encoding: 'utf8' },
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
        if (variant === 'before' && id.endsWith('/hooks/useScrolling.js'))
          return { code: OLD, moduleType: 'ts' };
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
const ROW = 52;
const RUNS = Number(process.env.RUNS ?? 5);
const MOMENTS = Number(process.env.MOMENTS ?? 40);

let at;
const touch = (type, y = at.y) => {
  at.y = y;
  return cdp.send('Input.dispatchTouchEvent', {
    type,
    touchPoints: type === 'touchEnd' ? [] : [{ x: at.x, y }],
  });
};
const go = async (way, step = 5) => {
  let left = Math.abs(way);
  while (left > 0) {
    const part = Math.min(step, left);
    left -= part;
    await touch('touchMove', at.y - part * Math.sign(way));
    await wait(16);
  }
};
const act = (text) =>
  page.evaluate((t) => {
    log.push('ACT ' + f.value);
    (0, eval)(t);
  }, text);
const listen = (text) => page.evaluate((t) => (0, eval)(t), text);
const start = async (attributes = { value: 40, max: 1000 }) => {
  at = await page.evaluate(async (list) => {
    box.style.zoom = '';
    const f = document.createElement('mx-scroll-field');
    for (const [k, v] of Object.entries(list)) f.setAttribute(k, v);
    box.replaceChildren(f);
    window.f = f;
    window.s = f.shadowRoot.querySelector('.scroller');
    window.log = [];
    window.gaps = [];
    let last = 0;
    s.addEventListener('touchmove', () => {
      const now = performance.now();
      if (last) gaps.push(Math.round(now - last));
      last = now;
    });
    for (const t of ['input', 'change'])
      f.addEventListener(t, () => log.push(t + ' ' + f.value));
    await new Promise((r) => setTimeout(r, 400));
    const b = s.getBoundingClientRect();
    return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
  }, attributes);
  await page.mouse.move(at.x, at.y);
};
const finish = async () => {
  await wait(300);
  await page.evaluate(
    () =>
      new Promise((r) => {
        let top = s.scrollTop;
        let since = performance.now();
        const tick = () => {
          if (s.scrollTop !== top) {
            top = s.scrollTop;
            since = performance.now();
          }
          if (performance.now() - since > 600) r();
          else requestAnimationFrame(tick);
        };
        tick();
      }),
  );
  return page.evaluate(() => {
    const b = s.getBoundingClientRect();
    const c = s.querySelector('.chosen');
    const r = c.getBoundingClientRect();
    return {
      value: f.value,
      text: c.dataset.text,
      off: Math.round(r.top + r.height / 2 - b.top - b.height / 2),
      log: [...log],
      gaps: [...gaps],
    };
  });
};
const show = ({ value, text, off, log }) =>
  value +
  (Number(text) !== value || Math.abs(off) > 1
    ? ' WRONG MIDDLE ' + text + ' ' + off + 'px'
    : '') +
  ' [' +
  log.join(', ') +
  ']';

// A drag of 6 rows, with the page's act at a random moment of it. Due: the number of the act and the finger's way after it, to a
// row. The value is in the middle, the last event is the change to it, and there is one change.
const allGaps = [];
for (const [title, [text, written, way]] of Object.entries({
  'moment: the page writes 500, the finger goes on up': [
    'f.value = 500',
    500,
    1,
  ],
  'moment: the page writes 500, the finger goes on down': [
    'f.value = 500',
    500,
    -1,
  ],
  'moment: the page changes the max': ["f.setAttribute('max', 900)", null, 1],
  'moment: the page writes 500 and a new max': [
    "f.setAttribute('max', 900); f.value = 500",
    500,
    1,
  ],
})) {
  if (!title.includes(only)) continue;
  const wrong = [];
  const ends = {};
  for (let i = 0; i < MOMENTS; i += 1) {
    await start();
    await touch('touchStart');
    const before = Math.round((6 * ROW * (i + 0.5)) / MOMENTS);
    await go(before * way, 5);
    // The page's own clock gives the moment within the finger's step.
    const met = await page.evaluate(
      ([t, ms]) =>
        new Promise((r) =>
          setTimeout(() => {
            log.push('ACT ' + f.value);
            const value = f.value;
            (0, eval)(t);
            r(value);
          }, ms),
        ),
      [text, i % 16],
    );
    const after = 6 * ROW - before;
    await go(after * way, 5);
    if (i % 2) await wait(120);
    await touch('touchEnd');
    const result = await finish();
    allGaps.push(...result.gaps);
    const due = (written ?? met) + (way * after) / ROW;
    const later = result.log.slice(
      result.log.findIndex((e) => e.startsWith('ACT')) + 1,
    );
    const inputs = later.filter((e) => e.startsWith('input'));
    const changes = later.filter((e) => e.startsWith('change'));
    // A finger that lifts while it moves can go one number on.
    const far = result.value - due;
    ends[Math.round(far * 2) / 2] = (ends[Math.round(far * 2) / 2] ?? 0) + 1;
    if (
      Number(result.text) !== result.value ||
      Math.abs(result.off) > 1 ||
      Math.abs(far) > 1.5 ||
      changes.length !== (inputs.length ? 1 : 0) ||
      (inputs.length && later.at(-1) !== 'change ' + result.value)
    )
      wrong.push(
        'at ' + before + 'px: due ' + due.toFixed(1) + ', ' + show(result),
      );
  }
  console.log(
    title +
      ' | ' +
      (MOMENTS - wrong.length) +
      ' of ' +
      MOMENTS +
      ' right | rows past what is due: ' +
      Object.entries(ends)
        .sort((a, b) => a[0] - b[0])
        .map(([k, v]) => k + ' x' + v)
        .join(', ') +
      wrong.map((w) => '\n    ' + w).join(''),
  );
}
if (allGaps.length) {
  allGaps.sort((a, b) => a - b);
  console.log(
    '# the time between two touchmove events of a drag: median ' +
      allGaps[allGaps.length >> 1] +
      'ms, 95% ' +
      allGaps[Math.floor(allGaps.length * 0.95)] +
      'ms, longest ' +
      allGaps.at(-1) +
      'ms, ' +
      allGaps.length +
      ' gaps',
  );
}

const at42 = (text) =>
  "{ let done = false; f.addEventListener('input', () => { if (f.value === 42 && !done) { done = true; " +
  text +
  ' } }); }';
const CASES = {
  'disabled and enabled in one task at 42, 5 rows | 45 or 42': async () => {
    await listen(at42('f.disabled = true; f.disabled = false;'));
    await touch('touchStart');
    await go(260);
    await wait(100);
    await touch('touchEnd');
  },
  'disabled for 50ms at 42, 5 rows | 45 or 42': async () => {
    await listen(
      at42('f.disabled = true; setTimeout(() => { f.disabled = false; }, 50);'),
    );
    await touch('touchStart');
    await go(260);
    await wait(100);
    await touch('touchEnd');
  },
  'disabled for 50ms at 42, 3 rows, half a row, a rest of 500ms, 2 rows':
    async () => {
      await listen(
        at42(
          'f.disabled = true; setTimeout(() => { f.disabled = false; }, 50);',
        ),
      );
      await touch('touchStart');
      await go(180);
      await wait(500);
      await page.evaluate(() => log.push('RESTED'));
      await go(104);
      await wait(100);
      await touch('touchEnd');
    },
  'disabled for 50ms at 42, then rests of 500ms under a finger between two numbers':
    async () => {
      await listen(
        at42(
          'f.disabled = true; setTimeout(() => { f.disabled = false; }, 50);',
        ),
      );
      await touch('touchStart');
      await go(180);
      await wait(500);
      for (const way of [72, 72]) {
        await go(way);
        await page.evaluate(() =>
          log.push('RESTS at ' + (s.scrollTop / 52).toFixed(2)),
        );
        await wait(500);
        await page.evaluate(() =>
          log.push('RESTED at ' + (s.scrollTop / 52).toFixed(2)),
        );
      }
      await touch('touchEnd');
    },
  'three notches glide, a finger comes down, 500 is written, 1 row | 501':
    async () => {
      for (let k = 0; k < 3; k += 1) await page.mouse.wheel(0, 120);
      await wait(40);
      await touch('touchStart');
      await wait(20);
      await act('f.value = 500');
      await go(ROW + 15);
      await wait(100);
      await touch('touchEnd');
    },
  'a notch glides, a finger comes down, 500 is written, the finger trembles by 1px | 500':
    async () => {
      await page.mouse.wheel(0, 120);
      await wait(40);
      await touch('touchStart');
      await wait(20);
      await act('f.value = 500');
      for (let k = 0; k < 20; k += 1) {
        await touch('touchMove', at.y + (k % 2 ? 1 : -1));
        await wait(16);
      }
      await touch('touchEnd');
    },
  'a finger drags by 2 rows, 500 is written, the finger trembles by 1px | 500':
    async () => {
      await touch('touchStart');
      await go(120);
      await act('f.value = 500');
      for (let k = 0; k < 20; k += 1) {
        await touch('touchMove', at.y + (k % 2 ? 1 : -1));
        await wait(16);
      }
      await touch('touchEnd');
    },
  'a finger drags by 2 rows, 500 is written, 10px more and a lift | 500, no event':
    async () => {
      await touch('touchStart');
      await go(120);
      await act('f.value = 500');
      await go(10);
      await wait(100);
      await touch('touchEnd');
    },
  'a zoom of 1.25 at 42, 3 rows, a rest of 500ms, 2 rows of the zoom | 44':
    async () => {
      await listen(at42("box.style.zoom = '1.25';"));
      await touch('touchStart');
      await go(180);
      await wait(500);
      await page.evaluate(() => log.push('RESTED'));
      await go(130);
      await wait(100);
      await touch('touchEnd');
    },
  'a write of 500 and a zoom at 42, 5 rows | 500, no event': async () => {
    await listen(at42("f.value = 500; box.style.zoom = '1.25';"));
    await touch('touchStart');
    await go(260);
    await wait(100);
    await touch('touchEnd');
  },
  'the page takes each number back to 40, 5 rows and back by 8 | about 35':
    async () => {
      await listen(
        "f.addEventListener('input', () => { if (f.value > 40) f.value = 40; });",
      );
      await touch('touchStart');
      await go(260);
      await go(-416);
      await wait(100);
      await touch('touchEnd');
    },
};
for (const [title, run] of Object.entries(CASES)) {
  if (!title.includes(only)) continue;
  const all = [];
  for (let i = 0; i < RUNS; i += 1) {
    await start();
    await run();
    all.push(show(await finish()));
  }
  console.log(
    title +
      ' | ' +
      Object.entries(Object.groupBy(all, String))
        .map(([k, v]) => k + ' x' + v.length)
        .join('; '),
  );
}
if ('a loop'.includes(only) || !only) {
  const all = [];
  for (let i = 0; i < RUNS; i += 1) {
    await start({ value: 8, min: 0, max: 9, loop: '' });
    await listen(
      "{ let done = false; f.addEventListener('input', () => { if (f.value === 1 && !done) { done = true; f.value = 8; } }); }",
    );
    await touch('touchStart');
    await go(ROW * 7);
    await wait(100);
    await touch('touchEnd');
    all.push(show(await finish()));
  }
  console.log(
    'a loop of 10 from 8, 8 is written at 1, 7 rows | about 2 | ' +
      Object.entries(Object.groupBy(all, String))
        .map(([k, v]) => k + ' x' + v.length)
        .join('; '),
  );
}
await browser.close();
process.exit(0);
