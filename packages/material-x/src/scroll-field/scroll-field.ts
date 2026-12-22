import { Bool, Num } from '@ydinjs/core/attribute.js';
import { useARIA } from '@ydinjs/core/controllers/useARIA.js';
import { useAttributes, via } from '@ydinjs/core/controllers/useAttributes.js';
import { useFormDisabled } from '@ydinjs/core/controllers/useFormDisabled.js';
import { useFormReset } from '@ydinjs/core/controllers/useFormReset.js';
import {
  ControlledElement,
  internals,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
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
import { useARIAReferences } from '../core/utils/useARIAReferences.ts';
import { useCore } from '../core/utils/useCore.ts';
import { useDecimalSeparator } from './hooks/useDecimalSeparator.ts';
import { useRange } from './hooks/useRange.ts';
import { useScrolling } from './hooks/useScrolling.ts';
import { useTyping } from './hooks/useTyping.ts';
import type {
  ScrollFieldLike,
  ScrollFieldLikeProps,
} from './scroll-field-like.ts';
import template from './scroll-field.tpl.html' with { type: 'html' };
import styles from './styles/main.css.ts' with { type: 'css' };
import { createNumbers, type Numbers } from './utils.ts';

export type { ScrollFieldMode } from './scroll-field-like.ts';

export type ScrollFieldProperties = ScrollFieldLikeProps &
  DisableableProps &
  NameableProps &
  ValidatableProps;
export type ScrollFieldEvents = Readonly<{
  input: Event;
  change: Event;
  invalid: Event;
}>;
export type ScrollFieldCSSProperties = EmptyObject;

const ScrollFieldConstructor: Composed<
  ControlledElementConstructor,
  [
    typeof ScrollFieldLike,
    typeof Disableable,
    typeof Nameable,
    typeof Validatable,
  ]
> = compose(ControlledElement);

/**
 * The host's `aria-*` that the controls don't take as they are: the range
 * reports its own value and bounds, and ids don't resolve in the shadow tree.
 */
const UNMIRRORED_ARIA: readonly string[] = [
  'aria-valuenow',
  'aria-valuemin',
  'aria-valuemax',
  'aria-labelledby',
  'aria-describedby',
];

/**
 * @tag mx-scroll-field
 *
 * @summary Scroll fields let people choose a number of a list by scrolling or
 * by typing.
 *
 * @attr {number} value - The initial number. The field follows it until the
 *   user or a script changes the value, and takes it again on a form reset.
 *   Setting the property doesn't change the attribute. Without the attribute,
 *   the first number.
 * @attr {number} min - The first number. Defaults to 0.
 * @attr {number} max - The highest number that the list can have. Defaults to
 *   100.
 * @attr {number} step - The distance between two numbers. Defaults to 1.
 * @attr {boolean} loop - Lets the first number follow the last one.
 * @attr {"scroll"|"input"} mode - Whether the number is scrolled or typed.
 *   Without the attribute, `scroll`. The field never writes it.
 * @attr {number} mindigits - The least number of digits before the decimal
 *   separator: with `2`, 7 is drawn as 07.
 * @attr {string} name - Name submitted with form data.
 * @attr {boolean} disabled - Disables interaction and form participation.
 * @attr {boolean} error - Announces the field as invalid, and draws a typed one
 *   in the error colors.
 * @attr {boolean} required - Has no meaning: the field always has a value.
 *
 * @csspart impl - The native input that is drawn: a range or a text field.
 *
 * @cssstate focus-visible - The native input matches `:focus-visible`, which
 * the element itself never does.
 *
 * @event input - Fired at each change of the number by the user.
 * @event change - Fired when a change of the number by the user comes to rest.
 * @event invalid - Fired at the host when a validity check finds it invalid.
 *   It doesn't bubble and is cancelable.
 */
export default class ScrollField extends ScrollFieldConstructor {
  static override formAssociated = true;

  #numbers: Numbers;
  #index = 0;
  /**
   * The number that the user or a script asked for last, `null` for the first,
   * and `undefined` while the value follows the `value` attribute.
   */
  #requested: number | null | undefined;
  /** The number typed after Enter or Space, which Escape takes back. */
  #typed: number | undefined;
  /** Draws the value and gives it to the form. */
  readonly #draw: () => void;

  constructor() {
    super();

    const root = useCore(this, [template], { role: 'none' }, [styles], {
      delegatesFocus: true,
    });
    const innards = internals(this);
    const range = root.querySelector<HTMLInputElement>('.range')!;
    const text = root.querySelector<HTMLInputElement>('.text')!;
    const scroller = root.querySelector<HTMLElement>('.scroller')!;
    const target = root.querySelector<HTMLElement>('.target')!;
    let separator = '.';

    const fireInput = () => {
      this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    };
    const change = () => {
      this.dispatchEvent(new Event('change', { bubbles: true }));
    };

    const scrolling = useScrolling(
      this,
      { scroller, target, control: range },
      {
        input: (index) => {
          this.#requested = this.#numbers.at(index);
          this.#update();
          fireInput();
        },
        change,
      },
    );
    const typing = useTyping(
      this,
      { text, range },
      {
        input: (index) => {
          const number = this.#numbers.at(index);

          if (typing.isOpen()) {
            this.#typed = number;
          } else {
            this.#requested = number;
          }

          this.#update();
          fireInput();
        },
        change,
        close: (isTakenBack) => {
          const index = this.#index;

          if (!isTakenBack && this.#typed !== undefined) {
            this.#requested = this.#typed;
          }

          this.#typed = undefined;
          this.#update();

          if (this.#index !== index) {
            fireInput();
          }
        },
      },
    );
    const { show } = useRange(range, scrolling, typing.open);

    this.#draw = () => {
      innards.setFormValue(String(this.value));
      scrolling.show(this.#numbers, this.#index);
      show(this.#numbers, this.#index);
      typing.show(this.#numbers, this.#index);
    };

    const createList = () => {
      const numbers = createNumbers({
        min: this.min ?? 0,
        max: this.max ?? 100,
        step: this.step ?? 1,
        isLooping: this.loop,
        minDigits: this.mindigits ?? 1,
        separator,
      });
      const digits = numbers.longest.replaceAll(/\D/gu, '').length;
      scroller.dataset['longest'] = numbers.longest;
      scroller.classList.toggle('three', digits === 3);
      scroller.classList.toggle('four', digits > 3);

      return numbers;
    };
    const updateList = () => {
      this.#numbers = createList();
      this.#update();
    };

    this.#numbers = createList();
    this.#update();

    // The range is the anchor of a reported message.
    useValidatable(this, text);
    useValidatable(this, range);
    useDecimalSeparator(this, (next) => {
      if (next !== separator) {
        separator = next;
        updateList();
      }
    });
    useAttributes(this, {
      value: () => this.#update(),
      min: updateList,
      max: updateList,
      step: updateList,
      loop: updateList,
      mindigits: updateList,
      mode: (_, mode) => typing.setMode(mode === 'input'),
      error: via(Bool, (_, value) => {
        toggleState(innards, 'error', value);
      }),
    });
    useFormReset(this, () => {
      this.#requested = undefined;
      this.#typed = undefined;
      this.#update();
    });
    useFormDisabled(this, (isDisabled) => {
      typing.close();
      range.disabled = isDisabled;
      text.disabled = isDisabled;
    });

    useARIA(this, range, (name, value) =>
      UNMIRRORED_ARIA.includes(name) ? null : value,
    );
    // A text field has no value text.
    useARIA(this, text, (name, value) =>
      name === 'aria-valuetext' || UNMIRRORED_ARIA.includes(name)
        ? null
        : value,
    );

    const controls = [range, text];
    const resolveReferences = useARIAReferences(this, controls, controls, () =>
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
      this.ariaLabel?.trim() ? null : ([...innards.labels] as HTMLElement[]),
    );

    for (const control of controls) {
      control.addEventListener('focus', resolveReferences);
    }
  }

  override get value(): number {
    return this.#numbers.at(this.#index);
  }

  override set value(value: number | null) {
    this.#requested = value;
    this.#typed = undefined;
    this.#update();
  }

  /** Finds the number that is asked for in the list and shows it. */
  #update(): void {
    const number =
      this.#typed ??
      (this.#requested === undefined
        ? Num.from(this.getAttribute('value'))
        : this.#requested);

    this.#index = number == null ? 0 : this.#numbers.nearest(number);
    this.#draw();
  }
}

customElements.define('mx-scroll-field', ScrollField);

declare global {
  interface HTMLElementTagNameMap {
    'mx-scroll-field': ScrollField;
  }
}
