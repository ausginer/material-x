// Probe for the date pickers plan (#936): whether Temporal takes the calendar that Intl.DateTimeFormat resolves a
// language tag to, what the calendar `islamic-tbla` gives in its place, and whether what the time pickers and the
// scroll field ask of Intl works with such a tag. In Playwright's Chromium, Firefox and WebKit.
//
// node .plan/date-pickers-1/probes/after-main/calendar-tags.ts
import { chromium, firefox, webkit } from 'playwright';

for (const engine of [chromium, firefox, webkit]) {
  const browser = await engine.launch();
  const page = await browser.newPage();
  const lines = await page.evaluate(() => {
    const date = Temporal.PlainDate.from('2025-08-17');
    const read = (get: () => unknown): string => {
      try {
        return String(get());
      } catch (error) {
        return `throws ${String(error)}`;
      }
    };
    const resolve = (tag: string, calendar?: string) =>
      new Intl.DateTimeFormat(tag, { calendar }).resolvedOptions();

    const own = [
      'ar-SA',
      'ar-SA-u-ca-islamic',
      'ar-SA-u-ca-islamic-umalqura',
      'ar-SA-u-ca-islamic-rgsa',
      'ar-SA-u-ca-islamic-civil',
      'fa',
    ].map((tag) => {
      const { calendar } = resolve(tag);

      return `${tag}: ${calendar}, ${read(() => date.withCalendar(calendar))}`;
    });

    const refused = [
      ...new Set([
        ...Intl.supportedValuesOf('calendar'),
        'islamic',
        'islamic-rgsa',
      ]),
    ].filter((id) =>
      read(() =>
        date.withCalendar(resolve(`en-u-ca-${id}`).calendar),
      ).startsWith('throws'),
    );

    const tags = [
      'ar-SA-u-ca-islamic-nu-latn',
      'ar-SA-u-ca-islamic-rgsa-nu-latn',
      'fa-u-ca-islamic',
    ];
    const replaced = tags.map((tag) => {
      const format = (calendar?: string) =>
        new Intl.DateTimeFormat(tag, {
          calendar,
          day: 'numeric',
          month: 'numeric',
          year: 'numeric',
        })
          .formatToParts(date)
          .filter(({ type }) => type !== 'literal')
          .map(({ type, value }) => `${type} ${value}`)
          .join(' ');
      const { calendar, numberingSystem } = resolve(tag, 'islamic-tbla');
      const { year, month, day } = date.withCalendar(calendar);

      return `${tag}: Intl's own [${format()}]; with islamic-tbla: ${calendar}, ${numberingSystem}, Intl [${format('islamic-tbla')}], Temporal ${year}-${month}-${day}`;
    });

    const others = tags.map((tag) => {
      const time = read(() => {
        const names = new Intl.DisplayNames(tag, { type: 'dateTimeField' });
        const parts = new Intl.DateTimeFormat(tag, {
          hour: 'numeric',
          hourCycle: 'h12',
          timeZone: 'UTC',
        }).formatToParts(Date.UTC(2000, 0, 1, 9));

        return `${names.of('hour')}, ${parts.find(({ type }) => type === 'dayPeriod')?.value}`;
      });
      const separator = read(() =>
        new Intl.NumberFormat(tag, { numberingSystem: 'latn' }).format(1.5),
      );

      return `${tag}: time picker ${time}; scroll field ${separator}`;
    });

    return [
      ...own,
      `refused: ${refused.join(', ') || 'none'}`,
      ...replaced,
      ...others,
    ];
  });

  console.log(`${engine.name()} ${browser.version()}`);
  console.log(lines.map((line) => `  ${line}`).join('\n'));
  await browser.close();
}
