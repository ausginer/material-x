// Which radio each arrow key moves to, in a native radio group, in each
// engine, with `dir="rtl"` and `dir="ltr"`. Run from the repository root:
//
//     node .plan/roving-rtl-1/probes/native-radio-rtl.ts
//
// Three radios a, b, c in tree order; focus and check b, press one key, and
// print the radio that is focused and checked after it.
import { chromium, firefox, webkit } from 'playwright';

const KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'] as const;

for (const engine of [chromium, firefox, webkit]) {
  const browser = await engine.launch();
  const page = await browser.newPage();

  for (const dir of ['ltr', 'rtl'] as const) {
    const row: string[] = [];

    for (const key of KEYS) {
      // oxlint-disable-next-line no-await-in-loop
      await page.setContent(
        `<div dir="${dir}">` +
          ['a', 'b', 'c']
            .map(
              (v) =>
                `<label><input type="radio" name="g" value="${v}">${v}</label>`,
            )
            .join('') +
          '</div>',
      );
      // oxlint-disable-next-line no-await-in-loop
      await page.locator('input[value=b]').check();
      // oxlint-disable-next-line no-await-in-loop
      await page.locator('input[value=b]').focus();
      // oxlint-disable-next-line no-await-in-loop
      await page.keyboard.press(key);
      // oxlint-disable-next-line no-await-in-loop
      const result = await page.evaluate(() => {
        const focused = (document.activeElement as HTMLInputElement).value;
        const checked =
          document.querySelector<HTMLInputElement>('input:checked')!.value;
        return `${focused}/${checked}`;
      });
      row.push(`${key}=${result}`);
    }

    console.log(
      `${engine.name()} ${browser.version()} ${dir}: ${row.join(' ')}`,
    );
  }

  // oxlint-disable-next-line no-await-in-loop
  await browser.close();
}
