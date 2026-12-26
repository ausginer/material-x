// Probe for the bottom sheets plan (#682), P1: the drag of mx-bottom-sheet's handle, in Playwright's Chromium,
// Firefox and WebKit, on the element itself in the stories.
//
// With Storybook running (aube exec just docs-dev, from packages/material-x):
// node .plan/bottom-sheets-1/probes/drag.ts
//
// A 412×800 window: the collapsed limit is 400px, and the expanded height 728px. Readings:
//   press:  a mouse press on the handle without a move: expanded, and the number of change events;
//   scroll: on the standard sheet, beside a page scrolled to 300px, a mouse drag of the handle up by 200px, and the
//           same by touch, where the driver gives one: the page's scroll position after it, and the sheet's height;
//   tap:    a touch tap on the handle: expanded, and the number of change events;
//   release: on the modal sheet, from collapsed or expanded, a drag of the handle by a distance, slow (moves of 4px
//           every 16ms, 0.25px/ms) or fast (2 moves at once), and its release: whether the sheet is open, its height
//           after it settles, and the events.
// Chromium's touch is CDP's Input.dispatchTouchEvent, which goes through its gesture recognition, so a pan that the
// page handled would scroll it. Firefox and WebKit give only Playwright's tap.
import { chromium, firefox, webkit, type Page } from 'playwright';

const STORY =
  'http://localhost:6006/iframe.html?viewMode=story&args=handle:!true&id=bottom-sheet--';

async function load(p: Page, story: string): Promise<void> {
  await p.goto(STORY + story);
  await p.waitForSelector('mx-bottom-sheet', {
    state: 'attached',
    timeout: 120000,
  });
  await p.waitForFunction(() => customElements.get('mx-bottom-sheet'));
  await p.evaluate(() => {
    const sheet = document.querySelector('mx-bottom-sheet')!;
    (window as any).log = [];
    for (const type of ['change', 'cancel', 'close']) {
      sheet.addEventListener(type, () => (window as any).log.push(type));
    }
  });
}

async function open(p: Page, modal: boolean, expanded = false): Promise<void> {
  await p.evaluate(
    ([modal, expanded]) => {
      const sheet = document.querySelector('mx-bottom-sheet')!;
      sheet.expanded = expanded;
      if (modal) sheet.showModal();
      else sheet.show();
    },
    [modal, expanded],
  );
  await p.waitForTimeout(700);
  await p.evaluate(() => ((window as any).log = []));
}

const state = (p: Page) =>
  p.evaluate(() => {
    const sheet = document.querySelector('mx-bottom-sheet')!;
    const box = sheet
      .shadowRoot!.querySelector('dialog')!
      .getBoundingClientRect();
    return `open ${sheet.open}, expanded ${sheet.expanded}, height ${Math.round(sheet.open ? box.height : 0)}, events [${(window as any).log.join(', ')}]`;
  });

const handleTop = (p: Page) =>
  p.evaluate(
    () =>
      document
        .querySelector('mx-bottom-sheet')!
        .shadowRoot!.querySelector('dialog')!
        .getBoundingClientRect().top + 24,
  );

for (const type of [chromium, firefox, webkit]) {
  const browser = await type.launch();
  console.log(`${type.name()} ${browser.version()}`);
  const context = await browser.newContext({
    viewport: { width: 412, height: 800 },
    hasTouch: true,
  });
  const p = await context.newPage();

  await load(p, 'modal-long');
  await open(p, true);
  await p.mouse.click(206, await handleTop(p));
  await p.waitForTimeout(700);
  console.log(`  press: ${await state(p)}`);

  await load(p, 'standard');
  await p.evaluate(() => scrollTo(0, 300));
  await open(p, false);
  let y = await handleTop(p);
  await p.mouse.move(206, y);
  await p.mouse.down();
  await p.mouse.move(206, y - 200, { steps: 25 });
  await p.mouse.up();
  await p.waitForTimeout(700);
  console.log(
    `  scroll, mouse: page at ${await p.evaluate(() => scrollY)}, ${await state(p)}`,
  );

  if (type === chromium) {
    await load(p, 'standard');
    await p.evaluate(() => scrollTo(0, 300));
    await open(p, false);
    y = await handleTop(p);
    const session = await context.newCDPSession(p);
    const touch = (type: string, points: number[][]) =>
      session.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: points.map(([x, y]) => ({ x, y, id: 0 })),
      } as any);
    await touch('touchStart', [[206, y]]);
    for (let i = 1; i <= 25; i++) {
      await touch('touchMove', [[206, y - i * 8]]);
    }
    await touch('touchEnd', []);
    await p.waitForTimeout(700);
    console.log(
      `  scroll, touch: page at ${await p.evaluate(() => scrollY)}, ${await state(p)}`,
    );
  } else {
    console.log('  scroll, touch: not given by the driver');
  }

  await load(p, 'modal-long');
  await open(p, true);
  await p.touchscreen.tap(206, await handleTop(p));
  await p.waitForTimeout(700);
  console.log(`  tap: ${await state(p)}`);

  for (const [from, distance, speed] of [
    ['collapsed', 150, 'slow'],
    ['collapsed', 190, 'slow'],
    ['collapsed', 220, 'slow'],
    ['collapsed', 80, 'fast'],
    ['collapsed', 100, 'up slow'],
    ['expanded', 150, 'slow'],
    ['expanded', 200, 'slow'],
    ['expanded', 400, 'slow'],
    ['expanded', 150, 'fast'],
    ['expanded', 420, 'fast'],
  ] as const) {
    await load(p, 'modal-long');
    await open(p, true, from === 'expanded');
    y = await handleTop(p);
    const to = speed === 'up slow' ? y - distance : y + distance;
    await p.mouse.move(206, y);
    await p.mouse.down();
    if (speed === 'fast') {
      await p.mouse.move(206, to, { steps: 2 });
    } else {
      const moves = Math.abs(to - y) / 4;
      for (let i = 1; i <= moves; i++) {
        await p.mouse.move(206, y + ((to - y) * i) / moves);
        await p.waitForTimeout(16);
      }
    }
    await p.mouse.up();
    await p.waitForTimeout(700);
    console.log(
      `  release, ${from}, ${speed === 'up slow' ? 'up' : 'down'} ${distance}px, ${speed === 'fast' ? 'fast' : 'slow'}: ${await state(p)}`,
    );
  }

  await browser.close();
}
