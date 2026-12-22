import { devices } from 'playwright';
import { launch, openStory } from './shared.ts';

// Chromium only: real touch points through the protocol.
const browser = await launch();
const { isMobile, hasTouch, viewport, userAgent, deviceScaleFactor } =
  devices['Pixel 7'];
const page = await openStory(browser, 'modal', '', {
  isMobile,
  hasTouch,
  viewport,
  userAgent,
  deviceScaleFactor,
});
await page.locator('mx-button').first().tap();
await page.waitForTimeout(500);
const label = page.locator('mx-modal-date-picker .month-label');
const box = (await page.locator('mx-modal-date-picker .months').boundingBox())!;
const session = await page.context().newCDPSession(page);
await page.evaluate(() => {
  const months = document
    .querySelector('mx-modal-date-picker')!
    .shadowRoot!.querySelector('.months')!;
  const log: string[] = [];
  (window as unknown as { log: string[] }).log = log;
  for (const type of ['touchstart', 'touchend', 'touchcancel', 'scrollend']) {
    months.addEventListener(
      type,
      () => log.push(`${type}@${Math.round(months.scrollLeft)}`),
      { passive: true },
    );
  }
});
const log = async () =>
  await page.evaluate(() =>
    (window as unknown as { log: string[] }).log.splice(0).join(' '),
  );
const y = box.y + 150;
const touch = async (
  type: 'touchStart' | 'touchMove' | 'touchEnd',
  x?: number,
) =>
  await session.send('Input.dispatchTouchEvent', {
    type,
    touchPoints: x === undefined ? [] : [{ x, y }],
  });
const swipe = async (
  from: number,
  to: number,
  during?: () => Promise<void>,
) => {
  await touch('touchStart', from);
  for (let i = 1; i <= 10; i++) {
    await touch('touchMove', from + ((to - from) * i) / 10);
    await page.waitForTimeout(16);
  }
  await touch('touchEnd');
  await during?.();
};
const press = async () => {
  await page.evaluate(() => {
    document
      .querySelector('mx-modal-date-picker')!
      .shadowRoot!.querySelector<HTMLElement>('.next')!
      .click();
  });
};
const say = async (name: string) => {
  await page.waitForTimeout(1200);
  console.log(`A1 ${name}: ${await label.textContent()} | ${await log()}`);
};
await say('start');
await swipe(box.x + 300, box.x + 60);
await say('swipe to the next month');
await swipe(box.x + 60, box.x + 300);
await say('swipe back');
await swipe(box.x + 300, box.x + 60, async () => {
  await page.waitForTimeout(60);
  await press();
});
await say('swipe, and a press 60ms after the finger left (two months on)');
await press();
await page.waitForTimeout(80);
await swipe(box.x + 300, box.x + 60);
await say('press, and a swipe 80ms on (two months on)');
for (let i = 0; i < 3; i++) {
  await swipe(box.x + 300, box.x + 60);
}
await say('three swipes with no pause (three months on)');
await browser.close();
