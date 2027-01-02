import { onTestFinished } from 'vitest';
import type ScrollField from '../../src/scroll-field/scroll-field.ts';
import type TimePicker from '../../src/time-picker/time-picker.ts';
import '../../src/time-picker/time-picker.ts';
import { capture, nextFrame, whenFontsReady } from '../browser.ts';

export type Attributes = Readonly<Record<string, string>>;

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
export function part(picker: TimePicker, selector: string): HTMLElement {
  return picker.shadowRoot!.querySelector<HTMLElement>(selector)!;
}

export function getHour(picker: TimePicker): ScrollField {
  return picker.shadowRoot!.querySelector<ScrollField>('.hour')!;
}

export function getMinute(picker: TimePicker): ScrollField {
  return picker.shadowRoot!.querySelector<ScrollField>('.minute')!;
}

/** The native radio buttons of AM and of PM. */
export function getRadios(picker: TimePicker): readonly HTMLInputElement[] {
  return [...picker.shadowRoot!.querySelectorAll<HTMLInputElement>('.radio')];
}

/** The native button of the switch, whose host has no box. */
export function getSwitcher(picker: TimePicker): HTMLButtonElement {
  return part(picker, '.switch').shadowRoot!.querySelector('button')!;
}

/** The native text field of the hour or of the minute. */
export function getText(field: ScrollField): HTMLInputElement {
  return field.shadowRoot!.querySelector<HTMLInputElement>('.text')!;
}

/**
 * The middle of the height of what the hour, the separator and the minute draw,
 * in pixels from the picker's top. It reads no farther than `reach` pixels from
 * the middle of each box, which leaves the numbers above and below out. A time
 * of flat digits, such as 11:11, gives the exact height of a digit. `take` gives
 * the picker's pixels.
 */
export async function readDrawnMiddles(
  picker: TimePicker,
  reach: number,
  take: typeof capture = capture,
): Promise<Readonly<Record<'hour' | 'separator' | 'minute', number>>> {
  await whenFontsReady();
  const { data, width, height } = await take(picker);
  const frame = picker.getBoundingClientRect();
  const scale = height / frame.height;

  const read = (selector: string) => {
    const box = part(picker, selector).getBoundingClientRect();
    const centre = (box.top + box.bottom) / 2 - frame.top;
    const [left, right, top, bottom] = [
      box.left - frame.left + box.width / 4,
      box.right - frame.left - box.width / 4,
      centre - reach,
      centre + reach,
    ].map((edge) => Math.round(edge * scale));
    // How far the strongest pixel of each line is from the background, which the
    // first pixel has.
    const lines = Array.from({ length: bottom! - top! }, (_, line) => {
      let strongest = 0;

      for (let x = left!; x < right!; x += 1) {
        const pixel = ((top! + line) * width + x) * 4;
        const background = (top! * width + left!) * 4;
        strongest = Math.max(
          strongest,
          Math.abs(data[pixel]! - data[background]!),
        );
      }

      return strongest;
    });
    const half = Math.max(...lines) / 2;
    const isDrawn = (strength: number) => strength > half;

    return (
      (top! +
        (lines.findIndex(isDrawn) + lines.findLastIndex(isDrawn) + 1) / 2) /
      scale
    );
  };

  return {
    hour: read('.hour'),
    separator: read('.separator'),
    minute: read('.minute'),
  };
}

/** The time as a form has it. */
export function readTime({ value }: TimePicker): string {
  return value.toString({ smallestUnit: 'minute' });
}

/** What the picker shows, such as `07:30 AM`. */
export function readShown(picker: TimePicker): string {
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
export function recordEvents(picker: TimePicker): string[] {
  const log: string[] = [];

  for (const type of ['input', 'change']) {
    picker.addEventListener(type, () => {
      log.push(`${type} ${readTime(picker)}`);
    });
  }

  return log;
}

/** The focused element of the picker's shadow tree, by its class. */
export function readFocus(picker: TimePicker): string | undefined {
  return picker.shadowRoot!.activeElement?.classList[0];
}
