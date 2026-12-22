import { engine, focus, launch, openStory } from './shared.ts';

// A2 in the range dialog, whose months scroll vertically.
const browser = await launch();
console.log(`# ${engine} ${browser.version()}`);
const page = await openStory(browser, 'modal-range', 'layout:basic');
await page.locator('mx-button').first().click();
await page.waitForTimeout(300);
const lost: string[] = [];
const isVisible = async () =>
  await page.evaluate(() => {
    const root = document.querySelector(
      'mx-modal-date-range-picker',
    )!.shadowRoot!;
    const box = root.querySelector('.months')!.getBoundingClientRect();
    const day = root.activeElement?.getBoundingClientRect();
    return !!day && day.top >= box.top - 1 && day.bottom <= box.bottom + 1;
  });
for (const [key, times] of [
  ['ArrowDown', 9],
  ['PageDown', 1],
  ['PageDown', 5],
  ['PageUp', 3],
  ['Shift+PageDown', 3],
  ['ArrowUp', 12],
] as const) {
  for (let i = 0; i < times; i++) {
    await page.keyboard.press(key);
    const now = await focus(page);
    if (!now.includes('.day')) {
      lost.push(`${key} ${i}: ${now}`);
    }
  }
  await page.waitForTimeout(900);
  console.log(
    `A2 range, ${key} ×${times}: ${await focus(page)}, in view: ${await isVisible()}`,
  );
}
console.log(
  'A2 range, presses after which no day had focus:',
  JSON.stringify(lost),
);
const box = (await page
  .locator('mx-modal-date-range-picker .months')
  .boundingBox())!;
await page.mouse.move(box.x + 150, box.y + 150);
for (let i = 0; i < 12; i++) {
  await page.mouse.wheel(0, 400);
  await page.waitForTimeout(60);
}
await page.waitForTimeout(800);
console.log(
  `A2 range, 4800px of wheel, the focused day scrolled away: ${await focus(page)}, in view: ${await isVisible()}`,
);
await page.keyboard.press('Shift+Y');
await page.waitForTimeout(200);
console.log('A2 range, Shift+Y:', await focus(page));
await page.keyboard.press('ArrowRight');
await page.keyboard.press('Enter');
await page.waitForTimeout(400);
console.log(
  `A2 range, Enter on the next year: ${await focus(page)}, in view: ${await isVisible()}`,
);
await browser.close();
