import { Bool, Num, setAttribute } from '@ydinjs/core/attribute.js';
import { useARIA } from '@ydinjs/core/controllers/useARIA.js';
import {
  transfer,
  useAttributes,
  via,
} from '@ydinjs/core/controllers/useAttributes.js';
import { useConnected } from '@ydinjs/core/controllers/useConnected.js';
import { useEvents } from '@ydinjs/core/controllers/useEvents.js';
import { useFormDisabled } from '@ydinjs/core/controllers/useFormDisabled.js';
import { useFormReset } from '@ydinjs/core/controllers/useFormReset.js';
import { useMutationObserver } from '@ydinjs/core/controllers/useMutationObserver.js';
import { useSlot } from '@ydinjs/core/controllers/useSlot.js';
import {
  ControlledElement,
  internals,
  use,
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
import { useCore } from '../core/utils/useCore.ts';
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
 * What the browser has decided about a press that isn't a mouse's:
 * - `idle`: there is none to decide on, and an `input` is the user's;
 * - `pressed`: it hasn't moved, so its first `input` is held back;
 * - `held`: its `input` is held back;
 * - `cancelled`: it wasn't the slider's, and what the engine fires after it
 *   isn't the user's.
 */
type PressPhase = 'idle' | 'pressed' | 'held' | 'cancelled';

/**
 * The host's `aria-*` that the control doesn't take as they are: the native
 * range reports its own value and bounds, and ids don't resolve in the shadow
 * tree, so {@link useSliderReferences} passes the referenced elements.
 */
const UNMIRRORED_ARIA: readonly string[] = [
  'aria-valuenow',
  'aria-valuemin',
  'aria-valuemax',
  'aria-labelledby',
  'aria-describedby',
];

/**
 * Names and describes `input` by elements. The name's sources, in order, are
 * the host's `aria-labelledby`, the label slot, the host's `aria-label`, which
 * `useARIA` mirrors, and the `<label>`s of the host. `label` is the label
 * slot's container, which names `input`, and `slot` the slot.
 *
 * @remarks Call after `useARIA`, which removes the attributes that hold the
 * references.
 */
function useSliderReferences(
  host: ControlledElement,
  input: HTMLInputElement,
  label: HTMLElement,
  slot: HTMLSlotElement,
): void {
  const innards = internals(host);

  const resolve = () => {
    let labelledBy: readonly Element[] | null = host.ariaLabelledByElements;

    if (!labelledBy?.length) {
      if (slot.assignedElements().length > 0) {
        labelledBy = [label];
      } else if (host.ariaLabel?.trim()) {
        labelledBy = null;
      } else {
        // oxlint-disable-next-line typescript/no-unsafe-type-assertion
        labelledBy = [...innards.labels] as HTMLLabelElement[];
      }
    }

    // Null removes the attribute, and an empty list would leave it empty.
    input.ariaLabelledByElements = labelledBy?.length ? labelledBy : null;

    const describedBy = host.ariaDescribedByElements;
    input.ariaDescribedByElements = describedBy?.length ? describedBy : null;
  };

  useConnected(host, resolve);
  useMutationObserver(host, resolve, {
    attributeFilter: ['aria-label', 'aria-labelledby', 'aria-describedby'],
  });
  useSlot(host, slot, resolve);
  useEvents(host, { focus: resolve }, input);
}

/**
 * @tag mx-slider
 *
 * @summary Sliders let users select a value from a range.
 *
 * @description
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
 * is `aria-labelledby`, the slot, `aria-label`, `<label>`. A `<label>` or a
 * referenced element that appears after the slider is read when the slider
 * takes focus. A host `aria-label` also names the host's own accessible node,
 * so prefer the slot or a `<label>`, and don't use `aria-label` with either.
 *
 * **Validation.** The element has no native validators. `setCustomValidity()`
 * sets its validity and the `error` attribute sets its error display. Set
 * `error` rather than `aria-invalid` on the host. A slider always has a value,
 * so `required` has no meaning for it.
 *
 * @attr {number} value - Initial value. The slider follows it until the user
 *   moves the handle or a script sets the `value` property, and takes it again
 *   on a form reset. Setting the property doesn't change the attribute.
 *   Defaults to the midpoint of `min` and `max`.
 * @attr {number} min - Lower bound. Defaults to 0.
 * @attr {number} max - Upper bound. Defaults to 100.
 * @attr {number} step - Distance between two values. Defaults to 1.
 * @attr {"small"|"medium"|"large"|"xlarge"} size - Track and handle size. Omit
 *   for the extra small default.
 * @attr {boolean} indicator - Shows the value above the handle while the
 *   handle is held or has keyboard focus. It is centred on the handle and stops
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

    const root = useCore(
      this,
      [sliderTemplate],
      { role: 'none' },
      // After the slider's sheets, whose `all: unset` on the input would
      // otherwise reset the press target's position and insets.
      [defaultStyles, sizeStyles, pressTargetStyles],
      { delegatesFocus: true },
    );

    const input = root.querySelector<HTMLInputElement>('.input')!;
    const innards = internals(this);

    this.#input = input;
    this.#track = root.querySelector<HTMLElement>('.track')!;
    this.#text = root.querySelector<HTMLElement>('.text')!;
    this.#write();

    useValidatable(this, input);

    const write = () => this.#write();

    useAttributes(this, {
      min: transfer(input, 'min'),
      max: transfer(input, 'max'),
      // Not `any`, which the native range accepts.
      step: transfer(input, 'step', (value) => Num.to(Num.from(value))),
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
      valuetext: (_, value) => {
        if (!this.hasAttribute('aria-valuetext')) {
          setAttribute(input, 'aria-valuetext', value);
        }

        this.#writeIndicator();
      },
      error: via(Bool, (_, value) => {
        toggleState(innards, 'error', value);
      }),
    });

    // An input by touch may be a press that the browser turns into a scroll, so
    // it is held back until the browser has decided.
    let press: PressPhase = 'idle';
    // The pointer of the press in progress.
    let pointer: number | null = null;
    let pressedValue = '';
    let isUncommitted = false;

    const reportHeld = () => {
      if (press === 'held') {
        press = 'idle';

        if (input.value !== this.#shown) {
          input.dispatchEvent(
            new Event('input', { bubbles: true, composed: true }),
          );
        }
      }
    };

    const dropHeld = () => {
      if (press === 'held') {
        press = 'idle';
        this.#write();
      }
    };

    const setPressed = (pressed: boolean) => {
      toggleState(innards, 'pressed', pressed);
    };

    const endPress = () => {
      dropHeld();
      setPressed(false);
    };

    const commit = () => {
      isUncommitted = false;
      this.dispatchEvent(new Event('change', { bubbles: true }));
    };

    use(this, { disconnected: endPress });

    // The callback is also the `disabled` attribute's.
    useFormDisabled(this, (disabled) => {
      input.disabled = disabled;

      if (disabled) {
        endPress();
      }
    });

    useFormReset(this, () => {
      this.#requested = undefined;
      this.#write();
    });

    // Firefox can hand an element that upgrades after parsing another
    // element's state, and set the form value to it, so only a state that
    // names the element is its own, and the form value is written again either
    // way. A value that follows the attribute gives no state to restore.
    use(this, {
      formStateRestore: (state) => {
        const prefix = `${this.localName}:`;

        if (typeof state === 'string' && state.startsWith(prefix)) {
          this.#requested = Number(state.slice(prefix.length));
        }

        this.#write();
      },
    });

    useARIA(this, input, (name, value) => {
      if (UNMIRRORED_ARIA.includes(name)) {
        return null;
      }

      return name === 'aria-valuetext' ? (value ?? this.valuetext) : value;
    });
    const label = root.querySelector<HTMLElement>('.label')!;
    useSliderReferences(this, input, label, label.querySelector('slot')!);

    useEvents(
      this,
      {
        input: (event) => {
          if (press === 'pressed') {
            press = 'held';
            event.stopImmediatePropagation();
          } else if (
            press === 'cancelled' &&
            // Firefox puts back the number that it had at the press, which the
            // bounds may have changed since.
            (input.value === pressedValue || input.value === this.#shown)
          ) {
            event.stopImmediatePropagation();
            this.#write();
          } else {
            press = 'idle';
            isUncommitted = true;
            this.#requested = input.valueAsNumber;
            this.#sync();
          }
        },
        change: () => {
          // Chromium fires it at the lift after the cancel if a script wrote.
          if (press !== 'cancelled') {
            reportHeld();
            commit();
          }
        },
        // A key after a cancelled press is the user's.
        keydown: () => {
          if (press === 'cancelled') {
            press = 'idle';
          }
        },
        pointerdown: ({ button, isPrimary, pointerId, pointerType }) => {
          // The tracking and the look ignore another pointer, and the range
          // doesn't. A primary pointer's press begins anew, in case a release
          // was missed.
          if (pointer === null || isPrimary) {
            press = pointerType === 'mouse' ? 'idle' : 'pressed';
            pointer = pointerId;
            pressedValue = input.value;
            isUncommitted = false;
            setPressed(button === 0);
          }
        },
        pointermove: ({ pointerId }) => {
          if (press === 'pressed' && pointerId === pointer) {
            press = 'idle';
          }
        },
        pointerup: ({ pointerId }) => {
          if (pointerId === pointer) {
            reportHeld();
            press = 'idle';
            pointer = null;
            setPressed(false);
          }
        },
        // The browser took the press for a scroll, or the system took a slide.
        pointercancel: ({ pointerId }) => {
          if (pointerId === pointer) {
            endPress();
            press = 'cancelled';
            pointer = null;

            if (isUncommitted) {
              commit();
            }
          }
        },
      },
      input,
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
    const { value } = this.#input;
    this.#shown = value;
    const min = this.min ?? 0;
    // Equal bounds divide zero by zero.
    const fraction = (Number(value) - min) / ((this.max ?? 100) - min) || 0;

    this.#track.style.setProperty('--_fraction', String(fraction));
    // The number that the user or a script asked for is also the state that
    // the browser restores, after the element's tag name.
    internals(this).setFormValue(
      value,
      this.#requested === undefined ? null : `${this.localName}:${value}`,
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
