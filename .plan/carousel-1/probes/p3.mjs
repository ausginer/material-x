// A rearrangement and a press of the carousel, in each frame:
// node p3.mjs <chromium|firefox|webkit> [origin]. It needs Storybook on port 6012.
// In Chromium and Firefox it reads what a window presents, from Xvfb's framebuffer:
// one row of pixels, in which each item has its own hue. In each engine it also reads
// the boxes in each animation frame. WebKit is headless, and only its boxes are read.
// ONLY names some of the cases, by a part of their names. REPEAT repeats each one, SNAP
// names the kinds of scroll (`wheel`, `smooth scroll`, and with snapping `snapping wheel`
// and `stopped wheel`, whose change comes while the scroll settles), and ROWS and BOXES
// print every frame. POINTER=outside keeps the pointer off the carousel.
import { spawn } from 'node:child_process';
import { mkdtempSync, openSync, readSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import {
  Worker,
  isMainThread,
  parentPort,
  workerData,
} from 'node:worker_threads';

const WIDTH = 640;

if (!isMainThread) {
  const { file, offset, stride, x, y, stop } = workerData;
  const fd = openSync(file, 'r');
  const flag = new Int32Array(stop);
  const size = WIDTH * 4;
  let row = Buffer.alloc(size);
  let before = Buffer.alloc(size);
  const taken = Buffer.alloc(size);
  const frames = [];
  while (!Atomics.load(flag, 0)) {
    readSync(fd, row, 0, size, offset + y * stride + x * 4);
    // Two equal reads: the first can be of a frame that is being written.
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
  const [engine, origin = 'http://127.0.0.1:6012'] = process.argv.slice(2);
  const windowed = engine !== 'webkit';
  const directory = mkdtempSync('/tmp/p3-');
  let server;
  if (windowed) {
    server = spawn(
      'Xvfb',
      [
        ':78',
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
          env: { ...process.env, DISPLAY: ':78', MOZ_ENABLE_WAYLAND: '0' },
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
  process.on('exit', () => {
    server?.kill();
    rmSync(directory, { recursive: true, force: true });
  });
  const file = directory + '/Xvfb_screen0';
  let stride, offset, fd;
  if (windowed) {
    fd = openSync(file, 'r');
    const head = Buffer.alloc(100);
    readSync(fd, head, 0, 100, 0);
    stride = head.readUInt32BE(48);
    offset = head.readUInt32BE(0) + head.readUInt32BE(76) * 12;
  }

  const open = async (args) => {
    const context = await browser.newContext({
      viewport: { width: 720, height: 400 },
    });
    const page = await context.newPage();
    page.on('pageerror', (error) => console.log('PAGE ERROR', error.message));
    await page.goto(
      origin +
        '/iframe.html?id=containment-carousel--playground&viewMode=story&args=' +
        args,
    );
    await page.waitForSelector('mx-carousel');
    await page.waitForTimeout(900);
    await page.evaluate(() => {
      const c = (window.c = document.querySelector('mx-carousel'));
      c.parentElement.style.maxInlineSize = 'none';
      c.parentElement.style.overflow = 'clip';
      // The sun of a wide picture reaches the row that is read, and splits it.
      for (const image of c.querySelectorAll('img'))
        image.src = image.src.replace(/%3Ccircle.*?%2F%3E/u, '');
      window.hueOf = (item) =>
        +/hsl\((\d+)/u.exec(
          decodeURIComponent(item.querySelector('img').src),
        )[1] % 360;
      const make = () => {
        // An item with a hue of its own.
        const item = c.children[0].cloneNode(true);
        const hue = 118;
        item.querySelector('img').src =
          'data:image/svg+xml,' +
          encodeURIComponent(
            `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice"><rect width="400" height="300" fill="hsl(${hue} 70% 78%)"/></svg>`,
          );
        item.dataset.fresh = '';
        return item;
      };
      const first = () => {
        const view = c.getBoundingClientRect();
        const isRtl = getComputedStyle(c).direction === 'rtl';
        return [...c.children].findIndex((i) => {
          const b = i.getBoundingClientRect();
          return (
            !i.hidden && (isRtl ? view.right - b.right : b.x - view.x) >= 14
          );
        });
      };
      const width = (value) => () => {
        c.parentElement.style.inlineSize = value + 'px';
      };
      const holes = (item) => {
        // The two items beside a removed one, by hue.
        const beside = [];
        for (const way of ['previousElementSibling', 'nextElementSibling']) {
          let other = item[way];
          while (other?.hidden) other = other[way];
          if (other) beside.push(hueOf(other));
        }
        if (beside.length > 1) window.hole.push(beside.join(' '));
      };
      window.hole = [];
      window.actions = {
        nothing: () => {},
        'to 600': width(600),
        'to 412': width(412),
        'add at the start': () => c.prepend(make()),
        'add after the first': () => c.children[first()].after(make()),
        'remove the first shown': () => {
          const item = c.children[first()];
          holes(item);
          item.remove();
        },
        'remove the second shown': () => {
          const item = c.children[first() + 1];
          holes(item);
          item.remove();
        },
        'hide the second shown': () => {
          const item = c.children[first() + 1];
          holes(item);
          item.hidden = true;
        },
        'show it': () => {
          const item = [...c.children].find((i) => i.hidden);
          item.dataset.fresh = '';
          item.hidden = false;
        },
        'add at the end': () => c.append(make()),
        'remove the last': () => c.lastElementChild.remove(),
        hero: () => (c.layout = 'hero'),
        'center-aligned-hero': () => (c.layout = 'center-aligned-hero'),
        'multi-browse': () => (c.layout = 'multi-browse'),
        'largemaxwidth 120': () => (c.largemaxwidth = 120),
      };
      window.boxes = () => {
        const o = c.getBoundingClientRect();
        return [...c.children]
          .filter((i) => !i.hidden)
          .map((i) => {
            const b = i.shadowRoot
              .querySelector('.host')
              .getBoundingClientRect();
            const isRtl = getComputedStyle(c).direction === 'rtl';
            return {
              hue: hueOf(i),
              fresh: 'fresh' in i.dataset,
              start: isRtl ? o.right - b.right : b.x - o.x,
              end: isRtl ? o.right - b.x : b.right - o.x,
            };
          });
      };
    });
    const box = await page.evaluate(() => {
      const { x, y } = c.getBoundingClientRect();
      return { x, y };
    });
    let corner;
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
            corner = { x, y };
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
          x: Math.round(corner.x + box.x),
          y: Math.round(corner.y + box.y + 41),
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

  // The items that a row of pixels shows, by their hues.
  const HUES = [...Array.from({ length: 10 }, (_, i) => (i * 47) % 360), 118];
  const itemsOf = (row) => {
    const items = [];
    let open = null;
    for (let i = 0; i <= WIDTH; i++) {
      const [b, g, r] = i < WIDTH ? row.subarray(i * 4, i * 4 + 3) : [0, 0, 0];
      const max = Math.max(r, g, b);
      const d = max - Math.min(r, g, b);
      if (d > 40) {
        const h =
          60 *
          (max === r
            ? ((g - b) / d + 6) % 6
            : max === g
              ? (b - r) / d + 2
              : (r - g) / d + 4);
        const away = (hue) =>
          Math.min((h - hue + 360) % 360, (hue - h + 360) % 360);
        const hue = HUES.reduce((a, c) => (away(c) < away(a) ? c : a));
        if (open && open.hue !== hue && i - open.start > 1) {
          items.push({ ...open, end: i });
          open = null;
        }
        open ??= { start: i, hue };
      } else if (open) {
        items.push({ ...open, end: i });
        open = null;
      }
    }
    // The hue of a few pixels is read wrong, and only a new item that opens is so
    // narrow away from the edges.
    return items
      .map((item) =>
        item.end - item.start < 8 && item.start > 12 && item.end < 399
          ? { ...item, hue: 118 }
          : item,
      )
      .map((item) => ({ ...item, fresh: item.hue === 118 }));
  };

  const analyse = (frames, holes, width, tolerance) => {
    let gap = 0;
    let gapAt = '';
    let special = 0;
    let step = 0;
    let stepAt = '';
    let last = null;
    let lastWidth;
    frames.forEach(({ items: all, width: frame }, n) => {
      // A new item has no width at first, and nothing of it is drawn then.
      const items = all.filter(({ start, end }) => end - start > 0.5);
      const now = frame ?? width;
      for (let i = 1; i < items.length; i++) {
        const [a, b] = [items[i - 1], items[i]];
        // Out of view, or cut by the carousel's edge.
        if (b.start > now - 11 || a.end < 11) continue;
        const off = Math.abs(b.start - a.end - 8);
        if (a.fresh || b.fresh || holes.includes(a.hue + ' ' + b.hue))
          special = Math.max(special, off);
        else if (off > gap) {
          gap = off;
          gapAt = ' (frame ' + n + ')';
        }
      }
      if (last)
        for (const item of items) {
          const old = last.find(({ hue }) => hue === item.hue);
          if (!old) continue;
          for (const end of ['start', 'end']) {
            // An end that is cut by the edge isn't read. A row doesn't tell the
            // carousel's width, which is 412 or 600.
            const isCut = (p, w) =>
              p <= 12 || (w ? p >= w - 12 : p >= 587 || (p >= 399 && p <= 402));
            if (isCut(item[end], frame) || isCut(old[end], lastWidth)) continue;
            const moved = Math.abs(item[end] - old[end]);
            if (moved > step) {
              step = moved;
              stepAt = ' (frame ' + n + ')';
            }
          }
        }
      last = items;
      lastWidth = frame;
    });
    return (
      frames.length +
      ' frames, a gap is off 8 by up to ' +
      gap.toFixed(tolerance) +
      gapAt +
      ', beside a new or a removed item ' +
      special.toFixed(tolerance) +
      ', greatest step of an end ' +
      step.toFixed(tolerance) +
      stepAt
    );
  };

  // name, the story's arguments, the first stop, what is done before, the change,
  // and a change 150ms before it.
  const cases = [
    ['no change', '', 0, [], 'nothing'],
    ['no change, from the last item', '', 9, [], 'nothing'],
    ['412 to 600', '', 0, [], 'to 600'],
    ['412 to 600 from the fifth item', '', 4, [], 'to 600'],
    ['600 to 412', '', 0, ['to 600'], 'to 412'],
    ['600 to 412 from the fifth item', '', 4, ['to 600'], 'to 412'],
    ['412 to 600 from the last item', '', 9, [], 'to 600'],
    ['add at the start', '', 0, [], 'add at the start'],
    ['add after the first', '', 0, [], 'add after the first'],
    ['add after the fifth', '', 4, [], 'add after the first'],
    ['remove the first', '', 0, [], 'remove the first shown'],
    ['remove the fifth, the first shown', '', 4, [], 'remove the first shown'],
    ['remove the second', '', 0, [], 'remove the second shown'],
    ['hide the second', '', 0, [], 'hide the second shown'],
    ['show the second', '', 0, ['hide the second shown'], 'show it'],
    ['remove the last at the end', '', 9, [], 'remove the last'],
    ['multi-browse to hero', '', 3, [], 'hero'],
    ['hero to centred', 'layout:hero', 3, [], 'center-aligned-hero'],
    [
      'centred to multi-browse',
      'layout:center-aligned-hero',
      3,
      [],
      'multi-browse',
    ],
    ['largemaxwidth 200 to 120', '', 3, [], 'largemaxwidth 120'],
    ['2 to 3 items', 'count:2', 0, [], 'add at the end'],
    ['3 to 2 items', 'count:3', 0, [], 'remove the last'],
    ['3 to 4 items', 'count:3', 0, [], 'add after the first'],
    [
      'right to left, add after the fifth',
      'dir:rtl',
      4,
      [],
      'add after the first',
    ],
    ['412 to 600, and back during it', '', 3, [], 'to 412', 'to 600'],
    [
      'removed during 412 to 600',
      '',
      3,
      [],
      'remove the first shown',
      'to 600',
    ],
    [
      'added during a removal',
      '',
      3,
      [],
      'add after the first',
      'remove the second shown',
    ],
    [
      '412 to 600 during an addition',
      '',
      3,
      [],
      'to 600',
      'add after the first',
    ],
  ];
  const only = process.env.ONLY?.split(',');

  for (const [name, args, stop, before, change, earlier] of cases) {
    if (only && !only.some((part) => name.includes(part))) continue;
    for (let run = 0; run < +(process.env.REPEAT ?? 1); run++)
      // By the wheel, 12px at a time and without snapping, and by a smooth scroll of
      // three items, with snapping.
      for (const scrolling of args.includes('rtl') || args.includes('count:2')
        ? ['']
        : process.env.SNAP
          ? process.env.SNAP.split(',')
          : ['', 'wheel', 'smooth scroll']) {
        const { context, page, box, record } = await open(args);
        const isWide = before.includes('to 600');
        for (const action of before) {
          await page.evaluate((a) => actions[a](), action);
          await page.waitForTimeout(900);
        }
        await page.evaluate(async (s) => {
          // Negative from right to left, as the scroll position is.
          const pitch = c.children[1].offsetLeft - c.children[0].offsetLeft;
          c.scrollTo({ left: s * pitch, behavior: 'instant' });
          await new Promise((r) => setTimeout(r, 300));
          delete [...c.children].find((i) => 'fresh' in i.dataset)?.dataset
            .fresh;
          hole.length = 0;
          window.on = true;
          window.track = [];
          // A task after the frame reads what the frame has drawn.
          const { port1, port2 } = new MessageChannel();
          port1.onmessage = () => {
            track.push({
              items: boxes(),
              width: c.offsetWidth,
              left: c.scrollLeft,
            });
          };
          const tick = () => {
            port2.postMessage(null);
            if (on) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }, stop);
        await page.mouse.move(
          box.x + 30,
          box.y + (process.env.POINTER === 'outside' ? 300 : 190),
        );
        await page.waitForTimeout(200);
        const end = windowed && record();
        await page.waitForTimeout(80);
        const way = stop > 5 ? -1 : 1;
        // Headless, the change is a part of a frame, so that no read of the boxes
        // falls between the change and its first frame.
        const act = (name) =>
          page.evaluate(
            async ([a, isInFrame]) => {
              if (isInFrame) await new Promise(requestAnimationFrame);
              actions[a]();
            },
            [name, !windowed],
          );
        if (scrolling === 'smooth scroll') {
          await page.evaluate(
            (to) => {
              const pitch = c.children[1].offsetLeft - c.children[0].offsetLeft;
              c.scrollTo({ left: to * pitch, behavior: 'smooth' });
            },
            stop + way * 3,
          );
          await page.waitForTimeout(60);
        }
        const roll = async (count) => {
          for (let i = 0; i < count; i++) {
            if (scrolling.endsWith('wheel')) void page.mouse.wheel(way * 12, 0);
            await new Promise((r) => setTimeout(r, 16));
          }
        };
        await page.evaluate((isWheel) => {
          if (isWheel) c.style.scrollSnapType = 'none';
        }, scrolling === 'wheel');
        if (scrolling.endsWith('wheel') && scrolling !== 'stopped wheel')
          await roll(12);
        if (earlier) {
          await act(earlier);
          if (scrolling.endsWith('wheel') && scrolling !== 'stopped wheel')
            await roll(9);
          else await page.waitForTimeout(150);
        }
        if (scrolling === 'stopped wheel') {
          await roll(12);
          await page.waitForTimeout((run % 16) * 20);
        }
        const done = act(change);
        if (scrolling.endsWith('wheel') && scrolling !== 'stopped wheel')
          await roll(30);
        await done;
        await page.waitForTimeout(1100);
        const { track, hole, fresh } = await page.evaluate(() => {
          on = false;
          return {
            track,
            hole,
            fresh: [...c.children]
              .filter((i) => 'fresh' in i.dataset)
              .map(hueOf),
          };
        });
        const label = name + (scrolling ? ', ' + scrolling : ', at rest');
        console.log(label + ': boxes: ' + analyse(track, hole, 412, 2));
        if (end) {
          const rows = (await end()).map(([, row]) => ({
            items: itemsOf(row).map((item) => ({
              ...item,
              fresh: item.fresh || fresh.includes(item.hue),
            })),
          }));
          // The narrower width, because a row doesn't tell when the width changes.
          console.log(
            ' '.repeat(label.length) +
              '  presented: ' +
              analyse(
                rows,
                hole,
                isWide || !change.includes('600') ? 412 : 600,
                0,
              ),
          );
          if (process.env.ROWS)
            for (const { items } of rows)
              console.log(
                items.map((i) => i.hue + ':' + i.start + '-' + i.end).join(' '),
              );
        }
        if (process.env.BOXES)
          for (const { items, width, left } of track)
            console.log(
              width,
              left.toFixed(0),
              items
                .filter((i) => i.end > 0 && i.start < width)
                .map(
                  (i) =>
                    i.hue + ':' + i.start.toFixed(1) + '-' + i.end.toFixed(1),
                )
                .join(' '),
            );
        await context.close();
      }
  }

  // A press of 500ms and its release: the shown items' widths while it is held and
  // after it, and the gaps in every frame of both.
  const presses = [
    ['at rest, the second item', '', 1, 'pointer'],
    ['at rest, the first item', '', 0, 'pointer'],
    ['at rest, the last shown', '', 2, 'pointer'],
    ['2 items, the first', 'count:2', 0, 'pointer'],
    ['2 items, the second', 'count:2', 1, 'pointer'],
    ['3 items, the second', 'count:3', 1, 'pointer'],
    ['Space on the second item', '', 1, 'Space'],
    ['during a scroll by the wheel', '', 1, 'pointer', 'wheel'],
    ['during 412 to 600', '', 1, 'pointer', 'to 600'],
    ['during an addition', '', 1, 'pointer', 'add after the first'],
    ['during a removal', '', 0, 'pointer', 'remove the second shown'],
  ];
  for (const [name, args, index, how, during] of presses) {
    const label = 'press, ' + name;
    if (only && !only.some((part) => label.includes(part))) continue;
    const { context, page, box, record } = await open(args);
    const read = () =>
      page.evaluate(() =>
        boxes()
          .filter((i) => i.end > 12 && i.start < c.offsetWidth - 12)
          .map((i) => i.hue + ':' + (i.end - i.start).toFixed(1))
          .join(' '),
      );
    const at = await page.evaluate((i) => {
      window.presses = 0;
      c.addEventListener('click', () => window.presses++);
      const b = boxes()[i];
      return (b.start + b.end) / 2;
    }, index);
    await page.mouse.move(box.x + at, box.y + 100);
    const before = await read();
    await page.evaluate(() => {
      window.track = [];
      window.on = true;
      const { port1, port2 } = new MessageChannel();
      port1.onmessage = () =>
        track.push({ items: boxes(), width: c.offsetWidth });
      const tick = () => {
        port2.postMessage(null);
        if (on) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    const end = windowed && record();
    await page.waitForTimeout(80);
    const roll = async (count) => {
      for (let i = 0; i < count; i++) {
        void page.mouse.wheel(12, 0);
        await new Promise((r) => setTimeout(r, 16));
      }
    };
    if (during === 'wheel') {
      await page.evaluate(() => (c.style.scrollSnapType = 'none'));
      await roll(5);
    } else if (during) await page.evaluate((a) => actions[a](), during);
    await page.waitForTimeout(during ? 60 : 0);
    if (how === 'Space') {
      await page.evaluate((i) => c.children[i].focus(), index);
      await page.waitForTimeout(700);
      await page.keyboard.down('Space');
    } else await page.mouse.down();
    if (during === 'wheel') await roll(8);
    await page.waitForTimeout(500);
    const held = await read();
    // While it is held, the picture is as wide as the box or wider.
    const bare = await page.evaluate(() =>
      Math.max(
        ...[...c.children].map((i) => {
          const b = i.shadowRoot.querySelector('.host').getBoundingClientRect();
          const p = i.shadowRoot
            .querySelector('.content')
            .getBoundingClientRect();
          return Math.max(p.x - b.x, b.right - p.right, 0);
        }),
      ),
    );
    if (how === 'Space') await page.keyboard.up('Space');
    else await page.mouse.up();
    await page.waitForTimeout(700);
    const after = await read();
    const { track, hole, clicks } = await page.evaluate(() => {
      on = false;
      return { track, hole, clicks: window.presses };
    });
    console.log(
      label +
        ': before [' +
        before +
        '], held [' +
        held +
        '], released [' +
        after +
        '], bare beside a picture ' +
        bare.toFixed(1) +
        'px, clicks ' +
        clicks,
    );
    console.log('  boxes: ' + analyse(track, hole, 412, 2));
    if (end) {
      const rows = (await end()).map(([, row]) => ({ items: itemsOf(row) }));
      console.log(
        '  presented: ' +
          analyse(rows, hole, during === 'to 600' ? 600 : 412, 0),
      );
      // The widths that the window shows, of the items away from the edges.
      const widest = new Map();
      for (const { items } of rows)
        for (const { hue, start, end: stop } of items)
          if (start > 12 && stop < 399)
            widest.set(hue, [
              Math.min(widest.get(hue)?.[0] ?? Infinity, stop - start),
              Math.max(widest.get(hue)?.[1] ?? 0, stop - start),
            ]);
      console.log(
        '  presented widths, least to greatest: ' +
          [...widest]
            .map(
              ([hue, [least, greatest]]) => hue + ':' + least + '-' + greatest,
            )
            .join(' '),
      );
    }
    await context.close();
  }
  await browser.close();
  // The server's process would keep this one alive.
  process.exit();
}
