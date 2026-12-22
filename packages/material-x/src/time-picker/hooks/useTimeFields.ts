import type { ControlledElement } from '@ydinjs/core/element.js';
import { definePart, type Part } from '@ydinjs/core/parts.js';
import periodTemplate from '../period.tpl.html' with { type: 'html' };
import timeFieldsTemplate from '../time-fields.tpl.html' with { type: 'html' };
import type { Clock, TimeUnit } from '../utils.ts';
import { useScrollField, type FieldNumbers } from './useScrollField.ts';
import { useTypedField } from './useTypedField.ts';

export const $timeFields: Part<'time-fields'> = definePart(
  'time-fields',
  timeFieldsTemplate,
);
export const $period: Part<'period'> = definePart('period', periodTemplate);

const HOURS_12: FieldNumbers = { count: 12, zero: 12 };
const HOURS_24: FieldNumbers = { count: 24, zero: 0 };
const MINUTES: FieldNumbers = { count: 60, zero: 0 };

/** The elements of the hour, then of the minute, and of AM, then of PM. */
export type TimeFieldsElements = Readonly<{
  fields: HTMLElement;
  ranges: ArrayLike<HTMLInputElement>;
  scrollers: ArrayLike<HTMLElement>;
  texts: ArrayLike<HTMLInputElement>;
  period: HTMLElement;
  radios: ArrayLike<HTMLInputElement>;
}>;

export type TimeFieldsCallbacks = Readonly<{
  input(time: Temporal.PlainTime): void;
  change(): void;
}>;

export type TimeFields = Readonly<{
  show(time: Temporal.PlainTime): void;
  setClock(clock: Clock): void;
  /** Focuses the unit's scroll field or typed field, whichever is drawn. */
  focus(unit: TimeUnit): void;
}>;

/** The hour, the minute and the period, scrolled or typed. */
export function useTimeFields(
  host: ControlledElement,
  { fields, ranges, scrollers, texts, period, radios }: TimeFieldsElements,
  { input, change }: TimeFieldsCallbacks,
): TimeFields {
  let time: Temporal.PlainTime | undefined;
  let hours = HOURS_24;

  const update = (next: Temporal.PlainTime) => {
    // The other representations of the time follow.
    show(next);
    input(next);
  };
  const setHour = (hour: number) => {
    update(
      time!.with({
        hour: hours === HOURS_12 && time!.hour >= 12 ? hour + 12 : hour,
      }),
    );
  };
  const setMinute = (minute: number) => {
    update(time!.with({ minute }));
  };

  const controls = [
    useScrollField(
      host,
      { range: ranges[0]!, scroller: scrollers[0]! },
      { input: setHour, change },
    ),
    useTypedField(texts[0]!, {
      input: setHour,
      change,
      complete: () => texts[1]!.focus(),
    }),
  ];
  const minuteControls = [
    useScrollField(
      host,
      { range: ranges[1]!, scroller: scrollers[1]! },
      { input: setMinute, change },
    ),
    useTypedField(texts[1]!, { input: setMinute, change }),
  ];

  const show = (next: Temporal.PlainTime) => {
    time = next;

    for (const control of controls) {
      control.show(next.hour % hours.count, hours);
    }

    for (const control of minuteControls) {
      control.show(next.minute, MINUTES);
    }

    radios[next.hour < 12 ? 0 : 1]!.checked = true;
  };

  period.addEventListener('change', () => {
    update(
      time!.with({ hour: (time!.hour % 12) + (radios[1]!.checked ? 12 : 0) }),
    );
    change();
  });

  // The element fires its own `input` for the value of both fields.
  const stop = (event: Event) => event.stopPropagation();
  fields.addEventListener('input', stop);
  period.addEventListener('input', stop);

  return {
    show,
    setClock({ is12, hour, minute, period: name, periods }) {
      hours = is12 ? HOURS_12 : HOURS_24;
      period.hidden = !is12;
      period.ariaLabel = name;

      for (const controlsOfUnit of [ranges, texts]) {
        controlsOfUnit[0]!.ariaLabel = hour;
        controlsOfUnit[1]!.ariaLabel = minute;
      }

      periods.forEach((text, index) => {
        radios[index]!.nextElementSibling!.textContent = text;
      });

      if (time) {
        show(time);
      }
    },
    focus(unit) {
      const index = unit === 'hour' ? 0 : 1;
      texts[index]!.focus();
      ranges[index]!.focus();
    },
  };
}
