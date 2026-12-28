import { Bool, Num } from '@ydinjs/core/attribute.js';
import {
  transfer,
  useAttributes,
  via,
} from '@ydinjs/core/controllers/useAttributes.js';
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
  type Validatable,
  useValidatable,
  type ValidatableProps,
} from '@ydinjs/core/traits/validatable.js';
import { switchState, toggleState } from '@ydinjs/core/utils/DOM.js';
import pressTargetStyles from '../core/styles/press-target/press-target.css.ts' with { type: 'css' };
import { readEdit } from '../core/utils/readEdit.ts';
import { useCore } from '../core/utils/useCore.ts';
import { useValueRestore } from '../core/utils/useValueRestore.ts';
import { useSliderARIA } from './hooks/useSliderARIA.ts';
import { useSliderPress } from './hooks/useSliderPress.ts';
import type { SliderLike, SliderLikeProps } from './slider-like.ts';
import sliderTemplate from './slider.tpl.html' with { type: 'html' };
import defaultStyles from './styles/default/main.css.ts' with { type: 'css' };
import sizeStyles from './styles/size/main.css.ts' with { type: 'css' };

export type { SliderSize } from './slider-like.ts';

export type SliderProperties = SliderLikeProps &
  DisableableProps &
  NameableProps &
  ValidatableProps;
export type SliderEvents = Readonly<{
  change: Event;
  input: Event;
  invalid: Event;
}>;
export type SliderCSSProperties = Readonly<{
  '--md-slider-active-track-color'?: string;
  '--md-slider-inactive-track-color'?: string;
  '--md-slider-handle-color'?: string;
  '--md-slider-stop-indicator-color'?: string;
}>;

const SliderConstructor: Composed<
  ControlledElementConstructor,
  [typeof SliderLike, typeof Disableable, typeof Nameable, typeof Validatable]
> = compose(ControlledElement);

/**
 * **The value is the user's.** The handle follows the pointer and the keyboard
 * by itself, and `value` reads the current number. Set `value` at any time,
 * also in an `input` handler during a drag. `value`, `min`, `max` and `step`
 * give the same result in any order. If an `input` handler rewrites the value,
 * take the final value from `input`: WebKit then fires no `change`.
 *
 * **Width.** The slider fills its container and has no inline size of its own.
 * Set one where the container shrinks to its content, such as a flex row.
 *
 * **Name.** Put the name in the `label` slot, or use a `<label>`, a host
 * `aria-labelledby` or a host `aria-label`. If several are present, the order
 * is `aria-labelledby`, the slot, `aria-label`, `<label>`. A slot with nothing
 * to read, such as white space or an empty element, counts as empty. Text in
 * the slot that isn't rendered, such as that of a `hidden` element, or that is
 * hidden from assistive technology, such as that of an `mx-icon`, still counts
 * as a label and gives no name. Leave the element out, or give the icon a
 * meaning by `role="img"` and `aria-label`. A `<label>` or a referenced element
 * that appears after the slider is read when the slider takes focus, and so is
 * a change of the slot's text in place between empty and not empty. A host
 * `aria-label` also names the host's own accessible node, so prefer the slot or
 * a `<label>`, and don't use `aria-label` with either: a no-break space in the
 * slot takes the `aria-label`'s name away.
 *
 * **Validation.** The element has no native validators. `setCustomValidity()`
 * sets its validity and the `error` attribute sets its error display. Set
 * `error` rather than `aria-invalid` on the host. A slider always has a value,
 * so `required` has no meaning for it.
 *
 * **Prerendering.** A value that the user entered in a prerendered slider
 * before its script ran is kept as the user's value, and no `input` or
 * `change` fires for it. Read `value` when the page's own script starts.
 * Before its script runs, a prerendered slider doesn't follow a finger: where
 * the primary pointer is coarse, a finger scrolls the page, and the keyboard
 * moves the handle.
 *
 * @tag mx-slider
 *
 * @summary Sliders let users select a value from a range.
 *
 * @attr {number} value - Initial value. The slider follows it until the user
 *   moves the handle or a script sets the `value` property, and takes it again
 *   on a form reset. Setting the property doesn't change the attribute.
 *   Defaults to the midpoint of `min` and `max`.
 * @attr {number} min - Lower bound. Defaults to 0.
 * @attr {number} max - Upper bound. Defaults to 100.
 * @attr {number} step - Distance between two values. Defaults to 1.
 * @attr {"xsmall"|"small"|"medium"|"large"|"xlarge"} size - Track and handle
 *   size. Without the attribute, `xsmall`.
 * @attr {boolean} indicator - Shows the value above the handle while the
 *   handle is held or has keyboard focus. It is centered on the handle and stops
 *   at the slider's ends. A container that clips its overflow cuts it. Its text
 *   takes its direction from its own characters, so a negative number has its
 *   sign at the left in both directions.
 * @attr {string} valuetext - The value in words, such as a number with a unit.
 *   The value indicator and assistive technology show it instead of the
 *   number. A host `aria-valuetext` replaces it for assistive technology only.
 * @attr {boolean} disabled - Disables interaction and form participation.
 * @attr {string} name - Name submitted with form data.
 * @attr {boolean} error - Shows the error display: `:state(error)`, and the
 *   control announced as invalid. It draws no error appearance.
 *   Set by the consumer only.
 * @attr {boolean} required - Has no meaning for a slider, as on a native range.
 *
 * @slot label - Label content.
 *
 * @csspart impl - Internal native range input. It is transparent.
 *
 * @cssstate focus-visible - The native range input matches `:focus-visible`, which
 * the element itself never does.
 *
 * @cssprop --md-slider-active-track-color - Overrides the active track's
 *   color.
 * @cssprop --md-slider-inactive-track-color - Overrides the inactive track's
 *   color.
 * @cssprop --md-slider-handle-color - Overrides the handle's color.
 * @cssprop --md-slider-stop-indicator-color - Overrides the stop indicator's
 *   color.
 *
 * @event input - Fired when the user changes the value, at each move. A touch
 *   or a pen moves the handle and fires it at the lift or at the first step of a
 *   slide. One that becomes a scroll changes nothing and fires nothing.
 * @event change - Fired when the user commits the value.
 * @event invalid - Fired at the host when a validity check finds it invalid.
 *   It doesn't bubble and is cancelable.
 */
