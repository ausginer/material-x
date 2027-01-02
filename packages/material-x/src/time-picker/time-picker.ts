import { Bool, Str, type ConverterOf } from '@ydinjs/core/attribute.js';
import { useAttributes, via } from '@ydinjs/core/controllers/useAttributes.js';
import { useFormDisabled } from '@ydinjs/core/controllers/useFormDisabled.js';
import { useFormReset } from '@ydinjs/core/controllers/useFormReset.js';
import { useImplicitSubmission } from '@ydinjs/core/controllers/useImplicitSubmission.js';
import {
  ControlledElement,
  internals,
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
import type {
  Disableable,
  DisableableProps,
} from '@ydinjs/core/traits/disableable.js';
import type { Nameable, NameableProps } from '@ydinjs/core/traits/nameable.js';
import {
  useValidatable,
  type Validatable,
  type ValidatableProps,
} from '@ydinjs/core/traits/validatable.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import type { EmptyObject } from 'type-fest';
// oxlint-disable-next-line import/no-duplicates
import type IconButton from '../button/icon-button.ts';
// oxlint-disable-next-line import/no-duplicates
import '../button/icon-button.ts';
import { useHasSlottedPolyfill } from '../core/polyfills/has-slotted.ts';
import pressTargetStyles from '../core/styles/press-target/press-target.css.ts' with { type: 'css' };
import '../icon/icon.ts';
import { useCore } from '../core/utils/useCore.ts';
import { useValueRestore } from '../core/utils/useValueRestore.ts';
// oxlint-disable-next-line import/no-duplicates
import type ScrollField from '../scroll-field/scroll-field.ts';
// oxlint-disable-next-line import/no-duplicates
import '../scroll-field/scroll-field.ts';
import { createTimeFields, type TimeHandlers } from './createTimeFields.ts';
import { useClock } from './hooks/useClock.ts';
import { useMode } from './hooks/useMode.ts';
import { usePeriod, type PeriodChoice } from './hooks/usePeriod.ts';
import { useTime, type TimeCell } from './hooks/useTime.ts';
import { readTimeEdit } from './readTimeEdit.ts';
import styles from './styles/main.css.ts' with { type: 'css' };
import type {
  TimePickerLike,
  TimePickerLikeProps,
} from './time-picker-like.ts';
import template from './time-picker.tpl.html' with { type: 'html' };
import { formatTime, readTime, type TimeInput } from './utils.ts';

export type { HourCycle } from './getClock.ts';
export type { TimeInput } from './utils.ts';

export type TimePickerMode = 'scroll' | 'input';

@trait
export class TimePickerModeLike extends AnyElement {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<TimePickerMode>)
  accessor mode!: TimePickerMode | null;
}

export type TimePickerProperties = TimePickerLikeProps &
  Props<typeof TimePickerModeLike> &
  DisableableProps &
  NameableProps &
  ValidatableProps;
export type TimePickerEvents = Readonly<{
  input: Event;
  change: Event;
  invalid: Event;
}>;
export type TimePickerCSSProperties = EmptyObject;

const TimePickerConstructor: Composed<
  ControlledElementConstructor,
  [
    typeof TimePickerLike,
    typeof TimePickerModeLike,
    typeof Disableable,
    typeof Nameable,
    typeof Validatable,
  ]
> = compose(ControlledElement);

