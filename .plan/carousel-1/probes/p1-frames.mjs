// The frames that an engine paints during a scroll, with the main thread idle and
// busy for 200ms of each 250ms: node p1-frames.mjs <engine> [origin].
//
// A painted frame is right when each item's width fits its place. The items are
// told apart by the hue of their sky, on one row of pixels. A frame that the
// compositor scrolls ahead of the main thread moves the items as one piece, and
// then an item's end isn't where its start says.
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const playwright = createRequire(
  new URL('../../../package.json', import.meta.url),
)('playwright');
const [engine = 'chromium', origin = 'http://127.0.0.1:6007'] =
  process.argv.slice(2);
const size = { width: 600, height: 400 };
const directory = await mkdtemp(join(tmpdir(), 'p1-frames-'));
const browser = await playwright[engine].launch();
console.log('== ' + engine + ' ' + browser.version());
// Chromium decodes what each engine recorded.
const reader = await (
  engine === 'chromium' ? browser : await playwright.chromium.launch()
).newPage();

// Runs in the reader: the segments of one row, as [hue, start, end].
const analyse = async ({ sources, video, row }) => {
  const canvas = new OffscreenCanvas(600, 400);
  const context = canvas.getContext('2d', { willReadFrequently: true });
  const frames = [];
  const take = (image) => {
    context.drawImage(image, 0, 0, 600, 400);
    const { data } = context.getImageData(0, row, 600, 1);
    const segments = [];
    let open = null;
    for (let x = 0; x < 600; x++) {
      const [r, g, b] = data.subarray(x * 4, x * 4 + 3);
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      if (max - min > 40) {
        const d = max - min;
        const h =
          max === r
            ? ((g - b) / d + 6) % 6
            : max === g
              ? (b - r) / d + 2
              : (r - g) / d + 4;
        open ??= { start: x, hues: [] };
        open.hues.push(h * 60);
      } else if (open) {
        const hues = open.hues.toSorted((a, b) => a - b);
        segments.push([hues[hues.length >> 1], open.start, x]);
        open = null;
      }
    }
    frames.push(segments);
  };
  if (video) {
    const element = document.createElement('video');
    element.src = video;
    element.muted = true;
    await new Promise((r) => (element.onloadeddata = r));
    // A recording has no duration until it is sought past its end.
    element.currentTime = 1e6;
    await new Promise((r) => (element.onseeked = r));
    const { duration } = element;
    for (let t = 0; t < duration; t += 0.04) {
      element.currentTime = t;
      await new Promise((r) => (element.onseeked = r));
      take(element);
    }
  } else {
    for (const source of sources) {
      const image = new Image();
      image.src = source;
      await image.decode();
      take(image);
    }
  }
  return frames;
};

const inputs = engine === 'chromium' ? ['wheel', 'touch'] : ['wheel'];

