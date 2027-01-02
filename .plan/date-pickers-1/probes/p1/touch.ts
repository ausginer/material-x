import { devices } from 'playwright';
import { engine, focus, launch, openStory, shots } from './shared.ts';

// An emulated phone has no on-screen keyboard, so this reads what decides it:
// whether a tap focuses the editable field, and where the calendar is, beside
// the height that a keyboard would take.
const KEYBOARD = 300;
const browser = await launch();
const { isMobile, hasTouch, viewport, userAgent, deviceScaleFactor } =
  devices['Pixel 7'];
const options =
  engine === 'firefox'
    ? { hasTouch, viewport }
    : { isMobile, hasTouch, viewport, userAgent, deviceScaleFactor };
console.log(`# ${engine} ${browser.version()}, ${JSON.stringify(viewport)}`);

let page = await openStory(browser, 'docked', '', options);
await page.locator('mx-docked-date-picker .input').tap();
await page.waitForTimeout(500);
console.log('A5 tap on the field:', await focus(page));
console.log(
  'A5 boxes:',
  JSON.stringify(
    await page.evaluate((keyboard) => {
      const root = document.querySelector('mx-docked-date-picker')!.shadowRoot!;
      const popup = root.querySelector('.popup')!;
      const field = root.querySelector('.input')!.getBoundingClientRect();
      const { top, bottom, left, right } = popup.getBoundingClientRect();
      return {
        open: popup.matches(':popover-open'),
        field: [field.top, field.bottom],
        calendar: { top, bottom, left, right },
        window: [innerWidth, innerHeight],
        aboveKeyboard: innerHeight - keyboard,
      };
    }, KEYBOARD),
  ),
);
await page.screenshot({ path: `${shots}/touch-${engine}.png` });
await page.context().close();

// A6, the first opening, in a page of its own each time. The modules are
// Storybook's, not minified.
for (const [story, tag] of [
  ['docked', 'mx-docked-date-picker'],
  ['modal', 'mx-modal-date-picker'],
  ['modal-range', 'mx-modal-date-range-picker'],
] as const) {
  const times: string[] = [];
  for (let run = 0; run < 3; run++) {
    page = await openStory(browser, story);
    times.push(
      await page.evaluate(async (name) => {
        const picker = document.querySelector(name)!;
        const open = async () => {
          const start = performance.now();
          if (name === 'mx-docked-date-picker') {
            picker.shadowRoot!.querySelector<HTMLElement>('.toggle')!.click();
          } else {
            (picker as unknown as { showModal(): void }).showModal();
          }
          const script = performance.now() - start;
          await new Promise((resolve) => {
            requestAnimationFrame(() => setTimeout(resolve));
          });
          return `${script.toFixed(0)}/${(performance.now() - start).toFixed(0)}`;
        };
        return await open();
      }, tag),
    );
    await page.context().close();
  }
  console.log(
    `A6 ${tag}, first opening, script/first frame in ms:`,
    times.join(', '),
  );
}
await browser.close();
