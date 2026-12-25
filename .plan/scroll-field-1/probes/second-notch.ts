// Two notches of a real X server's wheel, the second during the last step of prototype P1 (#956), as P1 has it and with
// changes that this probe makes in the script on its way to the browser. A lost notch rests at 3 rows in Firefox.
//
// Xvfb :97 -screen 0 1280x1000x24 &
// DISPLAY=:97 node .plan/scroll-field-1/probes/second-notch.ts <chromium|firefox|webkit> [port] [times]
//
// A Storybook has to run first (prototype-p1.md says how). The field's own scrolls are in ms from the second wheel event.
// @ts-nocheck
import { execFileSync } from 'node:child_process';
import { chromium, firefox, webkit } from 'playwright';

const name = process.argv[2];
const port = process.argv[3] ?? '6006';
const times = Number(process.argv[4] ?? 8);
const WHEEL = `
import ctypes, sys, time
X = ctypes.CDLL('libX11.so.6'); T = ctypes.CDLL('libXtst.so.6')
X.XOpenDisplay.restype = ctypes.c_void_p
d = ctypes.c_void_p(X.XOpenDisplay(None))
x, y, gap = map(int, sys.argv[1:4])
T.XTestFakeMotionEvent(d, -1, x, y, 0); X.XFlush(d); time.sleep(.3)
for i in range(2):
    T.XTestFakeButtonEvent(d, 5, 1, 0); T.XTestFakeButtonEvent(d, 5, 0, 0); X.XFlush(d); time.sleep(gap / 1000)
X.XSync(d, 0)
`;
// The two rules of RD-225 property 6 that P1 doesn't have.
const RULES = [
  [
    /middle = placeAt\(0\);\s*draw\(\);/u,
    `middle = placeAt(0);
    const now = performance.now();
    scroller.speed = moved / Math.max(1, now - (scroller.last ?? 0));
    scroller.last = now;
    if (destination !== null) {
      const left = Math.abs(scroller.scrollTop - destination * rowHeight());
      if (left > scroller.remaining + 1) {
        rested = destination;
        destination = null;
        scroller.isUnseen = true;
      }
      scroller.remaining = left;
    }
    draw();`,
  ],
  [
    /destination = next;/u,
    'destination = next; scroller.isUnseen = false; scroller.remaining = Math.abs(scroller.scrollTop - next * rowHeight());',
  ],
  [
    /!isTouched\s*&&\s*!isWheeled\s*&&/u,
    '!isTouched && !isWheeled && !scroller.isUnseen && scroller.speed < 1 &&',
  ],
];
// A wheel ends the field's own way without a scroll of the field's.
const NO_STOP = [
  [
    /rested = destination \?\? rested;\s*stop\(\);/u,
    'rested = destination ?? rested; destination = null;',
  ],
];
const VARIANTS = {
  P1: [],
  'the two rules': RULES,
  'the two rules, and no stop at a wheel': [...RULES, ...NO_STOP],
};
const browser = await { chromium, firefox, webkit }[name].launch({
  headless: false,
  ...(name === 'chromium' ? { channel: 'chromium' } : {}),
});
console.log(name + ' ' + browser.version());

for (const [variant, changes] of Object.entries(VARIANTS)) {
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
    `http://127.0.0.1:${port}/iframe.html?viewMode=story&id=scroll-field-prototype-p1--weight`,
  );
  await page.waitForSelector('mx-scroll-field', {
    state: 'attached',
    timeout: 60_000,
  });
  await page.waitForTimeout(1200);
  const [x, y] = await page.evaluate(() => {
    const field = document.querySelector('mx-scroll-field');
    const scroller = field.shadowRoot.querySelector('.scroller');
    Object.assign(window, { field, scroller, wheels: [], own: [], changes: 0 });
    addEventListener('wheel', () => wheels.push(performance.now()), {
      capture: true,
      passive: true,
    });
    field.addEventListener('change', () => (window.changes += 1));
    const scrollTo = scroller.scrollTo.bind(scroller);
    scroller.scrollTo = (options) => {
      own.push([performance.now(), options.behavior]);
      scrollTo(options);
    };
    const box = scroller.getBoundingClientRect();
    return [
      (window.mozInnerScreenX ?? screenX + (outerWidth - innerWidth) / 2) +
        box.x +
        box.width / 2,
      (window.mozInnerScreenY ?? screenY + outerHeight - innerHeight) +
        box.y +
        box.height / 2,
    ];
  });
  for (const gap of [350, 440, 450, 460]) {
    const rests = [];
    const scrolls = [];
    for (let i = 0; i < times; i += 1) {
      await page.evaluate(() => (field.value = 80));
      await page.waitForTimeout(600);
      const from = await page.evaluate(() => {
        Object.assign(window, { wheels: [], own: [], changes: 0 });
        return scroller.scrollTop;
      });
      execFileSync('python3', [
        '-I',
        '-c',
        WHEEL,
        ...[x, y, gap].map((value) => String(Math.round(value))),
      ]);
      await page.waitForTimeout(1500);
      const r = await page.evaluate(() => ({
        top: scroller.scrollTop,
        changes,
        own: own
          .map(
            ([time, behavior]) =>
              Math.round(time - wheels.at(-1)) + ' ' + behavior,
          )
          .join(', '),
      }));
      rests.push(
        ((r.top - from) / 52).toFixed(0) +
          (r.changes === 1 ? '' : ' with ' + r.changes + ' change'),
      );
      scrolls.push(r.own);
    }
    console.log(
      `${name} | ${variant} | ${gap}ms apart | rests at ${rests.join(' ')} rows`,
    );
    console.log(`  own scrolls: ${scrolls.join(' / ')}`);
  }
  await page.close();
}
await browser.close();
