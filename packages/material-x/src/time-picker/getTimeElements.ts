import type ScrollField from '../scroll-field/scroll-field.ts';
import type { TimeFieldsElements } from './createTimeFields.ts';
import type { PeriodChoice } from './hooks/usePeriod.ts';

export type TimeElements = TimeFieldsElements &
  Readonly<{
    period: HTMLElement;
    choices: readonly [am: PeriodChoice, pm: PeriodChoice];
  }>;

/** The elements of `time-fields.tpl.html` and `period.tpl.html` in `root`. */
export function getTimeElements(root: ShadowRoot): TimeElements {
  const [am, pm] = Array.from(
    root.querySelectorAll<HTMLElement>('.choice'),
    (box): PeriodChoice => ({
      box,
      radio: box.querySelector('input')!,
      text: box.querySelector<HTMLElement>('.text')!,
      ripple: box.querySelector<HTMLElement>('.ripple')!,
    }),
  );

  return {
    fields: root.querySelector<HTMLElement>('.fields')!,
    hour: root.querySelector<ScrollField>('.hour')!,
    minute: root.querySelector<ScrollField>('.minute')!,
    hourName: root.querySelector<HTMLElement>('#hour')!,
    minuteName: root.querySelector<HTMLElement>('#minute')!,
    period: root.querySelector<HTMLElement>('.period')!,
    choices: [am!, pm!],
  };
}
