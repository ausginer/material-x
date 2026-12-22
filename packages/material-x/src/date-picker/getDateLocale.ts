import { toISO } from './ISODate.ts';

/** How a language writes, reads and lays out the dates of its calendar. */
export type DateLocale = Readonly<{
  /** The id of the language's calendar, such as `gregory` or `persian`. */
  calendar: string;
  /** The first day of the week, from 1, Monday, to 7, Sunday. */
  firstDay: number;
  /** The field's format, such as `MM/DD/YYYY`. */
  hint: string;
  /** The language's words for a month and a year, which name the lists. */
  monthField: string;
  yearField: string;
  /** The names of the days of the week, from the first. */
  weekdays: ReadonlyArray<Readonly<{ narrow: string; long: string }>>;
  /** The date as the field shows it. */
  formatField(date: Temporal.PlainDate): string;
  /** The date that a typed text gives, or `null` when it isn't one. */
  parse(text: string): Temporal.PlainDate | null;
  /** A day of the month or a year, in the language's digits. */
  formatNumber(value: number): string;
  formatFullDate(date: Temporal.PlainDate): string;
  formatHeadline(date: Temporal.PlainDate): string;
  formatRange(start: Temporal.PlainDate, end: Temporal.PlainDate): string;
  formatMonth(date: Temporal.PlainDate): string;
  formatShortMonth(date: Temporal.PlainDate): string;
  formatMonthYear(date: Temporal.PlainDate): string;
}>;

type DatePart = 'year' | 'month' | 'day';
type FieldPart = Readonly<{ type: string; value: string }>;

const DIGITS = /^\p{Nd}+$/u;
const DIGIT = /\p{Nd}/u;
const ISO_PARTS: readonly FieldPart[] = [
  { type: 'year', value: '' },
  { type: 'literal', value: '-' },
  { type: 'month', value: '' },
  { type: 'literal', value: '-' },
  { type: 'day', value: '' },
];

function isDatePart(type: string): type is DatePart {
  return type === 'year' || type === 'month' || type === 'day';
}

/**
 * The text with each decimal digit of any script as an ASCII one. A script's
 * ten digits are consecutive code points.
 */
function toASCIIDigits(text: string): string {
  return text.replaceAll(/\p{Nd}/gu, (digit) => {
    const point = digit.codePointAt(0)!;
    let zero = point;

    while (point - zero < 9 && DIGIT.test(String.fromCodePoint(zero - 1))) {
      zero -= 1;
    }

    return String(point - zero);
  });
}

const ISO_ORDER: readonly DatePart[] = ['year', 'month', 'day'];

/** The date of `calendar` whose parts, in `order`, are `groups`. */
function readDate(
  order: readonly DatePart[],
  groups: readonly string[],
  calendar: string,
): Temporal.PlainDate | null {
  if (groups.length !== 3 || groups[order.indexOf('year')]!.length !== 4) {
    return null;
  }

  const [year, month, day] = ISO_ORDER.map((type) =>
    Number(groups[order.indexOf(type)]),
  );

  try {
    return toISO(
      Temporal.PlainDate.from(
        { calendar, year: year!, month: month!, day: day! },
        { overflow: 'reject' },
      ),
    );
  } catch {
    return null;
  }
}

/** The language of the nearest `lang` attribute, across shadow roots. */
export function getLanguage(host: Element): string | undefined {
  let element: Element | undefined = host;

  while (element) {
    const language = element.getAttribute('lang');

    if (language !== null) {
      return language || undefined;
    }

    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    const { host: shadowHost } = element.getRootNode() as Partial<ShadowRoot>;
    element = element.parentElement ?? shadowHost;
  }

  return undefined;
}

