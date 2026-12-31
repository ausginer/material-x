// The witnesses R1 to R6 of the repair of prototype P1 (#956): real input on the stories of mx-scroll-field, in
// Playwright's engines, one at a time. A Storybook has to run first (prototype-p1.md says how).
//
// node .plan/scroll-field-1/probes/witnesses.ts <chromium|firefox|webkit> [port] [witness] [a|b]
//
// With a or b, R1, R4, R5 and R6 read that field of the story Wheel, and not Weight.
//
// Each line is a reading, and one that starts with FAILS contradicts its witness. Chromium alone can be given a touch.
import { chromium, firefox, webkit, type Page } from 'playwright';

const name = process.argv[2] as 'chromium' | 'firefox' | 'webkit';
const port = process.argv[3] ?? '6006';
const only = process.argv[4];
const variant = process.argv[5];
/** The story and the field that R1, R4, R5 and R6 read, and the number of rows for one. */
const [STORY, INDEX, ROWS] = variant
  ? (['wheel', variant === 'b' ? 1 : 0, 1] as const)
  : (['weight', 0, 2] as const);
const browser = await { chromium, firefox, webkit }[name].launch(
  name === 'chromium' ? { channel: 'chromium' } : {},
);
const line = (key: string, value: unknown, holds = true) =>
  console.log(
    `${name} ${holds ? '' : 'FAILS '}${key}: ${typeof value === 'string' ? value : JSON.stringify(value)}`,
  );
line('version', browser.version());

type Frame = Readonly<{
  time: number;
  /** The number in the middle, its size in px, and its element. */
  text: string;
  size: number;
  cell: number;
  isChosen: boolean;
  /** The distance of the number from the middle, in px. */
  off: number;
  top: number;
}>;
type Report = Readonly<{
  value: number;
  frames: readonly Frame[];
  inputs: number;
  /** The `input` events without another number. */
  idle: number;
  /** How far the number was from the middle at each `change`. */
  changes: readonly number[];
  /** The way after the finger left, in px. */
  after: number;
}>;
type Settings = Readonly<{
  index?: number;
  isTouched?: boolean;
  scale?: number;
  isReduced?: boolean;
}>;

