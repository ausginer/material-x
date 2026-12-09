import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { withParts } from '@ydinjs/core/parts.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import type { EmptyObject } from 'type-fest';
import { useRipple, $ripple } from '../core/animations/ripple/ripple.ts';
import {
  type CheckableCoreTraits,
  useCheckableBehavior,
  type CheckableCoreProps,
  useCheckableCore,
} from '../core/elements/CheckableCore.ts';
import focusIndicatorStyles from '../core/elements/styles/main.css.ts' with { type: 'css' };
import '../icon/icon.ts';
import radioTemplate from './radio.tpl.html' with { type: 'html' };
import defaultStyles from './styles/default/main.css.ts' with { type: 'css' };

export type RadioProperties = CheckableCoreProps;
export type RadioEvents = {
  change: Event;
  input: Event;
  invalid: Event;
};
export type RadioCSSProperties = EmptyObject;

const RadioConstructor: Composed<
  ControlledElementConstructor,
  CheckableCoreTraits
> = compose(ControlledElement);

/**
 * @tag mx-radio
 *
 * @summary Radio buttons allow users to select one option from a set.
 *
 * @description
 * This is a controlled component — it does not manage its own state. The host
 * application is responsible for updating `checked` in response to
 * `change`/`input` events.
 *
 * **The element is the radio button.** It takes focus and is announced as a
 * radio button. Name it with a `<label for>`, a wrapping `<label>`,
 * `aria-label` or `aria-labelledby` on the element. `Space` activates it, and
 * no other key does.
 *
 * **Validation.** The element has no native validators. `setCustomValidity()`
 * sets its validity and the `error` attribute sets its error display. Nothing
 * else changes either, a form reset included. Set `error` and `required`
 * rather than `aria-invalid` and `aria-required` on the host.
 *
 * **Form participation.** The element is form-associated and submits its
 * `value` when `checked`.
 *
 * **Single selection is not enforced.** Each radio is its own control, so
 * native radio grouping does not apply: same-named radios can all be `checked`
 * at once. Enforcing one selection per group, arrow-key roving, and
 * `role="radiogroup"` semantics are the host application's responsibility.
 *
 * @attr {boolean} checked - Whether this radio button is selected.
 * @attr {boolean} disabled - Disables interaction and form participation.
 * @attr {string} name - The form-data key submitted with `value`, shared by the
 *   radios of a group. Does not by itself enforce single selection.
 * @attr {boolean} error - Shows the error display: `:state(error)`, and the
 *   control announced as invalid. Material defines no error appearance for
 *   it, so it draws nothing.
 *   Set by the consumer only.
 * @attr {boolean} required - Announces the control as required. It doesn't
 *   change validity, block submission or make `:required` match.
 * @attr {string} value - The value submitted with a form when checked.
 *   Defaults to `"on"`.
 *
 * @cssprop --md-radio-check-duration - Overrides selection animation duration.
 *   Under `prefers-reduced-motion: reduce`, the dot appears at once, and its
 *   colour keeps this duration.
 * @cssprop --md-radio-check-easing - Overrides selection animation easing.
 *
 * @state checked - The radio button is selected.
 * @state error - `error` is set.
 * @state pressed - `Space` is held down on the radio button.
 *
 * @event change - Fired after `input` when the user activates an unchecked
 * radio.
 * Activation doesn't change `checked`.
 * @event invalid - Fired at the host when a validity check finds it invalid.
 *   It doesn't bubble and is cancelable.
 * @event input - Fired after `click` when the user activates an unchecked radio.
 */
@withParts($ripple)
export default class Radio extends RadioConstructor {
  static override formAssociated = true;

  constructor() {
    super();
    const root = useCheckableCore(this, [radioTemplate], { role: 'radio' }, [
      focusIndicatorStyles,
      defaultStyles,
    ]);
    useCheckableBehavior(
      this,
      root.querySelector<HTMLButtonElement>('#activator')!,
      root.querySelector<HTMLElement>('.off')!,
      [],
      false,
    );
    useRipple(this, root.querySelector<HTMLElement>('.ripple')!);
  }
}

customElements.define('mx-radio', Radio);

declare global {
  interface HTMLElementTagNameMap {
    'mx-radio': Radio;
  }
}
