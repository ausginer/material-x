// Probe of prototype P1 (#939): real input on the stories of the time pickers, in Playwright's engines, one at a time.
// A Storybook has to run first (time-pickers-p1.md says how).
//
// node .plan/time-pickers-1/probes/p1.ts <chromium|firefox|webkit> [port]
//
// Each line is a reading. A field is read as its value and the row that it draws in its middle, "07/07" when they agree.
import { chromium, firefox, webkit, type Page } from 'playwright';

const name = process.argv[2] as 'chromium' | 'firefox' | 'webkit';
const port = process.argv[3] ?? '6009';
const browser = await { chromium, firefox, webkit }[name].launch();
const line = (key: string, value: unknown) =>
  console.log(
    `${name} ${key}: ${typeof value === 'string' ? value : JSON.stringify(value)}`,
  );
line('version', browser.version());

async function open(story: string, width = 800, height = 700): Promise<Page> {
  const page = await browser.newPage({ viewport: { width, height } });
  page.on('pageerror', (error) => line(`${story}, PAGE ERROR`, error.message));
  await page.goto(
    `http://localhost:${port}/iframe.html?viewMode=story&id=time-picker-prototype-p1--${story}`,
  );
  await page.waitForSelector('mx-time-picker, mx-modal-time-picker', {
    state: 'attached',
    timeout: 60_000,
  });
  // The logs of the pickers' events, and the readers.
  await page.evaluate(() => {
    const w = window as any;
    w.log = [];
    for (const type of ['input', 'change', 'cancel', 'close']) {
      document.addEventListener(
        type,
        (event) => {
          const target = event.composedPath()[0] as any;
          if (target.localName?.endsWith('time-picker')) {
            w.log.push(
              `${type} ${target.value.toString({ smallestUnit: 'minute' })}`,
            );
          }
        },
        true,
      );
    }
    w.pickers = () => [
      ...document.querySelectorAll('mx-time-picker, mx-modal-time-picker'),
    ];
    w.root = (index: number) => w.pickers()[index].shadowRoot;
    w.read = (index: number) => {
      const root = w.root(index);
      const picker = w.pickers()[index];
      const fields = [
        ...root.querySelectorAll('.fields:not(.units) .field'),
      ].map((field: any) => {
        const scroller = field.querySelector('.scroller');
        const range = field.querySelector('.range').value.padStart(2, '0');
        if (!scroller.clientHeight) {
          return `${range}/typed ${field.querySelector('.text').value}`;
        }
        const box = scroller.getBoundingClientRect();
        const middle = box.y + box.height / 2;
        const row = [...scroller.children].find((element: any) => {
          const { top, bottom } = element.getBoundingClientRect();
          return top <= middle && bottom > middle;
        }) as any;
        return `${range}/${row?.textContent}`;
      });
      const dialog = root.querySelector('dialog');
      const view = !dialog
        ? ''
        : !dialog.open
          ? ' closed'
          : dialog.classList.contains('dial-view')
            ? ` ${dialog.classList.contains('horizontal') ? 'horizontal' : 'vertical'} dial ${[...root.querySelectorAll('.unit')].map((unit: any) => unit.textContent + (unit.ariaPressed === 'true' ? '*' : '')).join(':')}`
            : ` ${root.querySelector('.fields').classList.contains('typed') ? 'typed' : 'scroll'}`;
      const active = root.activeElement;
      return `value ${picker.value.toString({ smallestUnit: 'minute' })}, fields ${fields.join(' ')}${view}, focus ${active ? `${active.classList[active.classList.length - 1]} ${active.ariaLabel ?? ''}` : 'none'}`;
    };
    w.take = () => w.log.splice(0).join(', ') || 'none';
  });
  await page.waitForTimeout(700);
  return page;
}
const read = (page: Page, index = 0): Promise<string> =>
  page.evaluate(
    (at) => `${(window as any).read(at)}, events [${(window as any).take()}]`,
    index,
  );
