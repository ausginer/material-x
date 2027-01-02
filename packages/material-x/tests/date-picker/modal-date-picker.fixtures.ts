import '../../src/date-picker/modal-date-picker.ts';
import { expect, onTestFinished, vi } from 'vitest';
import { commands, page, userEvent } from 'vitest/browser';
import { nextFrame } from '../browser.ts';

export type PickerElement = HTMLElementTagNameMap['mx-modal-date-picker'];

export type PickerOptions = Readonly<{
  /** The element's attributes. `lang` is `en-US` unless it is given. */
  attributes?: Readonly<Record<string, string>>;
  /** The texts of the slots that differ from the usual ones. */
  texts?: Readonly<Record<string, string>>;
  /** The day that the browser gives as today. */
  today?: string;
  window?: readonly [width: number, height: number];
  /** The element that holds the picker, in place of the body. */
  parent?: Node;
}>;

/** A picker of the page, for one date or for a range. */
export type Mounted<T extends HTMLElement> = Readonly<{
  /** The host. */
  host: T;
  /** The popover of the shadow tree around the dialog. */
  layer: HTMLElement;
  /** The native dialog. */
  dialog: HTMLDialogElement;
  /** A button of the page, focused before the dialog opens. */
  opener: HTMLButtonElement;
  /** The host's `cancel`, `change` and `close`, in the order they fire. */
  events: string[];
}>;

export type Picker = Mounted<PickerElement>;

/** What a helper needs of a picker to read its shadow tree. */
type Hosted = Readonly<{ host: HTMLElement }>;

/** An upright phone, with the header above the calendar. */
export const PHONE = [412, 780] as const;
/** The same phone on its side, with the header beside the calendar. */
export const LOW = [871, 361] as const;

const TEXTS = {
  label: 'Select date',
  empty: 'No date',
  error: 'Enter a date that you can choose',
  cancel: 'Cancel',
  confirm: 'OK',
};

/** Makes `day` the browser's day until the test ends. */
export function setToday(day: string): void {
  const spy = vi
    .spyOn(Temporal.Now, 'plainDateISO')
    .mockReturnValue(Temporal.PlainDate.from(day));
  onTestFinished(() => {
    spy.mockRestore();
  });
}

/** Puts `host`, a closed picker, into the page after a focused button. */
export async function mountPicker<T extends HTMLElement>(
  host: T,
  {
    attributes,
    texts,
    today = '2025-08-20',
    window: [width, height] = PHONE,
    parent = document.body,
  }: PickerOptions,
): Promise<Mounted<T>> {
  setToday(today);
  await page.viewport(width, height);
  const opener = document.createElement('button');
  opener.textContent = 'Open';

  for (const [name, value] of Object.entries({
    lang: 'en-US',
    pickerlabel: 'Show the calendar',
    inputlabel: 'Type the date',
    ...attributes,
  })) {
    host.setAttribute(name, value);
  }

  for (const [slot, text] of Object.entries({ ...TEXTS, ...texts })) {
    const element = document.createElement('span');
    element.slot = slot;
    element.textContent = text;
    host.append(element);
  }

  const events: string[] = [];

  for (const type of ['cancel', 'change', 'close']) {
    host.addEventListener(type, () => {
      events.push(type);
    });
  }

  document.body.append(opener);
  parent.appendChild(host);
  opener.focus();
  await nextFrame();

  return {
    host,
    layer: host.shadowRoot!.querySelector<HTMLElement>('.layer')!,
    dialog: host.shadowRoot!.querySelector<HTMLDialogElement>('.host')!,
    opener,
    events,
  };
}

/** A closed picker after a focused button. */
export async function createPicker(
  options: PickerOptions = {},
): Promise<Picker> {
  return await mountPicker(
    document.createElement('mx-modal-date-picker'),
    options,
  );
}

/** The picker's running animations, its scrim's included. */
export function animations({
  layer,
}: Readonly<{ layer: HTMLElement }>): Animation[] {
  return layer.getAnimations({ subtree: true });
}

/** Ends the picker's running motion, and lets a closing end. */
export async function finish(
  picker: Readonly<{ layer: HTMLElement }>,
): Promise<void> {
  for (const animation of animations(picker)) {
    animation.finish();
  }

  await nextFrame();
}

