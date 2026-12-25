import { Bool, setAttribute } from '@ydinjs/core/attribute.js';
import '../button/button.ts';
import '../button/icon-button.ts';
import { setOwnARIA, useARIA } from '@ydinjs/core/controllers/useARIA.js';
import {
  transfer,
  useAttributes,
  via,
} from '@ydinjs/core/controllers/useAttributes.js';
import { useFormDisabled } from '@ydinjs/core/controllers/useFormDisabled.js';
import { useFormReset } from '@ydinjs/core/controllers/useFormReset.js';
import { useMutationObserver } from '@ydinjs/core/controllers/useMutationObserver.js';
import {
  ControlledElement,
  internals,
  use,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { withParts } from '@ydinjs/core/parts.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import type {
  Disableable,
  DisableableProps,
} from '@ydinjs/core/traits/disableable.js';
import {
  type Nameable,
  type NameableProps,
  useNameable,
} from '@ydinjs/core/traits/nameable.js';
import {
  type Validatable,
  useValidatable,
  type ValidatableProps,
} from '@ydinjs/core/traits/validatable.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import '../icon/icon.ts';
import '../core/styles/elevation/elevation.runtime.ts';
import type { EmptyObject } from 'type-fest';
import type Button from '../button/button.ts';
import type IconButton from '../button/icon-button.ts';
import notchedOutlineStyles from '../core/animations/notched-outline/notched-outline.ctr.css' with { type: 'css' };
import { $notchedOutline } from '../core/animations/notched-outline/notched-outline.ts';
import { useHasSlottedPolyfill } from '../core/polyfills/has-slotted.ts';
import { useCore } from '../core/utils/useCore.ts';
import defaultStyles from '../text-field/styles/default/main.css.ts' with { type: 'css' };
import outlinedStyles from '../text-field/styles/outlined/main.css.ts' with { type: 'css' };
import {
  clampDate,
  createCalendarState,
  getMonth,
  isBefore,
  isSameDate,
  isSelectable,
  type CalendarState,
} from './CalendarState.ts';
import type {
  DatePickerLike,
  DatePickerLikeProps,
  DateRule,
  DateFieldLike,
  DateFieldLikeProps,
  SingleDateLike,
  SingleDateLikeProps,
} from './date-picker-like.ts';
import template from './date-picker.tpl.html' with { type: 'html' };
import { getDateLocale, getLanguage } from './getDateLocale.ts';
import { useDate } from './hooks/useDate.ts';
import { dateDialogs } from './hooks/useDateDialog.ts';
import { $month, useMonthGrid } from './hooks/useMonthGrid.ts';
import { useOptionList } from './hooks/useOptionList.ts';
import { useYearList } from './hooks/useYearList.ts';
import type ModalDatePicker from './modal-date-picker.ts';
import './modal-date-picker.ts';
import styles from './styles/docked.css.ts' with { type: 'css' };

export type { DatePickerLayout, DateRule } from './date-picker-like.ts';

export type DatePickerProperties = DatePickerLikeProps &
  SingleDateLikeProps &
  DateFieldLikeProps &
  DisableableProps &
  NameableProps &
  ValidatableProps;
export type DatePickerEvents = Readonly<{
  change: Event;
  input: InputEvent;
  invalid: Event;
}>;
export type DatePickerCSSProperties = EmptyObject;

type DatePickerTraits = readonly [
  typeof DatePickerLike,
  typeof SingleDateLike,
  typeof DateFieldLike,
  typeof Disableable,
  typeof Nameable,
  typeof Validatable,
];

const DatePickerConstructor: Composed<
  ControlledElementConstructor,
  DatePickerTraits
> = compose(ControlledElement);

type View = 'days' | 'months' | 'years';

/** The rows of the lists (`md.comp.date-picker.docked`, `menu.list-item`). */
const LIST = { columns: 1, rowSize: 48 } as const;

/** The windows in which each `layout` draws the docked calendar. */
const DOCKED_WINDOWS = {
  auto: matchMedia('(min-width: 600px) and (min-height: 480px)'),
  docked: matchMedia('(min-width: 360px) and (min-height: 480px)'),
} as const;

