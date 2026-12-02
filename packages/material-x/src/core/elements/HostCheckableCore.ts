import { Bool } from '@ydinjs/core/attribute.js';
import { useAttributes, via } from '@ydinjs/core/controllers/useAttributes.js';
import { useConnected } from '@ydinjs/core/controllers/useConnected.js';
import { useEvents } from '@ydinjs/core/controllers/useEvents.js';
import {
  internals,
  use,
  type ControlledElement,
} from '@ydinjs/core/element.js';
import type { Checkable } from '@ydinjs/core/traits/checkable.js';
import type { Composed } from '@ydinjs/core/traits/composition.js';
import type { Disableable } from '@ydinjs/core/traits/disableable.js';
import type { Nameable } from '@ydinjs/core/traits/nameable.js';
import {
  type Validatable,
  useValidatable,
} from '@ydinjs/core/traits/validatable.js';
import type { Valuable } from '@ydinjs/core/traits/valuable.js';
import { AttributeClaimer } from '@ydinjs/core/utils/AttributeClaimer.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import { useCore } from '../utils/useCore.ts';

export type HostCheckableCoreTraits = readonly [
  typeof Checkable,
  typeof Valuable,
  typeof Disableable,
  typeof Nameable,
  typeof Validatable,
];

export type HostCheckableCore = InstanceType<
  Composed<typeof ControlledElement, HostCheckableCoreTraits>
>;

export type HostCheckableCoreInit = Readonly<{
  /** The role that the host's internals carry. */
  role: string;
  /** The keys besides `Space` that activate the host, at their `keydown`. */
  keys: readonly string[];
  /** The element of the shadow tree that reported messages point at. */
  anchor: string;
}>;

/**
 * Sets up a controlled, form-associated checkable control whose host is the
 * control: its internals carry the role, the checked state, the disabled
 * state, `error` as invalid and `required`, so a `<label>` and the host's
 * `aria-*` name one node.
 *
 * - The host takes focus by `tabindex="0"`, unless the consumer has set a
 *   `tabindex`.
 * - `Space` activates it at its `keyup` if it went down on the host, and
 *   matches `:state(pressed)` while it is down. Each key of `keys` activates
 *   it at its `keydown`.
 * - Activation is one `click` at the host. Once the `click`'s dispatch has
 *   ended, after every listener, in the same task, and so before `click()`
 *   returns, the host fires `input` and then `change`, unless a listener
 *   cancelled it. A listener that stops its propagation doesn't stop them.
 *   Activation changes no state.
 * - `:state(checked)`, the checked state and the form value follow `checked`
 *   alone, and `:state(error)` follows `error`.
 *
 * @returns The host's shadow root.
 */
// oxlint-disable-next-line max-params
export function useHostCheckableCore(
  host: HostCheckableCore,
  templates: readonly HTMLTemplateElement[],
  { role, keys, anchor }: HostCheckableCoreInit,
  styles: ReadonlyArray<CSSStyleSheet | string>,
): ShadowRoot {
  const root = useCore(host, templates, { role, ariaChecked: 'false' }, styles);
  const innards = internals(host);
  const activator = document.createElement('button');
  activator.type = 'button';
  activator.hidden = true;
  activator.commandForElement = activator;
  activator.command = '--activate';
  root.append(activator);

  useValidatable(host, innards, root.querySelector<HTMLElement>(anchor)!);

  useAttributes(host, {
    checked: via(Bool, (_, value) => {
      toggleState(innards, 'checked', value);
      innards.ariaChecked = String(value);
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

  let isSpaceDown = false;

  const releaseSpace = () => {
    isSpaceDown = false;
    toggleState(innards, 'pressed', false);
  };

  // Its own `disabled` and a disabled fieldset's both call back here. A switch
  // disabled while `Space` is held isn't pressed: Firefox and WebKit keep it
  // focused, so no `blur` releases it.
  use(host, {
    formDisabled() {
      const isDisabled = host.matches(':disabled');
      innards.ariaDisabled = isDisabled ? 'true' : null;

      if (isDisabled) {
        releaseSpace();
      }
    },
  });

  // The consumer's `tabindex` stands.
  const claims = new AttributeClaimer(host);

  useConnected(host, () => {
    claims.set({ tabindex: '0' });
  });

  useEvents(host, {
    keydown(event) {
      if (event.key === ' ') {
        // The page doesn't scroll.
        event.preventDefault();
        isSpaceDown = true;
        toggleState(innards, 'pressed', true);
      } else if (keys.includes(event.key)) {
        event.preventDefault();
        host.click();
      }
    },
    keyup(event) {
      if (event.key === ' ' && isSpaceDown) {
        releaseSpace();
        host.click();
      }
    },
    blur: releaseSpace,
    // A click at the host or at a part of its shadow tree is replaced by the
    // activator's, which reaches the host's own listeners as the one `click`.
    // Its ancestors' capture listeners have seen the first one.
    click: [
      (event) => {
        if (event.composedPath()[0] === activator) {
          return;
        }

        // `preventDefault` keeps a form-associated host from submitting its
        // form beside the activator's click.
        event.preventDefault();
        event.stopImmediatePropagation();

        if (!host.matches(':disabled')) {
          activator.click();
        }
      },
      { capture: true },
    ],
  });

  // The activator's command runs as a native button's activation behaviour:
  // once its `click` has finished dispatching, whatever stopped its
  // propagation, and only if no listener cancelled it. So `input` and `change`
  // fire where a native checkbox fires them. Hidden, it takes no focus and has
  // no node in the accessibility tree.
  useEvents(
    host,
    {
      command() {
        host.dispatchEvent(
          new Event('input', { bubbles: true, composed: true }),
        );
        host.dispatchEvent(new Event('change', { bubbles: true }));
      },
    },
    activator,
  );

  return root;
}
