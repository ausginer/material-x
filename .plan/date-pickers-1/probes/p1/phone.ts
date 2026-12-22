import { devices } from 'playwright';
import { launch, openStory, shots } from './shared.ts';

const browser = await launch();
const { isMobile, hasTouch, viewport, userAgent, deviceScaleFactor } =
  devices['Pixel 7'];
for (const [story, args] of [
  ['modal', ''],
  ['modal-range', ''],
  ['modal-range', 'mode:input'],
  ['docked', ''],
] as const) {
  const page = await openStory(browser, story, args, {
    isMobile,
    hasTouch,
    viewport,
    userAgent,
    deviceScaleFactor,
  });
  await page
    .locator(story === 'docked' ? 'mx-docked-date-picker .input' : 'mx-button')
    .first()
    .tap();
  await page.waitForTimeout(500);
  await page.screenshot({
    path: `${shots}/phone-${story}${args.replace(':', '-')}.png`,
  });
}
await browser.close();