/** The middle of an element of a picker's shadow tree, moved by an offset. */
async function at(
  page: Page,
  index: number,
  selector: string,
  nth = 0,
  dx = 0,
  dy = 0,
): Promise<[number, number]> {
  const [x, y] = await page.evaluate(
    ([picker, query, n]) => {
      const box = (window as any)
        .root(picker)
        .querySelectorAll(query)
        [n as number].getBoundingClientRect();
      return [box.x + box.width / 2, box.y + box.height / 2];
    },
    [index, selector, nth] as const,
  );
  return [x! + dx, y! + dy];
}
const show = (page: Page, index = 0) =>
  page.evaluate(async (n) => {
    (window as any).pickers()[n].showModal();
    await new Promise((resolve) => setTimeout(resolve, 600));
    (window as any).take();
  }, index);

// 1. The scroll fields in the page.
{
  const page = await open('in-page-12-hours');
  line('scroll, first drawing', await read(page));
  await page.mouse.move(...(await at(page, 0, '.scroller', 1)));
  await page.mouse.wheel(0, 100);
  await page.waitForTimeout(1200);
  line('scroll, a wheel of 100px on the minutes', await read(page));
  await page.mouse.click(...(await at(page, 0, '.scroller', 0, 0, 55)));
  await page.waitForTimeout(900);
  line('scroll, a press on the hour below', await read(page));
  await page.mouse.click(...(await at(page, 0, '.scroller', 0, 0, 55)));
  await page.mouse.click(...(await at(page, 0, '.scroller', 0, 0, 55)));
  await page.waitForTimeout(900);
  line('scroll, two quick presses on the hour below', await read(page));
  for (let i = 0; i < 5; i += 1) {
    await page.keyboard.press('ArrowDown');
  }
  await page.waitForTimeout(900);
  line('scroll, five quick ArrowDown on the hour, past 12', await read(page));
  await page.keyboard.press('Tab');
  for (let i = 0; i < 70; i += 1) {
    await page.keyboard.press('ArrowUp');
  }
  await page.waitForTimeout(1200);
  await page.evaluate(() =>
    (window as any).log.splice(0, (window as any).log.length - 2),
  );
  line(
    'scroll, 70 quick ArrowUp on the minutes (last two events)',
    await read(page),
  );
  await page.keyboard.press('Home');
  await page.waitForTimeout(1500);
  line('scroll, Home on the minutes', await read(page));

  // A page that writes while the field moves.
  await page.mouse.move(...(await at(page, 0, '.scroller', 1)));
  for (let i = 0; i < 5; i += 1) {
    await page.mouse.wheel(0, 120);
    await page.waitForTimeout(20);
  }
  await page.evaluate(() => {
    (window as any).pickers()[0].value = new (
      globalThis as any
    ).Temporal.PlainTime(3, 45);
  });
  const during = await read(page);
  await page.waitForTimeout(1500);
  line('write, 03:45 while a wheel moves the minutes, at once', during);
  line('write, and when it rests', await read(page));
  for (let i = 0; i < 5; i += 1) {
    await page.mouse.wheel(0, 120);
    await page.waitForTimeout(20);
  }
  await page.evaluate(() => {
    const [picker] = (window as any).pickers();
    picker.value = picker.value;
  });
  await page.waitForTimeout(1500);
  line('write, its own value during 5 wheels of 120px', await read(page));
  await page.mouse.wheel(0, 240);
  await page.waitForTimeout(30);
  await page.evaluate(() =>
    (window as any).root(0).querySelectorAll('.range')[1].focus(),
  );
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(1500);
  line('write, a key while a wheel of 240px moves', await read(page));

  // Typing, in the second picker.
  await page.mouse.click(...(await at(page, 1, '.text', 0)));
  await page.keyboard.type('19');
  line('typed, 1 and 9 in the hour of 12', await read(page, 1));
  await page.keyboard.press('Backspace');
  await page.keyboard.type('11');
  line('typed, 1 and 1 in the hour', await read(page, 1));
  await page.keyboard.type('60');
  line('typed, 6 and 0 in the minute', await read(page, 1));
  await page.keyboard.press('Backspace');
  line('typed, the minute emptied', await read(page, 1));
  await page.keyboard.press('Tab');
  line('typed, and left', await read(page, 1));
  await page.close();
}

