import { onTypedComplete } from '../scroll-field/hooks/useTyping.ts';
import type ScrollField from '../scroll-field/scroll-field.ts';
import type { Clock } from './getClock.ts';
import { NOON, type Minutes } from './utils.ts';

/** What a control of a picker reads and reports. */
export type TimeHandlers = Readonly<{
  get(): Minutes;
  /** Takes the time that the user changed. */
  input(time: Minutes): void;
  /** Runs when a change by the user has come to rest. */
  change(): void;
}>;

/** A control of a picker that shows its time. */
export type TimeControl = Readonly<{
  /**
   * Draws `time`. `initial` is the attribute's time, which stays in a
   * serialized root and tells the user's edit from it there.
   */
  show(time: Minutes, initial: Minutes): void;
  /** Takes the clock. The caller then shows the time again. */
  setClock(clock: Clock): void;
}>;

export type TimeFieldsElements = Readonly<{
  /** The element around the two fields. */
  fields: HTMLElement;
  hour: ScrollField;
  minute: ScrollField;
  /** The elements whose texts name the two fields. */
  hourName: HTMLElement;
  minuteName: HTMLElement;
}>;

/**
 * The hour and the minute of a picker, two scroll fields whose events stay
 * inside `fields`. A new hour keeps the period of the day. In `input`, the
 * focus goes from the hour to the minute once the hour has both digits.
 */
export function createTimeFields(
  { fields, hour, minute, hourName, minuteName }: TimeFieldsElements,
  { get, input, change }: TimeHandlers,
): TimeControl {
  let is12Hour = false;

  const show = (field: ScrollField, value: number, initial: number) => {
    field.setAttribute('value', String(initial));

    // Each digit that the user types comes back here as the number that the
    // field has. A write of it would leave Escape nothing to take back.
    if (field.value !== value) {
      field.value = value;
    }
  };
  const toShownHour = (time: Minutes) => {
    const value = Math.floor(time / 60);

    return is12Hour ? value % 12 || 12 : value;
  };
  const readMinutesOfHour = () =>
    is12Hour
      ? (hour.value % 12) * 60 + (get() < NOON ? 0 : NOON)
      : hour.value * 60;

  fields.addEventListener('input', (event) => {
    event.stopPropagation();
    const time = get();
    input(
      event.target === hour
        ? readMinutesOfHour() + (time % 60)
        : time - (time % 60) + minute.value,
    );
  });
  fields.addEventListener('change', (event) => {
    event.stopPropagation();
    change();
  });
  onTypedComplete(hour, () => {
    if (hour.mode === 'input') {
      minute.focus();
    }
  });

  return {
    show(time, initial) {
      show(hour, toShownHour(time), toShownHour(initial));
      show(minute, time % 60, initial % 60);
    },
    setClock(clock) {
      ({ is12Hour } = clock);
      hour.min = is12Hour ? 1 : 0;
      hour.max = is12Hour ? 12 : 23;
      hourName.textContent = clock.hour;
      minuteName.textContent = clock.minute;
    },
  };
}
