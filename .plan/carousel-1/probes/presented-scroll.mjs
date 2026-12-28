// The frames of a scroll that Firefox presents, with a window, read from Xvfb's
// framebuffer: node presented-scroll.mjs <P2|P3,...> [padding]. The judgement is
// p1-frames.mjs's, and a frame that misses an item or a part of one counts too. With
// `padding` the pointer is over no item. BURST=1 sends the wheel without waiting for
// the page, so that the browser can scroll ahead of a busy main thread. It needs
// Xvfb, and P3's Storybook on port 6012, with P2's stories in it as for p2.mjs.
import { spawn } from 'node:child_process';
import { mkdtempSync, openSync, readSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import {
  Worker,
  isMainThread,
  workerData,
  parentPort,
} from 'node:worker_threads';
if (!isMainThread) {
  const { file, offset, stride, x, y, stop } = workerData;
  const fd = openSync(file, 'r');
  const flag = new Int32Array(stop);
  const W = 460;
  let row = Buffer.alloc(W * 4),
    before = Buffer.alloc(W * 4),
    taken = Buffer.alloc(W * 4);
  const frames = [];
  let samples = 0;
  while (!Atomics.load(flag, 0)) {
    readSync(fd, row, 0, W * 4, offset + y * stride + x * 4);
    samples++;
    // A row that two reads agree on, so none is read while it is being written.
    if (row.equals(before) && !row.equals(taken)) {
      row.copy(taken);
      frames.push([performance.now(), Buffer.from(row)]);
    }
    [row, before] = [before, row];
    Atomics.wait(flag, 0, 0, 0.3);
  }
  parentPort.postMessage({ samples, frames });
} else {
  const playwright = createRequire(
    new URL('../../../package.json', import.meta.url),
  )('playwright');
  const [list, pointer] = process.argv.slice(2);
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
  console.log(
    '== firefox ' +
      browser.version() +
      ', a window on Xvfb' +
      (pointer ? ', the pointer over ' + pointer : ''),
  );
  const head = Buffer.alloc(100);
  readSync(openSync(file, 'r'), head, 0, 100, 0);
  const stride = head.readUInt32BE(48),
    offset = head.readUInt32BE(0) + head.readUInt32BE(76) * 12;
  const total = {};
  for (const drawing of list.split(','))
    for (const busy of [false, true]) {
      const context = await browser.newContext({
        viewport: { width: 600, height: 400 },
      });
      const page = await context.newPage();
      await page.goto(
        'http://127.0.0.1:6012/iframe.html?id=carousel-prototype-' +
          drawing.toLowerCase() +
          '--playground&viewMode=story',
      );
      await page.waitForSelector('mx-carousel');
      await page.waitForTimeout(1000);
      const g = await page.evaluate(() => {
        const c = document.querySelector('mx-carousel');
        c.style.scrollSnapType = 'none';
        const { x, y } = c.getBoundingClientRect();
        return { x, y, sx: window.mozInnerScreenX, sy: window.mozInnerScreenY };
      });
      await page.mouse.move(g.x + 200, g.y + (pointer === 'padding' ? 4 : 100));
      await page.waitForTimeout(200);
      if (busy)
        await page.evaluate(() => {
          setInterval(() => {
            const end = performance.now() + 200;
            while (performance.now() < end);
          }, 250);
        });
      const stop = new SharedArrayBuffer(4);
      const worker = new Worker(new URL(import.meta.url), {
        workerData: {
          file,
          offset,
          stride,
          x: Math.round(g.sx + g.x),
          y: Math.round(g.sy + g.y + 41),
          stop,
        },
      });
      const done = new Promise((r, j) => {
        worker.once('message', r);
        worker.once('error', j);
      });
      for (let i = 0; i < 90; i++) {
        const sent = page.mouse.wheel(10, 0);
        if (!process.env.BURST) await sent;
        await new Promise((r) => setTimeout(r, 16));
      }
      await page.waitForTimeout(process.env.BURST ? 2500 : 500);
      const position = await page.evaluate(
        () => document.querySelector('mx-carousel').scrollLeft,
      );
      Atomics.store(new Int32Array(stop), 0, 1);
      const { samples, frames } = await done;
      let off = 0,
        greatest = 0,
        missing = 0,
        back = 0;
      const errors = [];
      let ends = new Map();
      for (const [, buffer] of frames) {
        const row = new Uint8Array(
          buffer.buffer ?? buffer,
          buffer.byteOffset ?? 0,
          buffer.length,
        );
        const segments = [];
        let open = null,
          colored = 0;
        for (let i = 0; i <= 460; i++) {
          const [b, gg, r] =
            i < 460 ? [row[i * 4], row[i * 4 + 1], row[i * 4 + 2]] : [0, 0, 0];
          const max = Math.max(r, gg, b),
            d = max - Math.min(r, gg, b);
          if (d > 40) {
            colored++;
            const h =
              max === r
                ? ((gg - b) / d + 6) % 6
                : max === gg
                  ? (b - r) / d + 2
                  : (r - gg) / d + 4;
            open ??= { start: i, hues: [] };
            open.hues.push(h * 60);
          } else if (open) {
            open.hues.sort((p, q) => p - q);
            segments.push([
              open.hues[open.hues.length >> 1],
              open.start - 16,
              i - 16,
            ]);
            open = null;
          }
        }
        // The room of 380 less at most three gaps of 8, and a corner's pixels.
        if (colored < 335) missing++;
        let worst = 0;
        const next = new Map();
        for (const [hue, start, end] of segments) {
          if (start < 2 || end > 378) continue;
          const expected =
            start <= 194
              ? 186 + (start / 194) * 130
              : 316 + ((start - 194) / 130) * 64;
          worst = Math.max(worst, Math.abs(end - expected));
          const id = Math.round((hue % 360) / 47);
          next.set(id, end);
          if (end - (ends.get(id) ?? end) > 1) back++;
        }
        ends = next;
        errors.push(worst);
        if (worst > 3) off++;
        greatest = Math.max(greatest, worst);
      }
      errors.sort((a, b) => a - b);
      console.log(
        drawing +
          ', main thread ' +
          (busy ? 'busy' : 'idle') +
          ': scrolled ' +
          position +
          'px, ' +
          samples +
          ' samples, ' +
          frames.length +
          ' different rows, off by more than 3px in ' +
          off +
          ', median ' +
          errors[errors.length >> 1]?.toFixed(1) +
          ', greatest ' +
          greatest.toFixed(1) +
          'px; ends that move back ' +
          back +
          '; an item or a part missing in ' +
          missing,
      );
      const s = (total[drawing] ??= [0, 0, 0, 0]);
      s[0] += frames.length;
      s[1] += off;
      s[2] += back;
      s[3] += missing;
      await context.close();
    }
  console.log(
    Object.entries(total)
      .map(
        ([d, s]) =>
          d +
          ': ' +
          s[1] +
          ' of ' +
          s[0] +
          ' off, ' +
          s[2] +
          ' ends back, ' +
          s[3] +
          ' missing',
      )
      .join('\n'),
  );
  await browser.close();
  x.kill();
  rmSync(dir, { recursive: true });
}
