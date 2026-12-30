import { Bool } from '@ydinjs/core/attribute.js';
import { useAttributes, via } from '@ydinjs/core/controllers/useAttributes.js';
import { useFormDisabled } from '@ydinjs/core/controllers/useFormDisabled.js';
import { useFormStateRestore } from '@ydinjs/core/controllers/useFormStateRestore.js';
import { internals, type ControlledElement } from '@ydinjs/core/element.js';
import type {
  Checkable,
  CheckableProps,
} from '@ydinjs/core/traits/checkable.js';
import type { Composed } from '@ydinjs/core/traits/composition.js';
import type {
  Disableable,
  DisableableProps,
} from '@ydinjs/core/traits/disableable.js';
import type { Nameable, NameableProps } from '@ydinjs/core/traits/nameable.js';
import {
  type Validatable,
  type ValidatableProps,
  useValidatable,
} from '@ydinjs/core/traits/validatable.js';
import type { Valuable, ValuableProps } from '@ydinjs/core/traits/valuable.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import pressTargetStyles from '../styles/press-target/press-target.css.ts' with { type: 'css' };
import { useCore } from '../utils/useCore.ts';
import { useDefaultAttributes } from '../utils/useDefaultAttributes.ts';
import activatorStyles from './styles/activator.css.ts' with { type: 'css' };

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
 * What a checkable control's behavior reports to the component, such as the
 * switch's press (`repo:RD-165` property 3).
 */
export interface CheckableReports {
  /**
   * Takes `true` when a hold of `Space` starts on the host, and `false` when
   * that hold ends: at its `keyup`, canceled or not, at the host's `blur` or
   * when the control is disabled. A `keydown` that is canceled when it reaches
   * the host starts no hold.
   */
  readonly space?: (held: boolean) => void;
  /**
   * Takes whether the control is disabled, by its own `disabled` or a
   * fieldset's, each time that changes.
   */
  readonly disabled?: (disabled: boolean) => void;
}

/**
 * Gives a checkable control whose host is the control its shadow root, with
 * `aria-checked="false"` on its internals before `checked` first changes. The
 * root doesn't delegate focus: the host is the focus stop. The press target's
 * and the activator's sheets come before the component's `styles`.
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
  return useCore(
    host,
    templates,
    { ariaChecked: 'false', ...aria },
    [pressTargetStyles, activatorStyles, ...styles],
    init,
  );
}

/**
 * Attaches the behavior of a controlled, form-associated checkable control
 * whose host is the control: its internals carry the role, the checked state,
 * the disabled state, `error` as invalid and `required`, so a `<label>` and
 * the host's `aria-*` name one node.
 *
 * - The host takes focus by `tabindex="0"`, unless the consumer has set a
 *   `tabindex`.
 * - `Space` activates it at its `keyup` if it went down on the host, and
 *   matches `:state(pressed)` while it is down. Each key of `keys` activates
 *   it at its `keydown`. A key that is canceled when it reaches the host
 *   activates nothing: a canceled `keydown` is ignored, and a canceled `keyup`
 *   of `Space` only ends the hold.
 * - Activation is one `click` at the host. Once the `click`'s dispatch has
 *   ended, after every listener, in the same task, and so before `click()`
 *   returns, the host fires `input` and then `change`, unless a listener
 *   cancelled it, or the host is checked and `firesWhenChecked` is false. A
 *   listener that stops its propagation doesn't stop them. Activation changes
 *   no state.
 * - Which `click` a listener sees: a press's own, with its coordinates,
 *   `detail`, modifier keys and `isTrusted`, once, wherever the listener is.
 *   The keys dispatch one `click`, which every listener sees once. A `click`
 *   aimed at the host itself, a `<label>`'s or a page's `click()` or
 *   `dispatchEvent()`, is replaced at the host unless a listener has cancelled
 *   it, so a capture listener above the host sees it and then its replacement.
 * - `activator` is a hidden button of the component's template around the
 *   rest of its shadow tree, which the core's sheet draws over the host's box.
 *   It is the activation target of every `click` inside the shadow tree.
 * - `:state(checked)`, the checked state and the form value follow `checked`
 *   alone, and `:state(error)` follows `error`.
 * - `reports` takes the `Space` hold and the disabled state.
 */
