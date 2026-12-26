import { Bool } from '@ydinjs/core/attribute.js';
import { setOwnARIA } from '@ydinjs/core/controllers/useARIA.js';
import { useAttributes, via } from '@ydinjs/core/controllers/useAttributes.js';
import { useClickActivation } from '@ydinjs/core/controllers/useClickActivation.js';
import { useFormStateRestore } from '@ydinjs/core/controllers/useFormStateRestore.js';
import { internals, type ControlledElement } from '@ydinjs/core/element.js';
import type {
  Checkable,
  CheckableProps,
} from '@ydinjs/core/traits/checkable.js';
import type { Composed } from '@ydinjs/core/traits/composition.js';
import {
  type Validatable,
  useValidatable,
  type ValidatableProps,
} from '@ydinjs/core/traits/validatable.js';
import type { Valuable, ValuableProps } from '@ydinjs/core/traits/valuable.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import { useButtonBehavior, type ButtonCoreTraits } from './ButtonCore.ts';

export type SwitchProps = CheckableProps & ValuableProps & ValidatableProps;
export type SwitchEvents = Readonly<{
  change: Event;
  input: Event;
  invalid: Event;
}>;

export type SwitchCoreTraits = readonly [
  ...ButtonCoreTraits,
  typeof Checkable,
  typeof Valuable,
  typeof Validatable,
];

export type SwitchCore = InstanceType<
  Composed<typeof ControlledElement, SwitchCoreTraits>
>;

/**
 * Attaches a switch button's behavior to its target, a `<button role="switch">`,
 * and to its `.ripple` element, both of which the component finds in the root
 * that `useButtonCore` gives it. The switch is controlled: activation dispatches `input` and `change` and changes no state.
 * The `checked` custom state and the button's own `aria-checked` follow the
 * host's `checked` only. A host's `aria-checked` comes before the own one. The
 * form value follows the host's `checked` and `value`: it is `value`, or `on`
 * without one, while the switch is checked, and there is none while it isn't.
 */
export function useSwitchBehavior(
  host: SwitchCore,
  target: HTMLButtonElement,
  ripple: HTMLElement,
): void {
  // The group's `value` controls `checked` only while it is set: it selects
  // the switch with an equal `value`. A switch with no `value` is never
  // selected. Removing the group's `value` clears the previous selection and
  // leaves every other switch to the consumer. Leaving the group changes
  // nothing.
  useButtonBehavior(host, target, ripple, undefined, (oldValue, newValue) => {
    if (newValue != null) {
      host.checked = newValue === host.value;
    } else if (oldValue != null && oldValue === host.value) {
      host.checked = false;
    }
  });
  useValidatable(host, target);

  // An unchecked switch says so before `checked` first changes.
  setOwnARIA(target, 'aria-checked', 'false');

  const innards = internals(host);

  const writeFormValue = () => {
    innards.setFormValue(host.checked ? (host.value ?? 'on') : null);
  };

  // A restore after a navigation may write another element's state into the
  // form value, so the form value is written again from the state, which only
  // the consumer changes (#214).
  useFormStateRestore(host, writeFormValue);

  useAttributes(host, {
    checked: via(Bool, (_, value) => {
      toggleState(innards, 'checked', value);
      setOwnARIA(target, 'aria-checked', String(value));
      writeFormValue();
    }),
    value: writeFormValue,
    error: via(Bool, (_, value) => {
      toggleState(innards, 'error', value);
    }),
  });

  // A button fires no `input` or `change`. The button's command runs as its
  // activation behaviour: after `click` has finished dispatching, and only if
  // no listener cancelled it. So `input` and `change` follow `click` as they
  // follow it on a native checkbox, and not while the host is out of the
  // document, where a native checkbox fires neither.
  target.commandForElement = target;
  target.command = '--activate';

  target.addEventListener('command', () => {
    if (!host.isConnected) {
      return;
    }

    host.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    host.dispatchEvent(new Event('change', { bubbles: true }));
  });

  useClickActivation(host, target);
}
