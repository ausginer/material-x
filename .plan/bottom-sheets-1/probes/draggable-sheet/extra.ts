// Probe for the bottom sheets plan (#682), after P1: the readings where a behavior on `draggable` and P1's own pointer
// tracking may differ, in Playwright's Chromium, Firefox and WebKit, on the element in the stories (modal-long story,
// a 412×800 window). Run it once with P1's source and once with draggable-sheet/bottom-sheet.ts at the element's
// source path, with Storybook running:
//   node .plan/bottom-sheets-1/probes/draggable-sheet/extra.ts
// Readings:
//   escape, dragging: from collapsed, a slow mouse drag down 150px, Escape with the button held, then the release;
//   escape, pressed:  a mouse press on the handle without a move, Escape, then the release;
//   sideways:         a mouse press on the handle, a move of 6px or 10px to the right, and the release;
//   focus:            after a slow drag from expanded down 200px and its release, the element focus is on, through
//                     shadow roots.
import { chromium, firefox, webkit, type Page } from 'playwright';

const STORY =
  'http://localhost:6006/iframe.html?viewMode=story&args=handle:!true&id=bottom-sheet--modal-long';

async function load(p: Page, expanded = false): Promise<number> {
  await p.goto(STORY);
  await p.waitForSelector('mx-bottom-sheet', {
    state: 'attached',
    timeout: 120000,
  });
  await p.waitForFunction(() => customElements.get('mx-bottom-sheet'));
  await p.evaluate((expanded) => {
    const sheet = document.querySelector('mx-bottom-sheet')!;
    (window as any).log = [];
    for (const type of ['change', 'cancel', 'close']) {
      sheet.addEventListener(type, () => (window as any).log.push(type));
    }
    sheet.expanded = expanded;
    sheet.showModal();
  }, expanded);
  await p.waitForTimeout(700);
  await p.evaluate(() => ((window as any).log = []));
  return p.evaluate(
    () =>
      document
        .querySelector('mx-bottom-sheet')!
        .shadowRoot!.querySelector('dialog')!
        .getBoundingClientRect().top + 24,
  );
}

const state = (p: Page) =>
  p.evaluate(() => {
    const sheet = document.querySelector('mx-bottom-sheet')!;
    const box = sheet
      .shadowRoot!.querySelector('dialog')!
      .getBoundingClientRect();
    return `open ${sheet.open}, expanded ${sheet.expanded}, height ${Math.round(sheet.open ? box.height : 0)}, events [${(window as any).log.join(', ')}]`;
  });

const focused = (p: Page) =>
  p.evaluate(() => {
    let active: Element | null = document.activeElement;
    while (active?.shadowRoot?.activeElement)
      active = active.shadowRoot.activeElement;
    return active
      ? active.localName + (active.className ? '.' + active.className : '')
      : 'none';
  });

async function slow(p: Page, y: number, to: number): Promise<void> {
  const moves = Math.abs(to - y) / 4;
  for (let i = 1; i <= moves; i++) {
    await p.mouse.move(206, y + ((to - y) * i) / moves);
    await p.waitForTimeout(16);
  }
}

for (const type of [chromium, firefox, webkit]) {
  const browser = await type.launch();
  console.log(`${type.name()} ${browser.version()}`);
  const p = await (
    await browser.newContext({ viewport: { width: 412, height: 800 } })
  ).newPage();

  let y = await load(p);
  await p.mouse.move(206, y);
  await p.mouse.down();
  await slow(p, y, y + 150);
  await p.keyboard.press('Escape');
  await p.waitForTimeout(100);
  const during = await state(p);
  await p.mouse.up();
  await p.waitForTimeout(700);
  console.log(
    `  escape, dragging: after Escape ${during}; after the release ${await state(p)}`,
  );

  y = await load(p);
  await p.mouse.move(206, y);
  await p.mouse.down();
  await p.keyboard.press('Escape');
  await p.mouse.up();
  await p.waitForTimeout(700);
  console.log(`  escape, pressed: ${await state(p)}`);

  for (const distance of [6, 10]) {
    y = await load(p);
    await p.mouse.move(206, y);
    await p.mouse.down();
    await p.mouse.move(206 + distance, y);
    await p.mouse.up();
    await p.waitForTimeout(700);
    console.log(`  sideways ${distance}px: ${await state(p)}`);
  }

  y = await load(p, true);
  await p.mouse.move(206, y);
  await p.mouse.down();
  await slow(p, y, y + 200);
  await p.mouse.up();
  await p.waitForTimeout(700);
  console.log(`  focus: ${await focused(p)}, ${await state(p)}`);

  await browser.close();
}