async function open(
  story: string,
  { index = 0, isTouched = false, scale, isReduced = false }: Settings = {},
): Promise<Page> {
  const context = await browser.newContext({
    viewport: { width: 411, height: 780 },
    reducedMotion: isReduced ? 'reduce' : 'no-preference',
    ...(isTouched
      ? { hasTouch: true, isMobile: true, deviceScaleFactor: 2.625 }
      : {}),
    ...(scale ? { deviceScaleFactor: scale } : {}),
  });
  const page = await context.newPage();
  page.on('pageerror', (error) => line('PAGE ERROR', error.message, false));
  await page.goto(
    `http://127.0.0.1:${port}/iframe.html?viewMode=story&id=scroll-field-prototype-p1--${story}`,
  );
  await page.waitForSelector('mx-scroll-field', {
    state: 'attached',
    timeout: 60_000,
  });
  await page.waitForTimeout(1200);
  await page.evaluate((at) => {
    const w = window as any;
    const field = document.querySelectorAll('mx-scroll-field')[at] as any;
    const scroller = field.shadowRoot.querySelector('.scroller');
    const cells = [...scroller.children];
    let start = 0;
    const read = () => {
      const box = scroller.getBoundingClientRect();
      const middle = box.y + box.height / 2;
      const cell = cells.findIndex((element: Element) => {
        const { top, bottom } = element.getBoundingClientRect();
        return top <= middle && bottom > middle;
      });
      const { top = 0, height = 0 } =
        cells[cell]?.getBoundingClientRect() ?? {};
      return {
        time: Math.round(performance.now() - start),
        text: cells[cell]?.dataset.text ?? 'NOTHING',
        size: cells[cell]
          ? Math.round(parseFloat(getComputedStyle(cells[cell]).fontSize))
          : 0,
        cell,
        isChosen: Boolean(cells[cell]?.classList.contains('chosen')),
        off: Math.round((top + height / 2 - middle) * 100) / 100,
        top: scroller.scrollTop,
      };
    };
    w.field = field;
    w.scroller = scroller;
    w.read = read;
    w.clear = () => {
      start = performance.now();
      Object.assign(w, {
        last: field.value,
        frames: [],
        inputs: 0,
        idle: 0,
        changes: [],
        released: 0,
      });
    };
    w.clear();
    field.addEventListener('input', () => {
      w.inputs += 1;
      w.idle += field.value === w.last ? 1 : 0;
      w.last = field.value;
    });
    field.addEventListener('change', () => w.changes.push(read().off));
    scroller.addEventListener('touchend', () => {
      w.released = scroller.scrollTop;
    });
    w.report = () => ({
      value: field.value,
      frames: w.frames,
      inputs: w.inputs,
      idle: w.idle,
      changes: w.changes,
      after: Math.round(scroller.scrollTop - w.released),
    });
    const tick = () => {
      w.frames.push(read());
      requestAnimationFrame(tick);
    };
    tick();
  }, index);
  return page;
}
const report = (page: Page): Promise<Report> => page.evaluate('report()');
const clear = (page: Page) => page.evaluate('clear()');
async function middle(page: Page, index = 0): Promise<[number, number]> {
  const box = (await page.locator('mx-scroll-field').nth(index).boundingBox())!;
  return [box.x + box.width / 2, box.y + box.height / 2];
}
const wheel = async (page: Page, notches: number, dy: number, gap: number) => {
  for (let i = 0; i < notches; i += 1) {
    await page.mouse.wheel(0, dy);
    await page.waitForTimeout(gap);
  }
};
const witness = async (key: string, run: () => Promise<void>) => {
  if (!only || only === key) {
    try {
      await run();
    } catch (error) {
      line(`${key}, PROBE`, (error as Error).message.split('\n')[0], false);
    }
  }
};

/** Flings up by `distance` px at `speed` px/s, and holds the finger before the release. */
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

/** The sizes of the last number, and the most that a number shrank while it was in the middle and chosen. */
const sizes = (frames: readonly Frame[]) => {
  let fall = 0;
  let largest = 0;
  let last = '';
  const out: string[] = [];
  const final = frames.at(-1)!.text;
  for (const { text, size, isChosen, time } of frames) {
    if (text !== last) {
      largest = 0;
      last = text;
    }
    if (isChosen) {
      largest = Math.max(largest, size);
      fall = Math.max(fall, largest - size);
    }
    if (text === final && out.at(-1)?.split(' ')[1] !== `${size}`) {
      out.push(`${time}ms ${size}`);
    }
  }
  return {
    fall,
    final,
    sizes: out.map((entry) => entry.split(' ')[1]).join(' '),
  };
};
/** One `change`, with the number in the middle, and no `input` without another number (R6). */
const events = ({ inputs, idle, changes }: Report) =>
  [
    changes.length === 1 && Math.abs(changes[0]!) < 1 && !idle,
    `${inputs} input, ${idle} of them without another number, ${changes.length} change, off the middle by ${changes.join(' ') || 'nothing'}px`,
  ] as const;
const isAtRest = ({ frames }: Report) => Math.abs(frames.at(-1)!.off) < 1;

