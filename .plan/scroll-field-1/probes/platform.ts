// Two platform facts behind prototype P1 (#956), on plain elements without material-x.
//
// node .plan/scroll-field-1/probes/platform.ts <chromium|firefox|webkit>
//
// 1. Whether a wheel at the end of a container with `overscroll-behavior: contain` scrolls the page.
// 2. Whether `select()` in a `focus` listener survives the focus that `showModal()` gives.
import { chromium, firefox, webkit } from 'playwright';

const name = process.argv[2] as 'chromium' | 'firefox' | 'webkit';
const browser = await { chromium, firefox, webkit }[name].launch();
const page = await browser.newPage({ viewport: { width: 600, height: 500 } });
const line = (key: string, value: string) =>
  console.log(`${name} ${browser.version()} ${key}: ${value}`);

for (const [key, snap] of [
  ['without snapping', ''],
  ['with mandatory snapping', 'scroll-snap-type: y mandatory;'],
] as const) {
  await page.setContent(`
    <!doctype html>
    <body style="margin: 0; height: 3000px">
      <div id="box" style="margin-top: 200px; width: 200px; height: 120px; overflow: hidden scroll; overscroll-behavior: contain; ${snap}">
        ${'<div style="height: 60px; scroll-snap-align: center">row</div>'.repeat(20)}
      </div>`);
  for (const [end, top, dy] of [
    ['the first', 0, -100],
    ['the last', 99999, 100],
  ] as const) {
    await page.evaluate((to) => {
      scrollTo(0, 100);
      document.querySelector('#box')!.scrollTop = to;
    }, top);
    // Longer than Firefox keeps a wheel's target.
    await page.waitForTimeout(2500);
    await page.mouse.move(100, 160);
    for (let i = 0; i < 5; i += 1) {
      await page.mouse.wheel(0, dy);
      await page.waitForTimeout(30);
    }
    await page.waitForTimeout(700);
    line(
      `contain, ${key}, a wheel past ${end}`,
      await page.evaluate(() => `page from 100 to ${Math.round(scrollY)}`),
    );
  }
}

await page.setContent(`
  <!doctype html>
  <dialog><input value="72"></dialog>
  <input id="outside" value="72">`);
for (const [key, run] of [
  ['select() in the listener', 'input.select()'],
  [
    'and again in a microtask',
    'input.select(); queueMicrotask(() => input.select())',
  ],
] as const) {
  line(
    `selection after showModal(), ${key}`,
    await page.evaluate(async (code) => {
      const dialog = document.querySelector('dialog')!;
      const input = document.createElement('input');
      input.value = '72';
      dialog.replaceChildren(input);
      input.addEventListener('focus', () => {
        // eslint-disable-next-line no-new-func, @typescript-eslint/no-implied-eval
        new Function('input', code)(input);
      });
      dialog.showModal();
      await new Promise((resolve) => setTimeout(resolve, 100));
      const text = `${input.selectionStart} to ${input.selectionEnd} of 2, focused ${document.activeElement === input}`;
      dialog.close();
      return text;
    }, run),
  );
}
await browser.close();
