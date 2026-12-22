import '../button/button.ts';
import '../button/icon-button.ts';
import { setAttribute } from '@ydinjs/core/attribute.js';
import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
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
  DateRangeLike,
  DateRangeLikeProps,
} from './date-dialog-like.ts';
import type {
  DatePickerLike,
  DatePickerLikeProps,
  DateRule,
} from './date-picker-like.ts';
import { useDate } from './hooks/useDate.ts';
import { useDateDialog, type DateDialog } from './hooks/useDateDialog.ts';
import { $month } from './hooks/useMonthGrid.ts';
import template from './modal-date-range-picker.tpl.html' with { type: 'html' };
import styles from './styles/modal.css.ts' with { type: 'css' };
import rangeStyles from './styles/range.css.ts' with { type: 'css' };

export type {
  DatePickerMode,
  DateRangePickerLayout,
} from './date-dialog-like.ts';
export type { DateRule } from './date-picker-like.ts';

export type ModalDateRangePickerProperties = DatePickerLikeProps &
  DateRangeLikeProps &
  DateDialogLikeProps;
export type ModalDateRangePickerEvents = Readonly<{
  change: Event;
  cancel: Event;
  close: Event;
}>;
export type ModalDateRangePickerCSSProperties = EmptyObject;

const ModalDateRangePickerConstructor: Composed<
  ControlledElementConstructor,
  readonly [typeof DatePickerLike, typeof DateRangeLike, typeof DateDialogLike]
> = compose(ControlledElement);

/** A month's title and six weeks, which the sheet repeats. */
const MONTH_SIZE = 336;

/**
 * The page opens the dialog with `showModal()`. **The range is the user's:**
 * the confirm action makes the selected range the `start` and the `end`, as
 * `Temporal.PlainDate` values, and fires `change` before `close` if it changed. Each
 * other way of closing drops the selection.
 *
 * **Language.** The formats and the calendar are those of the nearest `lang`
 * attribute: the element's own, else the closest ancestor's, else the
 * browser's, read at each opening.
 *
 * **Browsers.** The element needs `Temporal`: Chrome 144, Edge 144,
 * Firefox 139 and Safari 27.3.
 *
 * @tag mx-modal-date-range-picker
 *
 * @summary Modal date range pickers let users choose a first and a last date in a
 * dialog.
 *
 * @attr {string} start - The initial first date, in the ISO 8601 form.
 * @attr {string} end - The initial last date, in the ISO 8601 form.
 * @attr {"full-screen"|"basic"} layout - `full-screen` fills the window, and
 *   `basic` draws a dialog with its actions at the bottom. Without the
 *   attribute, `full-screen`.
 * @attr {string} closelabel - Names the full-screen dialog's close button.
 * @attr {string} min - The first date that the user can choose, in the ISO
 *   form. Without it, the calendar starts at 1900.
 * @attr {string} max - The last date that the user can choose, in the ISO
 *   form. Without it, the calendar ends with 2100.
 * @attr {"calendar"|"input"} mode - The view that the dialog opens with: the
 *   calendar or the text fields. Without the attribute, `calendar`. The
 *   user's switch doesn't change it.
 * @attr {string} pickerlabel - Names the button that shows the calendar.
 * @attr {string} inputlabel - Names the button that shows the text fields.
 *
 * @slot label - The header's small text, which names the dialog.
 * @slot empty - The headline while no date is selected.
 * @slot start - The label of the first date's field.
 * @slot end - The label of the last date's field.
 * @slot error - The supporting text of a field whose text gives no date that
 *   can be selected.
 * @slot confirm - The text of the action that takes the range.
 * @slot cancel - The text of the action that closes the dialog.
 *
 * @csspart impl - The native dialog element.
 * @csspart months - The scroll container of the months.
 *
 * @event change - Fired when the confirm action changed the range.
 * @event cancel - Fired before a close request closes the dialog. Prevent it
 *   to keep the dialog open.
 * @event close - Fired each time the dialog closes.
 */
@withParts($month)
export default class ModalDateRangePicker extends ModalDateRangePickerConstructor {
  readonly #start: ReturnType<typeof useDate>;
  readonly #end: ReturnType<typeof useDate>;
  readonly #dialog: DateDialog;
  #isDateDisabled: DateRule | null = null;

  constructor() {
    super();
    const root = useCore(this, [template], {}, [styles, rangeStyles]);
    const start = useDate(this, 'start');
    const end = useDate(this, 'end');

    useHasSlottedPolyfill(this, root.querySelectorAll('slot'));

    const close = root.querySelector<HTMLElement>('.close')!;

    useAttributes(this, {
      closelabel: (_, value) => {
        setAttribute(close, 'aria-label', value);
      },
    });

    this.#start = start;
    this.#end = end;
    this.#dialog = useDateDialog(this, root, {
      rangeMonthSize: MONTH_SIZE,
      read: () => [start.get(), end.get()],
      write(selection) {
        start.set(selection[0]);
        end.set(selection[1]);
      },
    });
  }

  /** The first date. */
  override get start(): Temporal.PlainDate | null {
    return this.#start.get();
  }

  override set start(value: Temporal.PlainDate | null) {
    this.#start.set(value);
  }

  /** The last date. */
  override get end(): Temporal.PlainDate | null {
    return this.#end.get();
  }

  override set end(value: Temporal.PlainDate | null) {
    this.#end.set(value);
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

customElements.define('mx-modal-date-range-picker', ModalDateRangePicker);

declare global {
  interface HTMLElementTagNameMap {
    'mx-modal-date-range-picker': ModalDateRangePicker;
  }
}