// 2. How many rows.
{
  const page = await open('how-far-a-fling-goes', 800, 900);
  for (const [index, around] of [30, 60, 120].entries()) {
    await page.mouse.move(...(await at(page, index, '.scroller', 1)));
    for (let i = 0; i < 40; i += 1) {
      await page.mouse.wheel(0, 120);
      await page.waitForTimeout(16);
    }
    await page.waitForTimeout(2500);
    const text = await page.evaluate((n) => {
      const { log } = window as any;
      const inputs = log.filter((entry: string) =>
        entry.startsWith('input'),
      ).length;
      const changes = log.filter((entry: string) =>
        entry.startsWith('change'),
      ).length;
      return `${inputs} input, ${changes} change, ${(window as any).read(n)}`;
    }, index);
    await page.evaluate(() => (window as any).take());
    line(`rows, 40 wheels of 120px in 0.7s with ${around} around`, text);
  }
  await page.close();
}

// 3. The field that is first drawn hidden.
{
  const page = await open('in-popover');
  line('hidden, a closed popover', await read(page));
  await page.click('button[popovertarget]');
  await page.waitForTimeout(400);
  line('hidden, the popover opened', await read(page));
  await page.evaluate(() => {
    const picker = document.createElement('mx-time-picker') as any;
    picker.hidden = true;
    picker.setAttribute('value', '05:06');
    document.body.prepend(picker);
  });
  await page.waitForTimeout(200);
  const states = await page.evaluate(async () => {
    const picker = (window as any).pickers()[0];
    // After the frame's own layout and paint.
    const frame = () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => setTimeout(resolve)),
      );
    picker.hidden = false;
    await frame();
    const first = (window as any).read(0);
    picker.hidden = true;
    await frame();
    picker.value = new (globalThis as any).Temporal.PlainTime(21, 22);
    picker.hidden = false;
    await frame();
    return `${first}; changed while hidden: ${(window as any).read(0)}, events [${(window as any).take()}]`;
  });
  line('hidden, created under hidden and shown, a frame later', states);
  await page.close();

  const dialog = await open('in-dialog-12-hours');
  await show(dialog, 1);
  line('hidden, a closed dialog in scroll, opened', await read(dialog, 1));
  await dialog.close();
}

