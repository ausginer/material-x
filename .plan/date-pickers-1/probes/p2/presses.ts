// B1: the presses of repo:RD-218 property 9, by a mouse and by touch, in three windows, and the focus after each close.
//
// PORT=6038 node .plan/date-pickers-1/probes/p2/presses.ts <chromium|firefox|webkit>
import type { Page } from 'playwright';
import { engine, launch, openStory, read } from './shared.ts';

const browser = await launch();
console.log('#', engine, browser.version());
const field = (page: Page) => page.locator('mx-date-picker').first();
const wait = async (page: Page) => await page.waitForTimeout(450);

for (const window of [
  [412, 780],
  [900, 700],
  [871, 361],
] as const) {
  for (const pointer of ['mouse', 'touch'] as const) {
    for (const target of ['.input', '.label', '.toggle']) {
      const page = await openStory(browser, 'form', window);
      const press = async (selector: string) => {
        const element =
          selector === '.label'
            ? page.locator('mx-date-picker > [slot=label]').first()
            : field(page).locator(selector).first();
        await (pointer === 'mouse' ? element.click() : element.tap());
        await wait(page);
      };
      await press(target);
      console.log(
        `${window.join('x')}, ${pointer} on ${target}: ${await read(page)}`,
      );
      await page.keyboard.press('Escape');
      await wait(page);
      console.log(`  Escape: ${await read(page)}`);
      await page.context().close();
    }
  }

  // The other closes, from the icon.
  const page = await openStory(browser, 'form', window);
  const isModal = window[0] < 600 || window[1] < 480;
  const holder = isModal
    ? field(page).locator('.dialog')
    : field(page).locator('.popup');
  await field(page).evaluate((element: any) => {
    (globalThis as any).events = [];
    for (const type of ['input', 'change', 'cancel', 'close']) {
      element.addEventListener(type, () =>
        (globalThis as any).events.push(type),
      );
    }
  });
  const toggle = field(page).locator('.toggle');
  await toggle.click();
  await wait(page);
  await holder.locator('.cancel button').first().click();
  await wait(page);
  console.log(`${window.join('x')}, the cancel action: ${await read(page)}`);
  await toggle.click();
  await wait(page);
  await holder
    .locator('.month:not([inert]) .day:not([aria-disabled])')
    .first()
    .click();
  await holder.locator('.confirm button').first().click();
  await wait(page);
  console.log(
    `  a day and OK: ${await read(page)}; events ${await page.evaluate(() => (globalThis as any).events.join())}`,
  );
  await toggle.click();
  await wait(page);
  await page.mouse.click(window[0] - 3, 3);
  await wait(page);
  console.log(`  a press outside: ${await read(page)}`);
  // A text that isn't a date, by a hardware keyboard, and a dismissal.
  await field(page).evaluate((element: any) =>
    element.shadowRoot.querySelector('.input').focus(),
  );
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type('12/3');
  await page.keyboard.press('Tab');
  await toggle.click();
  await wait(page);
  await page.keyboard.press('Escape');
  await wait(page);
  console.log(
    `  typed 12/3, opened and dismissed: ${await read(page)}; events ${await page.evaluate(() => (globalThis as any).events.join())}`,
  );
  // Tab opens nothing.
  await page.evaluate(() => (document.activeElement as HTMLElement).blur());
  await field(page).evaluate((element: any) => element.focus());
  console.log(`  focus by script: ${await read(page)}`);
  await page.context().close();
}

// A touch on the field closes a calendar that the icon opened, and a second mouse press on the icon does.
const page = await openStory(browser, 'form', [900, 700]);
await field(page).locator('.toggle').click();
await wait(page);
await field(page).locator('.input').first().tap();
await wait(page);
console.log(`900x700, icon, then a touch on the field: ${await read(page)}`);
await field(page).locator('.toggle').tap();
await wait(page);
console.log(`  then a touch on the icon: ${await read(page)}`);
await field(page).locator('.toggle').tap();
await wait(page);
console.log(`  and a second one: ${await read(page)}`);
await browser.close();
