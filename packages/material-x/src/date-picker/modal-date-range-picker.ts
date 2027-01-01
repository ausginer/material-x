import '../button/button.ts';
import '../button/icon-button.ts';
import { setAttribute } from '@ydinjs/core/attribute.js';
import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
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
  DateRangePickerLike,
  DateRangePickerLikeProps,
} from './date-picker-like.ts';
import type { DateFieldElements } from './hooks/useDateField.ts';
import {
  useDateRangeDialog,
  type DateRangeDialog,
} from './hooks/useDateRangeDialog.ts';
import { ISODate, readDateInput, type DateInput } from './ISODate.ts';
import template from './modal-date-range-picker.tpl.html' with { type: 'html' };
import styles from './styles/range.css.ts' with { type: 'css' };

export type { DateRule } from './CalendarState.ts';
export type {
  DatePickerMode,
  DateRangePickerLayout,
} from './date-picker-like.ts';
export type { DateInput } from './ISODate.ts';

export type ModalDateRangePickerProperties = DatePickerLikeProps &
  DateRangePickerLikeProps &
  Readonly<{ start?: DateInput; end?: DateInput }>;
export type ModalDateRangePickerEvents = Readonly<{
  change: Event;
  cancel: Event;
  close: Event;
}>;
export type ModalDateRangePickerCSSProperties = EmptyObject;

const ModalDateRangePickerConstructor: Composed<
  ControlledElementConstructor,
  readonly [typeof DatePickerLike, typeof DateRangePickerLike]
> = compose(ControlledElement);

/** The text field for one end of the range, and its two supporting texts. */
function findField(root: ShadowRoot, name: string): DateFieldElements {
  const field = root.querySelector<HTMLElementTagNameMap['mx-text-field']>(
    `mx-text-field.${name}`,
  )!;

  return {
    field,
    hint: field.querySelector<HTMLElement>('.hint')!,
    error: field.querySelector<HTMLElement>('.error')!,
  };
}

/**
 * The page opens the dialog with `showModal()`, which makes the page outside
 * the dialog inert. The user presses the first and the last day in months that
 * scroll, or types both dates, and the confirm action makes them the `start`
 * and the `end`. Shift+Y in the calendar shows the years.
 *
 * ```ts given picker: HTMLElementTagNameMap['mx-modal-date-range-picker']
 * picker.addEventListener('change', () => {
 *   const nights = picker.start!.until(picker.end!).days;
 *   console.log(`${nights} nights from ${picker.start!.toLocaleString()}`);
 * });
 * picker.showModal();
 * ```
 *
 * **Layout.** The dialog fills the window, with a close button and the confirm
 * action in its header. That suits a phone. In a larger window, set `basic`,
 * which draws a dialog as large as the one of `mx-modal-date-picker`, with both
 * actions at the bottom. The picker doesn't choose by the window itself.
 *
 * **The dates are the user's.** `start` and `end` read them as
 * `Temporal.PlainDate`s in the ISO calendar, or `null`, and the page may set
 * them, as a `Temporal.PlainDate` or as its ISO text, such as `2025-08-17`. A
 * text that isn't a date gives `null`. Keep `start` no later than `end`. A
 * write of the date that the picker already has changes nothing that the user
 * sees, and a write of another date replaces also the selection in an open
 * dialog. No write fires an event. `min` and `max` take the same values.
 *
 * **The selection.** The first press selects the first date, and the next one
 * the last date. A press on an earlier day than the first date starts again
 * from that day, and so does a press after both are selected. The same day
 * pressed twice is a range of one day. Only both dates together can be
 * confirmed, and one `change` tells that either has changed.
 *
 * **Dates that can't be chosen.** A date that `min`, `max` or `isDateDisabled`
 * excludes can't be the first or the last one, also when it is so at present.
 * It may be between the two. With the calendar or the years in view, the
 * confirm action is then disabled. With the text fields in view it isn't: it
 * keeps the dialog open and shows the slot `error` under the wrong field, as it
 * does for a last date before the first one. Excluding a date while the dialog
 * is open doesn't clear it, and it can be confirmed once the page allows it
 * again.
 *
 * **Closing.** Escape, a click on the scrim, the close button, the cancel action
 * and `requestClose()` are close requests: the picker fires `cancel`, which the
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
 * `--md-sys-color-scrim` on the picker, or on an ancestor, changes the color of
 * the scrim behind the `basic` dialog. `::part(impl)::backdrop` doesn't reach
 * the scrim.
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
 * @tag mx-modal-date-range-picker
 *
 * @summary Modal date range pickers let users choose a first and a last date in
 * a dialog, from a calendar or by typing them.
 *
 * @attr {string} start - The initial first date, in the ISO form, such as
 *   `2025-08-17`. The picker follows the attribute until the user or a script
 *   changes the date.
 * @attr {string} end - The initial last date, as `start`.
 * @attr {"full-screen"|"basic"} layout - How the dialog is drawn:
 *   `full-screen` fills the window, and `basic` is a dialog in its middle with
 *   the actions at the bottom. Without the attribute, `full-screen`.
 * @attr {string} min - The first date that the user can choose, in the ISO
 *   form. Without the attribute, the calendar starts at 1900, or at an earlier
 *   selected date.
 * @attr {string} max - The last date that the user can choose, in the ISO
 *   form. Without the attribute, the calendar ends with 2100, or with a later
 *   selected date.
 * @attr {"calendar"|"input"} mode - The view that each opening starts with: the
 *   calendar, or the text fields. Without the attribute, `calendar`. The user's
 *   switch between the two doesn't change it.
 * @attr {string} pickerlabel - The accessible name of the button that shows the
 *   calendar, in the page's language. Required.
 * @attr {string} inputlabel - The accessible name of the button that shows the
 *   text fields, in the page's language. Required.
 * @attr {string} closelabel - The accessible name of the `full-screen` dialog's
 *   close button, in the page's language. Required in that layout.
 * @attr {string} lang - The language of the picker's formats and calendar.
 *   Without the attribute, the closest ancestor's.
 *
 * @slot label - The header's small text, which names the dialog.
 * @slot empty - The headline while no date is selected.
 * @slot start - The label of the text field for the first date.
 * @slot end - The label of the text field for the last date.
 * @slot error - The supporting text of the wrong text field after the confirm
 *   action: its text gives no date that can be chosen, or the last date is
 *   before the first one.
 * @slot confirm - The text of the action that takes the dates.
 * @slot cancel - The text of the action that closes the dialog. Only the
 *   `basic` layout draws it.
 *
 * @csspart impl - The native dialog element.
 *
 * @event change - Fired once when the confirm action changed one date or both,
 * before the dialog closes.
 * @event cancel - Fired before a close request closes the dialog. Prevent it
 * to keep the dialog open. The browser can close the dialog on an Escape
 * whatever the page does, and `cancelable` is then false.
 * @event close - Fired each time the dialog closes, also when the page removes
 * the open picker from the document.
 */
