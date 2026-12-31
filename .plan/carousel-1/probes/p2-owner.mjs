// What the owner found in prototype P2, read in one engine:
// node p2-owner.mjs <chromium|firefox|webkit>. It needs P2's Storybook on port 6010.
// In Chromium and Firefox it reads what a window presents, from Xvfb's framebuffer,
// as presented-scroll.mjs does. WebKit is headless, and only its layout is read.
// SHOTS names a directory for images, and ONLY some
// of `strip busy rearranged`.
import { spawn } from 'node:child_process';
import { mkdtempSync, openSync, readSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import {
  Worker,
  isMainThread,
  parentPort,
  workerData,
} from 'node:worker_threads';

if (!isMainThread) {
  const { file, offset, stride, x, y, stop } = workerData;
  const fd = openSync(file, 'r');
  const flag = new Int32Array(stop);
  const size = 1000 * 4;
  let row = Buffer.alloc(size);
  let before = Buffer.alloc(size);
  const taken = Buffer.alloc(size);
  const frames = [];
  while (!Atomics.load(flag, 0)) {
    readSync(fd, row, 0, size, offset + y * stride + x * 4);
    if (row.equals(before) && !row.equals(taken)) {
      row.copy(taken);
      frames.push([performance.now(), new Uint8Array(row)]);
    }
    [row, before] = [before, row];
    Atomics.wait(flag, 0, 0, 0.3);
  }
  parentPort.postMessage(frames);
} else {
  const playwright = createRequire(
    new URL('../../../package.json', import.meta.url),
  )('playwright');
  const engine = process.argv[2];
  const windowed = engine !== 'webkit';
  const directory = mkdtempSync('/tmp/p2-owner-');
  let server;
  if (windowed) {
    server = spawn(
      'Xvfb',
      [
        ':77',
        '-screen',
        '0',
        '1200x900x24',
        '-fbdir',
        directory,
        '-nolisten',
        'tcp',
      ],
      { stdio: 'ignore' },
    );
    await new Promise((r) => setTimeout(r, 1500));
  }
  const browser = await playwright[engine].launch(
    windowed
      ? {
          headless: false,
          env: { ...process.env, DISPLAY: ':77', MOZ_ENABLE_WAYLAND: '0' },
        }
      : {},
  );
  console.log(
    '== ' +
      engine +
      ' ' +
      browser.version() +
      (windowed ? ', a window on Xvfb' : ', headless'),
  );
  const file = directory + '/Xvfb_screen0';
  let stride, offset, fd;
  if (windowed) {
    fd = openSync(file, 'r');
    const head = Buffer.alloc(100);
    readSync(fd, head, 0, 100, 0);
    stride = head.readUInt32BE(48);
    offset = head.readUInt32BE(0) + head.readUInt32BE(76) * 12;
  }

  const open = async (args, width = 700) => {
    const context = await browser.newContext({
      viewport: { width, height: 400 },
    });
    const page = await context.newPage();
    await page.goto(
      'http://127.0.0.1:6010/iframe.html?id=carousel-prototype-p2--playground&viewMode=story&args=' +
        args,
    );
    await page.waitForSelector('mx-carousel');
    await page.waitForTimeout(1000);
    await page.evaluate(() => {
      window.c = document.querySelector('mx-carousel');
      window.boxOf = (item) => item.shadowRoot.querySelector('.host');
      window.placeOf = (item) => {
        const o = c.getBoundingClientRect().x;
        const b = boxOf(item).getBoundingClientRect();
        return { start: b.x - o, end: b.right - o };
      };
    });
    const box = await page.evaluate(() => {
      const { x, y } = c.getBoundingClientRect();
      return { x, y };
    });
    let origin;
    if (windowed) {
      // The page's corner on the screen, by a mark that is drawn there.
      await page.evaluate(() => {
        const m = document.createElement('i');
        m.id = 'mark';
        m.style.cssText =
          'position:fixed;left:0;top:0;width:8px;height:8px;background:#f0f;z-index:9';
        document.body.append(m);
      });
      await page.waitForTimeout(400);
      const screen = Buffer.alloc(stride * 900);
      readSync(fd, screen, 0, screen.length, offset);
      find: for (let y = 0; y < 900; y++)
        for (let x = 0; x < 1200; x++) {
          const i = y * stride + x * 4;
          if (
            screen[i] === 255 &&
            screen[i + 1] === 0 &&
            screen[i + 2] === 255
          ) {
            origin = { x, y };
            break find;
          }
        }
      await page.evaluate(() => document.querySelector('#mark').remove());
      await page.waitForTimeout(200);
    }
    const record = () => {
      const stop = new SharedArrayBuffer(4);
      const worker = new Worker(new URL(import.meta.url), {
        workerData: {
          file,
          offset,
          stride,
          x: Math.round(origin.x + box.x),
          y: Math.round(origin.y + box.y + 41),
          stop,
        },
      });
      const done = new Promise((r, j) => {
        worker.once('message', r);
        worker.once('error', j);
      });
      return async () => {
        Atomics.store(new Int32Array(stop), 0, 1);
        return await done;
      };
    };
    return { context, page, box, record };
  };
  const segmentsOf = (row) => {
    const segments = [];
    let start = -1;
    for (let i = 0; i <= 640; i++) {
      const p = i < 640 ? row.subarray(i * 4, i * 4 + 3) : [0, 0, 0];
      const on = Math.max(...p) - Math.min(...p) > 40;
      if (on && start < 0) start = i;
      else if (!on && start >= 0) {
        segments.push([start, i]);
        start = -1;
      }
    }
    return segments;
  };

  const only = process.env.ONLY ?? 'strip busy rearranged';

  // 1. The strip beside a pressed item's picture, and with the picture at least as
  // wide as the box. The width is moved by script, which every engine draws.
  if (only.includes('strip'))
    for (const [name, css] of [
      ['as P2 is', ''],
      [
        'the picture at least as wide as the box',
        '.content{inline-size:max(var(--_content-width,100%),100%)!important;margin-inline-start:calc(max(var(--_content-width,100%),100%)/-2)!important}',
      ],
    ]) {
      const { context, page, box } = await open('drawing:P2');
      const line = await page.evaluate(async (css) => {
        for (const item of c.children) {
          const s = new CSSStyleSheet();
          s.replaceSync(css + ':host{transition:none!important}');
          item.shadowRoot.adoptedStyleSheets.push(s);
        }
        const out = [];
        for (const index of [0, 1]) {
          const item = c.children[index];
          for (const grow of [0, 4]) {
            item.style.setProperty('--_grow-start', grow + 'px');
            item.style.setProperty('--_grow-end', grow + 'px');
            await new Promise((r) =>
              requestAnimationFrame(() => requestAnimationFrame(r)),
            );
            const b = boxOf(item).getBoundingClientRect(),
              p = item.shadowRoot
                .querySelector('.content')
                .getBoundingClientRect();
            out.push(
              'item ' +
                (index + 1) +
                (grow ? ' pressed' : ' at rest') +
                ': box ' +
                b.width.toFixed(1) +
                ', picture ' +
                p.width.toFixed(1) +
                ', bare at the left ' +
                Math.max(0, p.x - b.x).toFixed(1) +
                ' and right ' +
                Math.max(0, b.right - p.right).toFixed(1),
            );
          }
        }
        return out.join('; ');
      }, css);
      console.log('strip, ' + name + ': ' + line);
      if (process.env.SHOTS)
        await page.screenshot({
          path: join(
            process.env.SHOTS,
            engine + '-strip-' + (css ? 'repaired' : 'p2') + '.png',
          ),
          clip: { x: box.x, y: box.y, width: 412, height: 221 },
        });
      await context.close();
    }

  // 4. A scroll with a busy page: 200ms of each 250ms, or 50ms of each 100ms.
  if (windowed && only.includes('busy'))
    for (const layout of ['multi-browse', 'uncontained', 'plain'])
      for (const [work, period] of [
        [0, 0],
        [50, 100],
        [200, 250],
      ]) {
        const { context, page, box, record } = await open(
          'drawing:P2;layout:' + (layout === 'plain' ? 'uncontained' : layout),
          600,
        );
        await page.evaluate((isPlain) => {
          c.style.scrollSnapType = 'none';
          if (!isPlain) return;
          // The control: the same pictures in a scroll container without a component.
          const plain = document.createElement('div');
          plain.style.cssText =
            'display:flex;gap:8px;height:221px;overflow:auto hidden;scrollbar-width:none;background:#fff';
          for (const image of c.querySelectorAll('img')) {
            image.style.cssText =
              'flex:none;width:186px;height:205px;margin:8px 0;object-fit:cover';
            plain.append(image);
          }
          c.replaceWith(plain);
          window.c = plain;
        }, layout === 'plain');
        await page.mouse.move(box.x + 200, box.y + 100);
        await page.waitForTimeout(200);
        if (work)
          await page.evaluate(
            ([work, period]) => {
              setInterval(() => {
                const end = performance.now() + work;
                while (performance.now() < end);
              }, period);
            },
            [work, period],
          );
        const stop = record();
        for (let i = 0; i < 90; i++) {
          void page.mouse.wheel(10, 0);
          await new Promise((r) => setTimeout(r, 16));
        }
        await page.waitForTimeout(2500);
        const position = await page.evaluate(() => Math.round(c.scrollLeft));
        const frames = (await stop()).slice(1);
        const times = frames.map(([t]) => t);
        const waits = times
          .slice(1)
          .map((t, i) => t - times[i])
          .sort((a, b) => a - b);
        const seconds = (times.at(-1) - times[0]) / 1000;
        console.log(
          'busy, ' +
            layout +
            ', ' +
            (work ? work + ' of each ' + period + 'ms' : 'idle') +
            ': scrolled ' +
            position +
            'px in ' +
            seconds.toFixed(2) +
            's, ' +
            frames.length +
            ' frames, ' +
            (frames.length / seconds).toFixed(0) +
            ' a second; between two frames, median ' +
            waits[waits.length >> 1].toFixed(0) +
            'ms, greatest ' +
            waits.at(-1).toFixed(0) +
            'ms',
        );
        await context.close();
      }

  // 2 and 3. A rearrangement that script moves from the old places to the new ones,
  // on P2's keyframes: a wider and a narrower carousel, an item added before the
  // first one, and one removed, at rest and while the carousel scrolls.
  if (only.includes('rearranged'))
    for (const change of [
      '412 to 600',
      '600 to 412',
      'an item added first',
      'the first item removed',
    ])
      for (const motion of [false, true])
        for (const scrolling of [false, true]) {
          const { context, page, record } = await open('drawing:P2');
          await page.evaluate((change) => {
            const f = c.parentElement;
            f.style.maxInlineSize = 'none';
            f.style.inlineSize = change.startsWith('600') ? '600px' : '412px';
            if (scrollY) scrollTo(0, 0);
            for (const item of c.children) {
              const s = new CSSStyleSheet();
              s.replaceSync(':host{transition:none!important}');
              item.shadowRoot.adoptedStyleSheets.push(s);
            }
          }, change);
          await page.waitForTimeout(400);
          const stop = windowed && record();
          const read = await page.evaluate(
            async ({ change, motion, scrolling }) => {
              const frame = () => new Promise((r) => requestAnimationFrame(r));
              const range = () => c.scrollWidth - c.clientWidth;
              c.style.scrollSnapType = 'none';
              c.scrollLeft = scrolling ? 200 : 0;
              await frame();
              await frame();
              const old = new Map([...c.children].map((i) => [i, placeOf(i)]));
              const f = c.parentElement;
              if (change.includes('to'))
                f.style.inlineSize = change.endsWith('600') ? '600px' : '412px';
              else if (change.includes('added')) {
                const item = c.children[0].cloneNode(true);
                item.querySelector('img').src =
                  c.children[5].querySelector('img').src;
                const s = new CSSStyleSheet();
                s.replaceSync(':host{transition:none!important}');
                item.shadowRoot.adoptedStyleSheets.push(s);
                c.prepend(item);
                const next = old.get(c.children[1]);
                old.set(item, { start: next.start, end: next.start });
              } else c.children[0].remove();
              // The new places are read once they are drawn. The motion then starts from the
              // old ones, so the recording has a few frames of the new ones before it.
              await frame();
              await frame();
              await frame();
              const items = [...c.children];
              const place = items.map(placeOf);
              const from = items.map((i) => old.get(i));
              const start = performance.now();
              let worstGap = 0,
                greatestStep = 0,
                frames = 0,
                last = null;
              const set = (s) =>
                items.forEach((item, i) => {
                  item.style.setProperty(
                    '--_grow-start',
                    (place[i].start - from[i].start) * s + 'px',
                  );
                  item.style.setProperty(
                    '--_grow-end',
                    (from[i].end - place[i].end) * s + 'px',
                  );
                });
              if (motion) set(1);
              for (let t = 0; t < 1;) {
                await frame();
                t = Math.min(1, (performance.now() - start) / 350);
                if (motion) set((1 - t) ** 3);
                if (scrolling) c.scrollLeft += 4;
                const now = items.map(placeOf);
                const width = c.getBoundingClientRect().width;
                frames++;
                for (let i = 1; i < now.length; i++)
                  if (now[i].start < width - 16 && now[i - 1].end > 16)
                    worstGap = Math.max(
                      worstGap,
                      Math.abs(now[i].start - now[i - 1].end - 8),
                    );
                if (last)
                  now.forEach((p, i) => {
                    if (p.start < width && p.end > 0)
                      greatestStep = Math.max(
                        greatestStep,
                        Math.abs(p.start - last[i].start),
                        Math.abs(p.end - last[i].end),
                      );
                  });
                else
                  now.forEach((p, i) => {
                    if (p.start < width && p.end > 0)
                      greatestStep = Math.max(
                        greatestStep,
                        Math.abs(p.start - from[i].start),
                        Math.abs(p.end - from[i].end),
                      );
                  });
                last = now;
              }
              return {
                frames,
                worstGap: worstGap.toFixed(2),
                greatestStep: greatestStep.toFixed(1),
              };
            },
            { change, motion, scrolling },
          );
          let drawn = '';
          if (stop) {
            await page.waitForTimeout(150);
            const rows = await stop();
            const gaps = rows.flatMap(([, row]) => {
              const s = segmentsOf(row);
              return s.slice(1).map((p, i) => p[0] - s[i][1]);
            });
            drawn =
              '; presented: ' +
              rows.length +
              ' frames, gaps ' +
              Math.min(...gaps) +
              ' to ' +
              Math.max(...gaps) +
              'px';
          }
          console.log(
            'rearranged, ' +
              change +
              (scrolling ? ', scrolling' : ', at rest') +
              (motion ? ', moved by script' : ', as P2 is') +
              ': ' +
              read.frames +
              ' frames, greatest step of an end ' +
              read.greatestStep +
              'px, a gap is off 8 by up to ' +
              read.worstGap +
              'px' +
              drawn,
          );
          await context.close();
        }
  await browser.close();
  server?.kill();
  rmSync(directory, { recursive: true });
}
