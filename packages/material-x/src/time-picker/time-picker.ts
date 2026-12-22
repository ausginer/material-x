import { Bool, Str, type ConverterOf } from '@ydinjs/core/attribute.js';
import { useAttributes, via } from '@ydinjs/core/controllers/useAttributes.js';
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
import '../button/icon-button.ts';
import '../icon/icon.ts';
import { useCore } from '../core/utils/useCore.ts';
import { useMode } from './hooks/useMode.ts';
import { $period, $timeFields, useTimeFields } from './hooks/useTimeFields.ts';
import styles from './styles/inline/main.css.ts' with { type: 'css' };
import type {
  TimePickerLike,
  TimePickerLikeProps,
} from './time-picker-like.ts';
import template from './time-picker.tpl.html' with { type: 'html' };
import { formatTime, readClock, Time, toMinutes } from './utils.ts';

export type TimePickerMode = 'scroll' | 'input';

@trait
export class TimePickerModes extends AnyElement {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<TimePickerMode>)
  accessor mode!: TimePickerMode | null;
}

export type TimePickerProperties = TimePickerLikeProps &
  Props<typeof TimePickerModes> &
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
    typeof TimePickerModes,
    typeof Disableable,
    typeof Nameable,
    typeof Validatable,
  ]
> = compose(ControlledElement);

/**
 * @tag mx-time-picker
 *
 * @summary Time pickers let people choose the hour and the minute of a time in
 * the page, by scrolling or by typing.
 *
 * @attr {string} value - The initial time, `HH:mm` in 24 hours.
 * @attr {"scroll"|"input"} mode - Whether the time is scrolled or typed.
 * Without the attribute, `scroll`. The user's switch doesn't write it.
 * @attr {"auto"|"h12"|"h23"} hourcycle - The clock. Without the attribute,
 * `auto`: the clock of the picker's language.
 * @attr {string} inputlabel - The name of the button that goes to typing.
 * @attr {string} pickerlabel - The name of the button that returns from it.
 * @attr {string} name - The name of the time in the form's data.
 * @attr {boolean} disabled - Disables the picker.
 * @attr {boolean} error - Draws the fields in the error colors.
 *
 * @slot support - The text below the fields, which describes them.
 *
 * @csspart impl - The hour's input.
 *
 * @event input - Fired at each change of the time by the user.
 * @event change - Fired when a change of the time by the user comes to rest.
 */
@withParts($timeFields, $period)
export default class TimePicker extends TimePickerConstructor {
  static override formAssociated = true;

  #time = toMinutes(null);
  /** Whether the user or a script set the time, which the attribute then doesn't. */
  #isSet = false;
  readonly #show: () => void;

  constructor() {
    super();
    const root = useCore(this, [template], { role: 'group' }, [styles], {
      delegatesFocus: true,
    });
    const innards = internals(this);
    const fields = root.querySelector<HTMLElement>('.fields')!;
    const ranges = root.querySelectorAll<HTMLInputElement>('.range');
    const texts = root.querySelectorAll<HTMLInputElement>('.text');
    const radios = root.querySelectorAll<HTMLInputElement>('.radio');
    const toggle = root.querySelector<HTMLElement>('.toggle')!;

    const timeFields = useTimeFields(
      this,
      {
        fields,
        ranges,
        scrollers: root.querySelectorAll<HTMLElement>('.scroller'),
        texts,
        period: root.querySelector<HTMLElement>('.period')!,
        radios,
      },
      {
        input: (time) => {
          this.#time = time;
          this.#isSet = true;
          innards.setFormValue(formatTime(time));
          this.dispatchEvent(
            new Event('input', { bubbles: true, composed: true }),
          );
        },
        change: () => {
          this.dispatchEvent(new Event('change', { bubbles: true }));
        },
      },
    );
    this.#show = () => {
      innards.setFormValue(formatTime(this.#time));
      timeFields.show(this.#time);
    };
    this.#show();

    const mode = useMode(
      this,
      { toggle, icon: toggle.firstElementChild as HTMLElement },
      'scroll',
      () => 'swipe_vertical',
      () => {
        fields.classList.toggle('typed', mode.read() === 'input');
      },
    );
    mode.update();

    const followAttribute = () => {
      if (!this.#isSet) {
        this.#time = Time.from(this.getAttribute('value'));
        this.#show();
      }
    };
    const readLanguage = () => {
      timeFields.setClock(readClock(this, this.hourcycle));
    };

    useAttributes(this, {
      value: followAttribute,
      hourcycle: () => {
        if (this.isConnected) {
          readLanguage();
        }
      },
      error: via(Bool, (_, value) => {
        toggleState(innards, 'error', value);

        for (const input of [...ranges, ...texts]) {
          input.ariaInvalid = value ? 'true' : null;
        }
      }),
    });
    useConnected(this, readLanguage);
    useMutationObserver(this, readLanguage, { attributeFilter: ['lang'] });
    useValidatable(this, ranges[0]!);
    useFormReset(this, () => {
      this.#isSet = false;
      followAttribute();
    });
    useFormDisabled(this, (isDisabled) => {
      toggleState(innards, 'disabled', isDisabled);

      for (const control of [...ranges, ...texts, ...radios]) {
        control.disabled = isDisabled;
      }

      toggle.toggleAttribute('disabled', isDisabled);
    });
  }

  /** The time, which is never `null`. Two times are compared with `equals()`. */
  override get value(): Temporal.PlainTime {
    return this.#time;
  }

  override set value(value: Temporal.PlainTime | null) {
    this.#isSet = true;
    this.#time = toMinutes(value);
    this.#show();
  }
}

customElements.define('mx-time-picker', TimePicker);

declare global {
  interface HTMLElementTagNameMap {
    'mx-time-picker': TimePicker;
  }
}