await witness('R1', async () => {
  const run = async (
    key: string,
    act: (page: Page, at: [number, number]) => Promise<unknown>,
    isTouched = false,
  ) => {
    const page = await open(STORY, { index: INDEX, isTouched });
    const at = await middle(page, INDEX);
    if (!isTouched) {
      await page.mouse.move(...at);
    }
    await clear(page);
    await act(page, at);
    await page.waitForTimeout(isTouched ? 4500 : 2200);
    const all = await report(page);
    const { fall, final, sizes: seen } = sizes(all.frames);
    // The spring goes 1px past the size and comes back.
    line(
      `R1, ${key}`,
      `rests on ${final}, whose sizes are ${seen}; the most that a chosen number shrank is ${fall}px`,
      fall <= 2 && isAtRest(all),
    );
    // A key and a press give their change at once.
    const isAtOnce = /Arrow|press|End|write/u.test(key);
    const [holds, text] = events(all);
    line(`R6, ${key}`, text, isAtOnce ? !all.idle : holds);
    await page.context().close();
  };
  await run('a wheel of 100px', (page) => page.mouse.wheel(0, 100));
  await run('ArrowDown', async (page) => {
    await page.evaluate('field.focus()');
    await page.keyboard.press('ArrowDown');
  });
  await run('a press below', (page, [x, y]) => page.mouse.click(x, y + 45));
  await run('a wheel past the 30th row', (page) => wheel(page, 20, 120, 16));
  await run('End, past the 30th row', async (page) => {
    await page.evaluate('field.focus()');
    await page.keyboard.press('End');
  });
  await run("a page's write", (page) => page.evaluate('field.value = 150'));
  await run("a page's write in a movement", async (page) => {
    await page.mouse.wheel(0, 300);
    await page.waitForTimeout(80);
    await page.evaluate('field.value = 150');
  });
  if (name === 'chromium') {
    await run(
      'a fling',
      (page, [x, y]) => fling(page, [x, y + 50], 2100, 150),
      true,
    );
  }
});

