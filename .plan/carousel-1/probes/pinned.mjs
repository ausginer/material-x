// Compares the two drawings of pinned.js: node pinned.mjs <engine>.
//
// The frames that the engine paints during a wheel scroll, read as p1-frames.mjs
// reads them, and then the geometry, the snapping and the reach of the pinned
// drawing.
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire, stripTypeScriptTypes } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = new URL('../../../', import.meta.url);
const playwright = createRequire(new URL('package.json', root))('playwright');
const engine = process.argv[2] ?? 'chromium';
const size = { width: 600, height: 400 };

const server = createServer(async ({ url }, response) => {
  if (url === '/') {
    response.setHeader('content-type', 'text/html');
    response.end(
      '<!doctype html><script type="module" src="/.plan/carousel-1/probes/pinned.js"></script>',
    );
    return;
  }
  const text = await readFile(new URL('.' + url, root), 'utf8').catch(
    () => null,
  );
  response.statusCode = text === null ? 404 : 200;
  response.setHeader('content-type', 'text/javascript');
  response.end(text && url.endsWith('.ts') ? stripTypeScriptTypes(text) : text);
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const origin = 'http://127.0.0.1:' + server.address().port;

const directory = await mkdtemp(join(tmpdir(), 'pinned-'));
const browser = await playwright[engine].launch();
console.log('== ' + engine + ' ' + browser.version());
const reader = await (
  engine === 'chromium' ? browser : await playwright.chromium.launch()
).newPage();

const analyse = async ({ sources, video, row }) => {
  const context = new OffscreenCanvas(600, 400).getContext('2d', {
    willReadFrequently: true,
  });
  const frames = [];
  const take = (image) => {
    context.drawImage(image, 0, 0, 600, 400);
    const { data } = context.getImageData(0, row, 600, 1);
    const segments = [];
    let open = null;
    for (let x = 0; x < 600; x++) {
      const [r, g, b] = data.subarray(x * 4, x * 4 + 3);
      const max = Math.max(r, g, b);
      const d = max - Math.min(r, g, b);
      if (d > 40) {
        const h =
          max === r
            ? ((g - b) / d + 6) % 6
            : max === g
              ? (b - r) / d + 2
              : (r - g) / d + 4;
        open ??= { start: x, hues: [] };
        open.hues.push(h * 60);
      } else if (open) {
        segments.push([
          open.hues.toSorted((a, b) => a - b)[open.hues.length >> 1],
          open.start,
          x,
        ]);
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

const open = async (options) => {
  const context = await browser.newContext({ viewport: size, ...options });
  const page = await context.newPage();
  await page.goto(origin);
  await page.waitForFunction(() => window.ready);
  return { context, page };
};

const runs = +(process.env.RUNS ?? 2);
for (const drawing of ['cell', 'pinned']) {
  for (const busy of [false, true]) {
    for (let run = 0; run < runs; run++) {
      const { context, page } = await open(
        engine === 'chromium' ? {} : { recordVideo: { dir: directory, size } },
      );
      const box = await page.evaluate((d) => {
        const carousel = window.make(d);
        carousel.style.scrollSnapType = 'none';
        const { x, y } = carousel.getBoundingClientRect();
        return { x, y };
      }, drawing);
      await page.waitForTimeout(500);
      await page.mouse.move(box.x + 200, box.y + 100);
      if (busy) {
        await page.evaluate(() => {
          setInterval(() => {
            const end = performance.now() + 200;
            while (performance.now() < end);
          }, 250);
        });
      }
      const sources = [];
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
        await cdp.send('Input.synthesizeScrollGesture', {
          x: box.x + 390,
          y: box.y + 100,
          xDistance: -900,
          speed: 500,
          gestureSourceType: 'mouse',
          preventFling: true,
        });
        await cdp.send('Page.stopScreencast');
      } else {
        for (let i = 0; i < 90; i++) {
          await page.mouse.wheel(10, 0);
          await new Promise((r) => setTimeout(r, 16));
        }
      }
      await page.waitForTimeout(500);
      const position = await page.evaluate(
        () => document.querySelector('p-carousel').scrollLeft,
      );
      const video = page.video();
      await context.close();
      const file = video && (await video.path());
      const frames = await reader.evaluate(analyse, {
        sources,
        video:
          file &&
          'data:video/webm;base64,' + (await readFile(file)).toString('base64'),
        row: Math.round(box.y + 8 + 60),
      });
      const zero = box.x + 16;
      const errors = [];
      const gaps = [];
      let back = 0;
      let greatestBack = 0;
      let step = 0;
      let ends = new Map();
      let previous = '';
      for (const segments of frames) {
        const key = JSON.stringify(segments);
        if (key === previous) continue;
        previous = key;
        let worst = 0;
        const next = new Map();
        for (const [hue, a, b] of segments) {
          const start = a - zero;
          const end = b - zero;
          if (start < 2 || end > 378) continue;
          const expected =
            start <= 194
              ? 186 + (start / 194) * 130
              : 316 + ((start - 194) / 130) * 64;
          worst = Math.max(worst, Math.abs(end - expected));
          const id = Math.round((hue % 360) / 47);
          next.set(id, end);
          const change = end - (ends.get(id) ?? end);
          if (change > 1) {
            back++;
            greatestBack = Math.max(greatestBack, change);
          }
          step = Math.max(step, -change);
        }
        ends = next;
        errors.push(worst);
        for (let i = 1; i < segments.length; i++)
          gaps.push(segments[i][1] - segments[i - 1][2]);
      }
      errors.sort((a, b) => a - b);
      console.log(
        drawing +
          ', wheel, main thread ' +
          (busy ? 'busy' : 'idle') +
          ': scrolled ' +
          position.toFixed(0) +
          'px, ' +
          errors.length +
          ' different frames, off by more than 3px in ' +
          errors.filter((e) => e > 3).length +
          ', median ' +
          errors[errors.length >> 1]?.toFixed(1) +
          'px, greatest ' +
          errors.at(-1)?.toFixed(1) +
          'px; ends that move back ' +
          back +
          ', by up to ' +
          greatestBack +
          'px; greatest step of an end ' +
          step +
          'px; gaps ' +
          Math.min(...gaps) +
          ' to ' +
          Math.max(...gaps) +
          'px',
      );
    }
  }
}

const { context, page } = await open({});
page.on('pageerror', (error) => console.log('page error: ' + error));
const readings = await page.evaluate(async () => {
  const frame = () =>
    new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const settle = async (element) => {
    let last;
    let still = 0;
    while (still < 12) {
      await frame();
      still = last === element.scrollLeft ? still + 1 : 0;
      last = element.scrollLeft;
    }
  };
  const boxes = (carousel) => {
    const { left, right } = carousel.getBoundingClientRect();
    const rtl = document.body.dir === 'rtl';
    return [...carousel.children].map(({ box }) => {
      const b = box.getBoundingClientRect();
      return {
        start: rtl ? right - 16 - b.right : b.left - left - 16,
        width: b.width,
      };
    });
  };
  const at = (carousel) => Math.abs(carousel.scrollLeft) / carousel.pitch;
  const shown = (carousel) =>
    boxes(carousel)
      .flatMap(({ start, width }, i) =>
        start > -8 && start + width < carousel.clientWidth - 24
          ? [i + ':' + width.toFixed(0)]
          : [],
      )
      .join(' ');
  const out = [];

  for (const options of [
    {},
    { dir: 'rtl' },
    { layout: 'hero', max: 560 },
    { layout: 'center-aligned-hero', max: 560 },
    { width: 1000 },
    { count: 100 },
  ]) {
    const carousel = window.make('pinned', options);
    await frame();
    const sign = options.dir === 'rtl' ? -1 : 1;
    const name = JSON.stringify(options);
    const start = at(carousel).toFixed(2);
    let greatest = 0;
    carousel.style.scrollSnapType = 'none';
    const stops = Math.min(carousel.last, 12);
    for (let q = 0; q <= stops * 4; q++) {
      carousel.scrollTo({
        left: sign * (q / 4) * carousel.pitch,
        behavior: 'instant',
      });
      await frame();
      const p = Math.min(at(carousel), carousel.last);
      const j = Math.min(Math.floor(p), carousel.last - 1);
      boxes(carousel).forEach(({ start: s, width: w }, i) => {
        // The items that are shown, and the parts of those that enter or leave.
        if (s + w < 1 || s > carousel.clientWidth - 33) return;
        const a = carousel.stops[j][i];
        const b = carousel.stops[j + 1][i];
        greatest = Math.max(
          greatest,
          Math.abs(s - (a.start + (b.start - a.start) * (p - j))),
          Math.abs(w - (a.width + (b.width - a.width) * (p - j))),
        );
      });
    }
    carousel.style.scrollSnapType = '';
    const rests = [];
    for (const target of [0.6, 3.3, carousel.last - 0.2]) {
      carousel.scrollTo({
        left: sign * target * carousel.pitch,
        behavior: 'instant',
      });
      await settle(carousel);
      rests.push(at(carousel).toFixed(2));
    }
    out.push(
      'pinned ' +
        name +
        ': starts @' +
        start +
        ', greatest error at a quarter ' +
        greatest.toFixed(2) +
        'px, rests ' +
        rests.join(' ') +
        ', end [' +
        shown(carousel) +
        ']',
    );
  }

  let carousel = window.make('pinned');
  await frame();
  carousel.children[4].scrollIntoView({ inline: 'start', block: 'nearest' });
  await settle(carousel);
  out.push(
    'scrollIntoView, inline start, the fifth: @' +
      at(carousel).toFixed(2) +
      ' [' +
      shown(carousel) +
      ']',
  );
  carousel.scrollTo({ left: 0, behavior: 'instant' });
  await settle(carousel);
  carousel.children[6].scrollIntoView({ inline: 'nearest', block: 'nearest' });
  await settle(carousel);
  out.push(
    'scrollIntoView, inline nearest, the seventh: @' +
      at(carousel).toFixed(2) +
      ' [' +
      shown(carousel) +
      ']',
  );
  for (const drawing of ['cell', 'pinned']) {
    for (const [from, index] of [
      [0, 3],
      [0, 6],
      [9, 5],
      [9, 2],
    ]) {
      carousel = window.make(drawing);
      await frame();
      carousel.scrollTo({ left: from * carousel.pitch, behavior: 'instant' });
      await settle(carousel);
      carousel.children[index].box.focus();
      await settle(carousel);
      out.push(
        drawing +
          ', focus() alone from @' +
          from +
          ', item ' +
          index +
          ': @' +
          at(carousel).toFixed(2) +
          ' [' +
          shown(carousel) +
          ']',
      );
    }
  }

  let wrong = 0;
  for (let stop = 0; stop <= carousel.last; stop++) {
    carousel.scrollTo({ left: stop * carousel.pitch, behavior: 'instant' });
    await frame();
    const { left, top } = carousel.getBoundingClientRect();
    boxes(carousel).forEach(({ start, width }, i) => {
      if (start < 0 || start + width > 381) return;
      if (
        document.elementFromPoint(left + 16 + start + width / 2, top + 100) !==
        carousel.children[i]
      )
        wrong++;
    });
  }
  out.push('hits that go to another item: ' + wrong);

  carousel.scrollTo({ left: 3 * carousel.pitch, behavior: 'instant' });
  await settle(carousel);
  for (const width of [600, 1000, 412]) {
    carousel.style.width = width + 'px';
    await settle(carousel);
    out.push(
      'resize to ' +
        width +
        ' from the fourth: @' +
        at(carousel).toFixed(2) +
        ' [' +
        shown(carousel) +
        ']',
    );
  }
  carousel.children[0].remove();
  carousel.run();
  await settle(carousel);
  out.push(
    'the first item removed: @' +
      at(carousel).toFixed(2) +
      ' [' +
      shown(carousel) +
      ']',
  );
  return out;
});
console.log(readings.join('\n'));
if (engine === 'chromium') {
  const cdp = await context.newCDPSession(page);
  await cdp.send('Performance.enable');
  const metrics = async () =>
    Object.fromEntries(
      (await cdp.send('Performance.getMetrics')).metrics.map((m) => [
        m.name,
        m.value,
      ]),
    );
  for (const count of [10, 100]) {
    for (const drawing of ['cell', 'pinned', 'cell', 'pinned']) {
      await page.evaluate(
        async ([d, n]) => {
          window.make(d, { count: n }).style.scrollSnapType = 'none';
          await new Promise((r) => setTimeout(r, 300));
        },
        [drawing, count],
      );
      const before = await metrics();
      await page.evaluate(async () => {
        const carousel = document.querySelector('p-carousel');
        for (let i = 0; i < 200; i++) {
          carousel.scrollLeft += 5;
          await new Promise((r) => requestAnimationFrame(r));
        }
      });
      const after = await metrics();
      const ms = (name) =>
        (((after[name] - before[name]) * 1000) / 200).toFixed(2);
      console.log(
        'cost, ' +
          drawing +
          ', ' +
          count +
          ' items, a frame: layout ' +
          ms('LayoutDuration') +
          'ms, style ' +
          ms('RecalcStyleDuration') +
          'ms, task ' +
          ms('TaskDuration') +
          'ms',
      );
    }
  }
}
await page.evaluate(() => void window.make('pinned'));
await page.emulateMedia({ reducedMotion: 'reduce' });
console.log(
  await page.evaluate(async () => {
    const frame = () =>
      new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const carousel = document.querySelector('p-carousel');
    await frame();
    await frame();
    carousel.style.scrollSnapType = 'none';
    const range = carousel.scrollWidth - carousel.clientWidth;
    let greatest = 0;
    for (let i = 0; i <= 20; i++) {
      carousel.scrollTo({ left: (range * i) / 20, behavior: 'instant' });
      await frame();
      for (const item of carousel.children) {
        const a = item.getBoundingClientRect();
        const b = item.box.getBoundingClientRect();
        greatest = Math.max(
          greatest,
          Math.abs(a.left - b.left),
          Math.abs(a.width - b.width),
        );
      }
    }
    const { left, right } = carousel.getBoundingClientRect();
    const last = carousel.lastElementChild.box.getBoundingClientRect();
    return (
      'reduced motion: a box is off its cell by up to ' +
      greatest.toFixed(2) +
      'px over the scroll, and at the end the last item ends ' +
      (right - last.right).toFixed(1) +
      'px before the edge'
    );
  }),
);
await context.close();
await reader
  .context()
  .browser()
  .close()
  .catch(() => {});
await browser.close().catch(() => {});
server.close();
await rm(directory, { recursive: true });
