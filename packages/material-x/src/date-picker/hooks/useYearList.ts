import type { CalendarState } from '../CalendarState.ts';
import { useOptionList, type OptionList } from './useOptionList.ts';

/** A list of the calendar's years. `choose` gets the chosen year. */
export function useYearList(
  list: HTMLElement,
  options: readonly HTMLElement[],
  size: Readonly<{ columns: number; rowSize: number }>,
  getState: () => CalendarState,
  choose: (year: number) => void,
): OptionList {
  const getYear = (date: Temporal.PlainDate) =>
    date.withCalendar(getState().locale.calendar).year;
  const getFirst = () => getYear(getState().first);

  return useOptionList(list, options, {
    ...size,
    getCount: () => getYear(getState().last) - getFirst() + 1,
    getLabel: (index) => getState().locale.formatNumber(getFirst() + index),
    getSelected: () => getYear(getState().cursor) - getFirst(),
    choose: (index) => choose(getFirst() + index),
  });
}