/**
 * The user scrolls or types the hour and the minute, and each change is the
 * `value` at once. In a clock of 12 hours, the user also chooses the period of
 * the day. A button switches between scrolling and typing.
 *
 * **The time is the user's.** `value` reads it as a `Temporal.PlainTime` of a
 * whole minute, and the page may set it, as a `Temporal.PlainTime` or as its
 * ISO text, such as `07:30`. Seconds are dropped. A write of the time that the
 * picker already has changes nothing that the user sees, and no write fires an
 * event. Each read gives a new object, so compare two times with `equals()`.
 *
 * **A picker always has a time.** It is 00:00 without the attribute, after
 * `null`, and when a text isn't a time, such as `7:30`. A form submits it as
 * `HH:mm` in 24 hours, whatever clock the picker shows. Where a time is
 * optional, give the page a control of its own for no time.
 *
 * **Name.** The picker needs one: a host `aria-label` or `aria-labelledby`. The
 * hour, the minute and the two periods have their names from the browser, in
 * the picker's language.
 *
 * **Language.** The names and the clock are those of the nearest `lang`
 * attribute: the element's own, else its closest ancestor's, else the
 * browser's. The picker follows a later change of its own `lang`, and not of an
 * ancestor's.
 *
 * **Forms.** In the mode `input`, Enter in the hour or in the minute submits the
 * form, after `change`. In `scroll`, Enter submits nothing: it opens a field for
 * typing, and the next Enter ends the typing. In a form without a submit button,
 * the picker counts as one text field in both modes.
 *
 * **Validation.** The element has no native validators. `setCustomValidity()`
 * sets its validity and the `error` attribute sets its error display.
 *
 * **Size.** The picker is as wide as its container, and the hour and the minute
 * share that width evenly. Set a width or a larger height in CSS. A higher
 * picker shows more numbers.
 *
 * **Prerendering.** A time that the user entered in a prerendered picker before
 * its script ran is kept as the user's value, and no `input` or `change` fires
 * for it. Read `value` when the page's own script starts.
 *
 * **Browsers.** The picker works from Chrome 144, Edge 144, Firefox 139 and
 * Safari 27.3. It needs `Temporal`, whose types TypeScript reads from the
 * library `esnext.temporal`.
 *
 * @tag mx-time-picker
 *
 * @summary Time pickers let people choose the hour and the minute of a time, by
 * scrolling or by typing.
 *
 * @attr {string} value - The initial time, in 24 hours, such as `07:30`. The
 *   picker follows the attribute until the user or a script changes the time,
 *   and takes it again on a form reset. Setting the property doesn't change the
 *   attribute. Without the attribute, 00:00.
 * @attr {"scroll"|"input"} mode - Whether the time is scrolled or typed.
 *   Without the attribute, `scroll`. The user's switch between the two doesn't
 *   change it, and a write of it ends the switch, also a write of the value that
 *   it has. To end the switch where there is no attribute, write `scroll`.
 * @attr {"auto"|"h12"|"h23"} hourcycle - The clock: of 12 hours with the two
 *   periods of the day, or of 24 hours. Without the attribute, `auto`, the clock
 *   of the picker's language.
 * @attr {string} inputlabel - The accessible name of the button that goes to
 *   typing, in the page's language. Required.
 * @attr {string} pickerlabel - The accessible name of the button that returns
 *   from typing, in the page's language. Required.
 * @attr {string} lang - The language of the picker's clock and names. Without
 *   the attribute, the closest ancestor's.
 * @attr {string} name - Name submitted with form data.
 * @attr {boolean} disabled - Disables interaction and form participation.
 * @attr {boolean} error - Announces the hour and the minute as invalid, and
 *   draws them in the error colors while they are typed. Set by the consumer
 *   only.
 * @attr {boolean} required - Has no meaning: the picker always has a value.
 *
 * @slot support - A text below the picker that describes the hour and the
 *   minute, such as a hint or an error message.
 *
 * @cssstate focus-visible - The focused control of the picker matches
 * `:focus-visible`, which the element itself never does.
 * @cssstate error - The picker has `error`.
 *
 * @event input - Fired at each change of the time by the user.
 * @event change - Fired when a change of the time by the user comes to rest.
 * @event invalid - Fired at the host when a validity check finds it invalid.
 *   It doesn't bubble and is cancelable.
 */
export default class TimePicker extends TimePickerConstructor {
  static override formAssociated = true;
  static override readonly observedAttributes: readonly string[] = [
    'value',
    'lang',
  ];

