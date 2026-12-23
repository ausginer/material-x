// When does core's Spring show the value of the element's own style for a frame, in the
// carousel's prototype P3? P3 sets a backwards fill on its two springs, and this probe takes
// it away, or leaves it: node spring-fill.mjs <chromium|firefox|webkit> [headed]
// It needs P3's Storybook on port 6012.
import { createRequire } from 'node:module';
const root = new URL('../../..', import.meta.url).pathname;
const [engine, headed] = process.argv.slice(2);
const playwright = createRequire(root + '/packages/material-x/package.json')(
  'playwright',
);
const browser = await playwright[engine].launch({ headless: !headed });
console.log(
  '== ' +
    engine +
    ' ' +
    browser.version() +
    (headed ? ', a window' : ', headless'),
);
for (const fill of ['without', 'with'])
  for (const how of ['at rest', 'wheel']) {
    let wrong = 0,
      negative = 0;
    const samples = [];
    const page = await browser.newPage({
      viewport: { width: 720, height: 400 },
    });
    await page.addInitScript((fill) => {
      if (fill === 'with') return;
      const { updateTiming } = KeyframeEffect.prototype;
      KeyframeEffect.prototype.updateTiming = function (t) {
        return updateTiming.call(
          this,
          t.fill === 'both' ? { ...t, fill: 'forwards' } : t,
        );
      };
    }, fill);
    await page.goto(
      'http://127.0.0.1:6012/iframe.html?id=carousel-prototype-p3--playground&viewMode=story',
    );
    await page.waitForSelector('mx-carousel');
    await page.waitForTimeout(900);
    const box = await page.evaluate(() => {
      const c = (window.c = document.querySelector('mx-carousel'));
      c.parentElement.style.maxInlineSize = 'none';
      const { x, y } = c.getBoundingClientRect();
      return { x, y };
    });
    await page.mouse.move(box.x + 30, box.y + 150);
    for (let run = 0; run < 30; run++) {
      await page.evaluate(async (run) => {
        c.layout = 'multi-browse';
        await new Promise((r) => setTimeout(r, 700));
        c.scrollTo({ left: 3 * 194, behavior: 'instant' });
        await new Promise((r) => setTimeout(r, 200 + run));
      }, run);
      if (how === 'wheel')
        for (let i = 0; i < 12; i++) {
          void page.mouse.wheel(12, 0);
          await new Promise((r) => setTimeout(r, 16));
        }
      const reading = page.evaluate(async () => {
        const slot = c.shadowRoot.querySelector('slot');
        const read = [];
        c.layout = 'hero';
        for (let i = 0; i < 10; i++) {
          await new Promise(requestAnimationFrame);
          await new Promise((r) => {
            const { port1, port2 } = new MessageChannel();
            port1.onmessage = r;
            port2.postMessage(0);
          });
          read.push([
            +(+getComputedStyle(slot).getPropertyValue('--_rearrange')).toFixed(
              2,
            ),
            ...slot
              .getAnimations()
              .map((a) =>
                a.currentTime === null ? null : +a.currentTime.toFixed(1),
              ),
          ]);
        }
        return read;
      });
      if (how === 'wheel')
        for (let i = 0; i < 9; i++) {
          void page.mouse.wheel(12, 0);
          await new Promise((r) => setTimeout(r, 16));
        }
      const read = await reading;
      const isWrong = read.some(
        ([x], i) => x === 0 && read.slice(i + 1).some(([y]) => y > 0.2),
      );
      if (isWrong) wrong++;
      if (read.some(([, ...t]) => t.some((v) => v < 0))) negative++;
      if ((isWrong || run === 0) && samples.length < 4)
        samples.push(JSON.stringify(read));
    }
    console.log(
      fill +
        ' the fill, ' +
        how +
        ': of 30 changes, ' +
        wrong +
        ' show 0 for a frame before the motion, and ' +
        negative +
        ' have a current time below 0',
    );
    for (const line of samples)
      console.log('  [value, current times] in each frame: ' + line);
    await page.close();
  }
await browser.close();