/** Opens the dialog, and ends its opening's motion. */
export async function open(
  picker: Readonly<{
    host: Readonly<{ showModal: () => void }>;
    layer: HTMLElement;
  }>,
): Promise<void> {
  picker.host.showModal();
  await finish(picker);
}

/** A picker whose dialog is open. */
export async function openPicker(options?: PickerOptions): Promise<Picker> {
  const picker = await createPicker(options);
  await open(picker);

  return picker;
}

/** An element of the picker's shadow tree. */
export function part({ host }: Hosted, selector: string): HTMLElement {
  return host.shadowRoot!.querySelector<HTMLElement>(selector)!;
}

/** The native button of a button of the shadow tree. */
export function nativeButton(
  picker: Hosted,
  selector: string,
): HTMLButtonElement {
  return part(picker, selector).shadowRoot!.querySelector('button')!;
}

/** The first native text field of the input view. */
export function nativeInput(picker: Hosted): HTMLInputElement {
  return part(picker, 'mx-text-field').shadowRoot!.querySelector('input')!;
}

/** The month that the calendar shows. */
export function shownMonth(picker: Pick<Picker, 'host'>): HTMLElement {
  return part(picker, '.month:not([inert])');
}

/** The days of the shown month, from its first. */
export function shownDays(picker: Pick<Picker, 'host'>): HTMLElement[] {
  return [
    ...shownMonth(picker).querySelectorAll<HTMLElement>('.day[aria-label]'),
  ];
}

/** The day `number` of the shown month. */
export function dayOf(
  picker: Pick<Picker, 'host'>,
  number: number,
): HTMLElement {
  return shownDays(picker)[number - 1]!;
}

/** The name of the shown month above the calendar. */
export function monthName(picker: Pick<Picker, 'host'>): string {
  return part(picker, '.month-label').textContent;
}

/** The dates of the shown days that are drawn as selected, by their names. */
export function selectedDays(
  picker: Pick<Picker, 'host'>,
): Array<string | null> {
  return shownDays(picker)
    .filter((day) => day.getAttribute('aria-selected') === 'true')
    .map((day) => day.getAttribute('aria-label'));
}

/** The date of `value`, in the ISO form. */
export function valueOf({ host }: Pick<Picker, 'host'>): string | null {
  return host.value && String(host.value);
}

/** The element that has focus, through the shadow roots that hold it. */
export function deepActiveElement(): Element | null {
  let active = document.activeElement;

  while (active?.shadowRoot?.activeElement) {
    active = active.shadowRoot.activeElement;
  }

  return active;
}

/** Holds `key` for `count` `keydown` events, and releases it. */
export async function holdKey(key: string, count: number): Promise<void> {
  for (let press = 0; press < count; press += 1) {
    // oxlint-disable-next-line no-await-in-loop -- one repeat after another
    await commands.keyPress(key);
    // oxlint-disable-next-line no-await-in-loop -- the same
    await frames(2);
  }

  await commands.keyRelease(key);
  await frames(2);
}

/** Resolves after `count` frames. */
export async function frames(count: number): Promise<void> {
  for (let frame = 0; frame < count; frame += 1) {
    // oxlint-disable-next-line no-await-in-loop -- one frame after another
    await nextFrame();
  }
}

/** How far the shown month is from its place in the calendar, in pixels. */
export function offsetOfMonth(picker: Pick<Picker, 'host'>): number {
  return (
    shownMonth(picker).getBoundingClientRect().left -
    part(picker, '.months').getBoundingClientRect().left
  );
}

/** Resolves once the calendar's scroll has ended at its shown month. */
export async function scrolled(picker: Picker): Promise<void> {
  const scroller = part(picker, '.months');
  await expect
    .poll(
      () =>
        !scroller.classList.contains('free') &&
        Math.abs(offsetOfMonth(picker)) < 1,
      { timeout: 5000 },
    )
    .toBe(true);
}

export function hasBox({ dialog }: Readonly<{ dialog: HTMLElement }>): boolean {
  return dialog.getClientRects().length > 0;
}

/** Resolves once the closing has begun, with its motion paused at `time`. */
export async function closingAt(
  picker: Readonly<{ dialog: HTMLElement; layer: HTMLElement }>,
  time: number,
): Promise<void> {
  await expect.poll(() => picker.dialog.inert).toBe(true);

  for (const animation of animations(picker)) {
    animation.pause();
    animation.currentTime = time;
  }
}

