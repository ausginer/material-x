import { Bool } from '@ydinjs/core/attribute.js';
import { useAttributes, via } from '@ydinjs/core/controllers/useAttributes.js';
import { useClickActivation } from '@ydinjs/core/controllers/useClickActivation.js';
import { useEvents } from '@ydinjs/core/controllers/useEvents.js';
import { internals, type ControlledElement } from '@ydinjs/core/element.js';
import {
  type Checkable,
  useCheckable,
  type CheckableProps,
} from '@ydinjs/core/traits/checkable.js';
import type { Composed } from '@ydinjs/core/traits/composition.js';
import {
  type Disableable,
  useDisableable,
  type DisableableProps,
} from '@ydinjs/core/traits/disableable.js';
import {
  type Nameable,
  useNameable,
  type NameableProps,
} from '@ydinjs/core/traits/nameable.js';
import {
  type Validatable,
  useValidatable,
  type ValidatableProps,
} from '@ydinjs/core/traits/validatable.js';
import {
  useValuable,
  type Valuable,
  type ValuableProps,
} from '@ydinjs/core/traits/valuable.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import { useRipple } from '../animations/ripple/ripple.ts';
import pressTargetStyles from '../styles/press-target/press-target.css.ts' with { type: 'css' };
import { useCore } from '../utils/useCore.ts';
import css from './styles/main.css.ts' with { type: 'css' };

export type CheckableCoreProps = CheckableProps &
  ValuableProps &
  DisableableProps &
  NameableProps &
  ValidatableProps;

export type CheckableCoreTraits = readonly [
  typeof Checkable,
  typeof Valuable,
  typeof Disableable,
  typeof Nameable,
  typeof Validatable,
];

export type CheckableCore = InstanceType<
  Composed<typeof ControlledElement, CheckableCoreTraits>
>;

/**
 * Gives a checkable control whose control is a native `<input>` its shadow
 * root, which delegates focus to the input.
 *
 * @returns The host's shadow root.
 */
export function useCheckableCore(
  host: CheckableCore,
  templates: readonly HTMLTemplateElement[],
  aria: Partial<ARIAMixin>,
  styles: ReadonlyArray<CSSStyleSheet | string>,
  init?: Partial<ShadowRootInit>,
): ShadowRoot {
  // The press target's sheet comes after the control's, whose `all: unset` on
  // the input would otherwise reset the target's position and insets.
  return useCore(host, templates, aria, [...styles, css, pressTargetStyles], {
    delegatesFocus: true,
    ...init,
  });
}

/**
 * Attaches a checkable control's behavior to its `<input>` and its `.ripple`
 * element, both of which the component finds in its root.
 */
export function useCheckableBehavior(
  host: CheckableCore,
  target: HTMLInputElement,
  ripple: HTMLElement,
): void {
  const innards = internals(host);

  useCheckable(host, target);
  useValuable(host, target);
  useDisableable(host, target);
  useNameable(host, target);
  useValidatable(host, target);

  useAttributes(host, {
    checked: via(Bool, (_, value) => {
      toggleState(innards, 'checked', value);
      innards.setFormValue(value ? (host.value ?? 'on') : null);
    }),
    value(_, newValue) {
      if (host.checked) {
        innards.setFormValue(newValue ?? 'on');
      }
    },
    error: via(Bool, (_, value) => {
      toggleState(innards, 'error', value);
    }),
  });

  useRipple(host, ripple);

  // The component is controlled, but the native input's activation changes
  // its own `checked`. Once the consumer's `change` handlers have run, the
  // input shows the host's state again: the new state if a handler set it, and
  // the old one otherwise.
  useEvents(
    host,
    {
      change() {
        // A native `change` isn't composed, so the one inside the shadow tree
        // never crosses the host's boundary, and the host fires its own.
        host.dispatchEvent(new Event('change', { bubbles: true }));
        target.checked = host.checked;
      },
    },
    target,
  );

  useClickActivation(host, target);
}
