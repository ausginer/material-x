/** The two parts of a time that a picker sets. */
export type TimeUnit = 'hour' | 'minute';

/** What a time's attribute and form value hold: `HH:mm`, in 24 hours. */
export function formatTime(time: Temporal.PlainTime): string {
  return time.toString({ smallestUnit: 'minute' });
}

/** `value` without its seconds, or midnight for `null`. */
export function toMinutes(
  value: Temporal.PlainTime | string | null,
): Temporal.PlainTime {
  return Temporal.PlainTime.from(value ?? '00:00').round({
    smallestUnit: 'minute',
    roundingMode: 'trunc',
  });
}

type TimeConverter = Readonly<{
  from(value: string | null): Temporal.PlainTime;
  to(value: Temporal.PlainTime | null | undefined): string | null;
}>;

/** A time's attribute. A text that isn't a time reads as midnight. */
export const Time: TimeConverter = {
  from(value) {
    try {
      return toMinutes(value);
    } catch {
      return toMinutes(null);
    }
  },
  to: (value) => (value ? formatTime(value) : null),
};

export type HourCycle = 'auto' | 'h12' | 'h23';

/** The clock of a language, with the names that a picker announces and draws. */
export type Clock = Readonly<{
  is12: boolean;
  hour: string;
  minute: string;
  period: string;
  periods: readonly [am: string, pm: string];
}>;

/** The hour's number on a clock of 12 or of 24 hours. */
export function hourOnClock(hour: number, is12: boolean): number {
  return is12 ? hour % 12 || 12 : hour;
}

/**
 * The language of the nearest `lang`: the element's own, else its closest
 * ancestor's, across shadow roots.
 */
function readLanguage(element: Element): string | undefined {
  let current: Element | undefined = element;

  while (current) {
    const closest: Element | null = current.closest('[lang]');

    if (closest) {
      // An empty `lang` names no language.
      const language = closest.getAttribute('lang')!;
      return language === '' ? undefined : language;
    }

    current = (current.getRootNode() as Partial<ShadowRoot>).host;
  }

  return undefined;
}

export function readClock(element: Element, cycle: HourCycle | null): Clock {
  const language = readLanguage(element);
  const names = new Intl.DisplayNames(language, { type: 'dateTimeField' });
  const periods = new Intl.DateTimeFormat(language, {
    hour: 'numeric',
    hourCycle: 'h12',
    timeZone: 'UTC',
  });
  const period = (hour: number) =>
    periods
      .formatToParts(Date.UTC(2000, 0, 1, hour))
      .find(({ type }) => type === 'dayPeriod')!.value;

  return {
    is12:
      cycle === 'h12' ||
      (cycle !== 'h23' &&
        !!new Intl.DateTimeFormat(language, {
          hour: 'numeric',
        }).resolvedOptions().hour12),
    hour: names.of('hour')!,
    minute: names.of('minute')!,
    period: names.of('dayPeriod')!,
    periods: [period(9), period(21)],
  };
}
