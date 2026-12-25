// Probe of the scenario Orientation of prototype P1 (#939): does each dialog open in a phone's window, with Storybook's
// interface around the story and without it? Playwright's Chromium (as a phone) and Firefox (with touch), one at a time.
// A Storybook of this branch has to run first (prototype-p1.md says how).
//
// node .plan/time-pickers-1/probes/orientation-phone.ts <chromium|firefox> [port] [folder for screenshots]
import { chromium, firefox } from 'playwright';

const name = process.argv[2] as 'chromium' | 'firefox';
const port = process.argv[3] ?? '6006';
const shots = process.argv[4];
const browser = await { chromium, firefox }[name].launch();
console.log(name, browser.version());
const ID = 'time-picker-prototype-p1--orientation';
const PAGES = {
  storybook: `/?path=/story/${ID}`,
  alone: `/iframe.html?viewMode=story&id=${ID}`,
};
const WINDOWS = [
  [412, 780],
  [412, 560],
  [915, 412],
  [850, 340],
  // Around the heights of the two dialogs with a dial, 376px and 472px.
  [800, 376],
  [800, 375],
  [412, 472],
  [412, 471],
] as const;

for (const [width, height] of WINDOWS) {
  for (const [kind, path] of Object.entries(PAGES)) {
    const context = await browser.newContext({
      viewport: { width, height },
      hasTouch: true,
      ...(name === 'chromium' ? { isMobile: true, deviceScaleFactor: 2 } : {}),
    });
    const page = await context.newPage();
    page.on('pageerror', (error) => console.log('PAGE ERROR', error.message));
    await page.goto(`http://localhost:${port}${path}`);
    const story =
      kind === 'alone'
        ? page.locator('body')
        : page.frameLocator('#storybook-preview-iframe').locator('body');
    await story
      .locator('mx-modal-time-picker')
      .nth(2)
      .waitFor({ state: 'attached', timeout: 90_000 });
    await page.waitForTimeout(1500);
    const label = `${width}x${height} ${kind}`;
    if (shots)
      await page.screenshot({
        path: `${shots}/${name}-${width}x${height}-${kind}.png`,
      });
    for (const [index, text] of ['Unset', 'Vertical', 'Horizontal'].entries()) {
      const button = story.locator('mx-button').nth(index);
      // The button's own box, because its host has none. No scrolling: what the user sees is what he can press.
      const place = await button.evaluate((host) => {
        const box = host
          .shadowRoot!.querySelector('button')!
          .getBoundingClientRect();
        const x = box.x + box.width / 2;
        const y = box.y + box.height / 2;
        const hit = document.elementFromPoint(x, y);
        return {
          x,
          y,
          bottom: Math.round(box.bottom),
          hit: hit?.localName ?? 'nothing',
          window: `${innerWidth}x${innerHeight}`,
        };
      });
      const offset =
        kind === 'alone'
          ? { x: 0, y: 0 }
          : await page.locator('#storybook-preview-iframe').boundingBox();
      const x = offset!.x + place.x;
      const y = offset!.y + place.y;
      const top = await page.evaluate(
        ([px, py]) => {
          const hit = document.elementFromPoint(px!, py!);
          return hit
            ? `${hit.localName}${hit.id ? `#${hit.id}` : ''}`
            : 'outside the window';
        },
        [x, y],
      );
      const isCovered = kind === 'storybook' && !top.startsWith('iframe');
      if (isCovered) {
        // As a user who scrolls the story until the button shows.
        await button.evaluate((host) =>
          host
            .shadowRoot!.querySelector('button')!
            .scrollIntoView({ block: 'center' }),
        );
        await page.waitForTimeout(300);
        const y2 = await button.evaluate((host) => {
          const box = host
            .shadowRoot!.querySelector('button')!
            .getBoundingClientRect();
          return box.y + box.height / 2;
        });
        await page.touchscreen.tap(x, offset!.y + y2);
      } else {
        await page.touchscreen.tap(x, y);
      }
      await page.waitForTimeout(700);
      const drawn = await story
        .locator('mx-modal-time-picker')
        .nth(index)
        .evaluate((picker) => {
          const dialog = picker.shadowRoot!.querySelector('dialog')!;
          const box = dialog.getBoundingClientRect();
          return dialog.open
            ? `${dialog.classList.contains('dial-view') ? (dialog.classList.contains('horizontal') ? 'horizontal dial' : 'vertical dial') : 'scroll fields'} ${Math.round(box.width)}x${Math.round(box.height)} at ${Math.round(box.x)},${Math.round(box.y)}, scrolls ${dialog.scrollHeight > dialog.clientHeight}`
            : 'NOT OPEN';
        });
      console.log(
        `${label}, story window ${place.window}, ${text}: button's bottom ${place.bottom}, in the story ${place.hit}, on the screen ${top}${isCovered ? ', COVERED, so scrolled to' : ''} -> ${drawn}`,
      );
      if (shots && index === 2)
        await page.screenshot({
          path: `${shots}/${name}-${width}x${height}-${kind}-open.png`,
        });
      await story
        .locator('mx-modal-time-picker')
        .nth(index)
        .evaluate((picker: any) => picker.close());
      await page.waitForTimeout(400);
    }
    await context.close();
  }
}
await browser.close();
