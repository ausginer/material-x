// Probe for the date pickers plan (#936): a hint of the field's date format, such as MM/DD/YYYY, made from Intl alone, in
// Playwright's Chromium, Firefox and WebKit, one engine at a time.
//
// node .plan/date-pickers-1/probes/format-hint.ts [chromium|firefox|webkit ...]
//
// A cased script repeats the first letter of the part's name in the language. Another script gives the name once.
import { chromium, firefox, webkit } from 'playwright';

const engines = { chromium, firefox, webkit };
const names = (
  process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(engines)
) as Array<keyof typeof engines>;

for (const name of names) {
  const browser = await engines[name].launch();
  const page = await browser.newPage();
  const lines = await page.evaluate(() =>
    [
      'en-US',
      'en-GB',
      'de',
      'fr',
      'es',
      'pt-BR',
      'it',
      'ru',
      'uk',
      'pl',
      'tr',
      'el',
      'ja',
      'ko',
      'zh',
      'ar-EG',
      'he',
      'fa',
      'th',
      'hi',
    ].map((locale) => {
      const fields = new Intl.DisplayNames(locale, { type: 'dateTimeField' });
      const format = new Intl.DateTimeFormat(locale, {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      });
      const hint = format
        .formatToParts(Temporal.PlainDate.from('2025-08-17'))
        .map(({ type, value }) => {
          if (type !== 'year' && type !== 'month' && type !== 'day')
            return value;
          const field = fields.of(type)!;
          const first = [...field][0]!;
          const upper = first.toLocaleUpperCase(locale);
          return upper === first.toLocaleLowerCase(locale)
            ? field
            : upper.repeat(type === 'year' ? 4 : 2);
        });
      return `${locale} ${hint.join('')}`;
    }),
  );
  console.log(`${name}: ${lines.join(' | ')}`);
  await browser.close();
}
