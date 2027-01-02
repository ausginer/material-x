/** Which clock a picker shows: its language's, or one of 12 or of 24 hours. */
export type HourCycle = 'auto' | 'h12' | 'h23';

/** The clock that a picker shows, and its names in the picker's language. */
export type Clock = Readonly<{
  /** Whether the hours go from 1 to 12, in two periods of the day. */
  is12Hour: boolean;
  /** The language's words for an hour, a minute and the periods of the day. */
  hour: string;
  minute: string;
  period: string;
  /** The names of the two periods, such as AM and PM. */
  periods: readonly [am: string, pm: string];
}>;

/** An hour in each period of a day in UTC, in milliseconds. */
const IN_PERIODS = [9 * 3_600_000, 21 * 3_600_000] as const;

/** The clock of `language`, which is the browser's when it is `undefined`. */
export function getClock(
  language: string | undefined,
  hourcycle: HourCycle | null,
): Clock {
  const names = new Intl.DisplayNames(language, { type: 'dateTimeField' });
  const format = new Intl.DateTimeFormat(language, {
    hour: 'numeric',
    hourCycle: 'h12',
    timeZone: 'UTC',
  });
  const [am, pm] = IN_PERIODS.map(
    (time) =>
      format.formatToParts(time).find(({ type }) => type === 'dayPeriod')!
        .value,
  );

  return {
    is12Hour:
      hourcycle === 'h12' ||
      (hourcycle !== 'h23' &&
        !!new Intl.DateTimeFormat(language, {
          hour: 'numeric',
        }).resolvedOptions().hour12),
    hour: names.of('hour')!,
    minute: names.of('minute')!,
    period: names.of('dayPeriod')!,
    periods: [am!, pm!],
  };
}
