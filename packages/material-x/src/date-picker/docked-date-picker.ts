import { Bool, setAttribute } from '@ydinjs/core/attribute.js';
import '../button/button.ts';
import '../button/icon-button.ts';
import { setOwnARIA, useARIA } from '@ydinjs/core/controllers/useARIA.js';
import {
  transfer,
  useAttributes,
  via,
} from '@ydinjs/core/controllers/useAttributes.js';
import { useConnected } from '@ydinjs/core/controllers/useConnected.js';
import { useFormDisabled } from '@ydinjs/core/controllers/useFormDisabled.js';
import { useFormReset } from '@ydinjs/core/controllers/useFormReset.js';
import { useMutationObserver } from '@ydinjs/core/controllers/useMutationObserver.js';
import {
  ControlledElement,
  internals,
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
  DockedDateLike,
  DockedDateLikeProps,
  SingleDateLike,
  SingleDateLikeProps,
} from './date-picker-like.ts';
import template from './docked-date-picker.tpl.html' with { type: 'html' };
import { getDateLocale, getLanguage } from './getDateLocale.ts';
import { useDate } from './hooks/useDate.ts';
import { $month, useMonthGrid } from './hooks/useMonthGrid.ts';
import { useOptionList } from './hooks/useOptionList.ts';
import { useYearList } from './hooks/useYearList.ts';
import styles from './styles/docked.css.ts' with { type: 'css' };

export type { DateRule } from './date-picker-like.ts';

export type DockedDatePickerProperties = DatePickerLikeProps &
  SingleDateLikeProps &
  DockedDateLikeProps &
  DisableableProps &
  NameableProps &
  ValidatableProps;
export type DockedDatePickerEvents = Readonly<{
  change: Event;
  input: InputEvent;
  invalid: Event;
}>;
export type DockedDatePickerCSSProperties = EmptyObject;

type DockedDatePickerTraits = readonly [
  typeof DatePickerLike,
  typeof SingleDateLike,
  typeof DockedDateLike,
  typeof Disableable,
  typeof Nameable,
  typeof Validatable,
];

const DockedDatePickerConstructor: Composed<
  ControlledElementConstructor,
  DockedDatePickerTraits
> = compose(ControlledElement);

type View = 'days' | 'months' | 'years';

/** The rows of the lists (`md.comp.date-picker.docked`, `menu.list-item`). */
const LIST = { columns: 1, rowSize: 48 } as const;

/**
 * **The date is the user's.** `value` is the date that the user typed or
 * chose, as a `Temporal.PlainDate`, also when it is outside the bounds, and
 * `null` when the field's text isn't a date. `text` is what the field shows.
 * Compare the two to tell an empty field from a wrong one, and set `error`.
 *
 * **Language.** The formats and the calendar are those of the nearest `lang`
 * attribute: the element's own, else the closest ancestor's, else the
 * browser's. A change of an ancestor's `lang` shows once the calendar opens.
 *
 * **Browsers.** The element needs `Temporal`: Chrome 144, Edge 144,
 * Firefox 139 and Safari 27.3.
 *
 * @tag mx-docked-date-picker
 *
 * @summary Docked date pickers let users type a date or choose it in a
 * calendar below the field.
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
 * @attr {string} pickerlabel - Names the calendar button and the calendar.
 *
 * @slot label - Label content.
 * @slot support - Supporting text. Without it, the format of the date.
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
export default class DockedDatePicker extends DockedDatePickerConstructor {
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

    let locale = getDateLocale(getLanguage(this));
    let state: CalendarState;
    let view: View = 'days';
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

    const update = () => {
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

    const open = (takesFocus: boolean) => {
      read();
      localize();
      state = createCalendarState(this, date.get(), null);
      view = 'days';
      popup.showPopover();
      draw();

      if (takesFocus) {
        grid.focus(state.cursor);
      }
    };

    // A press on the field or its label. Tab and a script's focus don't open.
    field.addEventListener('click', () => {
      if (canChange() && !isOpen()) {
        open(false);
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
      },
    });
    useAttributes(this, { readonly: updateToggle });
    useConnected(this, localize);
    useMutationObserver(
      this,
      () => {
        localize();
        update();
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

customElements.define('mx-docked-date-picker', DockedDatePicker);

declare global {
  interface HTMLElementTagNameMap {
    'mx-docked-date-picker': DockedDatePicker;
  }
}
