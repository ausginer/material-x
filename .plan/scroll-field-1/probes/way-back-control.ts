// Whether the way back of the scroll field (#956) is the field's or the browser's: notches of a real wheel, in five containers.
//
// field:  the story "Long list" as it is.
// plain:  a scroll container of the same size and rows in the field's place, without a script.
// script: the plain one with one listener, which scrolls smoothly on to the next row when a glide is about to end.
// near:   the field, whose `scrollend` counts for a notch only within a row of the place that the notch asked for.
// both:   near, and a glide that has reached that place is over, however large its last step was.
//
// Xvfb :97 -screen 0 1280x1000x24 &
// DISPLAY=:97 node .plan/scroll-field-1/probes/way-back-control.ts <field|plain|script|near|both> <acts> [port] [engine]
//
// <acts> is a list such as 20x165x60,1x0x30: notches, ms between them, and how many series.
//
// A Storybook has to run first (production.md says how). A TRACE has the time from the first frame that goes against the
// wheel, in ms. OWN is a scroll that a script of the page asks for, and "own" counts them in each series.
// @ts-nocheck
import { execFileSync } from 'node:child_process';
import { chromium, firefox, webkit } from 'playwright';

const [, , variant, acts, port = '6006', name = 'chromium'] = process.argv;
const WHEEL = `
import ctypes, sys, time
X = ctypes.CDLL('libX11.so.6'); T = ctypes.CDLL('libXtst.so.6')
X.XOpenDisplay.restype = ctypes.c_void_p
d = ctypes.c_void_p(X.XOpenDisplay(None))
x, y, count, gap = map(int, sys.argv[1:5])
T.XTestFakeMotionEvent(d, -1, x, y, 0); X.XFlush(d); time.sleep(.3)
for i in range(count):
    T.XTestFakeButtonEvent(d, 5, 1, 0); T.XTestFakeButtonEvent(d, 5, 0, 0); X.XFlush(d); time.sleep(gap / 1000)
X.XSync(d, 0)
`;
const browser = await { chromium, firefox, webkit }[name].launch({
  headless: false,
  ...(name === 'chromium' ? { channel: 'chromium' } : {}),
});
const page = await browser.newPage({ viewport: { width: 1000, height: 500 } });
let patched = 0;
if (variant === 'near' || variant === 'both') {
  await page.route('**/useScrolling.ts*', async (route) => {
    const response = await route.fetch();
    let body = (await response.text()).replace(
      /turn\.isNotch && turn\.scrolls > 1/,
      (text) => {
        patched += 1;
        return (
          text + ' && Math.abs(scroller.scrollTop - turn.asked) < rowHeight()'
        );
      },
    );
    if (variant === 'both') {
      body = body.replace(
        /way <= GLIDE_END && \(way < previous \|\| left < 2\)/,
        () => {
          patched += 1;
          return '(left < 2 || (way <= GLIDE_END && way < previous))';
        },
      );
    }
    await route.fulfill({ response, body });
  });
}
await page.goto(
  `http://127.0.0.1:${port}/iframe.html?viewMode=story&id=selection-scroll-field--long-list`,
);
await page.waitForSelector('mx-scroll-field', {
  state: 'attached',
  timeout: 120_000,
});
await page.waitForTimeout(1500);
const at = await page.evaluate((variant) => {
  const field = document.querySelector('mx-scroll-field');
  let scroller = field.shadowRoot.querySelector('.scroller');
  Object.assign(window, { wheels: [], frames: [], own: [] });
  // Every way in which a script can scroll, on every element.
  for (const method of ['scrollTo', 'scroll', 'scrollBy', 'scrollIntoView']) {
    const native = Element.prototype[method];
    Element.prototype[method] = function (...args) {
      own.push([
        performance.now(),
        'OWN ' +
          method +
          ' from ' +
          scroller.scrollTop.toFixed(0) +
          ' to ' +
          JSON.stringify(args[0]),
      ]);
      return native.apply(this, args);
    };
  }
  const top = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollTop');
  Object.defineProperty(Element.prototype, 'scrollTop', {
    ...top,
    set(value) {
      own.push([performance.now(), 'OWN scrollTop = ' + value]);
      top.set.call(this, value);
    },
  });
  if (variant !== 'plain' && variant !== 'script') {
    window.home = () => (field.value = 60);
  } else {
    const { width } = field.getBoundingClientRect();
    scroller = document.createElement('div');
    scroller.style.cssText =
      'overflow:hidden scroll;overscroll-behavior:contain;height:120px;padding-block:34px;box-sizing:border-box;font-size:32px;width:' +
      width +
      'px';
    scroller.innerHTML = Array.from(
      { length: 400 },
      (_, i) => '<div style="height:52px">' + i + '</div>',
    ).join('');
    field.replaceWith(scroller);
    window.home = () => scroller.scrollTo({ top: 3120, behavior: 'instant' });
    if (variant === 'script') {
      let asked = 3120,
        armed = false,
        last = 0,
        way = 0;
      scroller.addEventListener(
        'wheel',
        ({ deltaY }) => {
          asked += deltaY;
          armed = true;
          way = 0;
        },
        { passive: true },
      );
      scroller.addEventListener('scroll', () => {
        const before = way;
        way = Math.abs(scroller.scrollTop - last);
        last = scroller.scrollTop;
        if (armed && way <= 6 && way < before && Math.abs(last - asked) < 52) {
          asked = Math.ceil((asked - 1) / 52) * 52;
          armed = false;
          scroller.scrollTo({ top: asked, behavior: 'smooth' });
        }
      });
      window.home = () => {
        asked = 3120;
        armed = false;
        scroller.scrollTo({ top: 3120, behavior: 'instant' });
      };
    }
  }
  window.scroller = scroller;
  scroller.addEventListener(
    'scrollend',
    () =>
      own.push([
        performance.now(),
        'scrollend at ' + scroller.scrollTop.toFixed(0),
      ]),
    { capture: true },
  );
  addEventListener(
    'wheel',
    ({ deltaY }) => wheels.push([performance.now(), 'WHEEL ' + deltaY]),
    { capture: true, passive: true },
  );
  const tick = () => {
    frames.push([performance.now(), scroller.scrollTop]);
    requestAnimationFrame(tick);
  };
  tick();
  const box = scroller.getBoundingClientRect();
  return [
    (window.mozInnerScreenX ?? screenX + (outerWidth - innerWidth) / 2) +
      box.x +
      box.width / 2,
    (window.mozInnerScreenY ?? screenY + outerHeight - innerHeight) +
      box.y +
      box.height / 2,
  ];
}, variant);
if (patched !== ({ near: 1, both: 2 }[variant] ?? 0)) {
  throw new Error('the change was made ' + patched + ' times');
}
for (const act of acts.split(',')) {
  const [count, gap, series] = act.split('x').map(Number);
  const out = [];
  for (let i = 0; i < Number(series); i += 1) {
    await page.evaluate(() => home());
    await page.waitForTimeout(600);
    const from = await page.evaluate(() => {
      Object.assign(window, { wheels: [], frames: [], own: [] });
      return scroller.scrollTop;
    });
    execFileSync('python3', [
      '-I',
      '-c',
      WHEEL,
      ...[...at, count, gap].map((value) => String(Math.round(value))),
    ]);
    await page.waitForTimeout(1500);
    const r = await page.evaluate(() => {
      let back = 0;
      let trace = '';
      frames.forEach((frame, n) => {
        const step = n ? frames[n - 1][1] - frame[1] : 0;
        if (step > 1) {
          back += step;
          const t = frame[0];
          const before = own
            .filter((o) => o[0] < t && o[1].startsWith('OWN'))
            .at(-1);
          trace ||=
            'last OWN ' +
            (before ? Math.round(before[0] - t) + 'ms ' + before[1] : 'none') +
            ' | ' +
            [...frames.map((f) => [f[0], f[1].toFixed(0)]), ...wheels, ...own]
              .filter((f) => f[0] - t > -450 && f[0] - t < 150)
              .sort((a, b) => a[0] - b[0])
              .map(([a, b]) => Math.round(a - t) + ' ' + b)
              .join('; ');
        }
      });
      // The longest pause after the last notch, between two frames that moved, and the step after it.
      const moves = frames.filter((f, n) => n && f[1] !== frames[n - 1][1]);
      const last = wheels.at(-1)[0];
      let pause = 0;
      let step = 0;
      moves.forEach((f, n) => {
        if (n && moves[n - 1][0] > last && f[0] - moves[n - 1][0] > pause) {
          pause = f[0] - moves[n - 1][0];
          step = f[1] - moves[n - 1][1];
          if (pause > 100) {
            const t = f[0];
            trace =
              'PAUSE ' +
              pause.toFixed(0) +
              'ms | ' +
              [...frames.map((g) => [g[0], g[1].toFixed(0)]), ...wheels, ...own]
                .filter((g) => g[0] - t > -500 && g[0] - t < 60)
                .sort((a, b) => a[0] - b[0])
                .map(([a, b]) => Math.round(a - t) + ' ' + b)
                .join('; ') +
              (trace ? ' || ' + trace : '');
          }
        }
      });
      const gaps = frames
        .slice(1)
        .map((f, n) => f[0] - frames[n][0])
        .sort((a, b) => a - b);
      const stop = moves.at(-1)?.[0];
      const ended = own.find(
        (o) => o[0] >= stop && o[1].startsWith('scrollend'),
      );
      return {
        back,
        pause,
        step,
        ended: ended ? Math.round(ended[0] - stop) : 'none',
        trace,
        own: own.filter((o) => o[1].startsWith('OWN')).length,
        ends: own.length,
        wheels: wheels.length,
        top: scroller.scrollTop,
        slow: gaps.at(-1),
        p95: gaps[Math.floor(gaps.length * 0.95)],
      };
    });
    if (r.trace) console.log('TRACE ' + i + ' ' + r.trace);
    out.push({ rows: (r.top - from) / 52, ...r });
  }
  console.log(
    `${name} | ${variant} | ${count} notches ${gap}ms apart | ${out.length} series | back in ${out.filter((r) => r.back).length} | paused above 100ms in ${out.filter((r) => r.pause > 100).length} | scrollend after the last move, ms: ${[...new Set(out.map((r) => r.ended))].join(' ')} | rows (own scrolls, longest pause and the step after it): ${out.map((r) => r.rows.toFixed(1) + ' (' + r.own + ', ' + r.pause.toFixed(0) + 'ms ' + r.step.toFixed(0) + 'px' + (r.back ? ', back ' + r.back.toFixed(0) + 'px' : '') + ')').join(' ')}`,
  );
}
await browser.close();