export function useCheckableBehavior(
  host: CheckableCore,
  /**
   * The activator is a native button around every part that a press can hit,
   * so the DOM makes it the activation target of the press's own `click`, as
   * a native checkbox is its own. It is out of the `Tab` order and the
   * accessibility tree: the host is the control.
   */
  activator: HTMLButtonElement,
  /** The element of the shadow tree that reported messages point at. */
  anchor: HTMLElement,
  /** The keys besides `Space` that activate the host, at their `keydown`. */
  keys: readonly string[],
  /**
   * Whether activating the host while it is checked fires `input` and
   * `change`. A radio's doesn't, as a native radio's doesn't.
   */
  firesWhenChecked: boolean,
  reports?: CheckableReports,
): void {
  const innards = internals(host);
  useValidatable(host, innards, anchor);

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
      innards.ariaChecked = String(value);
      writeFormValue();
    }),
    value: writeFormValue,
    error: via(Bool, (_, value) => {
      toggleState(innards, 'error', value);
    }),
  });

  let isSpaceDown = false;

  const releaseSpace = () => {
    if (isSpaceDown) {
      isSpaceDown = false;
      reports?.space?.(false);
    }

    toggleState(innards, 'pressed', false);
  };

  // Its own `disabled` and a disabled fieldset's both call back here. A control
  // disabled while `Space` is held isn't pressed: Firefox and WebKit keep it
  // focused, so no `blur` releases it.
  useFormDisabled(host, (disabled) => {
    innards.ariaDisabled = disabled ? 'true' : null;

    // A disabled button takes no press.
    activator.disabled = disabled;

    if (disabled) {
      releaseSpace();
    }

    reports?.disabled?.(disabled);
  });

  useDefaultAttributes(host, { tabindex: '0' });

  host.addEventListener('keydown', (event) => {
    if (event.defaultPrevented) {
      return;
    }

    if (event.key === ' ') {
      // The page doesn't scroll.
      event.preventDefault();

      if (!isSpaceDown) {
        isSpaceDown = true;
        reports?.space?.(true);
      }

      toggleState(innards, 'pressed', true);
    } else if (keys.includes(event.key)) {
      // The activator's own key activation doesn't run beside it.
      event.preventDefault();
      activator.click();
    }
  });
  host.addEventListener('keyup', (event) => {
    if (event.key === ' ') {
      if (isSpaceDown) {
        releaseSpace();

        if (!event.defaultPrevented) {
          activator.click();
        }
      }

      event.preventDefault();
    }
  });
  host.addEventListener('blur', releaseSpace);
  // A `click` aimed at the host has no activation target: nothing is an
  // ancestor of the host in its shadow tree. It is replaced by the
  // activator's, unless a listener has cancelled it.
  host.addEventListener(
    'click',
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
  );

  // A press that focuses the activator, as a press focuses a button, focuses
  // the host instead. A pointer moved the focus, so the host draws no ring.
  // The move waits for `focusin`: an engine fires no `focusin` for an element
  // that lost focus during its `focus`. Outside the shadow tree, the host is
  // then the target of the press's `focus` and `focusin`, and the move from
  // the activator to the host fires nothing there.
  activator.addEventListener('focusin', () => {
    host.focus();
  });

  // The activator's command runs as a native button's activation behaviour:
  // once its `click` has finished dispatching, whatever stopped its
  // propagation, and only if no listener cancelled it. So `input` and `change`
  // fire where a native checkbox fires them, and not while the host is out of
  // the document, where a native checkbox fires neither.
  activator.addEventListener('command', () => {
    if (host.isConnected && (firesWhenChecked || !host.checked)) {
      host.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      host.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
}
