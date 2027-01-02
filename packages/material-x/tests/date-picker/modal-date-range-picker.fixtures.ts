import '../../src/date-picker/modal-date-range-picker.ts';
import { userEvent } from 'vitest/browser';
import { clickCentre, nextFrame } from '../browser.ts';
import {
  mountPicker,
  nativeButton,
  open,
  part,
  type Mounted,
  type PickerOptions,
} from './modal-date-picker.fixtures.ts';

export type RangeElement = HTMLElementTagNameMap['mx-modal-date-range-picker'];
export type Range = Mounted<RangeElement>;

/** Two dates in one month, Sunday and Saturday of one week in `en-US`. */
export const RANGE = { start: '2025-08-17', end: '2025-08-23' } as const;

/** A closed picker after a focused button. */
export async function createRange({
  attributes,
  texts,
  ...options
}: PickerOptions = {}): Promise<Range> {
  return await mountPicker(
    document.createElement('mx-modal-date-range-picker'),
    {
      ...options,
      attributes: { closelabel: 'Close', ...attributes },
      texts: {
        label: 'Select your stay',
        start: 'Arrival',
        end: 'Departure',
        ...texts,
      },
    },
  );
}

/** A picker whose dialog is open. */
export async function openRange(options?: PickerOptions): Promise<Range> {
  const picker = await createRange(options);
  await open(picker);

  return picker;
}

/** The dates that the host gives, in the ISO form. */
export function datesOf({
  host: { start, end },
}: Range): ReadonlyArray<string | null> {
  return [start, end].map((date) => date && String(date));
}

/** The name of a day, from its ISO form. */
export function nameOf(date: string): string {
  return Temporal.PlainDate.from(date).toLocaleString('en-US', {
    dateStyle: 'full',
  });
}

/** The days that an element draws, from the earliest. */
export function drawnDays({ host }: Range): HTMLElement[] {
  return [...host.shadowRoot!.querySelectorAll<HTMLElement>('.section')]
    .filter((section) => !section.hidden)
    .toSorted(
      (a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top,
    )
    .flatMap((section) => [
      ...section.querySelectorAll<HTMLElement>('.day[aria-label]'),
    ]);
}

/** The drawn day of an ISO date. */
export function dayAt(picker: Range, date: string): HTMLElement {
  const name = nameOf(date);

  return drawnDays(picker).find((day) => day.ariaLabel === name)!;
}

/** Presses the day of an ISO date, which is in view. */
export async function pressDay(picker: Range, date: string): Promise<void> {
  await clickCentre(dayAt(picker, date));
}

/** The names of the days that are drawn as an end of the selection. */
export function ends(picker: Range): Array<string | null> {
  return drawnDays(picker)
    .filter((day) => day.classList.contains('selected'))
    .map((day) => day.ariaLabel);
}

/** The number of days that are announced as selected. */
export function selectedCount(picker: Range): number {
  return drawnDays(picker).filter((day) => day.ariaSelected === 'true').length;
}

/** The days that Tab can reach. */
export function tabStops(picker: Range): Array<string | null> {
  return drawnDays(picker)
    .filter((day) => day.tabIndex === 0)
    .map((day) => day.ariaLabel);
}

/** The months of which a part is in view, from the top. */
export function monthsInView(picker: Range): Array<string | null> {
  const list = part(picker, '.months').getBoundingClientRect();

  return [...picker.host.shadowRoot!.querySelectorAll<HTMLElement>('.section')]
    .map((section) => ({ section, box: section.getBoundingClientRect() }))
    .filter(({ box }) => box.bottom > list.top + 1 && box.top < list.bottom - 1)
    .toSorted((a, b) => a.box.top - b.box.top)
    .map(({ section }) => section.querySelector('.month')!.ariaLabel);
}

/** Whether `day` is wholly in view, but for `tolerance` pixels. */
export function isInView(picker: Range, day: Element, tolerance = 1): boolean {
  const list = part(picker, '.months').getBoundingClientRect();
  const { top, bottom } = day.getBoundingClientRect();

  return top >= list.top - tolerance && bottom <= list.bottom + tolerance;
}

/** Resolves once the months have stood still for 20 frames. */
export async function stopped(picker: Range): Promise<void> {
  const scroller = part(picker, '.months');
  let position = scroller.scrollTop;

  for (let still = 0; still < 20; still += 1) {
    // oxlint-disable-next-line no-await-in-loop -- one frame after another
    await nextFrame();

    if (scroller.scrollTop !== position) {
      position = scroller.scrollTop;
      still = 0;
    }
  }
}

/** The native text field of one end of the range. */
export function nativeField(
  picker: Range,
  name: 'start' | 'end',
): HTMLInputElement {
  return part(picker, `mx-text-field.${name}`).shadowRoot!.querySelector(
    'input',
  )!;
}

/** Types both dates in place of what the text fields have. */
export async function typeRange(
  picker: Range,
  start: string,
  end: string,
): Promise<void> {
  await userEvent.fill(nativeField(picker, 'start'), start);
  await userEvent.fill(nativeField(picker, 'end'), end);
}

/** Presses a button of the dialog, by its selector. */
export async function pressButton(
  picker: Range,
  selector: '.cancel' | '.close' | '.confirm' | '.switch',
): Promise<void> {
  await clickCentre(nativeButton(picker, selector));
}

export const headline = (picker: Range): string =>
  part(picker, '.date').textContent;