// 4. The dial.
{
  const page = await open('in-dialog-12-hours', 412, 915);
  await show(page);
  line('dial, opened', await read(page));
  const around = (degrees: number, radius: number) =>
    at(
      page,
      0,
      '.dial',
      0,
      Math.sin((degrees * Math.PI) / 180) * radius,
      -Math.cos((degrees * Math.PI) / 180) * radius,
    );
  await page.mouse.click(...(await around(0, 5)));
  line('dial, a press at the centre', await read(page));
  await page.mouse.click(...(await around(330, 101)));
  await page.waitForTimeout(500);
  line('dial, a press on 11', await read(page));
  await page.mouse.move(...(await around(0, 101)));
  await page.mouse.down();
  await page.mouse.move(...(await around(20, 101)), { steps: 4 });
  await page.mouse.move(...(await around(42, 101)), { steps: 4 });
  line('dial, a drag to 7 minutes, held', await read(page));
  await page.mouse.up();
  line('dial, and released', await read(page));
  await page.mouse.move(...(await around(42, 101)));
  await page.mouse.down();
  await page.mouse.move(...(await around(180, 101)), { steps: 8 });
  line('dial, a drag to 30 minutes, held', await read(page));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  line('dial, Escape during it', await read(page));
  await page.mouse.up();
  await page.waitForTimeout(100);
  line('dial, and the release', await read(page));
  await page.mouse.move(...(await around(42, 101)));
  await page.mouse.down();
  await page.mouse.move(...(await around(90, 101)), { steps: 6 });
  await page.mouse.move(-60, -60, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(200);
  line('dial, released outside the window at the top left', await read(page));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  line('dial, Escape with no drag', await read(page));

  // Each way of closing. The page's text has a box where the buttons' hosts have none.
  const press = async (slot: string) => {
    const [x, y] = await page.evaluate((name) => {
      const box = document
        .querySelector(`[slot=${name}]`)!
        .getBoundingClientRect();
      return [box.x + box.width / 2, box.y + box.height / 2];
    }, slot);
    await page.mouse.click(x!, y!);
  };
  await show(page);
  await page.mouse.click(...(await around(60, 101)));
  await press('confirm');
  await page.waitForTimeout(400);
  const returned = () =>
    page.evaluate(
      () => `returnValue "${(window as any).pickers()[0].returnValue}"`,
    );
  line('close, OK on another time', `${await read(page)}, ${await returned()}`);
  await show(page);
  await press('confirm');
  await page.waitForTimeout(400);
  line(
    'close, OK on the same time',
    `${await read(page)}, ${await returned()}`,
  );
  await show(page);
  await page.mouse.click(...(await around(180, 101)));
  await press('cancel');
  await page.waitForTimeout(400);
  line('close, Cancel', `${await read(page)}, ${await returned()}`);
  await show(page);
  await page.mouse.click(5, 900);
  await page.waitForTimeout(400);
  line(
    'close, a press on the scrim',
    `${await read(page)}, ${await returned()}`,
  );

  // The keyboard alone.
  await page.evaluate(() => (window as any).pickers()[0].close());
  await show(page);
  await page.keyboard.press('Enter');
  line('keys, Enter on the hour', await read(page));
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowUp');
  line('keys, Right, Down and Up on the dial', await read(page));
  await page.keyboard.press('Enter');
  line('keys, Enter on the dial', await read(page));
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowLeft');
  line('keys, Enter on the minute and Left', await read(page));
  await page.keyboard.press('Enter');
  line('keys, Enter on the dial of the minute', await read(page));
  await page.keyboard.press('Enter');
  await page.waitForTimeout(400);
  line('keys, Enter on OK', `${await read(page)}, ${await returned()}`);
  await page.close();
}
{
  const page = await open('in-dialog-24-hours', 412, 915);
  await show(page);
  const around = (degrees: number, radius: number) =>
    at(
      page,
      0,
      '.dial',
      0,
      Math.sin((degrees * Math.PI) / 180) * radius,
      -Math.cos((degrees * Math.PI) / 180) * radius,
    );
  await page.mouse.move(...(await around(90, 101)));
  await page.mouse.down();
  await page.mouse.move(...(await around(90, 73)), { steps: 5 });
  const inner = await read(page);
  await page.mouse.move(...(await around(90, 101)), { steps: 5 });
  const outer = await read(page);
  await page.mouse.up();
  line('rings, a drag at 3 o’clock to the inner ring', inner);
  line('rings, and back to the outer', outer);
  line('rings, released', await read(page));
  await page.close();
}

// 5. The window changes under the open dialog.
{
  const page = await open('orientation', 412, 915);
  const turn = async (width: number, height: number) => {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(400);
  };
  const drawn = (index: number) =>
    page.evaluate((n) => {
      const text = (window as any).read(n);
      const dialog = (window as any).root(n).querySelector('dialog');
      const { x, y, width, height } = dialog.getBoundingClientRect();
      const isInside =
        x >= 0 &&
        y >= 0 &&
        x + width <= innerWidth &&
        y + height <= innerHeight;
      return `${/(horizontal dial|vertical dial|scroll|typed)(?: \d\d\*?:\d\d\*?)?, focus/u.exec(text)![1]} ${width}×${height}${isInside ? '' : ' OUTSIDE'}${dialog.scrollHeight > dialog.clientHeight ? ' SCROLLS' : ''}`;
    }, index);
  for (const [index, orientation] of [
    'unset',
    'vertical',
    'horizontal',
  ].entries()) {
    const readings: string[] = [];
    for (const [width, height] of [
      [412, 915],
      [599, 800],
      [600, 800],
      [1200, 800],
      [1200, 400],
      [852, 340],
      [852, 376],
      [412, 400],
    ] as const) {
      await turn(width, height);
      await show(page, index);
      readings.push(`${width}×${height} ${await drawn(index)}`);
      await page.evaluate((n) => (window as any).pickers()[n].close(), index);
      await page.waitForTimeout(300);
    }
    line(`window, orientation ${orientation}`, readings.join('; '));
  }
  await turn(412, 915);
  await show(page);
  await page.evaluate(() =>
    (window as any).root(0).querySelectorAll('.unit')[1].focus(),
  );
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  line('turn, before, with the dial of the minute in focus', await read(page));
  await turn(852, 340);
  line('turn, to 852×340', await read(page));
  await page.keyboard.press('ArrowDown');
  await page.waitForTimeout(600);
  line('turn, ArrowDown there', await read(page));
  await turn(412, 915);
  line('turn, back to 412×915', await read(page));
  const [x, y] = await at(page, 0, '.dial', 0, 101, 0);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 20, y + 60, { steps: 5 });
  const dragged = await read(page);
  await turn(852, 340);
  line('turn, a drag before it', dragged);
  line('turn, a drag held through it', await read(page));
  await page.mouse.move(300, 200, { steps: 4 });
  await page.mouse.up();
  await turn(412, 915);
  line('turn, moved, released and back', await read(page));
  // The toggle's host has no box, and its button has.
  await page.evaluate(() =>
    (window as any).root(0).querySelector('.toggle').click(),
  );
  await page.mouse.click(
    ...(await at(page, 0, '.fields:not(.units) .text', 0)),
  );
  await page.keyboard.type('1');
  const typed = await read(page);
  await turn(852, 340);
  line('turn, 1 typed in the hour before it', typed);
  line('turn, and after it', await read(page));
  await page.keyboard.type('1');
  line('turn, a second 1', await read(page));
  await page.keyboard.press('Enter');
  await page.waitForTimeout(400);
  line('turn, Enter in the typed field', await read(page));
  await page.close();
}