for (const [drawing, input] of ['width', 'mask'].flatMap((d) =>
  inputs.map((i) => [d, i]),
)) {
  for (const busy of [false, true]) {
    const context = await browser.newContext({
      viewport: size,
      hasTouch: input === 'touch',
      ...(engine === 'chromium'
        ? {}
        : { recordVideo: { dir: directory, size } }),
    });
    const page = await context.newPage();
    await page.goto(
      `${origin}/iframe.html?id=carousel-prototype-p1--playground&viewMode=story&args=drawing:${drawing}`,
    );
    await page.waitForSelector('mx-carousel');
    await page.waitForTimeout(800);
    const box = await page.evaluate(() => {
      const c = document.querySelector('mx-carousel');
      c.style.scrollSnapType = 'none';
      const { x, y } = c.getBoundingClientRect();
      return { x, y };
    });
    await page.mouse.move(box.x + 200, box.y + 100);
    if (busy) {
      await page.evaluate(() => {
        setInterval(() => {
          const end = performance.now() + 200;
          while (performance.now() < end);
        }, 250);
      });
    }
    let sources = [];
    if (engine === 'chromium') {
      const cdp = await context.newCDPSession(page);
      cdp.on('Page.screencastFrame', ({ data, sessionId }) => {
        sources.push('data:image/png;base64,' + data);
        void cdp.send('Page.screencastFrameAck', { sessionId });
      });
      await cdp.send('Page.startScreencast', {
        format: 'png',
        everyNthFrame: 1,
      });
      const y = box.y + 100;
      if (input === 'touch') {
        const touch = (type, x) =>
          cdp.send('Input.dispatchTouchEvent', {
            type,
            touchPoints: x === undefined ? [] : [{ x, y }],
          });
        await touch('touchStart', box.x + 390);
        for (let x = box.x + 390; x > box.x + 10; x -= 8) {
          await touch('touchMove', x);
          await new Promise((r) => setTimeout(r, 16));
        }
        await touch('touchEnd');
      } else {
        await cdp.send('Input.synthesizeScrollGesture', {
          x: box.x + 390,
          y,
          xDistance: -900,
          speed: 500,
          gestureSourceType: 'mouse',
          preventFling: true,
        });
      }
      await cdp.send('Page.stopScreencast');
    } else {
      for (let i = 0; i < 90; i++) {
        await page.mouse.wheel(10, 0);
        await new Promise((r) => setTimeout(r, 16));
      }
    }
    await page.waitForTimeout(500);
    const position = await page.evaluate(
      () => document.querySelector('mx-carousel').scrollLeft,
    );
    const video = page.video();
    await context.close();
    const file = video && (await video.path());
    const frames = await reader.evaluate(analyse, {
      sources,
      video:
        file &&
        'data:video/webm;base64,' + (await readFile(file)).toString('base64'),
      // Below the corners' curve, and above the sun.
      row: Math.round(box.y + 8 + 33),
    });

    // The room starts 16 after the carousel's edge. Between two stops, the item
    // that becomes large goes from 194+122 to 0+186, the next from 324+56 to
    // 194+122.
    const origin0 = box.x + 16;
    const errors = [];
    const gaps = [];
    let moving = 0;
    // How often a visible end moves against the scroll from one frame to the
    // next, which it never does in a right sequence: the shaking.
    let reversals = 0;
    let greatestReversal = 0;
    let ends = new Map();
    const series = [];
    let previous = '';
    for (const segments of frames) {
      const key = JSON.stringify(segments);
      if (key === previous) continue;
      previous = key;
      moving++;
      let worst = 0;
      for (const [, a, b] of segments) {
        const start = a - origin0;
        const end = b - origin0;
        // Cut at an edge, so its place isn't known.
        if (start < 2 || end > 378) continue;
        const expected =
          start <= 194
            ? 186 + (start / 194) * 130
            : 316 + ((start - 194) / 130) * 64;
        worst = Math.max(worst, Math.abs(end - expected));
      }
      const next = new Map();
      for (const [hue, a, b] of segments) {
        const start = a - origin0;
        const end = b - origin0;
        if (start < 2 || end > 378) continue;
        const id = Math.round((hue % 360) / 47);
        next.set(id, end);
        const back = end - (ends.get(id) ?? end);
        if (back > 1) {
          reversals++;
          greatestReversal = Math.max(greatestReversal, back);
        }
      }
      ends = next;
      series.push(worst.toFixed(0));
      errors.push(worst);
      for (let i = 1; i < segments.length; i++)
        gaps.push(segments[i][1] - segments[i - 1][2]);
    }
    const sorted = errors.toSorted((a, b) => a - b);
    console.log(
      `${drawing}, ${input}, main thread ${busy ? 'busy' : 'idle'}: scrolled ${position.toFixed(0)}px, ${moving} different frames, ` +
        `items off their place by more than 3px in ${errors.filter((e) => e > 3).length}, median ${sorted[sorted.length >> 1]?.toFixed(1)}px, ` +
        `greatest ${sorted.at(-1)?.toFixed(1)}px; ends that move back ${reversals}, by up to ${greatestReversal}px; gaps ${Math.min(...gaps)} to ${Math.max(...gaps)}px`,
    );
    if (process.env.P1_SHOW) console.log(series.join(' '));
  }
}
await reader.context().browser().close();
await browser.close();
await rm(directory, { recursive: true });
