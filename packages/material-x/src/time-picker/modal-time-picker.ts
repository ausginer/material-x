import '../button/button.ts';
import '../button/icon-button.ts';
import { Str, type ConverterOf } from '@ydinjs/core/attribute.js';
import { useARIA } from '@ydinjs/core/controllers/useARIA.js';
import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import {
  AnyElement,
  attribute,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import {
  compose,
  trait,
  type Composed,
} from '@ydinjs/core/traits/composition.js';
import type { EmptyObject } from 'type-fest';
import layerStyles from '../core/styles/dialog-layer/dialog-layer.css.ts' with { type: 'css' };
import '../core/styles/elevation/elevation.runtime.ts';
import pressTargetStyles from '../core/styles/press-target/press-target.css.ts' with { type: 'css' };
import '../icon/icon.ts';
import '../scroll-field/scroll-field.ts';
import { useCore } from '../core/utils/useCore.ts';
import { useDialogEvents } from '../core/utils/useDialogEvents.ts';
import { useDialogLayer } from '../core/utils/useDialogLayer.ts';
import { getTimeElements } from './getTimeElements.ts';
import type { DialOrientation } from './hooks/useOrientation.ts';
import { useTimeDialog, type TimeDialog } from './hooks/useTimeDialog.ts';
import template from './modal-time-picker.tpl.html' with { type: 'html' };
import styles from './styles/modal/main.css.ts' with { type: 'css' };
import type {
  TimePickerLike,
  TimePickerLikeProps,
} from './time-picker-like.ts';
import { readTime, type TimeInput } from './utils.ts';

export type { HourCycle } from './getClock.ts';
export type { DialOrientation } from './hooks/useOrientation.ts';
export type { TimeInput } from './utils.ts';

export type ModalTimePickerMode = 'dial' | 'scroll' | 'input';

@trait
export class ModalTimePickerLike extends AnyElement {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<ModalTimePickerMode>)
  accessor mode!: ModalTimePickerMode | null;
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<DialOrientation>)
  accessor orientation!: DialOrientation | null;
}

export type ModalTimePickerProperties = TimePickerLikeProps &
  Props<typeof ModalTimePickerLike>;
export type ModalTimePickerEvents = Readonly<{
  change: Event;
  cancel: Event;
  close: Event;
}>;
export type ModalTimePickerCSSProperties = EmptyObject;

const ModalTimePickerConstructor: Composed<
  ControlledElementConstructor,
  readonly [typeof TimePickerLike, typeof ModalTimePickerLike]
> = compose(ControlledElement);

/**
 * The page opens the dialog with `showModal()`, which makes the page outside
 * the dialog inert. The user chooses the hour and the minute on a dial, scrolls
 * them or types them, and the confirm action makes them the `value`. In a clock
 * of 12 hours, the user also chooses the period of the day. A button switches to
 * typing and back.
 *
 * **The dial** sets the hour first and then the minute. A press chooses the
 * nearest number, and a drag each hour or minute that it passes. Escape during a
 * drag takes the drag back, and the dialog stays open. The buttons of the hour
 * and of the minute choose which one the dial sets. With the keyboard, the
 * arrows, Page Up, Page Down, Home and End move the hand, and Enter goes on from
 * the hour to the minute and then to the confirm action. In a window that is too
 * low for the dial, the dialog scrolls: set `mode="scroll"` there.
 *
 * **The time is the user's.** `value` reads it as a `Temporal.PlainTime` of a
 * whole minute, and the page may set it, as a `Temporal.PlainTime` or as its
 * ISO text, such as `07:30`. Seconds are dropped. A write of the time that the
 * picker already has changes nothing that the user sees, and a write of another
 * time replaces also the time in progress of an open dialog. No write fires an
 * event. Each read gives a new object, so compare two times with `equals()`.
 *
 * **A picker always has a time.** It is 00:00 without the attribute, after
 * `null`, and when a text isn't a time, such as `7:30`. The picker takes no
 * part in a form.
 *
 * **Name.** The dialog needs one: a host `aria-label`. The hour, the minute and
 * the two periods have their names from the browser, in the picker's language.
 *
 * **Closing.** The confirm action closes the dialog with the `returnValue`
 * `confirm`, after `change` when the time is another one. While the time is
 * typed, Enter in the hour or in the minute is the confirm action. Escape, a
 * click on the scrim, the cancel action and `requestClose()` are close
 * requests: the picker fires `cancel`, which the page may prevent to keep the
 * dialog open, and then closes. The browser can close the dialog on an Escape
 * whatever the page does, such as after the page has prevented an earlier one.
 * The `cancel` event's `cancelable` is then false. Every closing but the
 * confirm action's drops the time in progress. Each time the dialog closes,
 * focus returns to the element that had it when the dialog opened, and the
 * picker fires `close`. The dialog then fades out, under what was opened over
 * it, and takes no press or focus meanwhile.
 *
 * A dialog that the page removes from the document while it is open closes, and
 * returns no focus: call `close()` first. A dialog that `moveBefore()` moves
 * stays open where the browser keeps it above the page.
 *
 * `showModal()` throws an `InvalidStateError` while another popover, such as a
 * menu, is opening or closing: call it from that popover's `toggle` listener,
 * and not from its `beforetoggle`.
 *
 * `--md-sys-color-scrim` on the picker, or on an ancestor, changes the scrim's
 * color. `::part(impl)::backdrop` doesn't reach the scrim.
 *
 * **Language.** The names and the clock are those of the nearest `lang`
 * attribute: the element's own, else its closest ancestor's, else the
 * browser's. A change of the element's own `lang` shows at once, and an
 * ancestor's at the next opening.
 *
 * **Browsers.** The picker works from Chrome 144, Edge 144, Firefox 139 and
 * Safari 27.3. It needs `Temporal`, whose types TypeScript reads from the
 * library `esnext.temporal`.
 *
 * @tag mx-modal-time-picker
 *
 * @summary Modal time pickers let people choose the hour and the minute of a
 * time in a dialog.
 *
 * @attr {string} value - The initial time, in 24 hours, such as `07:30`. The
 *   picker follows the attribute until the user or a script changes the time.
 *   Setting the property doesn't change the attribute. Without the attribute,
 *   00:00.
 * @attr {"dial"|"scroll"|"input"} mode - How each opening starts: `input` with
 *   the time typed, `scroll` with it scrolled, and `dial` with the dial.
 *   Without the attribute, `dial`. The user's switch to typing and back doesn't
 *   change it. It ends when the dialog closes or the page writes the attribute.
 * @attr {"auto"|"vertical"|"horizontal"} orientation - Where the dial stands:
 *   below the hour and the minute with `vertical`, and beside them with
 *   `horizontal`. Without the attribute, `auto`, which is `vertical` in a
 *   window narrower than 600px and `horizontal` in a wider one.
 * @attr {"auto"|"h12"|"h23"} hourcycle - The clock: of 12 hours with the two
 *   periods of the day, or of 24 hours. Without the attribute, `auto`, the clock
 *   of the picker's language.
 * @attr {string} inputlabel - The accessible name of the button that goes to
 *   typing, in the page's language. Required.
 * @attr {string} pickerlabel - The accessible name of the button that returns
 *   from typing, in the page's language. Required.
 * @attr {string} lang - The language of the picker's clock and names. Without
 *   the attribute, the closest ancestor's.
 *
 * @slot confirm - The text of the action that takes the time.
 * @slot cancel - The text of the action that closes the dialog.
 *
 * @csspart impl - The native dialog element.
 *
 * @event change - Fired when the confirm action changed the time, before the
 * dialog closes.
 * @event cancel - Fired before a close request closes the dialog. Prevent it
 * to keep the dialog open. The browser can close the dialog on an Escape
 * whatever the page does, and `cancelable` is then false.
 * @event close - Fired each time the dialog closes, also when the page removes
 * the open picker from the document.
 */
