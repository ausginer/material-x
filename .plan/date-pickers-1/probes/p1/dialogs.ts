import type { Page } from 'playwright';
import { engine, focus, launch, openStory } from './shared.ts';

const browser = await launch();
console.log(`# ${engine} ${browser.version()}`);
const state = async (page: Page) =>
  await page.evaluate(() => {
    const picker = document.querySelector<
      HTMLElement & { open: boolean; mode: string | null }
    >('mx-modal-date-picker, mx-modal-date-range-picker')!;
    const root = picker.shadowRoot!;
    return [
      picker.open ? 'open' : 'closed',
      root.querySelector('.date')!.textContent || '(empty)',
      `confirm ${root.querySelector('.confirm')!.hasAttribute('disabled') ? 'disabled' : 'enabled'}`,
      `mode ${picker.mode}`,
      document
        .querySelector('#storybook-root pre')!
        .textContent!.replaceAll('\n', '; '),
    ];
  });

for (const [story, tag, args] of [
  ['modal-range', 'mx-modal-date-range-picker', 'layout:basic'],
  ['modal', 'mx-modal-date-picker', ''],
] as const) {
  const page = await openStory(browser, story, args);
  const say = async (name: string) => {
    await page.waitForTimeout(250);
    console.log(
      `${story}, ${name}:`,
      JSON.stringify([...(await state(page)), await focus(page)]),
    );
  };
  const open = async () => await page.locator('mx-button').first().click();
  const day = async (name: string) =>
    await page.locator(`${tag} .day[aria-label*="${name}"]`).first().click();
  const action = (name: string) => page.locator(`${tag} .${name} button`);
  await open();
  await say('opened');
  await day('December 10');
  await say('December 10');
  if (story === 'modal-range') {
    await day('December 7');
    await say('December 7, earlier, starts again');
    await day('December 16');
    await say('December 16');
    await day('December 22');
    await say('December 22, starts again');
    await day('December 22');
    await say('December 22 again, one day');
  }
  await page.keyboard.press('Escape');
  await say('Escape drops it');
  await open();
  await say('opened again');
  await action('switch').click();
  await say('the text view');
  await action('confirm').click();
  await say('OK on an empty field');
  await page.keyboard.type('02/30/2027');
  await action('confirm').click();
  await say('OK on February 30');
  console.log(
    `${story}, texts:`,
    JSON.stringify(
      await page.evaluate(
        (name) =>
          [
            ...document
              .querySelector(name)!
              .shadowRoot!.querySelectorAll('mx-text-field'),
          ].map((field) => [
            field.value,
            field.error,
            [...field.querySelectorAll<HTMLElement>('[slot=support]')]
              .filter((support) => !support.hidden)
              .map(
                (support) =>
                  support.querySelector('slot')?.assignedNodes()[0]
                    ?.textContent ?? support.textContent,
              ),
          ]),
        tag,
      ),
    ),
  );
  const fields = page.locator(`${tag} mx-text-field input`);
  await fields.first().fill('01/05/2027');
  if (story === 'modal-range') {
    await fields.nth(1).fill('01/02/2027');
    await action('confirm').click();
    await say('OK on an end before the start');
    await fields.nth(1).fill('01/20/2027');
  }
  await action('switch').click();
  await say('back in the calendar with the typed date');
  await action('confirm').click();
  await say('OK');
  await page.evaluate((name) => {
    document
      .querySelector(name)!
      .addEventListener('cancel', (event) => event.preventDefault(), {
        once: true,
      });
  }, tag);
  await open();
  await page.locator(`${tag} .cancel button`).click();
  await say('Cancel, prevented');
  await page.mouse.click(5, 5);
  await say('a press on the scrim');
  await page.context().close();
}
await browser.close();
