// The two faults that the owner saw in prototype P1 (#956), and the structure that repairs them, before it is built.
//
// node .plan/scroll-field-1/probes/repair.ts <chromium|firefox|webkit> [port]
//
// With a port, it reads the prototype in a Storybook there. Without one, it reads repair.html, which has the scrolling
// that RD-225's amendment of 2026-12-23 decides, and in Chromium a plain list. Chromium alone can be given a touch.
import { chromium, firefox, webkit, type Page } from 'playwright';

const name = process.argv[2] as 'chromium' | 'firefox' | 'webkit';
const port = process.argv[3];
const browser = await { chromium, firefox, webkit }[name].launch(
  name === 'chromium' ? { channel: 'chromium' } : {},
);
const line = (key: string, value: unknown) =>
  console.log(
    `${name} ${key}: ${typeof value === 'string' ? value : JSON.stringify(value)}`,
  );
line('version', browser.version());

const ROW = 52;
// Notches, their distance in px, and the time between two of them.
const WHEELS = [
  [40, 120, 16],
  [40, 120, 65],
  [20, 120, 165],
  [12, 120, 315],
  [12, 120, 500],
  [70, 3, 16],
  [104, 2, 60],
  [26, 8, 120],
  [12, 20, 250],
  [6, 20, 700],
  [6, 40, 700],
] as const;

async function open(target: string, isTouched = false): Promise<Page> {
  const context = await browser.newContext({
    viewport: { width: 411, height: 780 },
    ...(isTouched
      ? { hasTouch: true, isMobile: true, deviceScaleFactor: 2.625 }
      : {}),
  });
  const page = await context.newPage();
  page.on('pageerror', (error) => line('PAGE ERROR', error.message));

  if (target.startsWith('<')) {
    await page.setContent(target);
  } else {
    await page.goto(target);
  }

  return page;
}

/** Reads the number in the middle and its size on each frame. */
const summarize = (frames: readonly (readonly [number, string, number])[]) => {
  const out: string[] = [];
  let last = '';
  for (const [time, text, size] of frames) {
    const next = `${text} ${size}px`;
    if (next !== last) {
      out.push(`${time}ms ${next}`);
    }
    last = next;
  }
  return out.join(', ');
};

/** Flings by `distance` px at `speed` px/s, and holds the finger before the release. */
async function fling(
  page: Page,
  [x, y]: readonly [number, number],
  speed: number,
  distance: number,
  hold = 0,
): Promise<void> {
  const session = await page.context().newCDPSession(page);
  const moves = Math.max(3, Math.round(((distance / speed) * 1000) / 8));
  const start = Date.now() / 1000;
  const send = (type: string, at: number | null, timestamp: number) =>
    session.send('Input.dispatchTouchEvent', {
      type: type as 'touchStart',
      touchPoints:
        at === null
          ? []
          : [{ x, y: at, id: 1, radiusX: 5, radiusY: 5, force: 1 }],
      timestamp,
    });
  await send('touchStart', y, start);
  for (let move = 1; move <= moves; move += 1) {
    const due = start + move * 0.008;
    while (Date.now() / 1000 < due) {
      await new Promise((resolve) => {
        setTimeout(resolve, 1);
      });
    }
    await send('touchMove', y - (distance * move) / moves, due);
  }
  await page.waitForTimeout(hold);
  await send(
    'touchEnd',
    null,
    hold ? Date.now() / 1000 : start + moves * 0.008 + 0.002,
  );
}

