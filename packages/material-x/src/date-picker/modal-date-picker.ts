import '../button/button.ts';
import '../button/icon-button.ts';
import { setAttribute } from '@ydinjs/core/attribute.js';
import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import type { EmptyObject } from 'type-fest';
import layerStyles from '../core/styles/dialog-layer/dialog-layer.css.ts' with { type: 'css' };
import '../core/styles/elevation/elevation.runtime.ts';
import '../icon/icon.ts';
import '../text-field/text-field.ts';
import { useCore } from '../core/utils/useCore.ts';
import { useDialogEvents } from '../core/utils/useDialogEvents.ts';
import { useDialogLayer } from '../core/utils/useDialogLayer.ts';
import type { DateRule } from './CalendarState.ts';
import type {
  DatePickerLike,
  DatePickerLikeProps,
} from './date-picker-like.ts';
import { useDateDialog, type DateDialog } from './hooks/useDateDialog.ts';
import { ISODate, readDateInput, type DateInput } from './ISODate.ts';
import template from './modal-date-picker.tpl.html' with { type: 'html' };
import styles from './styles/main.css.ts' with { type: 'css' };

export type { DateRule } from './CalendarState.ts';
export type { DatePickerMode } from './date-picker-like.ts';
export type { DateInput } from './ISODate.ts';

export type ModalDatePickerProperties = DatePickerLikeProps &
  Readonly<{ value?: DateInput }>;
export type ModalDatePickerEvents = Readonly<{
  change: Event;
  cancel: Event;
  close: Event;
}>;
export type ModalDatePickerCSSProperties = EmptyObject;

const ModalDatePickerConstructor: Composed<
  ControlledElementConstructor,
  readonly [typeof DatePickerLike]
> = compose(ControlledElement);

/**
 * The page opens the dialog with `showModal()`, which makes the page outside
 * the dialog inert. The user picks a day of the calendar or types a date, and
 * the confirm action makes it the `value`. The dialog can also show the years,
 * from the button with the month's name.
 *
 * **The date is the user's.** `value` reads it as a `Temporal.PlainDate` in the
 * ISO calendar, or `null`, and the page may set it, as a `Temporal.PlainDate`
 * or as its ISO text, such as `2025-08-17`. A text that isn't a date gives
 * `null`. A write of the date that the picker already has changes nothing that
 * the user sees, and a write of another date replaces also the selection in an
 * open dialog. No write fires an event. `min` and `max` take the same values.
 *
 * **Dates that can't be chosen.** A date that `min`, `max` or `isDateDisabled`
 * excludes can't be confirmed, also when it is the present `value`. With the
 * calendar or the years in view, the confirm action is disabled. With the text
 * field in view it isn't: it keeps the dialog open and shows the slot `error`.
 * Excluding a date while the dialog is open doesn't clear it, and it can be
 * confirmed once the page allows it again.
 *
 * **Closing.** Escape, a click on the scrim, the cancel action and
 * `requestClose()` are close requests: the picker fires `cancel`, which the
 * page may prevent to keep the dialog open, and then closes. The browser can
 * close the dialog on an Escape whatever the page does, such as after the page
 * has prevented an earlier one. The `cancel` event's `cancelable` is then
 * false. Every closing but the confirm action's drops the selection. Each time
 * the dialog closes, focus returns to the element that had it when the dialog
 * opened, and the picker fires `close`. The dialog then fades out, under what
 * was opened over it, and takes no press or focus meanwhile.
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
 * **Language.** The names, the digits, the format of a typed date, the first
 * day of the week and the calendar are those of the nearest `lang` attribute:
 * the element's own, else its closest ancestor's, else the browser's. A change
 * of the element's own `lang` shows at once, and an ancestor's at the next
 * opening. A language tag can name another calendar, such as
 * `fa-u-ca-gregory`, and another first day of the week, such as
 * `en-US-u-fw-mon`.
 *
 * **Browsers.** The picker works from Chrome 144, Edge 144, Firefox 153 and
 * Safari 27.3. It needs `Temporal`, and `getWeekInfo()` of `Intl.Locale` for
 * the first day of the week, which Firefox has from 153. TypeScript reads the
 * types of `Temporal` from the library `esnext.temporal`.
 *
 * @tag mx-modal-date-picker
 *
 * @summary Modal date pickers let users choose a date in a dialog, from a
 * calendar or by typing it.
 *
 * @attr {string} value - The initial date, in the ISO form, such as
 *   `2025-08-17`. The picker follows the attribute until the user or a script
 *   changes the date.
 * @attr {string} min - The first date that the user can choose, in the ISO
 *   form. Without the attribute, the calendar starts at 1900, or at an earlier
 *   selected date.
 * @attr {string} max - The last date that the user can choose, in the ISO
 *   form. Without the attribute, the calendar ends with 2100, or with a later
 *   selected date.
 * @attr {"calendar"|"input"} mode - The view that each opening starts with: the
 *   calendar, or the text field. Without the attribute, `calendar`. The user's
 *   switch between the two doesn't change it.
 * @attr {string} pickerlabel - The accessible name of the button that shows the
 *   calendar, in the page's language. Required.
 * @attr {string} inputlabel - The accessible name of the button that shows the
 *   text field, in the page's language. Required.
 * @attr {string} lang - The language of the picker's formats and calendar.
 *   Without the attribute, the closest ancestor's.
 *
 * @slot label - The header's small text, which names the dialog and labels the
 *   text field.
 * @slot empty - The headline while no date is selected.
 * @slot error - The supporting text of the text field after the confirm action,
 *   while its text gives no date that can be chosen.
 * @slot confirm - The text of the action that takes the date.
 * @slot cancel - The text of the action that closes the dialog.
 *
 * @csspart impl - The native dialog element.
 *
 * @event change - Fired when the confirm action changed the date, before the
 * dialog closes.
 * @event cancel - Fired before a close request closes the dialog. Prevent it
 * to keep the dialog open. The browser can close the dialog on an Escape
 * whatever the page does, and `cancelable` is then false.
 * @event close - Fired each time the dialog closes, also when the page removes
 * the open picker from the document.
 */
