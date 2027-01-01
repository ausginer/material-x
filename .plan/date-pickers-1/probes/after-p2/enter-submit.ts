// The same cause as enter-key.ts, on every platform: whether Enter in a text field submits its form.
//
// PORT=6006 node .plan/date-pickers-1/probes/after-p2/enter-submit.ts <chromium|firefox|webkit>
import { engine, launch, openStory } from '../p2/shared.ts';

const browser = await launch();
console.log('#', engine, browser.version());
const page = await openStory(browser, 'three-dates', [900, 700]);

for (const tag of ['input', 'mx-text-field']) {
  await page.evaluate((name) => {
    const form = document.createElement('form');
    (globalThis as any).submits = 0;
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      (globalThis as any).submits++;
    });
    const field = document.createElement(name);
    const button = document.createElement('button');
    button.textContent = 'Submit';
    form.append(field, button);
    document.body.replaceChildren(form);
    field.focus();
  }, tag);
  await page.keyboard.type('a');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(200);
  console.log(
    `Enter in ${tag}, with a submit button: ${await page.evaluate(() => (globalThis as any).submits)} submit`,
  );
}

await browser.close();
