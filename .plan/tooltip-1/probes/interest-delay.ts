// Probe for the tooltip plan (#680), Q2: how long Chromium's interest invokers wait, with `interest-delay` at its
// initial value, before they show a `hint` popover on hover, and before they hide it once the pointer has left.
//
// node .plan/tooltip-1/probes/interest-delay.ts
import { chromium } from 'playwright';

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(`<button id="b" interestfor="p" style="margin: 100px">B</button>
<div id="p" popover="hint">Tip</div><div id="far" style="height: 40px">far</div>`);
console.log(`chromium ${browser.version()}`);
console.log(
  `  computed interest-delay-start: ${await page.evaluate(() => getComputedStyle(document.getElementById('b')!).getPropertyValue('interest-delay-start'))}`,
);
const at = async (event: 'open' | 'close') => {
  const start = Date.now();
  await page.waitForFunction(
    (open) => document.getElementById('p')!.matches(':popover-open') === open,
    event === 'open',
    { polling: 'raf', timeout: 5000 },
  );
  return Date.now() - start;
};
for (let i = 0; i < 3; i += 1) {
  await page.mouse.move(0, 0);
  await page.waitForTimeout(1500);
  const box = (await page.locator('#b').boundingBox())!;
  await page.mouse.move(box.x + 5, box.y + 5);
  const shown = await at('open');
  await page.mouse.move(0, 400);
  const hidden = await at('close');
  console.log(
    `  run ${i + 1}: shown after ${shown} ms, hidden after ${hidden} ms`,
  );
}
await browser.close();