/**
 * **The date is the user's.** `value` is the date that the user typed or
 * chose, as a `Temporal.PlainDate`, also when it is outside the bounds, and
 * `null` when the field's text isn't a date. `text` is what the field shows.
 * Compare the two to tell an empty field from a wrong one, and set `error`.
 *
 * **The calendar** opens at the field, or in a modal dialog where the window
 * has no room for that. The texts of the slots `empty` and `error` and the
 * attribute `inputlabel` show in the dialog alone.
 *
 * **Language.** The formats and the calendar are those of the nearest `lang`
 * attribute: the element's own, else the closest ancestor's, else the
 * browser's. A change of an ancestor's `lang` shows once the calendar opens.
 *
 * **Browsers.** The element needs `Temporal`: Chrome 144, Edge 144,
 * Firefox 139 and Safari 27.3.
 *
 * @tag mx-date-picker
 *
 * @summary Date pickers let users type a date or choose it in a calendar.
 *
 * @attr {string} value - The initial date, in the ISO 8601 form.
 * @attr {string} min - The first date that the user can choose, in the ISO
 *   form. Without it, the calendar starts at 1900.
 * @attr {string} max - The last date that the user can choose, in the ISO
 *   form. Without it, the calendar ends with 2100.
 * @attr {string} name - Name submitted with form data. The form value is the
 *   ISO date, or an empty text.
 * @attr {boolean} disabled - Disables interaction and form participation.
 * @attr {boolean} readonly - Makes the date read-only.
 * @attr {boolean} required - Announces the control as required.
 * @attr {boolean} error - Shows the error display. Set by the consumer only.
 * @attr {"auto"|"docked"|"modal"} layout - Where the calendar opens. `docked`
 *   is at the field in a window of at least 360 by 480 pixels, and `auto` in
 *   one of at least 600 by 480. In a smaller window, and with `modal`, it is in
 *   a dialog. Without the attribute, `auto`.
 * @attr {string} pickerlabel - Names the calendar button and the calendar.
 * @attr {string} inputlabel - Names the dialog's button that shows its text
 *   field.
 *
 * @slot label - Label content.
 * @slot support - Supporting text. Without it, the format of the date.
 * @slot empty - The dialog's headline while no date is selected.
 * @slot error - The supporting text of the dialog's text field while its text
 *   gives no date that can be selected.
 * @slot confirm - The text of the action that takes the selected date.
 * @slot cancel - The text of the action that closes the calendar.
 * @slot clear - The text of the action that empties the field. Without it,
 *   the action isn't drawn.
 *
 * @csspart field - Internal native input field.
 * @csspart label - Label container.
 * @csspart support - Supporting text container.
 * @csspart calendar - The calendar's surface.
 *
 * @event input - Fired as the user types.
 * @event change - Fired when Enter, a loss of focus or an action changes the
 *   date or the text that the field gives.
 * @event invalid - Fired at the host when a validity check finds it invalid.
 */
@withParts($notchedOutline, $month)
export default class DatePicker extends DatePickerConstructor {
  static override formAssociated = true;

  readonly #field: HTMLInputElement;
  readonly #date: ReturnType<typeof useDate>;
  readonly #show: () => void;
  readonly #update: () => void;
  #isDateDisabled: DateRule | null = null;