/** The names of the months that are in view, from the left. */
export function monthsInView(picker: Picker): Array<string | null> {
  const scroller = part(picker, '.months');
  const { left, right } = scroller.getBoundingClientRect();

  return [...scroller.querySelectorAll('.month')]
    .map((month) => ({ month, box: month.getBoundingClientRect() }))
    .filter(({ box }) => box.right > left + 1 && box.left < right - 1)
    .toSorted((a, b) => a.box.left - b.box.left)
    .map(({ month }) => month.ariaLabel);
}

/**
 * The months that come into view until the calendar has stood still for
 * `time`, each once, with `null` for a frame without one.
 */
export async function watchMonths(
  picker: Picker,
  time = 400,
): Promise<ReadonlySet<string | null>> {
  const seen = new Set<string | null>();
  const scroller = part(picker, '.months');
  const start = performance.now();
  let position = NaN;
  let since = start;

  while (performance.now() - since < time) {
    // A calendar that runs away never stands still.
    if (performance.now() - start > 8000) {
      throw new Error(`The months still scroll, at ${monthName(picker)}`);
    }

    // oxlint-disable-next-line no-await-in-loop -- one frame after another
    await nextFrame();
    const months = monthsInView(picker);

    for (const month of months.length > 0 ? months : [null]) {
      seen.add(month);
    }

    if (scroller.scrollLeft !== position) {
      position = scroller.scrollLeft;
      since = performance.now();
    }
  }

  return seen;
}

/**
 * Expects the calendar to come to rest at one of the months `ends`, in view
 * alone, less than 1px from its place and named by the header, whatever passed
 * on the way.
 */
export async function expectRest(
  picker: Picker,
  ends: readonly string[],
): Promise<void> {
  await watchMonths(picker);
  const name = monthName(picker);

  expect(ends).toContain(name);
  expect([
    monthsInView(picker),
    Math.abs(offsetOfMonth(picker)) < 1,
    part(picker, '.months').classList.contains('free'),
  ]).toEqual([[name], true, false]);
}

/** Resolves after `time` milliseconds. */
export async function wait(time: number): Promise<void> {
  await new Promise((resolve) => {
    setTimeout(resolve, time);
  });
}

/** Presses _next_ and returns once its scroll has moved the months. */
export async function startNext(picker: Picker): Promise<void> {
  const scroller = part(picker, '.months');
  const start = scroller.scrollLeft;
  nativeButton(picker, '.next').click();

  while (scroller.scrollLeft === start) {
    // oxlint-disable-next-line no-await-in-loop -- one frame after another
    await nextFrame();
  }
}

/** Turns the wheel over the months, across by a share of their width. */
export async function turnAcross(
  picker: Picker,
  dir: string,
  share: number,
): Promise<void> {
  const scroller = part(picker, '.months');
  await userEvent.wheel(scroller, {
    delta: { x: (dir === 'rtl' ? -1 : 1) * share * scroller.clientWidth },
  });
}

/** A real click at the window's corner, on the scrim. */
export async function pressScrim(): Promise<void> {
  await commands.pointerPress(5, 5);
  await commands.pointerRelease();
  await nextFrame();
}

/** Moves `element` as `moveBefore()` does, into a new element of the page. */
export function moveBefore(element: Element): void {
  const place = document.createElement('div');
  document.body.append(place);
  // Chromium draws the opening again in a parent that it hasn't styled yet.
  place.getBoundingClientRect();
  (
    place as unknown as { moveBefore: (node: Node, child: null) => void }
  ).moveBefore(element, null);
}

/**
 * Whether the browser keeps a dialog of the picker's structure shown through a
 * `moveBefore()`: a modal dialog in a popover in a shadow root. Firefox keeps a
 * popover of the page, and not this one.
 */
export function keepsDialogShown(): boolean {
  const host = document.createElement('div');
  const layer = document.createElement('div');
  const dialog = document.createElement('dialog');
  layer.popover = 'manual';
  layer.append(dialog);
  host.attachShadow({ mode: 'open' }).append(layer);
  document.body.append(host);
  layer.showPopover();
  dialog.showModal();
  moveBefore(host);
  const isKept = layer.matches(':popover-open') && dialog.matches(':modal');
  dialog.close();
  host.remove();

  return isKept;
}