export default class ModalDateRangePicker extends ModalDateRangePickerConstructor {
  static override readonly observedAttributes: readonly string[] = [
    'start',
    'end',
    'min',
    'max',
    'lang',
  ];

  readonly #dialog: HTMLDialogElement;
  readonly #dates: DateRangeDialog;
  #isDateDisabled: DateRule | null = null;

  constructor() {
    super();
    const root = useCore(this, [template], {}, [styles, layerStyles]);
    const closeButton = root.querySelector<
      HTMLElementTagNameMap['mx-icon-button']
    >('mx-icon-button.close')!;

    this.#dialog = root.querySelector<HTMLDialogElement>('.host')!;
    useDialogEvents(this, this.#dialog);
    useAttributes(this, {
      closelabel(_, value) {
        setAttribute(closeButton, 'aria-label', value);
      },
    });
    this.#dates = useDateRangeDialog(
      this,
      {
        dialog: this.#dialog,
        empty: root.querySelector<HTMLElement>('.empty')!,
        headline: root.querySelector<HTMLElement>('.date')!,
        switcher: root.querySelector('mx-icon-button.switch')!,
        calendar: root.querySelector<HTMLElement>('.calendar')!,
        weekdays: [...root.querySelectorAll<HTMLElement>('.names .weekday')],
        scroller: root.querySelector<HTMLElement>('.months')!,
        sections: [...root.querySelectorAll<HTMLElement>('.section')],
        dayRipple: root.querySelector<HTMLElement>('.months .ripple')!,
        years: root.querySelector<HTMLElement>('.years')!,
        yearOptions: [...root.querySelectorAll<HTMLElement>('.year')],
        yearRipple: root.querySelector<HTMLElement>('.years .ripple')!,
        inputs: root.querySelector<HTMLElement>('.inputs')!,
        fields: {
          start: findField(root, 'start'),
          end: findField(root, 'end'),
        },
        closeButton,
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

  /** The first date that the user chose, or `null`. */
  get start(): Temporal.PlainDate | null {
    return this.#dates.getValue().start;
  }

  set start(value: DateInput) {
    this.#dates.setStart(readDateInput(value));
  }

  /** The last date that the user chose, or `null`. */
  get end(): Temporal.PlainDate | null {
    return this.#dates.getValue().end;
  }

  set end(value: DateInput) {
    this.#dates.setEnd(readDateInput(value));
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
    this.#dates.update();
  }

  /** Whether the dialog is open. */
  get open(): boolean {
    return this.#dialog.open;
  }

  /**
   * Opens the dialog as a modal dialog, with `start` and `end` selected, and
   * focuses the first date's day, or its text field with `mode="input"`. Without
   * a date, it focuses today, or the nearest day that the calendar has. Does
   * nothing on an open dialog, and throws an `InvalidStateError` while another
   * popover opens or closes.
   */
  showModal(): void {
    this.#dates.showModal();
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

customElements.define('mx-modal-date-range-picker', ModalDateRangePicker);

declare global {
  interface HTMLElementTagNameMap {
    'mx-modal-date-range-picker': ModalDateRangePicker;
  }
}
