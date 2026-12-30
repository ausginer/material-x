// The frames that an engine paints during a scroll, with the main thread idle and
// busy for 200ms of each 250ms: node p1-frames.mjs <engine> [origin]. It reads P2's
// drawing and P1's, in the stories of prototype P2.
//
// A painted frame is right when each item's width fits its place. The items are
// told apart by the hue of their sky, on one row of pixels. A frame that the
// compositor scrolls ahead of the main thread moves the items as one piece, and
// then an item's end isn't where its start says. P1_KEEP names a directory for the
// frames with a gap or an error over 12px, and P1_DRAWINGS the drawings, such as
// `P2,P2`. With P1_POINTER=padding, the wheel is over no item, and with
// P1_POINTER=moving, the pointer goes from item to item and nothing scrolls.
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const playwright = createRequire(
  new URL('../../../package.json', import.meta.url),
)('playwright');
const [engine = 'chromium', origin = 'http://127.0.0.1:6010'] =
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
const analyse = async ({ sources, video, row, keep, zero }) => {
  const canvas = new OffscreenCanvas(600, 400);
  const context = canvas.getContext('2d', { willReadFrequently: true });
  const frames = [];
  const kept = [];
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
    // Kept as an image: a gap that is no gap between two neighbours, or an item
    // that is far off its place.
    const odd = segments.some(([, a, b], i) => {
      const start = a - zero;
      const end = b - zero;
      const expected =
        start <= 194
          ? 186 + (start / 194) * 130
          : 316 + ((start - 194) / 130) * 64;
      return (
        (i && a - segments[i - 1][2] > 12) ||
        (start >= 2 && end <= 378 && Math.abs(end - expected) > 12)
      );
    });
    if (keep && odd) {
      kept.push(
        canvas.convertToBlob().then(
          async (blob) =>
            await new Promise((resolve) => {
              const file = new FileReader();
              file.onload = () => resolve([frames.length, file.result]);
              file.readAsDataURL(blob);
            }),
        ),
      );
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
  return { frames, kept: await Promise.all(kept) };
};

const inputs = engine === 'chromium' ? ['wheel', 'touch'] : ['wheel'];

for (const [drawing, input] of (
  process.env.P1_DRAWINGS?.split(',') ?? ['P2', 'P1']
).flatMap((d) => inputs.map((i) => [d, i]))) {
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
      `${origin}/iframe.html?id=carousel-prototype-p2--playground&viewMode=story&args=drawing:${drawing}`,
    );
    await page.waitForSelector('mx-carousel');
    await page.waitForTimeout(800);
    const box = await page.evaluate(() => {
      const c = document.querySelector('mx-carousel');
      c.style.scrollSnapType = 'none';
      const { x, y } = c.getBoundingClientRect();
      return { x, y };
    });
    // In the block padding, no item is hovered.
    await page.mouse.move(
      box.x + 200,
      box.y + (process.env.P1_POINTER === 'padding' ? 4 : 100),
    );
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
        // Without a scroll: the pointer goes between the first two items.
        if (process.env.P1_POINTER === 'moving')
          await page.mouse.move(box.x + (i % 20 < 10 ? 100 : 260), box.y + 100);
        else await page.mouse.wheel(10, 0);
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
    const { frames, kept } = await reader.evaluate(analyse, {
      keep: !!process.env.P1_KEEP,
      zero: box.x + 16,
      sources,
      video:
        file &&
        'data:video/webm;base64,' + (await readFile(file)).toString('base64'),
      // Below the corners' curve, and above the sun.
      row: Math.round(box.y + 8 + 33),
    });

    for (const [index, image] of kept)
      await writeFile(
        join(
          process.env.P1_KEEP,
          `${engine}-${drawing}-${busy ? 'busy' : 'idle'}-${Date.now()}-${index}.png`,
        ),
        Buffer.from(image.split(',')[1], 'base64'),
      );

    // The room starts 16 after the carousel's edge. Between two stops, the item
    // that becomes large goes from 194+122 to 0+186, the next from 324+56 to
    // 194+122.
    const origin0 = box.x + 16;
    const errors = [];
    const gaps = [];
    let wide = 0;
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
      let widest = 0;
      for (let i = 1; i < segments.length; i++) {
        const gap = segments[i][1] - segments[i - 1][2];
        gaps.push(gap);
        widest = Math.max(widest, gap);
      }
      if (widest > 12) wide++;
    }
    const sorted = errors.toSorted((a, b) => a - b);
    console.log(
      `${drawing}, ${input}, main thread ${busy ? 'busy' : 'idle'}: scrolled ${position.toFixed(0)}px, ${moving} different frames, ` +
        `items off their place by more than 3px in ${errors.filter((e) => e > 3).length}, gaps over 12px in ${wide}, median ${sorted[sorted.length >> 1]?.toFixed(1)}px, ` +
        `greatest ${sorted.at(-1)?.toFixed(1)}px; ends that move back ${reversals}, by up to ${greatestReversal}px; gaps ${Math.min(...gaps)} to ${Math.max(...gaps)}px`,
    );
    if (process.env.P1_SHOW) console.log(series.join(' '));
  }
}
await reader.context().browser().close();
await browser.close();
await rm(directory, { recursive: true });
