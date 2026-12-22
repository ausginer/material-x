// Probe for the date pickers plan (#936): which parts of Temporal and Intl the pickers can rest on, in Playwright's
// Chromium, Firefox and WebKit, one engine at a time.
//
// node .plan/date-pickers-1/probes/temporal.ts [chromium|firefox|webkit ...]
import { chromium, firefox, webkit } from 'playwright';

const engines = { chromium, firefox, webkit };
const names = (
  process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(engines)
) as Array<keyof typeof engines>;

for (const name of names) {
  const browser = await engines[name].launch();
  const page = await browser.newPage();
  const result = await page.evaluate(() => {
    const read = (f: () => unknown) => {
      try {
        const value = f();
        return value === undefined ? 'undefined' : value;
      } catch (e) {
        return `throws ${(e as Error).name}: ${(e as Error).message}`;
      }
    };
    const T = (globalThis as any).Temporal;
    const out: Record<string, unknown> = { temporal: typeof T };
    if (!T) {
      out.weekInfo = read(() =>
        JSON.stringify((new Intl.Locale('en-US') as any).getWeekInfo()),
      );
      return out;
    }
    const d = T.PlainDate.from('2025-08-17');
    const parts = (locale: string, options: object, date: unknown = d) =>
      new Intl.DateTimeFormat(locale, options as any)
        .formatToParts(date as any)
        .map((p) => `${p.type}:${p.value}`)
        .join('|');
    out.now = read(() => T.Now.plainDateISO().toString());
    out.dayOfWeek = read(() => d.dayOfWeek);
    out.overflow = read(() =>
      T.PlainDate.from('2025-01-31').add({ months: 1 }).toString(),
    );
    out.invalid = read(() => T.PlainDate.from('2025-02-30').toString());
    out.rejectParts = read(() =>
      T.PlainDate.from(
        { year: 2025, month: 2, day: 30 },
        { overflow: 'reject' },
      ).toString(),
    );
    out.dateTimeString = read(() =>
      T.PlainDate.from('2025-08-17T10:00').toString(),
    );
    out.compare = read(() => T.PlainDate.compare(d, d.add({ days: 1 })));
    out.localeString = read(() =>
      d.toLocaleString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      }),
    );
    for (const locale of [
      'en-US',
      'en-GB',
      'de',
      'ja',
      'fr-CA',
      'fa-IR',
      'ar-SA',
      'th-TH',
      'he',
    ])
      out[`numeric ${locale}`] = read(() =>
        parts(locale, { year: 'numeric', month: '2-digit', day: '2-digit' }),
      );
    out.defaultCalendars = read(() =>
      ['fa-IR', 'ar-SA', 'th-TH']
        .map((l) => new Intl.DateTimeFormat(l).resolvedOptions().calendar)
        .join(','),
    );
    out.formatRange = read(() =>
      (
        new Intl.DateTimeFormat('en-US', {
          month: 'short',
          day: 'numeric',
        }) as any
      ).formatRange(d, d.add({ days: 6 })),
    );
    out.monthYear = read(() =>
      new Intl.DateTimeFormat('en-US', {
        month: 'long',
        year: 'numeric',
      }).format(d),
    );
    out.monthNamesUk = read(
      () =>
        new Intl.DateTimeFormat('uk', { month: 'long' }).format(d) +
        ' / ' +
        new Intl.DateTimeFormat('uk', {
          month: 'long',
          year: 'numeric',
        }).format(d),
    );
    out.narrowWeekday = read(() =>
      ['narrow', 'short', 'long']
        .map((weekday) =>
          new Intl.DateTimeFormat('en-US', { weekday } as any).format(d),
        )
        .join(','),
    );
    for (const cal of ['persian', 'islamic-umalqura', 'buddhist', 'hebrew'])
      out[`calendar ${cal}`] = read(() => {
        const c = d.withCalendar(cal);
        return `${c.year}-${c.month}-${c.day} months:${c.monthsInYear} days:${c.daysInMonth} ${c}`;
      });
    out.persianParts = read(() =>
      parts(
        'fa-IR',
        { calendar: 'persian', day: 'numeric' },
        d.withCalendar('persian'),
      ),
    );
    for (const locale of ['en-US', 'en-GB', 'de', 'ar-EG', 'fa-IR'])
      out[`weekInfo ${locale}`] = read(() =>
        JSON.stringify((new Intl.Locale(locale) as any).getWeekInfo()),
      );
    out.dir = read(() =>
      JSON.stringify((new Intl.Locale('ar') as any).getTextInfo()),
    );
    // Cost: one month of 42 days, formatted for its accessible names.
    const format = new Intl.DateTimeFormat('en-US', { dateStyle: 'full' });
    const start = performance.now();
    for (let n = 0; n < 100; n++) {
      let day = d.with({ day: 1 });
      for (let i = 0; i < 42; i++) {
        format.format(day);
        day = day.add({ days: 1 });
      }
    }
    out.monthMs = ((performance.now() - start) / 100).toFixed(3);
    return out;
  });
  console.log(`== ${name} ${browser.version()}`);
  for (const [key, value] of Object.entries(result))
    console.log(`${key}: ${String(value)}`);
  await browser.close();
}
