// A wheel's step that the browser doesn't glide, sent while the scroll field (#956) goes to its number by itself.
//
// Playwright's wheel has pixel-precise steps, as a touchpad's are, and Chromium and Firefox scroll them at once.
// field: the story "Long list" as it is. plain: a scroll container without the field's code, whose own way is one smooth
// scrollTo. stop: the field, which ends its own way at the first scroll event that leaps by a whole notch (a trial).
//
// node .plan/scroll-field-1/probes/step-in-own-way.ts <field|plain|stop> <chromium|firefox|webkit> [port] [runs] [headed|headless] [series]
//
// A Storybook has to run first (production.md says how). First come series of 20 steps, and "series" stops after them. Then
// come pairs, in which each run is: a step of 120px, then, "after" ms from the start of the
// field's own way, one step of 120px or 12 of 10px. "from" is the number that the own way goes to, in rows, and "end" where
// the field rests. A TRACE has the time from the first frame that goes against the wheel.
// @ts-nocheck
import { chromium, firefox, webkit } from 'playwright';

const [, , variant, name, port = '6006', runs = '10', view] = process.argv;
const headed = view === 'headed';
const browser = await { chromium, firefox, webkit }[name].launch({
  headless: !headed,
  ...(name === 'chromium' ? { channel: 'chromium' } : {}),
});
const page = await browser.newPage({ viewport: { width: 1000, height: 500 } });
let patched = 0;
if (variant === 'stop') {
  await page.route('**/useScrolling.ts*', async (route) => {
    const response = await route.fetch();
    const body = (await response.text())
      .replace(
        /take\(indexAt\(middle\)\);\s*(\/\/[^\n]*\n\s*)*if \(\s*turn\s*&&\s*isGlideNearEnd/,
        (text) => {
          patched += 1;
          return (
            'if (turn && globalThis.__own && isNotch(turn) && way >= Math.abs(turn.delta) - 1) { globalThis.__own = false; scroller.scrollTo({ top, behavior: "instant" }); }\n' +
            text
          );
        },
      )
      .replace(/scrollTo\(next, REDUCED_MOTION\.matches/, (text) => {
        patched += 1;
        return 'globalThis.__own = true;\n' + text;
      });
    await route.fulfill({ response, body });
  });
}
await page.goto(
  'http://127.0.0.1:' +
    port +
    '/iframe.html?viewMode=story&id=selection-scroll-field--long-list',
);
await page.waitForSelector('mx-scroll-field', {
  state: 'attached',
  timeout: 120_000,
});
await page.waitForTimeout(1500);
if (variant === 'stop' && patched !== 2)
  throw new Error('the change was made ' + patched + ' times');
let started;
await page.exposeFunction('ownWay', () => started?.());
const at = await page.evaluate((variant) => {
  const field = document.querySelector('mx-scroll-field');
  let scroller = field.shadowRoot.querySelector('.scroller');
  Object.assign(window, { log: [], frames: [], goal: null });
  const native = Element.prototype.scrollTo;
  Element.prototype.scrollTo = function (options) {
    log.push([
      performance.now(),
      'OWN from ' +
        scroller.scrollTop.toFixed(0) +
        ' to ' +
        options.top +
        ' ' +
        options.behavior,
    ]);
    if (options.behavior === 'smooth' && goal === null) {
      window.goal = options.top;
      ownWay();
    }
    native.call(this, options);
  };
  if (variant === 'plain') {
    const { width } = field.getBoundingClientRect();
    scroller = document.createElement('div');
    scroller.style.cssText =
      'overflow:hidden scroll;overscroll-behavior:contain;height:120px;padding-block:34px;box-sizing:border-box;width:' +
      width +
      'px';
    scroller.innerHTML = Array.from(
      { length: 400 },
      (_, i) => '<div style="height:52px">' + i + '</div>',
    ).join('');
    field.replaceWith(scroller);
    scroller.addEventListener(
      'wheel',
      () => {
        if (goal === null && !window.timer)
          window.timer = setTimeout(
            () => scroller.scrollTo({ top: 3276, behavior: 'smooth' }),
            250,
          );
      },
      { passive: true },
    );
    window.home = () => {
      window.timer = 0;
      native.call(scroller, { top: 3120, behavior: 'instant' });
    };
  } else {
    window.home = () => (field.value = 60);
  }
  window.scroller = scroller;
  addEventListener(
    'wheel',
    ({ deltaY }) => log.push([performance.now(), 'WHEEL ' + deltaY]),
    { capture: true, passive: true },
  );
  const tick = () => {
    frames.push([performance.now(), scroller.scrollTop]);
    requestAnimationFrame(tick);
  };
  tick();
  const box = scroller.getBoundingClientRect();
  return [box.x + box.width / 2, box.y + box.height / 2];
}, variant);
await page.mouse.move(...at);
let traces = 0;
// 20 steps of 120px, so that some come as the field sets out after its 200ms.
for (const gap of variant === 'plain' ? [] : [165, 180, 190, 200]) {
  const out = [];
  for (let run = 0; run < Number(runs); run += 1) {
    await page.evaluate(() => home());
    await page.waitForTimeout(500);
    await page.evaluate(() => Object.assign(window, { log: [], frames: [] }));
    for (let n = 0; n < 20; n += 1) {
      await page.mouse.wheel(0, 120);
      await page.waitForTimeout(gap);
    }
    await page.waitForTimeout(900);
    out.push(
      await page.evaluate(() => {
        const steps = frames
          .map((f, n) => (n ? frames[n - 1][1] - f[1] : 0))
          .filter((step) => step > 1);
        let run = 0;
        let longest = 0;
        frames.forEach((f, n) => {
          const step = n ? frames[n - 1][1] - f[1] : 0;
          run = step > 0 ? run + step : f[1] === frames[n - 1]?.[1] ? run : 0;
          longest = Math.max(longest, run);
        });
        return {
          back: steps.reduce((a, b) => a + b, 0),
          longest,
          rows: (scroller.scrollTop - 3120) / 52,
          own: log.filter(
            (l) => l[1].startsWith('OWN') && l[1].endsWith('smooth'),
          ).length,
        };
      }),
    );
  }
  console.log(
    name +
      (headed ? ' headed' : '') +
      ' | ' +
      variant +
      ' | 20 x 120px, ' +
      gap +
      'ms apart | went back in ' +
      out.filter((r) => r.back).length +
      ' of ' +
      out.length +
      ', at once by at most ' +
      Math.max(...out.map((r) => r.longest)).toFixed(0) +
      'px | rows (own ways, px back in all): ' +
      out
        .map(
          (r) =>
            r.rows.toFixed(1) + ' (' + r.own + ', ' + r.back.toFixed(0) + ')',
        )
        .join(' '),
  );
}
if (process.argv[7] === 'series') {
  await browser.close();
  process.exit();
}
for (const [steps, delta] of [
  [1, 120],
  [12, 10],
  [1, -120],
  [12, -10],
]) {
  for (const after of [0, 40, 80]) {
    const out = [];
    for (let run = 0; run < Number(runs); run += 1) {
      await page.evaluate(() => home());
      await page.waitForTimeout(500);
      await page.evaluate(() =>
        Object.assign(window, { log: [], frames: [], goal: null }),
      );
      const way = new Promise((resolve) => (started = resolve));
      await page.mouse.wheel(0, 120);
      await way;
      if (after) await page.waitForTimeout(after);
      for (let n = 0; n < steps; n += 1) {
        await page.mouse.wheel(0, delta);
        if (steps > 1) await page.waitForTimeout(12);
      }
      await page.waitForTimeout(1200);
      const r = await page.evaluate((sign) => {
        const second =
          log.filter((l) => l[1].startsWith('WHEEL'))[1]?.[0] ?? Infinity;
        let back = 0;
        let trace = '';
        frames.forEach((f, n) => {
          const step = n ? (frames[n - 1][1] - f[1]) * sign : 0;
          if (step > 1 && f[0] > second) {
            back += step;
            trace ||= [...frames.map((g) => [g[0], g[1].toFixed(0)]), ...log]
              .filter((g) => g[0] - f[0] > -260 && g[0] - f[0] < 260)
              .sort((a, b) => a[0] - b[0])
              .map(([a, b]) => Math.round(a - f[0]) + ' ' + b)
              .join('; ');
          }
        });
        return { back, trace, goal: goal / 52, end: scroller.scrollTop / 52 };
      }, Math.sign(delta));
      if (r.trace && traces < 6) {
        traces += 1;
        console.log(
          'TRACE ' + steps + 'x' + delta + ' after ' + after + ' | ' + r.trace,
        );
      }
      out.push(r);
    }
    const count = {};
    for (const { goal, end, back } of out) {
      const key = goal.toFixed(1) + ' to ' + end.toFixed(1);
      count[key] = (count[key] ?? 0) + 1;
    }
    console.log(
      name +
        (headed ? ' headed' : '') +
        ' | ' +
        variant +
        ' | ' +
        steps +
        ' x ' +
        delta +
        'px, ' +
        after +
        'ms after | against the wheel in ' +
        out.filter((r) => r.back).length +
        ' of ' +
        out.length +
        (out.some((r) => r.back)
          ? ', by ' +
            out
              .filter((r) => r.back)
              .map((r) => r.back.toFixed(0))
              .join(' ') +
            'px'
          : '') +
        ' | from and end, and runs: ' +
        Object.entries(count)
          .map(([k, v]) => k + ': ' + v)
          .join(', '),
    );
  }
}
await browser.close();
