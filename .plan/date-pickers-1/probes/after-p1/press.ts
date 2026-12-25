// What the field learns from a press, and whether a field with inputmode="none" keeps typing (#936, after P1).
// A plain page: an input with a label, inside a shadow root as the field has them.
//
// node .plan/date-pickers-1/probes/after-p1/press.ts <chromium|firefox|webkit>
import { engine, launch } from '../p1/shared.ts';

const browser = await launch();
console.log(engine, browser.version());

for (const hasTouch of [false, true]) {
  const context = await browser.newContext({
    hasTouch,
    viewport: { width: 900, height: 700 },
  });
  const page = await context.newPage();
  await page.setContent('<x-field></x-field>');
  await page.evaluate(() => {
    const root = document
      .querySelector('x-field')!
      .attachShadow({ mode: 'open', delegatesFocus: true });
    root.innerHTML =
      '<label for="i" style="display:block">Date label</label><input id="i"><button>icon</button>';
    (window as any).seen = [];
    for (const type of ['pointerdown', 'click', 'focus']) {
      root.addEventListener(
        type,
        (event: any) => {
          (window as any).seen.push(
            `${type} on ${event.target.localName} ${event.constructor.name} pointerType=${JSON.stringify(event.pointerType)} detail=${event.detail}`,
          );
        },
        true,
      );
    }
  });
  for (const target of ['input', 'label', 'button']) {
    const locator = page.locator(target);
    await page.evaluate(() => {
      (window as any).seen.length = 0;
      (document.activeElement as any)?.blur();
    });
    await (hasTouch ? locator.tap() : locator.click());
    console.log(
      hasTouch ? 'touch' : 'mouse',
      target,
      await page.evaluate(() => (window as any).seen),
    );
  }
  await context.close();
}

const page = await browser.newPage();
await page.setContent('<input inputmode="none">');
await page.keyboard.press('Tab');
await page.keyboard.type('8/17/2026');
console.log(
  'inputmode=none, typed by a hardware keyboard:',
  await page.locator('input').inputValue(),
);
await browser.close();
