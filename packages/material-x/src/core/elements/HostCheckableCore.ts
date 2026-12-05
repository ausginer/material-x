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

export function useHostCheckableCore(
  host: HostCheckableCore,
  templates: readonly HTMLTemplateElement[],
  aria: Partial<ARIAMixin>,
  styles: ReadonlyArray<CSSStyleSheet | string>,
  init?: Partial<ShadowRootInit>,
): ShadowRoot {
  return useCore(host, templates, { ariaChecked: 'false', ...aria }, styles, {
    delegatesFocus: true,
    ...init,
  });
}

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
 * - Which `click` a listener sees: a press's own, with its coordinates,
 *   `detail`, modifier keys and `isTrusted`, once, wherever the listener is.
 *   The keys dispatch one `click`, which every listener sees once. A `click`
 *   aimed at the host itself, a `<label>`'s or a page's `click()` or
 *   `dispatchEvent()`, is replaced at the host unless a listener has cancelled
 *   it, so a capture listener above the host sees it and then its replacement,
 *   as on `mx-checkbox`.
 * - The shadow tree's content is wrapped in `.activator`, a hidden button that
 *   the component's sheet draws over the host's box. It is the activation
 *   target of every `click` inside the shadow tree.
 * - `:state(checked)`, the checked state and the form value follow `checked`
 *   alone, and `:state(error)` follows `error`.
 *
 * @returns The host's shadow root.
 */
// oxlint-disable-next-line max-params
export function useHostCheckableBehavior(
  host: HostCheckableCore,
  /**
   * The activator is a native button around every part that a press can hit,
   * so the DOM makes it the activation target of the press's own `click`, as
   * `mx-checkbox`'s `<input>` is. It is out of the `Tab` order and the
   * accessibility tree: the host is the switch.
   */
  activator: HTMLButtonElement,
  /** The element of the shadow tree that reported messages point at. */
  anchor: HTMLElement,
  /** The keys besides `Space` that activate the host, at their `keydown`. */
  keys: readonly string[],
): void {
  const innards = internals(host);
  useValidatable(host, innards, anchor);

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

      // A disabled button takes no press.
      activator.disabled = isDisabled;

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
        // The activator's own key activation doesn't run beside it.
        event.preventDefault();
        activator.click();
      }
    },
    keyup(event) {
      if (event.key === ' ') {
        event.preventDefault();

        if (isSpaceDown) {
          releaseSpace();
          activator.click();
        }
      }
    },
    blur: releaseSpace,
    // A `click` aimed at the host has no activation target: nothing is an
    // ancestor of the host in its shadow tree. It is replaced by the
    // activator's, unless a listener has cancelled it.
    click: [
      (event) => {
        if (event.composedPath()[0] !== host || event.defaultPrevented) {
          return;
        }

        // `preventDefault` keeps a form-associated host from submitting its
        // form beside the activator's click.
        event.preventDefault();
        event.stopImmediatePropagation();
        activator.click();
      },
      { capture: true },
    ],
  });

  // A press that focuses the activator, as a press focuses a button, focuses
  // the host instead. A pointer moved the focus, so the host draws no ring.
  // The move waits for `focusin`: an engine fires no `focusin` for an element
  // that lost focus during its `focus`. Outside the shadow tree, the host is
  // then the target of the press's `focus` and `focusin`, and the move from
  // the activator to the host fires nothing there.
  useEvents(
    host,
    {
      focusin() {
        host.focus();
      },
    },
    activator,
  );

  // The activator's command runs as a native button's activation behaviour:
  // once its `click` has finished dispatching, whatever stopped its
  // propagation, and only if no listener cancelled it. So `input` and `change`
  // fire where a native checkbox fires them.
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
}