if (name === 'chromium') {
  await witness('R2', async () => {
    for (const [story, index, key] of [
      ['weight', 0, 'Weight'],
      ['how-far-a-fling-goes', 1, 'a loop'],
    ] as const) {
      for (const speed of [1000, 2100, 3000, 8000]) {
        const ways: Record<'free' | 'settled', number[]> = {
          free: [],
          settled: [],
        };
        const texts = new Set<string>();
        let areAtRest = true;
        for (let i = 0; i < 4; i += 1) {
          for (const kind of ['free', 'settled'] as const) {
            const page = await open(story, { index, isTouched: true });
            if (kind === 'free') {
              // The field can't scroll by itself.
              await page.evaluate('scroller.scrollTo = () => {}');
            }
            const [x, y] = await middle(page, index);
            await clear(page);
            await fling(page, [x, y + 50], speed, speed === 1000 ? 120 : 150);
            await page.waitForTimeout(4000);
            const all = await report(page);
            ways[kind].push(all.after);
            if (kind === 'settled') {
              const [holds, text] = events(all);
              areAtRest &&= isAtRest(all) && holds;
              texts.add(text.replace(/^\d+ input/u, 'inputs'));
            }
            await page.context().close();
          }
        }
        const most = Math.max(
          ...ways.settled.map((way) =>
            Math.min(...ways.free.map((free) => Math.abs(free - way))),
          ),
        );
        line(
          `R2, ${key}, flings at ${speed}px/s`,
          `${ways.settled.join(' ')}px after the release, without the last step ${ways.free.join(' ')}px; ${[...texts].join(' | ')}`,
          most <= 52 && areAtRest,
        );
      }
    }
  });

  await witness('R3', async () => {
    for (const [key, slower, isBlank] of [
      ['', 1, false],
      ['', 6, false],
      [', the control, whose numbers are hidden', 1, true],
    ] as const) {
      const page = await open('how-far-a-fling-goes', {
        index: 1,
        isTouched: true,
      });
      const box = (await page.locator('mx-scroll-field').nth(1).boundingBox())!;
      const session = await page.context().newCDPSession(page);
      const frames: string[] = [];
      session.on('Page.screencastFrame', ({ data, sessionId }) => {
        frames.push(data);
        void session.send('Page.screencastFrameAck', { sessionId });
      });
      if (isBlank) {
        await page.evaluate(
          '[...scroller.children].forEach((cell) => { cell.style.visibility = "hidden" })',
        );
      }
      await session.send('Emulation.setCPUThrottlingRate', { rate: slower });
      await session.send('Page.startScreencast', { format: 'png' });
      await fling(page, [box.x + box.width / 2, box.y + 110], 8000, 150);
      await page.waitForTimeout(4500);
      await session.send('Page.stopScreencast');
      const reader = await browser.newPage();
      let empty = 0;
      for (const frame of frames) {
        empty += await reader.evaluate(
          async ([data, x, y, width, height]) => {
            const image = new Image();
            image.src = `data:image/png;base64,${data}`;
            await image.decode();
            const canvas = document.createElement('canvas');
            canvas.width = image.width;
            canvas.height = image.height;
            const context = canvas.getContext('2d')!;
            context.drawImage(image, 0, 0);
            const scale = image.width / 411;
            // The band of one row around the middle.
            const { data: pixels } = context.getImageData(
              x * scale,
              (y + height / 2 - 26) * scale,
              width * scale,
              52 * scale,
            );
            let dark = 0;
            for (let i = 0; i < pixels.length; i += 4) {
              dark += pixels[i]! < 128 ? 1 : 0;
            }
            return dark / (pixels.length / 4) < 0.005 ? 1 : 0;
          },
          [frame, box.x, box.y, box.width, box.height] as const,
        );
      }
      line(
        `R3, a fling at 8000px/s with the processor ${slower} times slower${key}`,
        `${frames.length} drawn frames, ${empty} with an empty middle`,
        isBlank ? empty > 0 : !empty && frames.length > 20,
      );
      await reader.close();
      await page.context().close();
    }
  });

  await witness('R5', async () => {
    const page = await open(STORY, { index: INDEX, isTouched: true });
    const [x, y] = await middle(page, INDEX);
    const session = await page.context().newCDPSession(page);
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', dy = 0) =>
      session.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: type === 'touchEnd' ? [] : [{ x, y: y + 40 - dy }],
      });
    /** The positions on the frames of a rest under the finger, after 50ms. */
    const hold = async (time: number) => {
      await page.waitForTimeout(50);
      await clear(page);
      await page.waitForTimeout(time);
      const { frames, changes } = await report(page);
      return [
        new Set(frames.map(({ top }) => Math.round(top))).size === 1 &&
          !changes.length,
        `from ${frames[0]!.top.toFixed(1)}px to ${frames.at(-1)!.top.toFixed(1)}px in ${frames.length} frames, off the middle by ${frames.at(-1)!.off}px, ${changes.length} change`,
      ] as const;
    };
    const leave = async (key: string) => {
      await clear(page);
      await touch('touchEnd');
      await page.waitForTimeout(1500);
      const all = await report(page);
      const [holds, text] = events(all);
      line(
        `R5, ${key}, after it left`,
        `${all.frames.at(-1)!.text}, ${text}`,
        isAtRest(all) && holds,
      );
    };
    await touch('touchStart');
    for (let i = 1; i <= 10; i += 1) {
      await touch('touchMove', i * 9);
      await page.waitForTimeout(16);
    }
    const [isHeld, held] = await hold(700);
    line('R5, a finger that rests 700ms', held, isHeld);
    await leave('a finger that rests 700ms');

    await fling(page, [x, y + 50], 3000, 150);
    await page.waitForTimeout(250);
    await touch('touchStart');
    const [isCaught, caught] = await hold(700);
    line('R5, a finger that stops a fling', caught, isCaught);
    await leave('a finger that stops a fling');

    // The field is on its way to a number.
    await page.evaluate('field.focus()');
    await page.keyboard.press('PageDown');
    await page.waitForTimeout(100);
    await touch('touchStart');
    const [isStopped, stopped] = await hold(700);
    line("R5, a finger that stops a key's way", stopped, isStopped);
    await touch('touchEnd');
    await page.waitForTimeout(1500);
    const all = await report(page);
    line(
      "R5, a finger that stops a key's way, after it left",
      all.frames.at(-1)!.text,
      isAtRest(all),
    );
    await page.context().close();
  });
}

