// A page with `interactive-widget=resizes-content` on a tablet: an on-screen keyboard makes the page's window lower. No
// keyboard is here, so the probe makes the window lower itself, after a touch on the field. Then the low dialog's input view:
// where its parts are, because an open keyboard on the owner's phone leaves about the text field's own height.
//
// PORT=6006 node .plan/date-pickers-1/probes/after-p2/keyboard-window.ts <chromium|firefox|webkit>
import { engine, launch, openStory, read } from '../p2/shared.ts';

const browser = await launch();
console.log('#', engine, browser.version());

{
  const page = await openStory(browser, 'form', [1024, 800]);
  const field = page.locator('mx-date-picker').first();
  await field.locator('.input').first().tap();
  await page.waitForTimeout(400);
  console.log(`1024x800, touch on the field: ${await read(page)}`);
  await page.setViewportSize({ width: 1024, height: 440 });
  await page.waitForTimeout(400);
  console.log(`1024x440, as with a keyboard: ${await read(page)}`);
  await field.locator('.input').first().tap();
  await page.waitForTimeout(400);
  console.log(`  a second touch, to move the caret: ${await read(page)}`);
  await page.context().close();
}

for (const window of [
  [871, 361],
  [865, 303],
] as const) {
  const page = await openStory(browser, 'modal', window);
  await page.locator('mx-button').first().click();
  await page.waitForTimeout(500);
  const dialog = page.locator('mx-modal-date-picker').first();
  await dialog.locator('.switch button').click();
  await page.waitForTimeout(500);
  await page.keyboard.type('12/3');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(400);
  const boxes = await dialog.evaluate((element: any) => {
    const root = element.shadowRoot;
    const field = root.querySelector('.field');
    const parts: Record<string, Element> = {
      'small text': root.querySelector('.label'),
      headline: root.querySelector('.headline'),
      'edit icon': root
        .querySelector('.switch')
        .shadowRoot.querySelector('button'),
      'the text field': field.shadowRoot.querySelector('.input'),
      'the field with its texts': field,
      'the error': root.querySelector('.error'),
      OK: root.querySelector('.confirm').shadowRoot.querySelector('button'),
    };
    return Object.entries(parts).map(([name, part]) => {
      const { top, bottom } = part.getBoundingClientRect();
      return `${name} ${Math.round(top)}-${Math.round(bottom)}`;
    });
  });
  console.log(
    `${window.join('x')}, input view with a wrong date: ${boxes.join(', ')}`,
  );

  if (process.env['SHOTS']) {
    await page.screenshot({
      path: `${process.env['SHOTS']}/input-${engine}-${window[1]}.png`,
    });
  }

  await page.context().close();
}

await browser.close();
