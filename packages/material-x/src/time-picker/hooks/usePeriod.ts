import type { ControlledElement } from '@ydinjs/core/element.js';
import { useRipple } from '../../core/animations/ripple/ripple.ts';
import type { TimeControl, TimeHandlers } from '../createTimeFields.ts';
import { NOON } from '../utils.ts';

/** The elements of a period, AM or PM. */
export type PeriodChoice = Readonly<{
  /** The element that is drawn, around the others. */
  box: HTMLElement;
  radio: HTMLInputElement;
  text: HTMLElement;
  ripple: HTMLElement;
}>;

/**
 * The period selector of a clock of 12 hours: two native radio buttons, which a
 * clock of 24 hours hides. Their events stay inside `period`.
 */
export function usePeriod(
  host: ControlledElement,
  period: HTMLElement,
  [am, pm]: readonly [am: PeriodChoice, pm: PeriodChoice],
  { get, input, change }: TimeHandlers,
): TimeControl {
  for (const { box, ripple } of [am, pm]) {
    useRipple(host, ripple, box, (event) => event.composedPath().includes(box));
  }

  // The picker fires its own.
  period.addEventListener('input', (event) => event.stopPropagation());
  period.addEventListener('change', () => {
    input((get() % NOON) + (pm.radio.checked ? NOON : 0));
    change();
  });

  return {
    show(time, initial) {
      am.radio.defaultChecked = initial < NOON;
      pm.radio.defaultChecked = initial >= NOON;
      (time < NOON ? am : pm).radio.checked = true;
    },
    setClock(clock) {
      period.hidden = !clock.is12Hour;
      period.ariaLabel = clock.period;
      [am.text.textContent, pm.text.textContent] = clock.periods;
    },
  };
}