if (port) {
  const page = await open(
    `http://127.0.0.1:${port}/iframe.html?viewMode=story&id=scroll-field-prototype-p1--weight`,
  );
  await page.waitForSelector('mx-scroll-field', {
    state: 'attached',
    timeout: 60_000,
  });
  await page.waitForTimeout(1200);
  await page.evaluate(() => {
    const w = window as any;
    const field = document.querySelector('mx-scroll-field') as any;
    const scroller = field.shadowRoot.querySelector('.scroller');
    field.addEventListener('change', () => {
      w.changes += 1;
    });
    w.record = () => {
      w.frames = [];
      w.isRecording = true;
      const start = performance.now();
      const tick = () => {
        if (!w.isRecording) {
          return;
        }
        const box = scroller.getBoundingClientRect();
        const middle = box.y + box.height / 2;
        const row = [...scroller.children].find((cell: Element) => {
          const { top, bottom } = cell.getBoundingClientRect();
          return top <= middle && bottom > middle;
        }) as HTMLElement;
        w.frames.push([
          Math.round(performance.now() - start),
          row.dataset['text'],
          Math.round(parseFloat(getComputedStyle(row).fontSize)),
        ]);
        requestAnimationFrame(tick);
      };
      tick();
    };
  });
  const box = (await page.locator('mx-scroll-field').first().boundingBox())!;
  const middle = [box.x + box.width / 2, box.y + box.height / 2] as const;
  await page.mouse.move(...middle);

  for (const kind of ['a wheel', 'ArrowDown']) {
    if (kind === 'ArrowDown') {
      await page.mouse.click(...middle);
      await page.waitForTimeout(600);
    }
    await page.evaluate('record()');
    await (kind === 'ArrowDown'
      ? page.keyboard.press(kind)
      : page.mouse.wheel(0, 100));
    await page.waitForTimeout(1800);
    line(
      `today, the number after ${kind}`,
      summarize(await page.evaluate('isRecording = false, frames')),
    );
  }

  for (const [notches, dy, gap] of WHEELS) {
    await page.evaluate(
      'document.querySelector("mx-scroll-field").value = 60, changes = 0',
    );
    await page.waitForTimeout(400);
    for (let i = 0; i < notches; i += 1) {
      await page.mouse.wheel(0, dy);
      await page.waitForTimeout(gap);
    }
    await page.waitForTimeout(1500);
    const [went, changes] = await page.evaluate(
      '[(document.querySelector("mx-scroll-field").value - 60) * 2, changes]',
    );
    line(
      `today, ${notches} notches of ${dy}px, ${gap}ms apart`,
      `${((notches * dy) / ROW).toFixed(1)} rows asked, ${went} gone, change ${changes}`,
    );
  }
} else {
  const url = new URL('repair.html', import.meta.url).href;

  for (const kind of ['a wheel', 'ArrowDown']) {
    const page = await open(url);
    await page.waitForTimeout(600);
    await page.mouse.move(120, 120);
    await page.evaluate('record()');
    await (kind === 'ArrowDown'
      ? page.keyboard.press(kind)
      : page.mouse.wheel(0, 100));
    await page.waitForTimeout(1800);
    line(
      `repaired, the number after ${kind}`,
      summarize(await page.evaluate('isRecording = false, frames')),
    );
    line('  events', await page.evaluate('read()'));
    await page.context().close();
  }

  for (const [notches, dy, gap] of WHEELS) {
    const gone: string[] = [];
    for (const query of ['?loop&count=60&free', '?loop&count=60']) {
      const page = await open(url + query);
      await page.mouse.move(120, 120);
      for (let i = 0; i < notches; i += 1) {
        await page.mouse.wheel(0, dy);
        await page.waitForTimeout(gap);
      }
      await page.waitForTimeout(1500);
      const { row, changes }: any = await page.evaluate('read()');
      gone.push(`${Number((row - 10_000).toFixed(1))}, change ${changes}`);
      await page.context().close();
    }
    line(
      `repaired, ${notches} notches of ${dy}px, ${gap}ms apart`,
      `${((notches * dy) / ROW).toFixed(1)} rows asked, ${gone[1]!} (never settled: ${gone[0]!})`,
    );
  }

  {
    const page = await open(`${url}?count=88`);
    await page.mouse.move(120, 120);
    for (let i = 0; i < 8; i += 1) {
      await page.mouse.wheel(0, 120);
      await page.waitForTimeout(40);
    }
    await page.waitForTimeout(1200);
    line(
      'repaired, past the last row, which is 87',
      await page.evaluate('read()'),
    );
    await page.context().close();
  }

  if (name === 'chromium') {
    const plain = (snap: string) =>
      `<meta name="viewport" content="width=device-width"><body style="margin: 0"><div id="s" style="margin: 60px 20px; width: 200px; height: 120px; overflow: hidden scroll; scroll-snap-type: ${snap}">${`<i style="display: block; height: ${ROW}px; scroll-snap-align: center">1</i>`.repeat(400)}</div>`;
    for (const snap of ['none', 'y mandatory']) {
      const gone: number[] = [];
      for (let i = 0; i < 6; i += 1) {
        const page = await open(plain(snap), true);
        await page.evaluate(
          's = document.querySelector("#s"), s.addEventListener("touchend", () => { released = s.scrollTop })',
        );
        await fling(page, [120, 170], 2100, 150);
        await page.waitForTimeout(2500);
        gone.push(await page.evaluate('Math.round(s.scrollTop - released)'));
        await page.context().close();
      }
      line(
        `a plain list, scroll-snap-type ${snap}, px after the release at 2100px/s`,
        gone,
      );
    }

    for (const speed of [1000, 2100, 3000, 5000, 8000]) {
      for (const query of ['?loop&count=60&free', '?loop&count=60']) {
        const page = await open(url + query, true);
        await fling(page, [120, 170], speed, speed === 1000 ? 120 : 150);
        await page.waitForTimeout(3200);
        line(
          `repaired, a fling at ${speed}px/s${query.endsWith('free') ? ', never settled' : ''}`,
          await page.evaluate('read()'),
        );
        await page.context().close();
      }
    }

    {
      const page = await open(`${url}?loop&count=60`, true);
      await fling(page, [120, 170], 600, 75, 700);
      const held = await page.evaluate('scroller.scrollTop / HEIGHT');
      await page.waitForTimeout(1500);
      line('repaired, a finger that rests 700ms', {
        held,
        ...((await page.evaluate('read()')) as object),
      });
      await fling(page, [120, 170], 3000, 150);
      await page.waitForTimeout(250);
      await fling(page, [120, 170], 200, 3, 600);
      const caught = await page.evaluate('scroller.scrollTop / HEIGHT');
      await page.waitForTimeout(1500);
      line('repaired, a fling caught after 250ms', {
        caught,
        ...((await page.evaluate('read()')) as object),
      });
      await page.context().close();
    }

    // What the browser draws, and not what the page knows: an empty middle is a row that came too late.
    for (const slower of [1, 6]) {
      const page = await open(`${url}?loop&count=60`, true);
      const session = await page.context().newCDPSession(page);
      const frames: string[] = [];
      session.on('Page.screencastFrame', ({ data, sessionId }) => {
        frames.push(data);
        void session.send('Page.screencastFrameAck', { sessionId });
      });
      await session.send('Emulation.setCPUThrottlingRate', { rate: slower });
      await session.send('Page.startScreencast', { format: 'png' });
      await fling(page, [120, 170], 8000, 150);
      await page.waitForTimeout(4000);
      await session.send('Page.stopScreencast');
      const reader = await browser.newPage();
      let empty = 0;
      for (const frame of frames) {
        empty += await reader.evaluate(async (data) => {
          const image = new Image();
          image.src = `data:image/png;base64,${data}`;
          await image.decode();
          const canvas = document.createElement('canvas');
          canvas.width = image.width;
          canvas.height = image.height;
          const context = canvas.getContext('2d')!;
          context.drawImage(image, 0, 0);
          const scale = image.width / 411;
          const { data: pixels } = context.getImageData(
            60 * scale,
            62 * scale,
            120 * scale,
            116 * scale,
          );
          let dark = 0;
          for (let i = 0; i < pixels.length; i += 4) {
            dark += pixels[i]! < 100 ? 1 : 0;
          }
          return dark / (pixels.length / 4) < 0.005 ? 1 : 0;
        }, frame);
      }
      line(
        `repaired, a fling at 8000px/s with the processor ${slower} times slower`,
        `${frames.length} frames, ${empty} without a digit`,
      );
      await page.context().close();
      await reader.close();
    }
  }
}

await browser.close();
