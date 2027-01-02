import { expect, onTestFinished } from 'vitest';
import { page } from 'vitest/browser';
import type ModalTimePicker from '../../src/time-picker/modal-time-picker.ts';
import '../../src/time-picker/modal-time-picker.ts';
import { nextFrame } from '../browser.ts';
import { part, type Attributes } from './time-picker.fixtures.ts';

export type PickerOptions = Readonly<{
  /** The element's attributes. `lang` is `en-US` unless it is given. */
  attributes?: Attributes;
  /** The texts of the slots that differ from the usual ones. */
  texts?: Readonly<Record<string, string>>;
  window?: readonly [width: number, height: number];
  /** The element that holds the picker, in place of the body. */
  parent?: Node;
}>;

export type Picker = Readonly<{
  host: ModalTimePicker;
  /** The popover of the shadow tree around the dialog. */
  layer: HTMLElement;
  /** The native dialog. */
  dialog: HTMLDialogElement;
  /** A button of the page, focused before the dialog opens. */
  opener: HTMLButtonElement;
  /** The events that leave the host, in the order they fire. */
  events: string[];
}>;

/** An upright phone. */
export const PHONE = [412, 780] as const;

const TEXTS = { cancel: 'Cancel', confirm: 'OK' };

/** A closed picker of 07:30 after a focused button. */
export async function createModalPicker({
  attributes,
  texts,
  window: [width, height] = PHONE,
  parent = document.body,
}: PickerOptions = {}): Promise<Picker> {
  await page.viewport(width, height);
  const opener = document.createElement('button');
  opener.textContent = 'Open';
  const host = document.createElement('mx-modal-time-picker');

  for (const [name, value] of Object.entries({
    lang: 'en-US',
    value: '07:30',
    'aria-label': 'Alarm',
    inputlabel: 'Type the time',
    pickerlabel: 'Choose the time',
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

  for (const type of ['input', 'change', 'cancel', 'close']) {
    host.addEventListener(type, () => {
      events.push(type);
    });
  }

  document.body.append(opener);
  parent.appendChild(host);
  onTestFinished(() => {
    host.remove();
    opener.remove();
  });
  opener.focus();
  await nextFrame();

  return {
    host,
    layer: part(host, '.layer'),
    dialog: host.shadowRoot!.querySelector('dialog')!,
    opener,
    events,
  };
}

/** The picker's running animations, its scrim's included. */
export function animations({ layer }: Picker): Animation[] {
  return layer.getAnimations({ subtree: true });
}

/** Ends the picker's running motion, and lets a closing end. */
export async function finish(picker: Picker): Promise<void> {
  for (const animation of animations(picker)) {
    animation.finish();
  }

  await nextFrame();
}

/** Opens the dialog, and ends its opening's motion. */
export async function open(picker: Picker): Promise<void> {
  picker.host.showModal();
  await finish(picker);
  // A field takes the place of its number over two frames.
  await nextFrame();
}

/** A picker whose dialog is open. */
export async function openModalPicker(
  options?: PickerOptions,
): Promise<Picker> {
  const picker = await createModalPicker(options);
  await open(picker);

  return picker;
}

/** The native button of a button of the shadow tree. */
export function nativeButton(
  { host }: Picker,
  selector: string,
): HTMLButtonElement {
  return part(host, selector).shadowRoot!.querySelector('button')!;
}

export function hasBox({ dialog }: Picker): boolean {
  return dialog.getClientRects().length > 0;
}

/** Resolves once the closing has begun, with its motion paused at `time`. */
export async function closingAt(picker: Picker, time: number): Promise<void> {
  await expect.poll(() => picker.dialog.inert).toBe(true);

  for (const animation of animations(picker)) {
    animation.pause();
    animation.currentTime = time;
  }
}