export default class ModalDatePicker extends ModalDatePickerConstructor {
  static override readonly observedAttributes: readonly string[] = [
    'value',
    'min',
    'max',
    'lang',
  ];

  readonly #dialog: HTMLDialogElement;
  readonly #date: DateDialog;
  #isDateDisabled: DateRule | null = null;

  constructor() {
    super();
    const root = useCore(this, [template], {}, [styles, layerStyles]);

    this.#dialog = root.querySelector<HTMLDialogElement>('.host')!;
    useDialogEvents(this, this.#dialog);
    this.#date = useDateDialog(
      this,
      {
        dialog: this.#dialog,
        empty: root.querySelector<HTMLElement>('.empty')!,
        headline: root.querySelector<HTMLElement>('.date')!,
        switcher: root.querySelector('mx-icon-button.switch')!,
        toolbar: root.querySelector<HTMLElement>('.toolbar')!,
        yearButton: root.querySelector('button')!,
        yearButtonRipple: root.querySelector<HTMLElement>(
          '.year-button .ripple',
        )!,
        monthLabel: root.querySelector<HTMLElement>('.month-label')!,
        previous: root.querySelector('mx-icon-button.previous')!,
        next: root.querySelector('mx-icon-button.next')!,
        calendar: root.querySelector<HTMLElement>('.months')!,
        months: [...root.querySelectorAll<HTMLElement>('.month')],
        dayRipple: root.querySelector<HTMLElement>('.months .ripple')!,
        years: root.querySelector<HTMLElement>('.years')!,
        yearOptions: [...root.querySelectorAll<HTMLElement>('.year')],
        yearRipple: root.querySelector<HTMLElement>('.years .ripple')!,
        inputs: root.querySelector<HTMLElement>('.inputs')!,
        field: root.querySelector('mx-text-field')!,
        label: root.querySelector<HTMLElement>('.field-label')!,
        labelSlot: root.querySelector<HTMLSlotElement>('slot[name=label]')!,
        hint: root.querySelector<HTMLElement>('.hint')!,
        error: root.querySelector<HTMLElement>('.error')!,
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

  /** The date that the user chose, or `null`. */
  get value(): Temporal.PlainDate | null {
    return this.#date.getValue();
  }

  set value(value: DateInput) {
    this.#date.setValue(readDateInput(value));
  }

  /** The first date that the user can choose, or `null`. */
  get min(): Temporal.PlainDate | null {
    return ISODate.from(this.getAttribute('min'));
  }

  set min(value: DateInput) {
    setAttribute(this, 'min', ISODate.to(readDateInput(value)));
  }

  /** The last date that the user can choose, or `null`. */
  get max(): Temporal.PlainDate | null {
    return ISODate.from(this.getAttribute('max'));
  }

  set max(value: DateInput) {
    setAttribute(this, 'max', ISODate.to(readDateInput(value)));
  }

  /**
   * Whether the user can't choose a date between `min` and `max`: a function
   * of the date, or `null`. It runs for each drawn day, so keep it quick.
   */
  get isDateDisabled(): DateRule | null {
    return this.#isDateDisabled;
  }

  set isDateDisabled(value: DateRule | null) {
    this.#isDateDisabled = value;
    this.#date.update();
  }

  /** Whether the dialog is open. */
  get open(): boolean {
    return this.#dialog.open;
  }

  /**
   * Opens the dialog as a modal dialog, with the `value` selected, and focuses
   * its day, or the text field with `mode="input"`. Without a value, it focuses
   * today, or the nearest day that the calendar has. Does nothing on an open
   * dialog, and throws an `InvalidStateError` while another popover opens or
   * closes.
   */
  showModal(): void {
    this.#date.showModal();
  }

  /** Closes the dialog without `cancel`, and drops the selection. */
  close(): void {
    this.#dialog.close();
  }

  /**
   * Requests that the dialog close, as Escape does: fires `cancel`, and closes
   * the dialog unless `cancel` is prevented.
   */
  requestClose(): void {
    this.#dialog.requestClose();
  }
}

customElements.define('mx-modal-date-picker', ModalDatePicker);

declare global {
  interface HTMLElementTagNameMap {
    'mx-modal-date-picker': ModalDatePicker;
  }
}
