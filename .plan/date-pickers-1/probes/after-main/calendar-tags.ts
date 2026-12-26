// Probe for the date pickers plan (#936): whether Temporal takes the calendar that Intl.DateTimeFormat resolves a
// language tag to, in Playwright's Chromium, Firefox and WebKit.
//
// node .plan/date-pickers-1/probes/after-main/calendar-tags.ts
import { chromium, firefox, webkit } from 'playwright';

for (const engine of [chromium, firefox, webkit]) {
  const browser = await engine.launch();
  const page = await browser.newPage();
  const lines = await page.evaluate(() =>
    [
      'ar-SA',
      'ar-SA-u-ca-islamic',
      'ar-SA-u-ca-islamic-umalqura',
      'ar-SA-u-ca-islamic-rgsa',
      'ar-SA-u-ca-islamic-civil',
      'fa',
    ].map((tag) => {
      const { calendar } = new Intl.DateTimeFormat(tag).resolvedOptions();
      const date = Temporal.PlainDate.from('2025-08-17');

      try {
        return `  ${tag}: ${calendar}, ${date.withCalendar(calendar).toString()}`;
      } catch (error) {
        return `  ${tag}: ${calendar}, throws ${String(error)}`;
      }
    }),
  );

  console.log(`${engine.name()} ${browser.version()}`);
  console.log(lines.join('\n'));
  await browser.close();
}