await witness('R4', async () => {
  const page = await open(STORY, { index: INDEX });
  await page.mouse.move(...(await middle(page, INDEX)));
  for (const [notches, dy, gap] of [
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
    [6, -20, 700],
  ] as const) {
    await page.evaluate('field.value = 60');
    await page.waitForTimeout(400);
    await clear(page);
    await wheel(page, notches, dy, gap);
    await page.waitForTimeout(1500);
    const all = await report(page);
    const gone = (all.value - 60) * ROWS;
    const isSmall = Math.abs(dy) < 10;
    line(
      `R4, ${notches} notches of ${dy}px, ${gap}ms apart`,
      `${((notches * dy) / 52).toFixed(1)} rows asked, ${gone} gone; ${events(all)[1]}`,
      isAtRest(all) &&
        !all.idle &&
        all.changes.every((off) => Math.abs(off) < 1) &&
        (!isSmall || gone === 4) &&
        (gap < 500 || Math.abs(gone) >= notches),
    );
  }
  await page.context().close();
});

await witness('R6', async () => {
  const run = async (
    key: string,
    act: (page: Page, at: [number, number]) => Promise<unknown>,
    isTouched = false,
  ) => {
    const page = await open(STORY, {
      index: INDEX,
      isTouched,
      isReduced: true,
    });
    const at = await middle(page, INDEX);
    if (!isTouched) {
      await page.mouse.move(...at);
    }
    await clear(page);
    await act(page, at);
    await page.waitForTimeout(isTouched ? 4500 : 1500);
    const all = await report(page);
    const tops = [...new Set(all.frames.map(({ top }) => top))];
    const last = tops.at(-1)! - tops.at(-2)!;
    const [holds, text] = events(all);
    line(
      `R6, reduced motion, ${key}`,
      `rests on ${all.frames.at(-1)!.text}, the last step is one frame of ${last.toFixed(1)}px; ${text}`,
      isAtRest(all) && holds,
    );
    await page.context().close();
  };
  await run('a wheel of 70px', (page) => page.mouse.wheel(0, 70));
  if (name === 'chromium') {
    await run(
      'a fling',
      (page, [x, y]) => fling(page, [x, y + 50], 2100, 150),
      true,
    );
  }
});

// What the two fields of the story Wheel do with a notch beside another input.
if (variant) {
  await witness('mixed', async () => {
    const page = await open(STORY, { index: INDEX });
    const at = await middle(page, INDEX);
    await page.mouse.move(...at);
    const run = async (
      key: string,
      from: number,
      act: () => Promise<unknown>,
    ) => {
      await page.evaluate(`field.value = ${from}`);
      await page.waitForTimeout(400);
      await clear(page);
      await act();
      await page.waitForTimeout(1500);
      const all = await report(page);
      line(
        `mixed, ${key}`,
        `from ${from} to ${all.value}; ${events(all)[1]}`,
        isAtRest(all) &&
          !all.idle &&
          all.frames.at(-1)!.text === String(all.value),
      );
    };
    const notch = (dy: number) => page.mouse.wheel(0, dy);
    await run('a notch down, and one up 80ms later', 60, async () => {
      await notch(120);
      await page.waitForTimeout(80);
      await notch(-120);
    });
    await run('a notch, and ArrowDown 80ms later', 60, async () => {
      await page.evaluate('field.focus()');
      await notch(120);
      await page.waitForTimeout(80);
      await page.keyboard.press('ArrowDown');
    });
    await run('a notch, and ArrowDown 260ms later', 60, async () => {
      await notch(120);
      await page.waitForTimeout(260);
      await page.keyboard.press('ArrowDown');
    });
    await run("a notch, and a page's write 80ms later", 60, async () => {
      await notch(120);
      await page.waitForTimeout(80);
      await page.evaluate('field.value = 500');
    });
    await run('ArrowDown, and a notch 80ms later', 60, async () => {
      await page.keyboard.press('ArrowDown');
      await page.waitForTimeout(80);
      await notch(120);
    });
    await run('3 notches over the last number', 1998, () =>
      wheel(page, 3, 120, 60),
    );
    await run('and one back', 2000, () => notch(-120));
    await run('3 notches over the first number', 1, () =>
      wheel(page, 3, -120, 60),
    );
    await run('a small step of 20px after a notch', 60, async () => {
      await notch(120);
      await page.waitForTimeout(80);
      await notch(20);
    });
    // A trackpad's quick swipe: its first steps are longer than a row.
    await run('falling deltas from 100px to 1px, 16ms apart', 60, async () => {
      let sum = 0;
      for (let delta = 100; delta >= 1; delta *= 0.9) {
        sum += Math.round(delta);
        await notch(Math.round(delta));
        await page.waitForTimeout(16);
      }
      line('mixed, the falling deltas ask', `${(sum / 52).toFixed(2)} rows`);
    });
    await run('a notch with the control key', 60, async () => {
      await page.keyboard.down('Control');
      await notch(120);
      await page.keyboard.up('Control');
    });
    await page.context().close();
  });
}

