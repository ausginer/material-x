import { launch, openStory, shots } from './shared.ts';

const browser = await launch();
for (const lang of (process.argv[3] ?? 'en-US').split(',')) {
  let page = await openStory(browser, 'docked', `lang:${lang}`);
  await page.locator('mx-docked-date-picker .toggle').click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${shots}/docked-${lang}.png` });
  await page.locator('mx-docked-date-picker .month-button').click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${shots}/docked-list-${lang}.png` });
  page = await openStory(browser, 'modal', `lang:${lang}`);
  await page.locator('mx-button').first().click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${shots}/modal-${lang}.png` });
  await page.locator('mx-modal-date-picker .menu-button').click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${shots}/modal-years-${lang}.png` });
  await page.locator('mx-modal-date-picker .switch').click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${shots}/modal-input-${lang}.png` });
  for (const layout of ['full-screen', 'basic']) {
    page = await openStory(
      browser,
      'modal-range',
      `lang:${lang};layout:${layout}`,
    );
    await page.locator('mx-button').first().click();
    await page.waitForTimeout(300);
    const days = page.locator('mx-modal-date-range-picker .day[tabindex]');
    await days.nth(45).click();
    await days.nth(56).click();
    await page.mouse.move(5, 5);
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${shots}/range-${layout}-${lang}.png` });
  }
}
await browser.close();