// 6. The change of mode.
{
  const page = await open('change-of-mode', 412, 915);
  for (const [index, text] of ['at once', 'animated by the story'].entries()) {
    await show(page, index);
    const heights = await page.evaluate(async (n) => {
      const root = (window as any).root(n);
      const dialog = root.querySelector('dialog');
      const out = [dialog.getBoundingClientRect().height];
      root.querySelector('.toggle').click();
      const start = performance.now();
      for (const time of [50, 150, 250, 450]) {
        await new Promise((resolve) =>
          setTimeout(resolve, time - (performance.now() - start)),
        );
        out.push(Math.round(dialog.getBoundingClientRect().height));
      }
      return out;
    }, index);
    line(
      `mode, height before and 50, 150, 250 and 450ms after the toggle, ${text}`,
      heights.join(', '),
    );
    await page.evaluate((n) => (window as any).pickers()[n].close(), index);
    await page.waitForTimeout(300);
  }
  await page.close();
}

// 7. React.
{
  const page = await open('in-react');
  const all = async () => {
    const out: string[] = [];
    for (let n = 0; n < 3; n += 1) {
      out.push(
        await page.evaluate(
          (i) => (window as any).read(i).split(', focus')[0],
          n,
        ),
      );
    }
    return out.join(' | ');
  };
  line('react, a string | a new time at each render | one time', await all());
  for (let n = 0; n < 3; n += 1) {
    await page.mouse.click(...(await at(page, n, '.scroller', 0, 0, 50)));
  }
  await page.waitForTimeout(900);
  line('react, the user chose the next hour in each', await all());
  await page.click('button:has-text("Render again")');
  await page.waitForTimeout(500);
  line('react, after another render', await all());
  await page.close();
}

// 8. The tree and the languages.
{
  const page = await open('russian');
  line(
    'names, ru',
    await page.evaluate(() => {
      const root = (window as any).root(1);
      return (
        [...root.querySelectorAll('.range, .period')]
          .map((element: any) => element.ariaLabel)
          .join(', ') +
        '; ' +
        [...root.querySelectorAll('.choice')]
          .map((element: any) => element.textContent)
          .join('/') +
        '; period hidden with auto: ' +
        (window as any).root(0).querySelector('.period').hidden
      );
    }),
  );
  await page.close();
  const rtl = await open('right-to-left');
  line(
    'names, ar',
    await rtl.evaluate(() => {
      const root = (window as any).root(0);
      const x = (selector: string, n = 0) =>
        Math.round(
          root.querySelectorAll(selector)[n].getBoundingClientRect().x,
        );
      return `hour at ${x('.field')}, minute at ${x('.field', 1)}, period at ${x('.period')}, ${[...root.querySelectorAll('.choice')].map((element: any) => element.textContent).join('/')}`;
    }),
  );
  await rtl.close();
}

