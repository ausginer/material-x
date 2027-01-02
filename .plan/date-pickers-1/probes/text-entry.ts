// Probe for the date pickers plan (#936): reading a typed date with Intl's order of the parts and Temporal, and the
// month grid's arithmetic, in calendars that aren't Gregorian. Runs in Node, whose Temporal and Intl are V8's.
//
// node .plan/date-pickers-1/probes/text-entry.ts
function fieldFormat(locale: string | undefined) {
  const format = new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const parts = format.formatToParts(
    Temporal.PlainDate.from('2025-08-17') as never,
  );
  const digits = (s: string) => /^\p{Nd}+$/u.test(s);
  const numeric = parts.every(
    (p) =>
      p.type === 'literal' ||
      (['year', 'month', 'day'].includes(p.type) && digits(p.value)),
  );
  return {
    format,
    parts,
    numeric,
    calendar: format.resolvedOptions().calendar,
  };
}

/** Every decimal digit block of Unicode is ten code points in order, so a digit's value is its place in its block. */
const toASCII = (text: string) =>
  text.replace(/\p{Nd}/gu, (c) => {
    const point = c.codePointAt(0)!;
    let zero = point;
    while (/\p{Nd}/u.test(String.fromCodePoint(zero - 1)) && point - zero < 9)
      zero--;
    return String(point - zero);
  });

function parse(text: string, locale?: string) {
  const { parts, numeric, calendar } = fieldFormat(locale);
  const cal = numeric ? calendar : 'gregory';
  const order = numeric
    ? parts.filter((p) => p.type !== 'literal').map((p) => p.type)
    : ['year', 'month', 'day'];
  let groups: string[] = toASCII(text).match(/\d+/g) ?? [];
  let types = order;
  if (groups.length === 1 && groups[0]!.length === 8) {
    const run = groups[0]!;
    let at = 0;
    groups = order.map((t) => run.slice(at, (at += t === 'year' ? 4 : 2)));
  } else if (groups[0]?.length === 4) types = ['year', 'month', 'day'];
  if (groups.length !== 3) return null;
  const f = Object.fromEntries(types.map((t, i) => [t, groups[i]!])) as Record<
    string,
    string
  >;
  if (f.year!.length !== 4) return null;
  try {
    return Temporal.PlainDate.from(
      { calendar: cal, year: +f.year!, month: +f.month!, day: +f.day! },
      { overflow: 'reject' },
    )
      .withCalendar('iso8601')
      .toString();
  } catch {
    return null;
  }
}

for (const [text, locale] of [
  ['08/17/2025', 'en-US'],
  ['8-17-2025', 'en-US'],
  ['8 17 2025', 'en-US'],
  ['8.17.2025', 'en-US'],
  ['08172323', 'en-US'],
  ['2025-08-17', 'en-US'],
  ['17/08/2025', 'en-US'],
  ['02/30/2025', 'en-US'],
  ['8/17/25', 'en-US'],
  ['tomorrow', 'en-US'],
  ['17/08/2025', 'en-GB'],
  ['17082025', 'de'],
  ['2025/8/17', 'ja'],
  ['۱۴۰۴/۰۵/۲۶', 'fa-IR'],
  ['1404/5/26', 'fa-IR'],
  ['١٧/٠٨/٢٠٢٥', 'ar-EG'],
  ['17/08/2568', 'th-TH'],
] as const)
  console.log(`${locale} "${text}" -> ${parse(text, locale)}`);

for (const locale of [
  'he-u-ca-hebrew',
  'ja-u-ca-japanese',
  'zh-u-ca-chinese',
  'ar-SA-u-ca-islamic-umalqura',
  'am-u-ca-ethiopic',
  'fa',
  'th',
]) {
  const { parts, numeric, calendar } = fieldFormat(locale);
  console.log(
    `${locale} ${calendar} numeric=${numeric} ${parts.map((p) => p.type + ':' + p.value).join('|')}`,
  );
}

// Six rows of seven hold every month of these calendars; months per year vary.
for (const cal of [
  'gregory',
  'persian',
  'hebrew',
  'islamic-umalqura',
  'ethiopic',
  'chinese',
  'japanese',
]) {
  let month = Temporal.PlainDate.from('1990-01-01')
    .withCalendar(cal)
    .with({ day: 1 });
  let rows = 0;
  const months = new Set<number>();
  const days = new Set<number>();
  for (let i = 0; i < 600; i++) {
    for (let firstDay = 1; firstDay <= 7; firstDay++)
      rows = Math.max(
        rows,
        Math.ceil(
          (((month.dayOfWeek - firstDay + 7) % 7) + month.daysInMonth) / 7,
        ),
      );
    months.add(month.monthsInYear);
    days.add(month.daysInMonth);
    month = month.add({ months: 1 });
  }
  console.log(
    `${cal}: rows<=${rows} monthsInYear=${[...months].sort()} daysInMonth=${[...days].sort((a, b) => a - b)}`,
  );
}