function createDateLocale(language?: string): DateLocale {
  const create = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(language, options);
  const field = create({ year: 'numeric', month: '2-digit', day: '2-digit' });
  const { locale, calendar, numberingSystem } = field.resolvedOptions();
  const full = create({ dateStyle: 'full' });
  const headline = create({ weekday: 'short', month: 'short', day: 'numeric' });
  const range = create({ month: 'short', day: 'numeric' });
  const month = create({ month: 'long' });
  const shortMonth = create({ month: 'short' });
  const monthYear = create({ month: 'long', year: 'numeric' });
  const number = new Intl.NumberFormat(locale, {
    numberingSystem,
    useGrouping: false,
  });
  const narrowWeekday = create({ weekday: 'narrow' });
  const longWeekday = create({ weekday: 'long' });
  const names = new Intl.DisplayNames(locale, { type: 'dateTimeField' });
  const { firstDay } = new Intl.Locale(locale).getWeekInfo();

  // The day itself doesn't matter: its parts give the order, the separators
  // and whether the calendar writes a date in digits alone.
  const sample = Temporal.PlainDate.from('2025-08-17');
  const ownParts: readonly FieldPart[] = field.formatToParts(sample);
  const isNumeric = ownParts.every(
    ({ type, value }) =>
      type === 'literal' || (isDatePart(type) && DIGITS.test(value)),
  );
  const parts = isNumeric ? ownParts : ISO_PARTS;
  const order = parts.map(({ type }) => type).filter(isDatePart);

  // A cased script repeats the first letter of the part's name. Another script
  // gives the name once.
  const hint = parts
    .map(({ type, value }) => {
      if (!isDatePart(type)) {
        return value;
      }

      const name = names.of(type)!;
      const [first] = name;
      const upper = first!.toLocaleUpperCase(locale);

      return upper === first!.toLocaleLowerCase(locale)
        ? name
        : upper.repeat(type === 'year' ? 4 : 2);
    })
    .join('');

  const monday = Temporal.PlainDate.from('2024-01-01');

  return {
    calendar,
    firstDay,
    hint,
    monthField: names.of('month')!,
    yearField: names.of('year')!,
    weekdays: Array.from({ length: 7 }, (_, index) => {
      const day = monday.add({ days: firstDay - 1 + index });

      return {
        narrow: narrowWeekday.format(day),
        long: longWeekday.format(day),
      };
    }),
    formatField: (date) =>
      isNumeric ? field.format(toISO(date)) : toISO(date).toString(),
    parse(text) {
      const digits = toASCIIDigits(text).trim();
      let groups: readonly string[] = digits.match(/\d+/gu) ?? [];

      if (groups.length === 1 && groups[0]!.length === 8) {
        let at = 0;
        groups = order.map((type) => {
          const begin = at;
          at += type === 'year' ? 4 : 2;

          return digits.slice(begin, at);
        });
      } else if (/^\d{4}-\d{1,2}-\d{1,2}$/u.test(digits)) {
        // The ISO form, in every locale. The locale's own calendar may write a
        // date in the same form, as the Persian one does, so the reading whose
        // year is nearer to this one is taken.
        const iso = readDate(ISO_ORDER, groups, 'iso8601');
        const own = isNumeric ? readDate(ISO_ORDER, groups, calendar) : null;
        const { year } = Temporal.Now.plainDateISO();

        return iso &&
          own &&
          Math.abs(own.year - year) < Math.abs(iso.year - year)
          ? own
          : (iso ?? own);
      }

      return readDate(order, groups, isNumeric ? calendar : 'iso8601');
    },
    formatNumber: (value) => number.format(value),
    formatFullDate: (date) => full.format(toISO(date)),
    formatHeadline: (date) => headline.format(toISO(date)),
    formatRange: (start, end) => range.formatRange(toISO(start), toISO(end)),
    formatMonth: (date) => month.format(toISO(date)),
    formatShortMonth: (date) => shortMonth.format(toISO(date)),
    formatMonthYear: (date) => monthYear.format(toISO(date)),
  };
}

const locales = new Map<string | undefined, DateLocale>();

/** The formats of `language`, or of the browser's language without one. */
export function getDateLocale(language?: string): DateLocale {
  let locale = locales.get(language);

  if (!locale) {
    locale = createDateLocale(language);
    locales.set(language, locale);
  }

  return locale;
}
