import { onTestFinished } from 'vitest';
import type ScrollField from '../../src/scroll-field/scroll-field.ts';
import type ModalTimePicker from '../../src/time-picker/modal-time-picker.ts';
import type TimePicker from '../../src/time-picker/time-picker.ts';
import '../../src/time-picker/time-picker.ts';
import { nextFrame } from '../browser.ts';

export type Attributes = Readonly<Record<string, string>>;
/** The picker in the page, or the modal one. */
export type AnyPicker = TimePicker | ModalTimePicker;

/** The distance between the middles of two numbers of the picker in the page. */
export const ROW = 60;

/** The attributes that each picker of a page has. */
const PAGE_ATTRIBUTES: Attributes = {
  'aria-label': 'Alarm',
  inputlabel: 'Type the time',
  pickerlabel: 'Scroll the time',
};

/** Adds a picker, for the current test, and waits until its fields are drawn. */
export async function createPicker(
  attributes: Attributes = {},
  container: Element | ShadowRoot = document.body,
): Promise<TimePicker> {
  const picker = document.createElement('mx-time-picker');

  for (const [name, value] of Object.entries({
    ...PAGE_ATTRIBUTES,
    ...attributes,
  })) {
    picker.setAttribute(name, value);
  }

  container.append(picker);
  onTestFinished(() => picker.remove());
  await nextFrame();
  await nextFrame();

  return picker;
}

/** An element of the picker's shadow tree. */
export function part(picker: AnyPicker, selector: string): HTMLElement {
  return picker.shadowRoot!.querySelector<HTMLElement>(selector)!;
}

export function getHour(picker: AnyPicker): ScrollField {
  return picker.shadowRoot!.querySelector<ScrollField>('.hour')!;
}

export function getMinute(picker: AnyPicker): ScrollField {
  return picker.shadowRoot!.querySelector<ScrollField>('.minute')!;
}

/** The native radio buttons of AM and of PM. */
export function getRadios(picker: AnyPicker): readonly HTMLInputElement[] {
  return [...picker.shadowRoot!.querySelectorAll<HTMLInputElement>('.radio')];
}

/** The native button of the switch, whose host has no box. */
export function getSwitcher(picker: AnyPicker): HTMLButtonElement {
  return part(picker, '.switch').shadowRoot!.querySelector('button')!;
}

/** The native text field of the hour or of the minute. */
export function getText(field: ScrollField): HTMLInputElement {
  return field.shadowRoot!.querySelector<HTMLInputElement>('.text')!;
}

/** The time as a form has it. */
export function readTime({ value }: AnyPicker): string {
  return value.toString({ smallestUnit: 'minute' });
}

/** What the picker shows, such as `07:30 AM`. */
export function readShown(picker: AnyPicker): string {
  const numbers = [getHour(picker), getMinute(picker)].map(
    (field) => getText(field).value,
  );
  const period = part(picker, '.period');
  const text = period.hidden
    ? ''
    : ` ${period.querySelector('.choice:has(:checked) .text')!.textContent}`;

  return numbers.join(':') + text;
}

/**
 * The events that leave the picker, as `type time`. One of a field that left it
 * would be a second event with the same time, because its target is the picker
 * there.
 */
export function recordEvents(picker: AnyPicker): string[] {
  const log: string[] = [];

  for (const type of ['input', 'change']) {
    picker.addEventListener(type, () => {
      log.push(`${type} ${readTime(picker)}`);
    });
  }

  return log;
}

/** The focused element of the picker's shadow tree, by its class. */
export function readFocus(picker: AnyPicker): string | undefined {
  return picker.shadowRoot!.activeElement?.classList[0];
}