// What the structure adds: a position that moves, and a list that is longer than the container.
await witness('places', async () => {
  for (const scale of name === 'firefox' ? [1] : [1, 1.1]) {
    const page = await open('how-far-a-fling-goes', { index: 1, scale });
    await clear(page);
    // Near an end of the container, which one movement of a user doesn't reach.
    await page.evaluate(
      'scroller.scrollBy({ top: 6000 * 52, behavior: "instant" })',
    );
    await page.waitForTimeout(1500);
    const all = await report(page);
    const still = all.frames.filter(({ time }) => time > 100);
    const seen = new Set(
      still.map(
        ({ text, cell, off }) => `${text} in element ${cell}, off by ${off}px`,
      ),
    );
    const moved = new Set(still.map(({ top }) => Math.round(top / 52)));
    line(
      `places, a loop 6000 rows on, with ${scale} pixels for a px`,
      `${[...seen].join(' | ')}, sizes ${sizes(still).sizes}, at the rows ${[...moved].join(' and ')}; ${events(all)[1]}`,
      seen.size === 1 &&
        moved.size === 2 &&
        isAtRest(all) &&
        sizes(still).fall <= 2,
    );
    await page.context().close();
  }

  const page = await open('long-list');
  await page.evaluate('field.max = 1e6, field.value = 5e5');
  await page.waitForTimeout(400);
  await page.mouse.click(...(await middle(page)));
  for (const [key, value] of [
    ['ArrowDown', 500_001],
    ['PageDown', 600_001],
    ['PageDown', 700_001],
    ['Home', 0],
    ['ArrowUp', 0],
    ['End', 1_000_000],
    ['ArrowDown', 1_000_000],
    ['PageUp', 900_000],
  ] as const) {
    await clear(page);
    await page.keyboard.press(key);
    await page.waitForTimeout(1300);
    const all = await report(page);
    const { text } = all.frames.at(-1)!;
    line(
      `places, 0 to 1000000, ${key}`,
      `${all.value} [${text}], the most that a chosen number shrank is ${sizes(all.frames).fall}px`,
      all.value === value &&
        text === String(value) &&
        isAtRest(all) &&
        sizes(all.frames).fall <= 2,
    );
  }
  await wheel(page, 10, 120, 30);
  await page.waitForTimeout(1300);
  const all = await report(page);
  line(
    'places, 0 to 1000000, ten notches',
    `${all.value} [${all.frames.at(-1)!.text}]`,
    isAtRest(all) && all.frames.at(-1)!.text === String(all.value),
  );
  await page.context().close();
});

await browser.close();
