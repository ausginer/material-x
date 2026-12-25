// How the wheel moves prototype P1 (#956) beside native scroll containers: the way, the time, the pauses and the way back
// after notches of a real X server's wheel, and after wheel events with a trackpad's falling deltas.
//
// Xvfb :97 -screen 0 1280x1000x24 &
// DISPLAY=:97 node .plan/scroll-field-1/probes/wheel.ts <chromium|firefox|webkit> [port]
//
// A Storybook has to run first (prototype-p1.md says how). plain, mandatory and proximity are lists of 52px rows without
// any code of ours. Two variants are P1 with lines replaced on their way to the browser. "P1, forward": after a wheel the
// field goes on to the next number in the wheel's direction, and not to the nearest one. "P1, forward at once": and after a
// notch of a row or more it does so as soon as its scroll ends, and not after it has stood still for 200ms.
import { execFileSync } from 'node:child_process';
import { chromium, firefox, webkit, type Page } from 'playwright';

const name = process.argv[2] as 'chromium' | 'firefox' | 'webkit';
const port = process.argv[3] ?? '6006';
const WHEEL = `
import ctypes, sys, time
X = ctypes.CDLL('libX11.so.6'); T = ctypes.CDLL('libXtst.so.6')
X.XOpenDisplay.restype = ctypes.c_void_p
d = ctypes.c_void_p(X.XOpenDisplay(None))
x, y, button, count, gap = map(int, sys.argv[1:6])
T.XTestFakeMotionEvent(d, -1, x, y, 0); X.XFlush(d); time.sleep(.3)
for i in range(count):
    T.XTestFakeButtonEvent(d, button, 1, 0); T.XTestFakeButtonEvent(d, button, 0, 0); X.XFlush(d); time.sleep(gap / 1000)
X.XSync(d, 0)
`;
const browser = await { chromium, firefox, webkit }[name].launch({
  headless: false,
  ...(name === 'chromium' ? { channel: 'chromium' } : {}),
});
console.log(name + ' ' + browser.version());

const list = (snap: string) => `<!doctype html><style>
  body { margin: 0 }
  #scroller { margin: 60px 20px; width: 200px; height: 120px; overflow: hidden scroll; overscroll-behavior: contain;
    scrollbar-width: none; font-size: 16px; background: #eee; scroll-snap-type: ${snap} }
  #scroller::before, #scroller::after { content: ''; display: block; height: 34px }
  i { display: block; height: 52px; scroll-snap-align: center; font-style: normal }
</style><div id="scroller">${'<i>row</i>'.repeat(341)}</div>`;

async function open(kind: string): Promise<Page> {
  const page = await browser.newPage({ viewport: { width: 500, height: 500 } });
  if (kind.startsWith('P1')) {
    if (kind !== 'P1') {
      await page.route(/useScrolling\.ts/u, async (route) => {
        const response = await route.fetch();
        const text = await response.text();
        let next = text;
        const replace = (from: RegExp, to: string) => {
          if (!from.test(next)) {
            throw new Error(`The line to replace is gone: ${from}`);
          }
          next = next.replace(from, () => to);
        };
        replace(
          /const nearest = placeAt\(0\);/u,
          'const at = scroller.scrollTop / rowHeight(); const nearest = !isWheeled ? placeAt(0) : clamp(direction > 0 ? Math.ceil(at - 0.1) : Math.floor(at + 0.1), 0, places - 1);',
        );
        if (kind === 'P1, forward at once') {
          replace(
            /isWheeled = true;/u,
            'isWheeled = true; scroller.isCoarse = Math.abs(deltaY) >= rowHeight();',
          );
          replace(
            /!isTouched\s*&&\s*!isWheeled\s*&&/u,
            '!isTouched && (!isWheeled || scroller.isCoarse) &&',
          );
        }
        await route.fulfill({ response, body: next });
      });
    }
    await page.goto(
      `http://127.0.0.1:${port}/iframe.html?viewMode=story&id=scroll-field-prototype-p1--weight`,
    );
    await page.waitForSelector('mx-scroll-field', {
      state: 'attached',
      timeout: 60_000,
    });
    await page.waitForTimeout(1200);
  } else {
    await page.setContent(list(kind));
  }
  await page.evaluate(() => {
    const w = window as any;
    const field = document.querySelector('mx-scroll-field') as any;
    const scroller = field
      ? field.shadowRoot.querySelector('.scroller')
      : document.querySelector('#scroller');
    Object.assign(w, { field, scroller, frames: [], wheels: [], changes: 0 });
    addEventListener(
      'wheel',
      ({ deltaY, deltaMode }) =>
        w.wheels.push([Math.round(performance.now()), deltaY, deltaMode]),
      { capture: true, passive: true },
    );
    field?.addEventListener('change', () => (w.changes += 1));
    const tick = () => {
      w.frames.push([performance.now(), scroller.scrollTop]);
      requestAnimationFrame(tick);
    };
    tick();
  });
  return page;
}

