// B2: an open docked calendar whose window loses the room (repo:RD-218 property 16), and an open dialog whose window changes.
//
// PORT=6038 node .plan/date-pickers-1/probes/p2/change.ts <chromium|firefox|webkit>
import type { Page } from 'playwright';
import { engine, launch, openStory, read } from './shared.ts';

const browser = await launch();
console.log('#', engine, browser.version());
const field = (page: Page) => page.locator('mx-date-picker').first();
const wait = async (page: Page) => await page.waitForTimeout(600);
const LARGE = [900, 700] as const;
const resize = async (
  page: Page,
  [width, height]: readonly [number, number],
) => {
  await page.setViewportSize({ width, height });
  await wait(page);
};
const events = async (page: Page) =>
  await page.evaluate(() => (globalThis as any).events.join() || 'none');

const CASES: Record<string, (page: Page) => Promise<void>> = {
  'a selected day two months on': async (page) => {
    await field(page).locator('.toggle').click();
    await field(page).locator('.next[data-unit=months]').click();
    await field(page).locator('.next[data-unit=months]').click();
    await field(page).locator('.day:not([aria-disabled])').nth(6).click();
  },
  'a half-typed text': async (page) => {
    await field(page).locator('.input').first().click();
    await page.keyboard.type('12/3');
  },
  'a typed date': async (page) => {
    await field(page).locator('.input').first().click();
    await page.keyboard.type('1/20/2027');
  },
  'the months open': async (page) => {
    await field(page).locator('.toggle').click();
    await field(page).locator('.next[data-unit=months]').click();
    await field(page).locator('.month-button').click();
  },
  'the years open': async (page) => {
    await field(page).locator('.toggle').click();
    await field(page).locator('.next[data-unit=months]').click();
    await field(page).locator('.year-button').click();
  },
};

for (const small of [
  [412, 780],
  [871, 361],
] as const) {
  for (const [name, prepare] of Object.entries(CASES)) {
    const page = await openStory(browser, 'form', LARGE);
    await field(page).evaluate((element: any) => {
      (globalThis as any).events = [];
      for (const type of ['change', 'cancel', 'close']) {
        element.addEventListener(type, () =>
          (globalThis as any).events.push(type),
        );
      }
    });
    await prepare(page);
    await wait(page);
    console.log(`to ${small.join('x')}, ${name}: ${await read(page)}`);
    await resize(page, small);
    console.log(`  changed: ${await read(page)}; events ${await events(page)}`);
    await resize(page, LARGE);
    console.log(`  back at 900x700: ${await read(page)}`);
    if (name.startsWith('a selected')) {
      await field(page).locator('.dialog .confirm button').click();
      await wait(page);
      console.log(`  OK: ${await read(page)}; events ${await events(page)}`);
    } else {
      await page.keyboard.press('Escape');
      await wait(page);
      console.log(
        `  Escape: ${await read(page)}; events ${await events(page)}`,
      );
    }
    await field(page).locator('.toggle').click();
    await wait(page);
    console.log(`  the next opening: ${await read(page)}`);
    await page.context().close();
  }
}

// The windows of each layout, by the inputmode, and a page that writes the attribute.
for (const layout of ['auto', 'docked', 'modal']) {
  const page = await openStory(browser, 'form', LARGE, `layout:${layout}`);
  const modes: string[] = [];
  for (const window of [
    [1200, 800],
    [600, 480],
    [599, 800],
    [600, 479],
    [360, 480],
    [359, 800],
    [360, 479],
  ] as const) {
    await page.setViewportSize({ width: window[0], height: window[1] });
    await page.waitForTimeout(100);
    modes.push(
      `${window.join('x')} ${await field(page).evaluate((element: any) => (element.shadowRoot.querySelector('.input').inputMode === 'none' ? 'modal' : 'docked'))}`,
    );
  }
  console.log(`${layout}: ${modes.join(', ')}`);
  await page.context().close();
}
{
  const page = await openStory(browser, 'form', LARGE);
  await field(page).locator('.toggle').click();
  await wait(page);
  await field(page).evaluate((element: any) =>
    element.setAttribute('layout', 'modal'),
  );
  await wait(page);
  console.log(`layout written as modal, open: ${await read(page)}`);
  await field(page).evaluate((element: any) =>
    element.setAttribute('lang', 'de'),
  );
  await wait(page);
  console.log(`  then lang=de: ${await read(page)}`);
  await page.context().close();
}

// The dialog's months while the phone turns: the month in the container must be the one that the label names.
for (const [from, to] of [
  [
    [412, 780],
    [871, 361],
  ],
  [
    [871, 361],
    [412, 780],
  ],
] as const) {
  const page = await openStory(browser, 'form', from);
  await field(page).locator('.toggle').click();
  await wait(page);
  for (let i = 0; i < 3; i += 1) {
    await field(page).locator('.dialog .next button').click();
  }
  await page.waitForTimeout(1500);
  const before = await read(page);
  await resize(page, to);
  const drawn = await field(page).evaluate((element: any) => {
    const root = element.shadowRoot.querySelector('.dialog').shadowRoot;
    const box = root.querySelector('.months').getBoundingClientRect();
    return [...root.querySelectorAll('.month')]
      .map((month: Element) => [month, month.getBoundingClientRect()] as const)
      .filter(
        ([, { left, right }]) => right > box.left + 1 && left < box.right - 1,
      )
      .map(
        ([month, { left }]) =>
          `${month.getAttribute('aria-label')} at ${(left - box.left).toFixed(1)}`,
      )
      .join(' + ');
  });
  console.log(
    `turned ${from.join('x')} to ${to.join('x')}: ${before} -> ${await read(page)}; drawn ${drawn}`,
  );
  await page.context().close();
}
await browser.close();
