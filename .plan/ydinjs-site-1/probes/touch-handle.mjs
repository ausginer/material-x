// Drives the trial page of unit E in Chromium: emulated touch through
// `Input.dispatchTouchEvent` in a phone's window, and a real mouse in a
// desktop's. Start the page first, with `aube exec just touch-trial` in
// packages/site, then run from the repository root:
//   node .plan/ydinjs-site-1/probes/touch-handle.mjs [folder for screenshots]
import { chromium } from 'playwright';

const URL_BASE = 'http://127.0.0.1:6006/';
const shots = process.argv[2];
const browser = await chromium.launch();

console.log(`Chromium ${browser.version()}`);

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** The middle of a part of the first row below the middle of the window. */
const locate = (page, part) =>
  page.evaluate((selector) => {
    const row = [...document.querySelectorAll('.row')].find(
      (element) => element.getBoundingClientRect().top > innerHeight / 2,
    );
    const box = (
      selector ? row.querySelector(selector) : row
    ).getBoundingClientRect();

    return {
      x: Math.round(box.left + (selector ? box.width / 2 : 180)),
      y: Math.round(box.top + box.height / 2),
    };
  }, part);

const read = async (page) => {
  await wait(1000);

  return page.evaluate(
    () =>
      `${document.querySelector('.status-headline').textContent} (${document.querySelector('.status-detail').textContent})`,
  );
};

async function open(context, variant) {
  const page = await context.newPage();

  page.on('pageerror', (error) => console.log('PAGE ERROR', error.message));
  await page.goto(`${URL_BASE}?variant=${variant}`);
  await page.evaluate(() => {
    document.querySelectorAll('.row')[15].scrollIntoView({ block: 'center' });
  });
  await wait(300);
  return page;
}

async function readTouch(variant) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 780 },
    deviceScaleFactor: 2,
    hasTouch: true,
    isMobile: true,
  });

  const gestures = [
    ['handle, up 200px', '.handle', 0, -200, 20, 16],
    ['handle, down 150px', '.handle', 0, 150, 20, 16],
    ['row, slow swipe up', null, 0, -200, 40, 25],
    ['row, slow swipe down', null, 0, 200, 40, 25],
    ['row, fast swipe up', null, 0, -250, 5, 16],
    ['row, fast swipe down', null, 0, 250, 5, 16],
    ['row, sideways left', null, -140, 0, 15, 16],
    ['row, sideways right', null, 140, 0, 15, 16],
    ['row, diagonal, more vertical', null, -80, -160, 15, 16],
    ['row, diagonal, 45 degrees', null, -120, -120, 15, 16],
    ['row, diagonal, more sideways', null, -140, -60, 15, 16],
    ['row, hold 2s and lift', null, 0, 0, 1, 2000],
    ['row, hold 1s and then up', null, 0, -200, 20, 16, 1000],
    ['handle, hold 2s and lift', '.handle', 0, 0, 1, 2000],
    ['handle, hold 1s and then up', '.handle', 0, -200, 20, 16, 1000],
  ];

  for (const [name, part, dx, dy, steps, pause, hold = 0] of gestures) {
    const page = await open(context, variant);
    const cdp = await context.newCDPSession(page);
    const send = (type, touchPoints) =>
      cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
    const { x, y } = await locate(page, part);

    await send('touchStart', [{ x, y }]);
    await wait(hold);

    for (let step = 1; step <= steps; step++) {
      if (dx || dy) {
        await send('touchMove', [
          { x: x + (dx * step) / steps, y: y + (dy * step) / steps },
        ]);
      }

      await wait(pause);
    }

    if (shots && variant === 1 && name === 'handle, up 200px') {
      await page.screenshot({ path: `${shots}/dragging.png` });
    }

    await send('touchEnd', []);
    console.log(`V${variant} touch: ${name}: ${await read(page)}`);

    if (shots && variant === 1 && name === 'row, slow swipe up') {
      await page.screenshot({ path: `${shots}/stopped.png` });
    }

    await page.close();
  }

  // A second finger on another row, and then the first finger goes on.
  {
    const page = await open(context, variant);
    const cdp = await context.newCDPSession(page);
    const send = (type, touchPoints) =>
      cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
    const { x, y } = await locate(page, '.handle');
    const first = (offset) => ({ x, y: y + offset, id: 0 });
    const second = (offset) => ({ x: 250, y: y - 200 + offset, id: 1 });

    await send('touchStart', [first(0)]);

    for (let step = 1; step <= 10; step++) {
      await send('touchMove', [first(-step * 8)]);
      await wait(16);
    }

    await send('touchStart', [first(-80), second(0)]);

    for (let step = 1; step <= 15; step++) {
      await send('touchMove', [first(-80), second(step * 10)]);
      await wait(16);
    }

    await send('touchMove', [first(-150), second(150)]);
    await send('touchEnd', []);
    console.log(`V${variant} touch: second finger: ${await read(page)}`);
    await page.close();
  }

  // Held at the bottom edge for two seconds.
  {
    const page = await open(context, variant);
    const cdp = await context.newCDPSession(page);
    const { x, y } = await locate(page, '.handle');
    const send = (type, touchPoints) =>
      cdp.send('Input.dispatchTouchEvent', { type, touchPoints });

    await send('touchStart', [{ x, y }]);

    for (let step = 1; step <= 20; step++) {
      await send('touchMove', [{ x, y: y + ((778 - y) * step) / 20 }]);
      await wait(16);
    }

    await wait(2000);
    await send('touchEnd', []);
    console.log(
      `V${variant} touch: held at the bottom edge: ${await read(page)}`,
    );

    if (shots && variant === 1) {
      await page.evaluate(() => {
        scrollTo(0, 0);
      });
      await wait(300);
      await page.screenshot({ path: `${shots}/top.png` });
      await page.evaluate(() => {
        document.querySelector('#results').scrollIntoView({ block: 'center' });
      });
      await wait(300);
      await page.screenshot({ path: `${shots}/results.png` });
    }

    await page.close();
  }

  await context.close();
}

async function readMouse(variant) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
  });

  for (const [name, part, dx, dy] of [
    ['row, up', null, 0, -200],
    ['row, down', null, 0, 200],
    ['row, sideways', null, 200, 0],
    ['handle, up', '.handle', 0, -200],
  ]) {
    const page = await open(context, variant);
    const { x, y } = await locate(page, part);

    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + dx, y + dy, { steps: 20 });
    await page.mouse.up();
    console.log(`V${variant} mouse: ${name}: ${await read(page)}`);
    await page.close();
  }

  const page = await open(context, variant);
  const { x, y } = await locate(page, null);

  await page.mouse.click(x, y);
  await page.keyboard.press('ArrowDown');
  console.log(`V${variant} keyboard: ArrowDown on a row: ${await read(page)}`);
  await context.close();
}

for (const variant of [1, 2, 3]) {
  await readTouch(variant);
  await readMouse(variant);
}

await browser.close();
