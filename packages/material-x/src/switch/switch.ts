import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { withParts } from '@ydinjs/core/parts.js';
import type { CheckableProps } from '@ydinjs/core/traits/checkable.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import type { DisableableProps } from '@ydinjs/core/traits/disableable.js';
import type { NameableProps } from '@ydinjs/core/traits/nameable.js';
import type { ValidatableProps } from '@ydinjs/core/traits/validatable.js';
import type { ValuableProps } from '@ydinjs/core/traits/valuable.js';
import type { EmptyObject } from 'type-fest';
import { useRipple, $ripple } from '../core/animations/ripple/ripple.ts';
import {
  type HostCheckableCoreTraits,
  useHostCheckableBehavior,
  useHostCheckableCore,
} from '../core/elements/HostCheckableCore.ts';
import { useHasSlottedPolyfill } from '../core/polyfills/has-slotted.ts';
import pressTargetStyles from '../core/styles/press-target/press-target.css.ts' with { type: 'css' };
import defaultStyles from './styles/default/main.css.ts' with { type: 'css' };
import switchTemplate from './switch.tpl.html' with { type: 'html' };

export type SwitchProperties = CheckableProps &
  ValuableProps &
  DisableableProps &
  NameableProps &
  ValidatableProps;
export type SwitchEvents = Readonly<{
  change: Event;
  input: Event;
  invalid: Event;
}>;

export type SwitchCSSProperties = EmptyObject;

const SwitchConstructor: Composed<
  ControlledElementConstructor,
  HostCheckableCoreTraits
> = compose(ControlledElement);

/**
 * @tag mx-switch
 *
 * @summary Switches toggle the selection of an item on or off.
 *
 * @description
 * This is a controlled component: it doesn't manage its own state. The page
 * sets `checked` in response to `change`.
 *
 * **The element is the switch.** It takes focus and is announced as a switch.
 * Name it with a `<label for>`, a wrapping `<label>`, `aria-label` or
 * `aria-labelledby` on the element: it has no label of its own. Set `error`
 * and `required` rather than `aria-invalid` and `aria-required` on it.
 *
 * **Activation.** A press, `Space`, `Enter` and a click on its `<label>` each
 * fire `click`, then `input` and `change`, unless a listener cancelled the
 * `click`. `input` and `change` follow once the `click`'s dispatch has ended,
 * after every listener, and before the `click()` or `dispatchEvent()` that
 * dispatched it returns, as on a native checkbox. A press's `click` is the
 * press's own, which every listener sees once, and the keys dispatch one
 * `click`. A `click` aimed at the element itself, a `<label>`'s or a page's
 * `click()`, is replaced unless a listener has cancelled it, so a capture
 * listener above the element sees it and then its replacement.
 * A press up to 8px above or below the switch counts, for a target of 48px,
 * except where an ancestor clips it or another element is painted over it.
 *
 * **Validation.** The element has no native validators. `setCustomValidity()`
 * sets its validity, and `error` its error state. Material draws no error
 * appearance for a switch. A form reset changes nothing.
 *
 * **Form participation.** The element is form-associated and submits its
 * `value`, `"on"` without one, under `name` while `checked`.
 *
 * **Motion.** The handle moves and resizes on Material's fast spatial
 * motion, and at once when the user prefers reduced motion.
 *
 * @attr {boolean} checked - Whether the switch is selected.
 * @attr {boolean} disabled - Disables focus, activation and form
 *   participation.
 * @attr {string} name - Name submitted with form data.
 * @attr {string} value - The value submitted with a form while checked.
 *   Defaults to `"on"`.
 * @attr {boolean} error - Gives `:state(error)` and announces the switch as
 *   invalid. Set by the consumer only.
 * @attr {boolean} required - Announces the switch as required. It doesn't
 *   change validity, block submission or make `:required` match.
 *
 * @slot selected-icon - An icon, such as an `mx-icon`, shown in the handle
 *   while the switch is selected.
 * @slot unselected-icon - An icon shown in the handle while the switch isn't
 *   selected. The unselected handle is larger while this slot has content.
 *
 * @state checked - The switch is selected.
 * @state error - `error` is set.
 * @state pressed - `Space` is held down on the switch.
 *
 * @event input - Fired after `click` when the user activates the switch.
 * @event change - Fired after `input`. Activation doesn't change `checked`.
 * @event invalid - Fired at the switch when a validity check finds it
 *   invalid. It doesn't bubble and is cancelable.
 */
@withParts($ripple)
export default class Switch extends SwitchConstructor {
  static override formAssociated = true;

  constructor() {
    super();

    const root = useHostCheckableCore(
      this,
      [switchTemplate],
      { role: 'switch' },
      [pressTargetStyles, defaultStyles],
    );
    const activator = root.querySelector<HTMLButtonElement>('#activator')!;
    const handle = root.querySelector<HTMLElement>('.handle')!;
    useHostCheckableBehavior(this, activator, handle, ['Enter']);

    // The press wave is drawn on the state layer, the handle's box.
    useRipple(this, root.querySelector<HTMLElement>('.ripple')!, handle);

    // TODO: Remove when :has-slotted and :host:has() are baseline.
    useHasSlottedPolyfill(this, root.querySelectorAll('slot'));
  }
}

customElements.define('mx-switch', Switch);

declare global {
  interface HTMLElementTagNameMap {
    'mx-switch': Switch;
  }
}