const rest = async (page: Page) => {
  await page.evaluate(() => {
    const w = window as any;
    if (w.field) {
      w.field.value = 80;
    } else {
      w.scroller.scrollTo({ top: 100 * 52, behavior: 'instant' });
    }
  });
  await page.waitForTimeout(600);
  await page.evaluate(() =>
    Object.assign(window, { frames: [], wheels: [], changes: 0 }),
  );
};
const read = (page: Page) =>
  page.evaluate(() => {
    const { frames, wheels, changes } = window as any;
    const from = frames[0][1];
    const moves = frames.filter(
      (frame: number[], i: number) => i && frame[1] !== frames[i - 1][1],
    );
    const first = wheels[0]?.[0] ?? 0;
    const last = wheels.at(-1)?.[0] ?? 0;
    let back = 0;
    let pause = 0;
    frames.forEach((frame: number[], i: number) => {
      back += i ? Math.max(0, frames[i - 1][1] - frame[1]) : 0;
    });
    moves.forEach((frame: number[], i: number) => {
      pause =
        i && moves[i - 1][0] > last
          ? Math.max(pause, frame[0] - moves[i - 1][0])
          : pause;
    });
    const end = frames.at(-1)[1];
    // Where the scroll was when it first stood still for 100ms after the last wheel.
    const stop = moves.find(
      (frame: number[], i: number) =>
        frame[0] > last && (moves[i + 1]?.[0] ?? Infinity) - frame[0] > 100,
    );
    return {
      wheels: wheels.length,
      delta: wheels[0]?.slice(1).join(' in mode '),
      asked: ((stop?.[1] ?? end) - from) / 52,
      went: (end - from) / 52,
      toStop: Math.round((stop?.[0] ?? last) - last),
      toEnd: Math.round((moves.at(-1)?.[0] ?? first) - last),
      pause: Math.round(pause),
      back: Math.round(back),
      changes,
    };
  });
const print = (
  kind: string,
  act: string,
  r: Awaited<ReturnType<typeof read>>,
) =>
  console.log(
    `${name} | ${act} | ${kind} | ${r.wheels} events of ${r.delta} | first stop at ${r.asked.toFixed(2)} rows, ${r.toStop}ms after the last event | rests at ${r.went.toFixed(2)} rows, ${r.toEnd}ms | longest pause ${r.pause}ms | back ${r.back}px | ${r.changes} change`,
  );

for (const kind of [
  'none',
  'y mandatory',
  'y proximity',
  'P1',
  'P1, forward',
  'P1, forward at once',
]) {
  const page = await open(kind);
  const [x, y] = await page.evaluate(() => {
    const box = (window as any).scroller.getBoundingClientRect();
    const w = window as any;
    return [
      (w.mozInnerScreenX ?? screenX + (outerWidth - innerWidth) / 2) +
        box.x +
        box.width / 2,
      (w.mozInnerScreenY ?? screenY + outerHeight - innerHeight) +
        box.y +
        box.height / 2,
    ];
  });
  for (const [count, gap] of [
    [1, 0],
    [3, 60],
    [8, 40],
    [12, 315],
    [12, 500],
  ] as const) {
    await rest(page);
    execFileSync('python3', [
      '-I',
      '-c',
      WHEEL,
      ...[x!, y!, 5, count, gap].map((value) => String(Math.round(value))),
    ]);
    await page.waitForTimeout(1800);
    print(kind, `${count} notches ${gap}ms apart`, await read(page));
  }
  // Two fingers, and then the falling deltas that a system sends after they left.
  await rest(page);
  await page.mouse.move(120, 120);
  for (let delta = 30; delta >= 1; delta *= 0.93) {
    await page.mouse.wheel(0, Math.round(delta));
    await page.waitForTimeout(16);
  }
  await page.waitForTimeout(1800);
  print(kind, 'falling deltas, 30 to 1px', await read(page));
  await page.close();
}
await browser.close();
