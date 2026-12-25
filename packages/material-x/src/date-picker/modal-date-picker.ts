import '../button/button.ts';
import '../button/icon-button.ts';
import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { withParts } from '@ydinjs/core/parts.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import type { EmptyObject } from 'type-fest';
import '../core/styles/elevation/elevation.runtime.ts';
import '../icon/icon.ts';
import '../text-field/text-field.ts';
import { useHasSlottedPolyfill } from '../core/polyfills/has-slotted.ts';
import { useCore } from '../core/utils/useCore.ts';
import type {
  DateDialogLike,
  DateDialogLikeProps,
} from './date-dialog-like.ts';
import type {
  DatePickerLike,
  DatePickerLikeProps,
  DateRule,
  SingleDateLike,
  SingleDateLikeProps,
} from './date-picker-like.ts';
import { useDate } from './hooks/useDate.ts';
import { useDateDialog, type DateDialog } from './hooks/useDateDialog.ts';
import { $month } from './hooks/useMonthGrid.ts';
import template from './modal-date-picker.tpl.html' with { type: 'html' };
import styles from './styles/modal.css.ts' with { type: 'css' };
import singleStyles from './styles/single.css.ts' with { type: 'css' };

export type { DatePickerMode } from './date-dialog-like.ts';
export type { DateRule } from './date-picker-like.ts';

export type ModalDatePickerProperties = DatePickerLikeProps &
  SingleDateLikeProps &
  DateDialogLikeProps;
export type ModalDatePickerEvents = Readonly<{
  change: Event;
  cancel: Event;
  close: Event;
}>;
export type ModalDatePickerCSSProperties = EmptyObject;

const ModalDatePickerConstructor: Composed<
  ControlledElementConstructor,
  readonly [typeof DatePickerLike, typeof SingleDateLike, typeof DateDialogLike]
> = compose(ControlledElement);

/**
 * The page opens the dialog with `showModal()`. **The date is the user's:**
 * the confirm action makes the selected date the `value`, as
 * `Temporal.PlainDate`, and fires `change` before `close` if it changed. Each
 * other way of closing drops the selection.
 *
 * **Language.** The formats and the calendar are those of the nearest `lang`
 * attribute: the element's own, else the closest ancestor's, else the
 * browser's, read at each opening.
 *
 * **Browsers.** The element needs `Temporal`: Chrome 144, Edge 144,
 * Firefox 139 and Safari 27.3.
 *
 * @tag mx-modal-date-picker
 *
 * @summary Modal date pickers let users choose a date in a
 * dialog.
 *
 * @attr {string} value - The initial date, in the ISO 8601 form.
 * @attr {string} min - The first date that the user can choose, in the ISO
 *   form. Without it, the calendar starts at 1900.
 * @attr {string} max - The last date that the user can choose, in the ISO
 *   form. Without it, the calendar ends with 2100.
 * @attr {"calendar"|"input"} mode - The view that the dialog opens with: the
 *   calendar or the text field. Without the attribute, `calendar`. The
 *   user's switch doesn't change it.
 * @attr {string} pickerlabel - Names the button that shows the calendar.
 * @attr {string} inputlabel - Names the button that shows the text field.
 *
 * @slot label - The header's small text, which names the dialog.
 * @slot empty - The headline while no date is selected.
 * @slot error - The supporting text of a field whose text gives no date that
 *   can be selected.
 * @slot confirm - The text of the action that takes the date.
 * @slot cancel - The text of the action that closes the dialog.
 *
 * @csspart impl - The native dialog element.
 * @csspart months - The scroll container of the months.
 *
 * @event change - Fired when the confirm action changed the date.
 * @event cancel - Fired before a close request closes the dialog. Prevent it
 *   to keep the dialog open.
 * @event close - Fired each time the dialog closes.
 */
@withParts($month)
export default class ModalDatePicker extends ModalDatePickerConstructor {
  readonly #date: ReturnType<typeof useDate>;
  readonly #dialog: DateDialog;
  #isDateDisabled: DateRule | null = null;

  constructor() {
    super();
    const root = useCore(this, [template], {}, [styles, singleStyles]);
    const date = useDate(this, 'value');

    useHasSlottedPolyfill(this, root.querySelectorAll('slot'));

    this.#date = date;
    this.#dialog = useDateDialog(this, root, {
      read: () => [date.get(), null],
      write([value]) {
        date.set(value);
      },
    });
  }

  /** The date that the user chose. */
  override get value(): Temporal.PlainDate | null {
    return this.#date.get();
  }

  override set value(value: Temporal.PlainDate | null) {
    this.#date.set(value);
  }

  /** The dates that the user can't choose, beside those out of the bounds. */
  get isDateDisabled(): DateRule | null {
    return this.#isDateDisabled;
  }

  set isDateDisabled(value: DateRule | null) {
    this.#isDateDisabled = value;
    this.#dialog.update();
  }

  /** Whether the dialog is open. */
  get open(): boolean {
    return this.#dialog.isOpen;
  }

  /** Opens the dialog. Does nothing on an open dialog. */
  showModal(): void {
    this.#dialog.showModal();
  }

  /** Closes the dialog, and drops the selection in progress. */
  close(): void {
    this.#dialog.close();
  }
}

customElements.define('mx-modal-date-picker', ModalDatePicker);

declare global {
  interface HTMLElementTagNameMap {
    'mx-modal-date-picker': ModalDatePicker;
  }
}
