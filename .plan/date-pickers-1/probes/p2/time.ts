// B4: the time of a field's first opening, and of making 20 fields, each with its dialog. The modules aren't minified and the
// machine is shared, so the numbers compare the cases and are no budget.
//
// PORT=6038 node .plan/date-pickers-1/probes/p2/time.ts <chromium|firefox|webkit>
import { engine, launch, openStory } from './shared.ts';

const browser = await launch();
console.log('#', engine, browser.version());

for (const [name, window] of [
  ['docked', [900, 700]],
  ['modal', [412, 780]],
] as const) {
  const runs: string[] = [];
  for (let run = 0; run < 3; run += 1) {
    const page = await openStory(browser, 'form', window);
    await page.waitForTimeout(500);
    runs.push(
      await page.evaluate(async () => {
        const toggle = document
          .querySelector('mx-date-picker')!
          .shadowRoot!.querySelector<HTMLElement>('.toggle')!;
        const start = performance.now();
        toggle.click();
        const script = performance.now() - start;
        await new Promise((resolve) =>
          requestAnimationFrame(() => setTimeout(resolve)),
        );
        return `${script.toFixed(0)}/${(performance.now() - start).toFixed(0)}`;
      }),
    );
    await page.context().close();
  }
  console.log(
    `first opening, ${name}, script/first frame in ms: ${runs.join(', ')}`,
  );
}

const page = await openStory(browser, 'three-dates', [900, 700]);
console.log(
  'time to make and connect 20, in ms, three runs:',
  await page.evaluate(() =>
    Object.fromEntries(
      ['mx-text-field', 'mx-date-picker', 'mx-modal-date-picker'].map(
        (name) => [
          name,
          [1, 2, 3]
            .map(() => {
              const box = document.createElement('div');
              const start = performance.now();
              for (let index = 0; index < 20; index += 1) {
                box.append(document.createElement(name));
              }
              document.body.append(box);
              box.getBoundingClientRect();
              const end = performance.now();
              box.remove();
              return Math.round(end - start);
            })
            .join(', '),
        ],
      ),
    ),
  ),
);
await browser.close();