export default class ModalTimePicker extends ModalTimePickerConstructor {
  static override readonly observedAttributes: readonly string[] = [
    'value',
    'lang',
  ];

  readonly #dialog: HTMLDialogElement;
  readonly #time: TimeDialog;

  constructor() {
    super();
    const root = useCore(this, [template], {}, [
      pressTargetStyles,
      styles,
      layerStyles,
    ]);
    // The browser upgrades the elements of a picker outside the document only
    // when it connects, and the fields take their numbers before that.
    customElements.upgrade(root);

    this.#dialog = root.querySelector<HTMLDialogElement>('.host')!;
    // Another `aria-*` attribute would name an element of the page, which the
    // dialog can't reference.
    useARIA(this, this.#dialog, (name, value) =>
      name === 'aria-label' ? value : null,
    );
    useDialogEvents(this, this.#dialog);
    this.#time = useTimeDialog(
      this,
      {
        ...getTimeElements(root),
        dial: root.querySelector<HTMLElement>('.dial')!,
        range: root.querySelector<HTMLInputElement>('.range')!,
        rings: root.querySelectorAll<HTMLElement>('.ring'),
        hourToggle: root.querySelector<HTMLButtonElement>('.hour-toggle')!,
        minuteToggle: root.querySelector<HTMLButtonElement>('.minute-toggle')!,
        dialog: this.#dialog,
        switcher: root.querySelector('mx-icon-button.switch')!,
        cancelButton: root.querySelector('mx-button.cancel')!,
        confirmButton: root.querySelector('mx-button.confirm')!,
      },
      useDialogLayer(
        this,
        root.querySelector<HTMLElement>('.layer')!,
        this.#dialog,
      ),
    );
  }

  /** The time that the user confirmed, which is never `null`. */
  get value(): Temporal.PlainTime {
    const time = this.#time.getValue();

    return new Temporal.PlainTime(Math.floor(time / 60), time % 60);
  }

  set value(value: TimeInput) {
    this.#time.setValue(readTime(value));
  }

  /** Whether the dialog is open. */
  get open(): boolean {
    return this.#dialog.open;
  }

  /**
   * The value that the dialog was closed with: `confirm` after the confirm
   * action, and `""` after a close request or a `close()` without one.
   */
  get returnValue(): string {
    return this.#dialog.returnValue;
  }

  set returnValue(value: string) {
    this.#dialog.returnValue = value;
  }

  /**
   * Opens the dialog as a modal dialog, with the time of `value`, and focuses
   * the hour. Does nothing on an open dialog, and throws an
   * `InvalidStateError` while another popover opens or closes.
   */
  showModal(): void {
    this.#time.showModal();
  }

  /**
   * Closes the dialog without `cancel`, with `returnValue` as its return
   * value, and drops the time in progress.
   */
  close(returnValue?: string): void {
    this.#dialog.close(returnValue);
  }

  /**
   * Requests that the dialog close, as Escape does: fires `cancel`, and closes
   * the dialog unless `cancel` is prevented.
   */
  requestClose(returnValue?: string): void {
    this.#dialog.requestClose(returnValue);
  }
}

customElements.define('mx-modal-time-picker', ModalTimePicker);

declare global {
  interface HTMLElementTagNameMap {
    'mx-modal-time-picker': ModalTimePicker;
  }
}