export default class Slider extends SliderConstructor {
  static override formAssociated = true;

  readonly #input: HTMLInputElement;
  readonly #track: HTMLElement;
  readonly #text: HTMLElement;
  /**
   * The number that the user or a script asked for last, `null` for the
   * midpoint, and `undefined` while the value follows the `value` attribute.
   * The input holds it clamped and rounded, so a later bound or step needs
   * the number itself.
   */
  #requested: number | null | undefined;
  /**
   * The number that the slider shows, as the input's string. The input holds
   * another one while a press is held back.
   */
  #shown = '';

  constructor() {
    super();

    const edit = readEdit(
      this.shadowRoot?.querySelector<HTMLInputElement>('.input'),
    );
    const root = useCore(
      this,
      [sliderTemplate],
      { role: 'none' },
      // After the slider's sheets, whose `all: unset` on the input would
      // otherwise reset the press target's position and insets.
      [defaultStyles, sizeStyles, pressTargetStyles],
      { delegatesFocus: true },
    );

    const innards = internals(this);

    this.#input = root.querySelector<HTMLInputElement>('.input')!;
    this.#track = root.querySelector<HTMLElement>('.track')!;
    this.#text = root.querySelector<HTMLElement>('.text')!;
    // The user's edit in a prerendered slider is the number that the user
    // asked for, kept without an event.
    this.#requested = edit && Number(edit.value);
    this.#write();

    useValidatable(this, this.#input);

    const write = () => this.#write();

    // The range always has a `min`, from which it counts its steps. Without
    // one, it would count them from its `value` attribute, the default value
    // that carries the host's into a serialized root.
    useAttributes(this, {
      min: transfer(this.#input, 'min', (value) =>
        Num.to(Num.from(value) ?? 0),
      ),
      max: transfer(this.#input, 'max'),
      // Not `any`, which the native range accepts.
      step: transfer(this.#input, 'step', (value) => Num.to(Num.from(value))),
      value: transfer(this.#input, 'value', (value) => Num.to(Num.from(value))),
    });
    useAttributes(this, {
      value: write,
      min: write,
      max: write,
      step: write,
      size: (oldValue, newValue) => switchState(innards, oldValue, newValue),
      indicator: via(Bool, (_, value) => {
        toggleState(innards, 'indicator', value);
        this.#writeIndicator();
      }),
      valuetext: () => this.#writeIndicator(),
      error: via(Bool, (_, value) => {
        toggleState(innards, 'error', value);
      }),
    });

    // The callback is also the `disabled` attribute's.
    useFormDisabled(this, (disabled) => {
      this.#input.disabled = disabled;
    });

    useFormReset(this, () => {
      this.#requested = undefined;
      this.#write();
    });

    useValueRestore(
      this,
      edit,
      (value) => {
        this.#requested = Number(value);
      },
      write,
    );

    useSliderARIA(
      this,
      this.#input,
      root.querySelector<HTMLElement>('.label')!,
      root.querySelector<HTMLSlotElement>('.label slot')!,
    );

    useSliderPress(
      this,
      this.#input,
      () => this.#shown,
      write,
      () => {
        this.#requested = this.#input.valueAsNumber;
        this.#sync();
      },
    );
  }

  override get value(): number {
    return Number(this.#shown);
  }

  override set value(value: number | null) {
    this.#requested = value;
    this.#write();
  }

  /**
   * Writes the requested number to the input, which clamps and rounds it. An
   * empty string gives the input's own default, the midpoint.
   */
  #write(): void {
    const requested =
      this.#requested === undefined
        ? Num.from(this.getAttribute('value'))
        : this.#requested;

    this.#input.value = requested == null ? '' : String(requested);
    this.#sync();
  }

  /** Shows the input's value in the drawing and in the form value. */
  #sync(): void {
    this.#shown = this.#input.value;
    const min = this.min ?? 0;
    // Equal bounds divide zero by zero.
    const fraction =
      (Number(this.#shown) - min) / ((this.max ?? 100) - min) || 0;

    this.#track.style.setProperty('--_fraction', String(fraction));
    // The number that the user or a script asked for is also the state that
    // the browser restores, after the element's tag name.
    internals(this).setFormValue(
      this.#shown,
      this.#requested === undefined ? null : `${this.localName}:${this.#shown}`,
    );
    this.#writeIndicator();
  }

  #writeIndicator(): void {
    if (this.indicator) {
      this.#text.textContent = this.valuetext ?? this.#shown;
    }
  }
}

customElements.define('mx-slider', Slider);

declare global {
  interface HTMLElementTagNameMap {
    'mx-slider': Slider;
  }
}