// 9. A finger, in Chromium: the travel alone, because headless Chromium gives it no inertia.
if (name === 'chromium') {
  const context = await browser.newContext({
    viewport: { width: 412, height: 800 },
    hasTouch: true,
  });
  const page = await context.newPage();
  await page.goto(
    `http://localhost:${port}/iframe.html?viewMode=story&id=time-picker-prototype-p1--in-long-page`,
  );
  await page.waitForSelector('mx-time-picker');
  await page.waitForTimeout(700);
  const cdp = await context.newCDPSession(page);
  const swipe = async (x: number, y: number, distance: number) => {
    const touch = (type: string, dy: number) =>
      cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: type === 'touchEnd' ? [] : [{ x, y: y - dy }],
      } as any);
    await touch('touchStart', 0);
    for (let i = 1; i <= 10; i += 1) {
      await touch('touchMove', (distance / 10) * i);
      await page.waitForTimeout(16);
    }
    await touch('touchEnd', distance);
    await page.waitForTimeout(900);
  };
  const state = () =>
    page.evaluate(
      () =>
        `value ${document.querySelector('mx-time-picker')!.value.toString({ smallestUnit: 'minute' })}, page at ${Math.round(scrollY)}`,
    );
  line('finger, before', await state());
  await swipe(200, 700, 300);
  line('finger, a swipe of 300px that starts on the page', await state());
  const [x, y] = await page.evaluate(() => {
    const box = document
      .querySelector('mx-time-picker')!
      .shadowRoot!.querySelector('.scroller')!
      .getBoundingClientRect();
    return [box.x + box.width / 2, box.y + box.height / 2];
  });
  await swipe(x!, y! + 40, 90);
  line('finger, a swipe of 90px that starts on the hour', await state());

  const dial = await context.newPage();
  await dial.goto(
    `http://localhost:${port}/iframe.html?viewMode=story&id=time-picker-prototype-p1--in-dialog-12-hours`,
  );
  await dial.waitForSelector('mx-modal-time-picker', { state: 'attached' });
  await dial.waitForTimeout(700);
  const [cx, cy] = await dial.evaluate(async () => {
    const picker = document.querySelector('mx-modal-time-picker')!;
    picker.showModal();
    await new Promise((resolve) => setTimeout(resolve, 600));
    const box = picker
      .shadowRoot!.querySelector('.dial')!
      .getBoundingClientRect();
    return [box.x + box.width / 2, box.y + box.height / 2];
  });
  const finger = await context.newCDPSession(dial);
  const units = () =>
    dial.evaluate(() =>
      Array.from(
        document
          .querySelector('mx-modal-time-picker')!
          .shadowRoot!.querySelectorAll('.unit'),
        (unit) => unit.textContent + (unit.ariaPressed === 'true' ? '*' : ''),
      ).join(':'),
    );
  const move = async (type: string, degrees: number) => {
    const angle = (degrees * Math.PI) / 180;
    await finger.send('Input.dispatchTouchEvent', {
      type,
      touchPoints:
        type === 'touchEnd'
          ? []
          : [
              {
                x: cx! + Math.sin(angle) * 101,
                y: cy! - Math.cos(angle) * 101,
              },
            ],
    } as any);
    await dial.waitForTimeout(16);
  };
  await move('touchStart', 60);
  await move('touchEnd', 60);
  await dial.waitForTimeout(300);
  line('finger, a tap on 2 of the dial', await units());
  await move('touchStart', 0);
  for (let degrees = 6; degrees <= 222; degrees += 6) {
    await move('touchMove', degrees);
  }
  line('finger, a drag from 00 to 37 minutes, held', await units());
  await move('touchEnd', 222);
  line('finger, and lifted', await units());
}
await browser.close();