  readonly #time: TimeCell;
  readonly #update: () => void;

  constructor() {
    super();
    const edit = readTimeEdit(this.shadowRoot);
    const root = useCore(
      this,
      [template],
      { role: 'group' },
      [pressTargetStyles, styles],
      { delegatesFocus: true },
    );
    // The browser upgrades the elements of a picker outside the document only
    // when it connects, and the fields take their numbers before that.
    customElements.upgrade(root);

    const innards = internals(this);
    const fields = root.querySelector<HTMLElement>('.fields')!;
    const hour = root.querySelector<ScrollField>('.hour')!;
    const minute = root.querySelector<ScrollField>('.minute')!;
    const switcher = root.querySelector<IconButton>('.switch')!;
    const [am, pm] = Array.from(
      root.querySelectorAll<HTMLElement>('.choice'),
      (box): PeriodChoice => ({
        box,
        radio: box.querySelector('input')!,
        text: box.querySelector<HTMLElement>('.text')!,
        ripple: box.querySelector<HTMLElement>('.ripple')!,
      }),
    );

    this.#update = () => {
      const time = this.#time.get();

      for (const control of controls) {
        control.show(time, this.#time.getInitial());
      }

      // A time that the user or a script set is also the state that the browser
      // restores, after the element's tag name.
      innards.setFormValue(
        formatTime(time),
        this.#time.isSet() ? `${this.localName}:${formatTime(time)}` : null,
      );
    };
    this.#time = useTime(this, this.#update);

    const handlers: TimeHandlers = {
      get: this.#time.get,
      input: (time) => {
        this.#time.set(time);
        this.#update();
        this.dispatchEvent(
          new Event('input', { bubbles: true, composed: true }),
        );
      },
      change: () => {
        this.dispatchEvent(new Event('change', { bubbles: true }));
      },
    };
    const controls = [
      createTimeFields(
        {
          fields,
          hour,
          minute,
          hourName: root.querySelector<HTMLElement>('#hour')!,
          minuteName: root.querySelector<HTMLElement>('#minute')!,
        },
        handlers,
      ),
      usePeriod(
        this,
        root.querySelector<HTMLElement>('.period')!,
        [am!, pm!],
        handlers,
      ),
    ];

    if (edit) {
      this.#time.set(edit.time);
    }

    this.#update();

    useClock(this, (clock) => {
      for (const control of controls) {
        control.setClock(clock);
      }

      this.#update();
    });
    useMode(this, switcher, 'scroll', (mode) => {
      hour.mode = mode;
      minute.mode = mode;
    });
    useValidatable(this, hour);
    useAttributes(this, {
      error: via(Bool, (_, value) => {
        toggleState(innards, 'error', value);
        hour.error = value;
        minute.error = value;
      }),
    });
    useFormReset(this, () => {
      this.#time.reset();
      this.#update();
    });
    // The callback is also the `disabled` attribute's.
    useFormDisabled(this, (isDisabled) => {
      for (const control of [hour, minute, am!.radio, pm!.radio, switcher]) {
        control.disabled = isDisabled;
      }
    });
    useValueRestore(
      this,
      edit,
      (value) => this.#time.set(readTime(value)),
      this.#update,
    );
    useHasSlottedPolyfill(this, root.querySelectorAll('slot'));
    // Both fields are in it, so the picker counts as one text field of its form.
    useImplicitSubmission(this, fields);

    for (const field of [hour, minute]) {
      field.setAttribute('aria-describedby', 'support');
    }
  }

  /** The time that the user chose, which is never `null`. */
  get value(): Temporal.PlainTime {
    const time = this.#time.get();

    return new Temporal.PlainTime(Math.floor(time / 60), time % 60);
  }

  set value(value: TimeInput) {
    this.#time.set(readTime(value));
    this.#update();
  }
}

customElements.define('mx-time-picker', TimePicker);

declare global {
  interface HTMLElementTagNameMap {
    'mx-time-picker': TimePicker;
  }
}
