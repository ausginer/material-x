/** What a page writes to a property that holds a time. */
export type TimeInput = Temporal.PlainTime | string | null;

/**
 * A time of day as the pickers keep it, in whole minutes since midnight. A
 * number needs no `Temporal`, so the elements can be defined and drawn in a
 * browser without it.
 */
export type Minutes = number;

/** The minutes from midnight to noon, where the second period starts. */
export const NOON: Minutes = 720;

/** The hour of `time` as the clock shows it: 1 to 12, or 0 to 23. */
export function toShownHour(time: Minutes, is12Hour: boolean): number {
  const hour = Math.floor(time / 60);

  return is12Hour ? hour % 12 || 12 : hour;
}

/**
 * `time` with `hour`, which is as {@link toShownHour} gives it. In a clock of
 * 12 hours the period of the day stays.
 */
export function withShownHour(
  time: Minutes,
  hour: number,
  is12Hour: boolean,
): Minutes {
  return (
    (time % 60) +
    (is12Hour ? (hour % 12) * 60 + (time < NOON ? 0 : NOON) : hour * 60)
  );
}

/** `number` in two digits. */
export function toTwoDigits(number: number): string {
  return String(number).padStart(2, '0');
}

/**
 * The time that a page wrote, as a time or as its ISO 8601 text, such as
 * `07:30`, without its seconds. `null` and a text that isn't a time give
 * midnight.
 */
export function readTime(value: TimeInput | undefined): Minutes {
  if (!value) {
    return 0;
  }

  try {
    const { hour, minute } = Temporal.PlainTime.from(value);

    return hour * 60 + minute;
  } catch {
    return 0;
  }
}

/** The time as an attribute and a form have it: `HH:mm`, in 24 hours. */
export function formatTime(time: Minutes): string {
  return [Math.floor(time / 60), time % 60].map(toTwoDigits).join(':');
}
