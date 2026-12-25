// Prototype P1's field (b) (#956), which goes on to the next number after a wheel, as it is and with changes that this
// probe makes in the script on its way to the browser: how far notches go, the pauses, the way back and the changes.
//
// Xvfb :97 -screen 0 1280x1000x24 &
// DISPLAY=:97 node .plan/scroll-field-1/probes/going-on.ts <chromium|firefox|webkit> [port] [a part of a variant's name]
//
// A Storybook has to run first (prototype-p1.md says how). "glide" is a real X server's wheel, which the browser scrolls
// smoothly. "jump" is Playwright's wheel in a headless browser, which goes at once to its place in Chromium and Firefox,
// as with smooth scrolling turned off, and glides in WebKit. "pause" is the longest one after the last notch, between two frames that moved.
// @ts-nocheck
import { execFileSync } from 'node:child_process';
import { chromium, firefox, webkit } from 'playwright';

const name = process.argv[2];
const port = process.argv[3] ?? '6006';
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
// Notches at most 200ms apart add up what they ask for, and are rounded once. The field goes on from where it is when that
// is already farther.
const ADDED_UP = [
  [
    /asked = clamp\(\s*\(asked \?\?/u,
    `const isQuick = performance.now() - (scroller.notch ?? -1e4) <= 200;
        scroller.notch = performance.now();
        asked = clamp((asked ?? (isQuick ? scroller.sum : null) ??`,
  ],
  [
    /isGoingOn = Math\.abs\(deltaY\)/u,
    'scroller.sum = asked; isGoingOn = Math.abs(deltaY)',
  ],
  [
    /Math\.ceil\(\(asked!? - 1\)/u,
    'Math.ceil((Math.max(asked, scroller.scrollTop) - 1)',
  ],
  [
    /Math\.floor\(\(asked!? \+ 1\)/u,
    'Math.floor((Math.min(asked, scroller.scrollTop) + 1)',
  ],
];
// A wheel ends the field's own way without a scroll of the field's.
const NO_STOP = [
  [
    /rested = destination \?\? rested;\s*stop\(\);/u,
    'rested = destination ?? rested; destination = null;',
  ],
];
// Only a notch that the browser scrolls in more than one step has a glide. The end of the scroll is a sign that the glide
// has ended too. Without a glide, the field stands still for 200ms first, as after small steps.
const AFTER_A_GLIDE = [
  [/moved = 0;\s*\}/u, 'moved = 0; } scroller.steps = 0;'],
  [/const before = moved;/u, 'const before = moved; scroller.steps += 1;'],
  [/if \(\s*isGoingOn &&/u, 'if (scroller.steps > 1 && isGoingOn &&'],
  [/isGoingOn \? GLIDE_MS : REST_MS/u, 'REST_MS'],
  [
    /["']scrollend["'], \(\) => \{/u,
    '"scrollend", () => { if (isPlaced && isGoingOn && scroller.steps > 1 && destination === null) { settle(); return; }',
  ],
];
// The end of the field's own way isn't the end of a glide: that one is within a row of the place asked for.
const NEAR = [
  [
    /if \(scroller\.steps > 1 &&/u,
    'if (Math.abs(scroller.scrollTop - asked) < rowHeight() && scroller.steps > 1 &&',
  ],
];
const VARIANTS = {
  '(b)': [],
  '(b), added up': [...ADDED_UP, ...NO_STOP],
  '(b), on after a glide alone': [...AFTER_A_GLIDE, ...NO_STOP],
  '(b), the same, near the place asked for': [
    ...AFTER_A_GLIDE,
    ...NO_STOP,
    ...NEAR,
  ],
};
const type = { chromium, firefox, webkit }[name];

for (const headless of [true, false]) {
  const browser = await type.launch({
    headless,
    ...(name === 'chromium' ? { channel: 'chromium' } : {}),
  });
  if (headless) {
    console.log(name + ' ' + browser.version());
  }
  for (const [variant, changes] of Object.entries(VARIANTS).filter(([key]) =>
    key.includes(process.argv[4] ?? ''),
  )) {
    const page = await browser.newPage({
      viewport: { width: 1000, height: 500 },
    });
    await page.route(/useScrolling\.ts/u, async (route) => {
      const response = await route.fetch();
      let body = await response.text();
      for (const [from, to] of changes) {
        if (!from.test(body)) {
          throw new Error('The line to replace is gone: ' + from);
        }
        body = body.replace(from, () => to);
      }
      await route.fulfill({ response, body });
    });
    await page.goto(
      `http://127.0.0.1:${port}/iframe.html?viewMode=story&id=scroll-field-prototype-p1--wheel`,
    );
    await page.waitForSelector('mx-scroll-field', {
      state: 'attached',
      timeout: 60_000,
    });
    await page.waitForTimeout(1200);
    const at = await page.evaluate(() => {
      const field = document.querySelectorAll('mx-scroll-field')[1];
      const scroller = field.shadowRoot.querySelector('.scroller');
      Object.assign(window, {
        field,
        scroller,
        wheels: [],
        frames: [],
        changes: 0,
      });
      addEventListener(
        'wheel',
        ({ deltaY }) => wheels.push([performance.now(), deltaY]),
        { capture: true, passive: true },
      );
      field.addEventListener('change', () => (window.changes += 1));
      const tick = () => {
        frames.push([performance.now(), scroller.scrollTop]);
        requestAnimationFrame(tick);
      };
      tick();
      const box = scroller.getBoundingClientRect();
      const x = box.x + box.width / 2;
      const y = box.y + box.height / 2;
      return {
        page: [x, y],
        screen: [
          (window.mozInnerScreenX ?? screenX + (outerWidth - innerWidth) / 2) +
            x,
          (window.mozInnerScreenY ?? screenY + outerHeight - innerHeight) + y,
        ],
      };
    });
    const acts = headless
      ? [
          [1, 0, 1],
          [40, 65, 1],
          [20, 100, 1],
          [20, 165, 1],
          [12, 500, 1],
          [54, 16, 1],
        ]
      : [
          [1, 0, 4],
          [8, 40, 8],
          [20, 165, 3],
          [2, 250, 6],
          [2, 350, 4],
          [2, 440, 6],
          [12, 500, 1],
        ];
    for (const [count, gap, times] of acts) {
      const out = [];
      let asked = 0;
      for (let i = 0; i < times; i += 1) {
        await page.evaluate(() => (field.value = 60));
        await page.waitForTimeout(600);
        const from = await page.evaluate(() => {
          Object.assign(window, { wheels: [], frames: [], changes: 0 });
          return scroller.scrollTop;
        });
        if (headless) {
          await page.mouse.move(...at.page);
          for (let n = 0; n < count; n += 1) {
            // 54 steps are a trackpad's: they fall from 100px to 2px.
            await page.mouse.wheel(
              0,
              count === 54 ? Math.round(100 * 0.93 ** n) : 120,
            );
            await page.waitForTimeout(gap);
          }
        } else {
          execFileSync('python3', [
            '-I',
            '-c',
            WHEEL,
            ...[...at.screen, count, gap].map((value) =>
              String(Math.round(value)),
            ),
          ]);
        }
        await page.waitForTimeout(1500);
        const r = await page.evaluate(() => {
          const last = wheels.at(-1)[0];
          const moves = frames.filter(
            (frame, n) => n && frame[1] !== frames[n - 1][1],
          );
          let pause = 0;
          let back = 0;
          frames.forEach(
            (frame, n) =>
              (back += n ? Math.max(0, frames[n - 1][1] - frame[1]) : 0),
          );
          moves.forEach((frame, n) => {
            pause =
              n && moves[n - 1][0] > last
                ? Math.max(pause, frame[0] - moves[n - 1][0])
                : pause;
          });
          return {
            asked: wheels.reduce((sum, [, delta]) => sum + delta, 0) / 52,
            top: scroller.scrollTop,
            pause,
            back,
            changes,
          };
        });
        asked = r.asked;
        out.push(
          `${((r.top - from) / 52).toFixed(0)} (${Math.round(r.pause)}ms${r.back > 1 ? ', back ' + Math.round(r.back) + 'px' : ''}, ${r.changes})`,
        );
      }
      console.log(
        `${name} | ${headless ? 'jump' : 'glide'} | ${variant} | ${count} notches ${gap}ms apart | asked ${asked.toFixed(1)} rows | went (pause, changes): ${out.join(' ')}`,
      );
    }
    await page.close();
  }
  await browser.close();
}
