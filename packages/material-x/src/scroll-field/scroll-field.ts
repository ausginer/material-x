import { Bool, Num } from '@ydinjs/core/attribute.js';
import { useARIA } from '@ydinjs/core/controllers/useARIA.js';
import {
  transfer,
  useAttributes,
  via,
} from '@ydinjs/core/controllers/useAttributes.js';
import { useFormDisabled } from '@ydinjs/core/controllers/useFormDisabled.js';
import { useFormReset } from '@ydinjs/core/controllers/useFormReset.js';
import { useImplicitSubmission } from '@ydinjs/core/controllers/useImplicitSubmission.js';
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
import { readEdit } from '../core/utils/readEdit.ts';
import { useARIAReferences } from '../core/utils/useARIAReferences.ts';
import { useCore } from '../core/utils/useCore.ts';
import { useValueRestore } from '../core/utils/useValueRestore.ts';
import { useDecimalSeparator } from './hooks/useDecimalSeparator.ts';
import { useScrolling, type Scrolling } from './hooks/useScrolling.ts';
import { useTyping, type Typing } from './hooks/useTyping.ts';
import { createRange, type Range } from './range.ts';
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
 * **The value is the user's,** and always a number of the list. The field
 * follows the user by itself, and `value` reads the current number. Set
 * `value` at any time: a number that isn't in the list gives the nearest one.
 * `value`, `min`, `max` and `step` give the same result in any order.
 *
 * **Typing.** Enter or Space opens the scrolled field for typing until Enter,
 * or until the focus leaves it, and Escape takes that typing back. Put a button
 * that changes `mode` near the field, so that everyone can type. The field
 * draws no button, no label and no message.
 *
 * **Name.** The field needs one: a host `aria-labelledby`, a host `aria-label`
 * or a `<label>`, in this order. A host `aria-label` also names the host's own
 * accessible node, so prefer the other two. An `aria-valuetext` replaces the
 * number for assistive technology while the field is scrolled. Write it again
 * when the value changes.
 *
 * **Language.** The decimal separator is the one of the nearest `lang`, on the
 * field or around it, else of the browser's language. A point and a comma both
 * type it. The form submits a point in every language.
 *
 * **Size.** The field is as wide as its longest number needs, and 120px high.
 * Set a width or a larger height in CSS. A higher field shows more numbers.
 *
 * **Validation.** The element has no native validators. `setCustomValidity()`
 * sets its validity and the `error` attribute sets its error display. Set
 * `error` rather than `aria-invalid` on the host.
 *
 * **Prerendering.** A number that the user entered in a prerendered field
 * before its script ran is kept as the user's value, and no `input` or
 * `change` fires for it. Read `value` when the page's own script starts.
 *
 * @tag mx-scroll-field
 *
 * @summary Scroll fields let people choose a number from a list by scrolling or
 * typing.
 *
 * @attr {number} value - The initial number. The field follows it until the
 *   user or a script changes the value, and takes it again on a form reset.
 *   Setting the property doesn't change the attribute. Defaults to the first
 *   number.
 * @attr {number} min - The first number. Defaults to 0.
 * @attr {number} max - The highest number that the list can have. Defaults to
 *   100.
 * @attr {number} step - The distance between two numbers. Defaults to 1.
 * @attr {boolean} loop - Lets the first number follow the last one.
 * @attr {"scroll"|"input"} mode - Whether the number is scrolled or typed.
 *   Without the attribute, `scroll`. The field never writes it.
 * @attr {number} mindigits - The least number of digits before the decimal
 *   separator. With `2`, 7 is drawn as 07.
 * @attr {"enter"|"done"|"go"|"next"|"previous"|"search"|"send"} enterkeyhint -
 *   What the Enter key of an on-screen keyboard shows. It doesn't change what
 *   Enter does, so `next` doesn't move the focus.
 * @attr {string} lang - The language whose decimal separator the number has.
 *   Without the attribute, the nearest ancestor's, else the browser's.
 * @attr {string} name - Name submitted with form data.
 * @attr {boolean} disabled - Disables interaction and form participation.
 * @attr {boolean} error - Announces the field as invalid, and draws a typed one
 *   in the error colors. Set by the consumer only.
 * @attr {boolean} required - Has no meaning: the field always has a value.
 *
 * @csspart impl - The native input that takes the focus: a transparent range,
 *   or the text field.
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
  static override readonly observedAttributes: readonly string[] = [
    'enterkeyhint',
    'lang',
  ];

  readonly #range: HTMLInputElement;
  readonly #text: HTMLInputElement;
  readonly #scroller: HTMLElement;
  readonly #scrolling: Scrolling;
  readonly #slider: Range;
  readonly #typing: Typing;
  /** The native input that is drawn. */
  #control: HTMLInputElement;
  #separator = '.';
  #numbers: Numbers;
  #index = 0;
  /**
   * The number that the user or a script asked for last, `null` for the first,
   * and `undefined` while the value follows the `value` attribute.
   */
  #requested: number | null | undefined;
  /** The number typed after Enter or Space, which Escape takes back. */
  #typed: number | undefined;

  constructor() {
    super();

    const edit =
      readEdit(this.shadowRoot?.querySelector<HTMLInputElement>('.text')) ??
      readEdit(this.shadowRoot?.querySelector<HTMLInputElement>('.range'));
    const root = useCore(this, [template], { role: 'none' }, [styles], {
      delegatesFocus: true,
    });
    const innards = internals(this);

    this.#range = root.querySelector<HTMLInputElement>('.range')!;
    this.#text = root.querySelector<HTMLInputElement>('.text')!;
    this.#scroller = root.querySelector<HTMLElement>('.scroller')!;
    this.#control = this.#range;

    const fireInput = () => {
      this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    };
    const change = () => {
      this.dispatchEvent(new Event('change', { bubbles: true }));
    };

    this.#scrolling = useScrolling(
      this,
      {
        scroller: this.#scroller,
        target: root.querySelector<HTMLElement>('.target')!,
        control: this.#range,
      },
      {
        input: (index) => {
          this.#requested = this.#numbers.at(index);
          this.#update();
          fireInput();
        },
        change,
      },
    );
    this.#typing = useTyping(
      this,
      { text: this.#text, range: this.#range },
      {
        input: (index) => {
          if (this.#typing.isOpen()) {
            this.#typed = this.#numbers.at(index);
          } else {
            this.#requested = this.#numbers.at(index);
          }

          this.#update();
          fireInput();
        },
        change,
        close: (isTakenBack) => {
          // oxlint-disable-next-line ydin/no-alias -- the update below changes the field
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
        swap: (control) => {
          this.#control = control;
          // A message that is set already points at the other control.
          this.setCustomValidity(this.validationMessage);
        },
      },
    );
    this.#slider = createRange(this.#range, this.#scrolling, this.#typing.open);

    this.#numbers = this.#createNumbers();
    // The user's edit in a prerendered field is the number that the user asked
    // for, kept without an event. A text that is only the start of one isn't.
    const typed = edit && this.#numbers.parse(edit.value)?.index;
    this.#requested = typed == null ? undefined : this.#numbers.at(typed);
    this.#update();

    const update = () => this.#update();
    const updateNumbers = () => {
      this.#update(this.#createNumbers());
    };

    useValidatable(this, this.#text);
    useValidatable(this, this.#range);
    useDecimalSeparator(this, (separator) => {
      if (separator !== this.#separator) {
        this.#separator = separator;
        updateNumbers();
      }
    });
    useAttributes(this, {
      value: update,
      min: updateNumbers,
      max: updateNumbers,
      step: updateNumbers,
      loop: updateNumbers,
      mindigits: updateNumbers,
      mode: (_, mode) => this.#typing.setMode(mode === 'input'),
      enterkeyhint: transfer(this.#text, 'enterkeyhint'),
      error: via(Bool, (_, value) => {
        toggleState(innards, 'error', value);
      }),
    });
    useFormReset(this, () => {
      this.#requested = undefined;
      this.#typed = undefined;
      this.#update();
    });
    // The callback is also the `disabled` attribute's.
    useFormDisabled(this, (isDisabled) => {
      this.#typing.close();
      this.#range.disabled = isDisabled;
      this.#text.disabled = isDisabled;
      this.#scrolling.setDisabled(isDisabled);
    });
    useValueRestore(
      this,
      edit,
      (value) => {
        this.#requested = Number(value);
      },
      update,
    );
    // The Enter that ends a typing on the scrolled field is prevented, so it
    // submits nothing.
    useImplicitSubmission(this, this.#text);

    useARIA(this, this.#range, (name, value) =>
      UNMIRRORED_ARIA.includes(name) ? null : value,
    );
    // A text field has no value text.
    useARIA(this, this.#text, (name, value) =>
      name === 'aria-valuetext' || UNMIRRORED_ARIA.includes(name)
        ? null
        : value,
    );

    const controls = [this.#range, this.#text];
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

  /** The reported message points at the control that is drawn. */
  override setCustomValidity(message: string): void {
    internals(this).setValidity(
      { customError: message !== '' },
      message,
      this.#control,
    );
  }

  /** Makes the list of the current attributes, and gives the field its width. */
  #createNumbers(): Numbers {
    const numbers = createNumbers({
      min: this.min ?? 0,
      max: this.max ?? 100,
      step: this.step ?? 1,
      isLooping: this.loop,
      minDigits: this.mindigits ?? 1,
      separator: this.#separator,
    });
    const digits = numbers.longest.replaceAll(/\D/gu, '').length;
    this.#scroller.dataset['longest'] = numbers.longest;
    this.#scroller.classList.toggle('three', digits === 3);
    this.#scroller.classList.toggle('four', digits > 3);

    return numbers;
  }

  /** Finds the number that is asked for in a list and shows it. */
  #update(numbers: Numbers = this.#numbers): void {
    // The value before the writes below change it.
    const { value } = this;
    this.#numbers = numbers;
    const find = (number: number | null) =>
      number === null ? 0 : this.#numbers.nearest(number);
    const initial = find(Num.from(this.getAttribute('value')));
    const requested = this.#typed ?? this.#requested;
    this.#index = requested === undefined ? initial : find(requested);

    // The number that the user or a script asked for is also the state that
    // the browser restores, after the element's tag name.
    internals(this).setFormValue(
      String(this.value),
      this.#requested === undefined ? null : `${this.localName}:${this.value}`,
    );
    this.#scrolling.show(this.#numbers, this.#index, this.value === value);
    this.#slider.show(this.#numbers, this.#index);
    this.#typing.show(this.#numbers, this.#index);
    // The default values carry the attribute's number into a serialized root,
    // where they tell the user's edit from it.
    this.#range.defaultValue = String(this.#numbers.at(initial));
    this.#text.defaultValue = this.#numbers.text(initial);
  }
}

customElements.define('mx-scroll-field', ScrollField);

declare global {
  interface HTMLElementTagNameMap {
    'mx-scroll-field': ScrollField;
  }
}