  constructor() {
    super();
    const root = useCore(
      this,
      [template],
      {},
      [defaultStyles, outlinedStyles, notchedOutlineStyles, styles],
      { delegatesFocus: true },
    );
    const innards = internals(this);
    const field = root.querySelector<HTMLInputElement>('.input')!;
    const toggle = root.querySelector<IconButton>('.toggle')!;
    const hint = root.querySelector<HTMLElement>('.hint')!;
    const popup = root.querySelector<HTMLElement>('.popup')!;
    const monthList = root.querySelector<HTMLElement>('.months-list')!;
    const yearList = root.querySelector<HTMLElement>('.years-list')!;
    const monthButton = root.querySelector<HTMLButtonElement>('.month-button')!;
    const yearButton = root.querySelector<HTMLButtonElement>('.year-button')!;
    const monthLabel = root.querySelector<HTMLElement>('.month-label')!;
    const yearLabel = root.querySelector<HTMLElement>('.year-label')!;
    const steps = [
      ...root.querySelectorAll<IconButton>('.previous, .next'),
    ].map(
      (button) =>
        [
          button,
          button.dataset['unit'] === 'years' ? 'years' : 'months',
          button.classList.contains('next') ? 1 : -1,
        ] as const,
    );
    const month = root.querySelector<HTMLElement>('.month')!;
    const confirmButton = root.querySelector<Button>('.confirm')!;
    const dialog = root.querySelector<ModalDatePicker>('.dialog')!;
    const dialogLabel = root.querySelector<HTMLElement>('.dialog-label')!;
    const actionSlots = ['confirm', 'cancel'].map(
      (name) =>
        [
          name,
          popup.querySelector<HTMLSlotElement>(`slot[name=${name}]`)!,
          dialog.querySelector<HTMLSlotElement>(`slot[slot=${name}]`)!,
        ] as const,
    );

    let locale = getDateLocale(getLanguage(this));
    let state: CalendarState;
    let view: View = 'days';
    /** Whether the next opening is in the dialog. */
    let isModal = false;
    /** The pointer of the press on the field that has no `click` yet. */
    let pointer = '';
    /** The field's text when it was last read or written. */
    let text = '';
    // Light dismiss closes the calendar before the press's `click`.
    let wasOpen = false;
    // The focus goes elsewhere, so the closing calendar doesn't move it.
    let isLeaving = false;

    const isOpen = () => popup.matches(':popover-open');
    const canChange = () => !field.disabled && !this.readonly;

    const sync = () => {
      const value = date.get();
      toggleState(innards, 'populated', !!field.value);
      innards.setFormValue(value ? value.toString() : '');
    };
    const show = () => {
      const value = date.get();
      field.value = value ? locale.formatField(value) : '';
      text = field.value;
      sync();
    };
    const date = useDate(this, 'value', () => show());

    /** Runs a change by the user, and fires `change` if there was one. */
    const edit = (change: () => void) => {
      const oldDate = date.get();
      const oldText = text;
      change();

      if (oldText !== text || !isSameDate(oldDate, date.get())) {
        this.dispatchEvent(new Event('change', { bubbles: true }));
      }
    };

    const read = () => {
      if (field.value === text) {
        return;
      }

      edit(() => {
        const value = locale.parse(field.value);
        date.set(value);

        if (value) {
          show();
        } else {
          text = field.value;
          sync();
        }
      });

      if (isOpen()) {
        state = createCalendarState(this, date.get(), null);
        draw();
      }
    };

    const drawHeader = () => {
      const { cursor, first, last } = state;
      const own = getMonth(cursor, locale);
      const isDays = view === 'days';

      popup.classList.toggle('lists', !isDays);
      monthLabel.textContent = locale.formatShortMonth(own);
      yearLabel.textContent = locale.formatNumber(own.year);
      monthButton.setAttribute('aria-expanded', String(view === 'months'));
      yearButton.setAttribute('aria-expanded', String(view === 'years'));
      monthButton.disabled = view === 'years';
      yearButton.disabled = view === 'months';
      monthButton.setAttribute(
        'aria-label',
        `${locale.monthField}, ${locale.formatMonth(own)}`,
      );
      yearButton.setAttribute(
        'aria-label',
        `${locale.yearField}, ${locale.formatNumber(own.year)}`,
      );
      confirmButton.disabled = !state.start;

      for (const [button, unit, step] of steps) {
        const goal = own.add({ [unit]: step });
        const isEnd =
          isBefore(goal, getMonth(first, locale)) || isBefore(last, goal);

        // A disabled button loses the focus, and the page would have it.
        if (isEnd && button.matches(':focus-within')) {
          (unit === 'months' ? monthButton : yearButton).focus();
        }

        button.disabled = isEnd;
        button.setAttribute(
          'aria-label',
          locale.formatMonthYear(isEnd ? own : goal),
        );
      }
    };

    const draw = () => {
      monthList.hidden = view !== 'months';
      yearList.hidden = view !== 'years';

      if (view === 'days') {
        grid.render(month, getMonth(state.cursor, locale));
      }

      drawHeader();
    };

    const showView = (value: View) => {
      view = value;
      draw();

      if (value === 'months') {
        months.open(locale.monthField);
      } else if (value === 'years') {
        years.open(locale.yearField);
      }
    };

    /** Moves the tab stop, and with it the shown month. */
    const moveTo = (goal: Temporal.PlainDate) => {
      state.cursor = clampDate(goal.withCalendar('iso8601'), state);
      draw();
    };

    const hide = () => {
      popup.hidePopover();
    };

    const commit = () => {
      if (state.start) {
        const { start } = state;

        edit(() => {
          date.set(start);
          show();
        });
        hide();
      }
    };

    const grid = useMonthGrid(month, [month], {
      drawsOutside: true,
      getState: () => state,
      isSelectable: (day) => isSelectable(this, day),
      select(day) {
        state.start = day;
        state.cursor = day;
        draw();
        grid.focus(day);
      },
      confirm: commit,
      move(day) {
        moveTo(day);
        grid.focus(day);
      },
      openMonths: () => showView('months'),
      openYears: () => showView('years'),
    });

    const choose = (part: Readonly<{ month: number } | { year: number }>) => {
      view = 'days';
      moveTo(state.cursor.withCalendar(locale.calendar).with(part));
      grid.focus(state.cursor);
    };

    const getOwnCursor = () => state.cursor.withCalendar(locale.calendar);
    const months = useOptionList(
      monthList,
      [...monthList.querySelectorAll<HTMLElement>('.option')],
      {
        ...LIST,
        getCount: () => getOwnCursor().monthsInYear,
        getLabel: (index) =>
          locale.formatMonth(getOwnCursor().with({ month: index + 1, day: 1 })),
        getSelected: () => getOwnCursor().month - 1,
        choose: (index) => choose({ month: index + 1 }),
      },
    );
    const years = useYearList(
      yearList,
      [...yearList.querySelectorAll<HTMLElement>('.option')],
      LIST,
      () => state,
      (year) => choose({ year }),
    );

    /** Takes the language again, and draws what it changes. */
    const localize = () => {
      const isRead = field.value === text;
      locale = getDateLocale(getLanguage(this));
      hint.textContent = locale.hint;

      if (isRead && date.get()) {
        show();
      }
    };

    /** Gives the dialog what bounds its dates. */
    const bindDialog = () => {
      dialog.min = this.min;
      dialog.max = this.max;
      dialog.isDateDisabled = this.#isDateDisabled;
    };

    /** Gives the page's texts to the calendar that opens. A slot has one place. */
    const placeTexts = () => {
      for (const [name, dockedSlot, modalSlot] of actionSlots) {
        dockedSlot.name = isModal ? `docked-${name}` : name;
        modalSlot.name = isModal ? name : `modal-${name}`;
      }
    };

    const update = () => {
      if (dialog.open) {
        bindDialog();
      }

      if (isOpen()) {
        const { start, cursor } = state;
        state = createCalendarState(this, start, null);
        state.cursor = clampDate(cursor, state);
        const hadFocus = month.matches(':focus-within');
        showView(view);

        // The days may have moved to other cells.
        if (hadFocus) {
          grid.focus(state.cursor);
        }
      }
    };

    /** Opens the dialog, which goes on from an open docked calendar. */
    const openDialog = () => {
      const goesOn = isOpen();
      // The dialog returns the focus to the element that has it now.
      toggle.focus();
      read();
      localize();
      hide();
      placeTexts();
      bindDialog();
      dialog.value = date.get();
      dateDialogs.get(dialog)!.showModal(goesOn ? state : undefined);
    };

    const updateLayout = () => {
      const { layout } = this;
      isModal = layout === 'modal' || !DOCKED_WINDOWS[layout ?? 'auto'].matches;

      // An open dialog stays one until it closes.
      if (dialog.open) {
        return;
      }

      // No on-screen keyboard over the dialog. A hardware one still types.
      setAttribute(field, 'inputmode', isModal ? 'none' : null);

      if (isModal && isOpen()) {
        openDialog();
      }
    };

    const open = (takesFocus: boolean) => {
      if (isModal) {
        openDialog();
        return;
      }

      read();
      localize();
      placeTexts();
      state = createCalendarState(this, date.get(), null);
      view = 'days';
      popup.showPopover();
      draw();

      if (takesFocus) {
        grid.focus(state.cursor);
      }
    };

    const takePointer = ({ pointerType }: PointerEvent) => {
      pointer = pointerType;
    };

    // The `click` that a label passes to the field has no pointer, and a tap's
    // has the wrong one in WebKit.
    field.addEventListener('pointerdown', takePointer);
    root
      .querySelector<HTMLElement>('.label')!
      .addEventListener('pointerdown', takePointer);

    // A press on the field or its label. Tab and a script's focus don't open.
    field.addEventListener('click', () => {
      const isMouse = pointer === 'mouse';
      pointer = '';

      if (!canChange()) {
        return;
      }

      if (isModal || isMouse) {
        if (!isOpen()) {
          open(false);
        }
      } else {
        // An on-screen keyboard and the calendar are never open together.
        hide();
      }
    });
    toggle.addEventListener('pointerdown', () => {
      wasOpen = isOpen();
    });
    toggle.addEventListener('click', () => {
      if (isOpen() || wasOpen) {
        hide();
        toggle.focus();
      } else {
        open(true);
      }

      wasOpen = false;
    });

    popup.addEventListener('beforetoggle', (event) => {
      const willOpen = event.newState === 'open';
      toggle.setAttribute('aria-expanded', String(willOpen));

      // Before the popover closes, so that the focus is never in a closed
      // calendar or on the page.
      if (!willOpen && !isLeaving && popup.matches(':focus-within')) {
        toggle.focus();
      }
    });
    this.addEventListener('focusout', ({ relatedTarget }) => {
      if (relatedTarget && isOpen()) {
        isLeaving = true;
        hide();
        isLeaving = false;
      }
    });

    for (const [button, unit, step] of steps) {
      button.addEventListener('click', () => {
        moveTo(getOwnCursor().add({ [unit]: step }));
      });
    }

    monthButton.addEventListener('click', () => {
      showView(view === 'months' ? 'days' : 'months');
    });
    yearButton.addEventListener('click', () => {
      showView(view === 'years' ? 'days' : 'years');
    });
    confirmButton.addEventListener('click', commit);
    root.querySelector('.cancel')!.addEventListener('click', hide);
    root.querySelector('.clear')!.addEventListener('click', () => {
      edit(() => {
        date.set(null);
        show();
      });
      hide();
    });

    dialog.addEventListener('change', () => {
      edit(() => {
        date.set(dialog.value);
        show();
      });
    });
    dialog.addEventListener('close', updateLayout);

    field.addEventListener('input', () => {
      toggleState(innards, 'populated', !!field.value);
    });
    field.addEventListener('blur', read);
    field.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        read();
        hide();
      }
    });

    useARIA(this, field);
    setOwnARIA(field, 'aria-describedby', 'support');
    useNameable(this, field);
    useValidatable(this, field);
    toggleState(innards, 'outlined', true);

    const updateToggle = () => {
      toggle.disabled = !canChange();

      if (toggle.disabled) {
        hide();
        dialog.close();
      }
    };

    useFormDisabled(this, (disabled) => {
      field.disabled = disabled;
      updateToggle();
    });
    useAttributes(this, {
      readonly: transfer(field, 'readonly'),
      error: via(Bool, (_, value) => {
        toggleState(innards, 'error', value);
      }),
      min: update,
      max: update,
      pickerlabel: (_, value) => {
        setAttribute(toggle, 'aria-label', value);
        setAttribute(popup, 'aria-label', value);
        setAttribute(dialog, 'pickerlabel', value);
        dialogLabel.textContent = value;
      },
      inputlabel: transfer(dialog, 'inputlabel'),
      layout: updateLayout,
    });
    useAttributes(this, { readonly: updateToggle });

    let connection: AbortController;
    use(this, {
      connected() {
        connection = new AbortController();
        localize();
        updateLayout();

        for (const query of Object.values(DOCKED_WINDOWS)) {
          query.addEventListener('change', updateLayout, connection);
        }
      },
      disconnected() {
        connection.abort();
      },
    });
    useMutationObserver(
      this,
      () => {
        localize();
        update();
        // An open dialog follows the change of its own attribute.
        setAttribute(dialog, 'lang', this.getAttribute('lang'));
      },
      { attributeFilter: ['lang'] },
    );
    useFormReset(this, () => {
      date.reset();
      show();
    });
    useHasSlottedPolyfill(this, root.querySelectorAll('slot'));

    this.#field = field;
    this.#date = date;
    this.#show = show;
    this.#update = update;
  }

  /** The date, or `null` when the field is empty or its text isn't a date. */
  override get value(): Temporal.PlainDate | null {
    return this.#date.get();
  }

  override set value(value: Temporal.PlainDate | null) {
    this.#date.set(value);
    this.#show();
  }

  /** The text that the field shows. */
  get text(): string {
    return this.#field.value;
  }

  /** The dates that the user can't choose, beside those out of the bounds. */
  get isDateDisabled(): DateRule | null {
    return this.#isDateDisabled;
  }

  set isDateDisabled(value: DateRule | null) {
    this.#isDateDisabled = value;
    this.#update();
  }
}

customElements.define('mx-date-picker', DatePicker);

declare global {
  interface HTMLElementTagNameMap {
    'mx-date-picker': DatePicker;
  }
}
