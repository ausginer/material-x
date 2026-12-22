// Is an item blank in what Firefox presents, with a window? It reads five points of
// Xvfb's framebuffer about 2600 times a second while the pointer goes from item to
// item: node presented-hover.mjs <base|p2|basehide,...> [changes]. `basehide` is the
// positive control, whose page hides the first item for one frame at every tenth
// hover. It needs Xvfb, and P3's Storybook on port 6012, with P2's
// stories in it as for p2.mjs.
import { spawn } from 'node:child_process';
import { mkdtempSync, openSync, readSync, rmSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import {
  Worker,
  isMainThread,
  workerData,
  parentPort,
} from 'node:worker_threads';
if (!isMainThread) {
  const { file, offset, stride, points, stop } = workerData;
  const fd = openSync(file, 'r');
  const flag = new Int32Array(stop);
  const px = Buffer.alloc(4);
  let samples = 0,
    white = 0;
  const episodes = [];
  let open = null;
  const start = performance.now();
  while (!Atomics.load(flag, 0)) {
    let state = '';
    for (const [x, y] of points) {
      readSync(fd, px, 0, 4, offset + y * stride + x * 4);
      state += px[0] > 240 && px[1] > 240 && px[2] > 240 ? '0' : '1';
    }
    const now = performance.now();
    samples++;
    if (state.includes('0')) {
      white++;
      open ??= { state, t: now };
    } else if (open) {
      episodes.push([open.state, +(now - open.t).toFixed(1)]);
      open = null;
    }
    Atomics.wait(flag, 0, 0, 0.3);
  }
  parentPort.postMessage({
    samples,
    white,
    episodes,
    ms: performance.now() - start,
  });
} else {
  const playwright = createRequire(
    new URL('../../../package.json', import.meta.url),
  )('playwright');
  const [list, changes = '100'] = process.argv.slice(2);
  const dir = mkdtempSync('/tmp/xfb-');
  const x = spawn(
    'Xvfb',
    [':77', '-screen', '0', '900x800x24', '-fbdir', dir, '-nolisten', 'tcp'],
    { stdio: 'ignore' },
  );
  await new Promise((r) => setTimeout(r, 1500));
  const file = dir + '/Xvfb_screen0';
  const browser = await playwright.firefox.launch({
    headless: false,
    env: { ...process.env, DISPLAY: ':77', MOZ_ENABLE_WAYLAND: '0' },
  });
  console.log('== firefox ' + browser.version() + ', a window on Xvfb');
  const fd = openSync(file, 'r');
  const head = Buffer.alloc(100);
  readSync(fd, head, 0, 100, 0);
  const headerSize = head.readUInt32BE(0),
    stride = head.readUInt32BE(48),
    ncolors = head.readUInt32BE(76),
    bpp = head.readUInt32BE(44);
  const offset = headerSize + ncolors * 12;
  console.log('framebuffer', {
    headerSize,
    stride,
    ncolors,
    bpp,
    size: statSync(file).size,
  });
  for (const variant of list.split(',')) {
    const page = await (
      await browser.newContext({ viewport: { width: 600, height: 400 } })
    ).newPage();
    await page.goto(
      'http://127.0.0.1:6012/iframe.html?id=carousel-prototype-' +
        (variant.startsWith('p2') ? 'p2' : 'p3') +
        '--playground&viewMode=story',
    );
    await page.waitForSelector('mx-carousel');
    await page.waitForTimeout(1200);
    const g = await page.evaluate(() => {
      const { x, y } = document
        .querySelector('mx-carousel')
        .getBoundingClientRect();
      return { x, y, sx: window.mozInnerScreenX, sy: window.mozInnerScreenY };
    });
    const at = (dx, dy) => [
      Math.round(g.sx + g.x + dx),
      Math.round(g.sy + g.y + dy),
    ];
    const points = [
      at(100, 190),
      at(260, 190),
      at(365, 190),
      at(40, 190),
      at(320, 190),
    ];
    if (variant.endsWith('hide'))
      await page.evaluate(() => {
        // the positive control: one frame without the first item, every 10th hover
        let n = 0;
        document
          .querySelector('mx-carousel')
          .children[0].addEventListener(
            'pointerenter',
            ({ currentTarget: item }) => {
              if (++n % 10) return;
              requestAnimationFrame(() => {
                item.style.opacity = '0';
                requestAnimationFrame(() => (item.style.opacity = ''));
              });
            },
          );
      });
    const stop = new SharedArrayBuffer(4);
    const worker = new Worker(new URL(import.meta.url), {
      workerData: { file, offset, stride, points, stop },
    });
    const done = new Promise((r, j) => {
      worker.once('message', r);
      worker.once('error', j);
    });
    for (let i = 0; i < +changes; i++) {
      await page.mouse.move(g.x + (i % 2 ? 260 : 100), g.y + 100);
      await new Promise((r) => setTimeout(r, 160));
    }
    Atomics.store(new Int32Array(stop), 0, 1);
    const r = await done;
    console.log(
      variant.padEnd(9),
      'changes',
      changes,
      'samples',
      r.samples,
      'per second',
      Math.round((r.samples / r.ms) * 1000),
      'white samples',
      r.white,
      'episodes',
      r.episodes.length,
      JSON.stringify(r.episodes.slice(0, 8)),
    );
    await page.context().close();
  }
  await browser.close();
  x.kill();
  rmSync(dir, { recursive: true });
}
