// The wheel of prototype P1 (#956) in Firefox, with a wheel of the X server. Playwright's own wheel goes past Firefox's
// asynchronous scrolling, which is what reads `overscroll-behavior`: see platform.ts.
//
// Xvfb :97 -screen 0 1280x1000x24 &
// DISPLAY=:97 node .plan/scroll-field-1/probes/firefox-native.ts [port]
import { execFileSync } from 'node:child_process';
import { firefox } from 'playwright';

const port = process.argv[2] ?? '6010';
const WHEEL = `
import ctypes, sys, time
X = ctypes.CDLL('libX11.so.6'); T = ctypes.CDLL('libXtst.so.6')
X.XOpenDisplay.restype = ctypes.c_void_p
d = ctypes.c_void_p(X.XOpenDisplay(None))
x, y, button, count, gap = map(int, sys.argv[1:6])
T.XTestFakeMotionEvent(d, -1, x, y, 0); X.XFlush(d); time.sleep(.2)
for i in range(count):
    T.XTestFakeButtonEvent(d, button, 1, 0); T.XTestFakeButtonEvent(d, button, 0, 0); X.XFlush(d); time.sleep(gap / 1000)
X.XSync(d, 0)
`;
const browser = await firefox.launch({ headless: false });
const page = await browser.newPage({ viewport: { width: 800, height: 700 } });
const line = (key: string, value: string) =>
  console.log(`firefox ${browser.version()}, native wheel, ${key}: ${value}`);
const open = async (story: string) => {
  await page.goto(
    `http://localhost:${port}/iframe.html?viewMode=story&id=scroll-field-prototype-p1--${story}`,
  );
  await page.waitForSelector('mx-scroll-field');
  await page.evaluate(() => {
    const w = window as any;
    w.log = [];
    for (const type of ['input', 'change']) {
      document.addEventListener(type, () => w.log.push(type), true);
    }
    document
      .querySelector('mx-scroll-field')!
      .scrollIntoView({ block: 'center' });
  });
  await page.waitForTimeout(700);
};
const wheel = async (count: number, isDown: boolean, gap: number) => {
  const [x, y] = await page.evaluate(() => {
    const box = document
      .querySelector('mx-scroll-field')!
      .getBoundingClientRect();
    return [
      (window as any).mozInnerScreenX + box.x + box.width / 2,
      (window as any).mozInnerScreenY + box.y + box.height / 2,
    ];
  });
  execFileSync('python3', [
    '-I',
    '-c',
    WHEEL,
    ...[x!, y!, isDown ? 5 : 4, count, gap].map((value) =>
      String(Math.round(value)),
    ),
  ]);
  await page.waitForTimeout(1500);
  return page.evaluate(() => {
    const all = (window as any).log.splice(0);
    let outer = 0;
    for (
      let parent = document.querySelector('mx-scroll-field')!.parentElement;
      parent && parent !== document.documentElement;
      parent = parent.parentElement
    ) {
      outer += parent.scrollTop;
    }
    const count = (kind: string) =>
      all.filter((type: string) => type === kind).length;
    return `${document.querySelector('mx-scroll-field')!.value}, ${count('input')} input, ${count('change')} change, page at ${Math.round(scrollY)}, containers at ${Math.round(outer)}`;
  });
};

for (const story of ['in-long-page', 'in-scrolling-container']) {
  await open(story);
  line(
    `${story}, 5 notches up from 32, past the first`,
    await wheel(5, false, 60),
  );
  await page.waitForTimeout(2000);
  line(
    `${story}, 5 up that start from the first, 30`,
    await wheel(5, false, 60),
  );
  await page.waitForTimeout(2000);
  line(`${story}, 1 down from the first`, await wheel(1, true, 60));
  await page.evaluate(() => {
    document.querySelector('mx-scroll-field')!.value = 200;
  });
  await page.waitForTimeout(2000);
  line(
    `${story}, 5 down that start from the last, 200`,
    await wheel(5, true, 60),
  );
  await page.waitForTimeout(2000);
  line(`${story}, 1 up from the last`, await wheel(1, false, 60));
}
await open('long-list');
for (const gap of [30, 60, 120, 160, 220, 320]) {
  line(`40 notches down, ${gap}ms apart`, await wheel(40, true, gap));
}
await browser.close();
