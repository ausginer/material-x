import { Bool } from '@ydinjs/core/attribute.js';
import { useAttributes, via } from '@ydinjs/core/controllers/useAttributes.js';
import {
  ControlledElement,
  internals,
  use,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { withParts } from '@ydinjs/core/parts.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import type { EmptyObject } from 'type-fest';
import { useRipple, $ripple } from '../core/animations/ripple/ripple.ts';
import {
  type CheckableCoreTraits,
  useCheckableBehavior,
  type CheckableCoreProps,
  useCheckableCore,
} from '../core/elements/CheckableCore.ts';
import focusIndicatorStyles from '../core/elements/styles/main.css.ts' with { type: 'css' };
// oxlint-disable-next-line import/no-duplicates
import '../icon/icon.ts';
import type Icon from '../icon/icon.ts';
import checkboxTemplate from './checkbox.tpl.html' with { type: 'html' };
import type { Indeterminable, IndeterminableProps } from './indeterminable.ts';
import defaultStyles from './styles/default/main.css.ts' with { type: 'css' };

const CHECKED_ICON = 'check_small';
const INDETERMINATE_ICON = 'check_indeterminate_small';
// The states that play the reveals, each named after its keyframes.
const CHECK_REVEAL = 'check-reveal';
const INDETERMINATE_REVEAL = 'indeterminate-reveal';

export type CheckboxProperties = CheckableCoreProps & IndeterminableProps;
export type CheckboxEvents = Readonly<{
  change: Event;
  input: Event;
  invalid: Event;
}>;

export type CheckboxCSSProperties = EmptyObject;

const CheckboxConstructor: Composed<
  ControlledElementConstructor,
  [...CheckableCoreTraits, typeof Indeterminable]
> = compose(ControlledElement);

/**
 * This is a controlled component — it does not manage its own state. The host
 * application is responsible for updating `checked` and `indeterminate`
 * attributes in response to `change`/`input` events.
 *
 * **`indeterminate` takes visual priority over `checked`.** When `indeterminate`
 * is set, the indeterminate icon is shown regardless of the `checked` value.
 * To reflect a definite checked/unchecked state, the controller must first
 * clear `indeterminate`. While it is set, the checkbox is announced as mixed.
 *
 * **The mark animates in only on a change.** The check and the dash play their
 * reveal when the mark changes on a checkbox that has been drawn. A checkbox
 * that is drawn for the first time, or connected again, draws its mark at
 * rest. So does a checkbox whose mark changes while it or an ancestor has
 * `display: none`, when it shows again.
 *
 * **The element is the checkbox.** It takes focus and is announced as a
 * checkbox. Name it with a `<label for>`, a wrapping `<label>`, `aria-label` or
 * `aria-labelledby` on the element. `Space` activates it, and no other key
 * does.
 *
 * **Validation.** The element has no native validators. `setCustomValidity()`
 * sets its validity and the `error` attribute sets its error display. Nothing
 * else changes either, a form reset included. Set `error` and `required`
 * rather than `aria-invalid` and `aria-required` on the host.
 *
 * **Form participation.** The element is form-associated and submits its
 * `value` (defaults to `"on"`) when `checked`.
 *
 * @tag mx-checkbox
 *
 * @summary Checkboxes allow users to select one or more items from a set,
 * or turn an option on or off.
 *
 * @attr {boolean} checked - Whether the checkbox is checked.
 * @attr {boolean} indeterminate - Whether the checkbox is in an indeterminate
 *   state. Visually overrides `checked` — clear this attribute first to show
 *   the checked/unchecked icon.
 * @attr {boolean} disabled - Disables interaction and form participation.
 * @attr {string} name - Name submitted with form data.
 * @attr {boolean} error - Shows the error display: Material's error
 *   appearance, `:state(error)`, and the checkbox announced as invalid. A
 *   disabled checkbox draws its disabled appearance, and keeps the state and
 *   the announcement. Set by the consumer only.
 * @attr {boolean} required - Announces the control as required. It doesn't
 *   change validity, block submission or make `:required` match.
 * @attr {string} value - The value submitted with a form when checked.
 *   Defaults to `"on"`.
 *
 * @cssprop --md-checkbox-check-duration - Overrides check/indeterminate animation
 *   duration. Under `prefers-reduced-motion: reduce`, the mark appears at once,
 *   and the colours keep this duration.
 * @cssprop --md-checkbox-check-easing - Overrides check/indeterminate animation
 *   easing.
 *
 * @state checked - The checkbox is checked.
 * @state indeterminate - `indeterminate` is set.
 * @state error - `error` is set.
 * @state pressed - `Space` is held down on the checkbox.
 *
 * @event change - Fired after `input` when the user activates the checkbox.
 * Activation doesn't change `checked` or `indeterminate`.
 * @event invalid - Fired at the host when a validity check finds it invalid.
 *   It doesn't bubble and is cancelable.
 * @event input - Fired after `click` when the user activates the checkbox.
 */
@withParts($ripple)
export default class Checkbox extends CheckboxConstructor {
  static override formAssociated = true;

  constructor() {
    super();

    const root = useCheckableCore(
      this,
      [checkboxTemplate],
      { role: 'checkbox' },
      [focusIndicatorStyles, defaultStyles],
    );
    const icon = root.querySelector<Icon>('.icon')!;

    useCheckableBehavior(
      this,
      root.querySelector<HTMLButtonElement>('#activator')!,
      root.querySelector<HTMLElement>('.indicator')!,
      [],
      true,
    );
    useRipple(this, root.querySelector<HTMLElement>('.ripple')!);

    const innards = internals(this);

    // While `indeterminate` is set the checkbox is announced as mixed,
    // whatever `checked` is. This handler runs after the core's, which sets
    // `ariaChecked` from `checked`.
    const updateAriaChecked = () => {
      innards.ariaChecked = this.indeterminate ? 'mixed' : String(this.checked);
    };

    // The mark plays its reveal only when it changes on a box that has been
    // drawn. A box draws at rest the mark that it has when it connects,
    // whether the mark comes from the page's markup, a script or a
    // declarative root. The box counts as drawn from the first frame after
    // each connection.
    let isDrawn = false;
    let frame = 0;

    const showMark = () => {
      const mark = this.indeterminate
        ? INDETERMINATE_ICON
        : this.checked
          ? CHECKED_ICON
          : '';

      if (icon.textContent === mark) {
        return;
      }

      icon.textContent = mark;

      if (isDrawn) {
        toggleState(innards, CHECK_REVEAL, mark === CHECKED_ICON);
        toggleState(innards, INDETERMINATE_REVEAL, mark === INDETERMINATE_ICON);

        if (mark) {
          requestAnimationFrame(dropHiddenReveal);
        }
      }
    };

    const clearReveals = () => {
      toggleState(innards, CHECK_REVEAL, false);
      toggleState(innards, INDETERMINATE_REVEAL, false);
    };

    // A box under `display: none`, its own or an ancestor's, starts no
    // animation, and would start the reveal whose state it still has when its
    // box returns. The frame after a change drops the state from such a box,
    // so that it draws the new mark at rest when it shows again. The check
    // waits for the frame because a read in the change's task would style the
    // box there, once for each box that a script changes in one task.
    const dropHiddenReveal = () => {
      if (!this.checkVisibility()) {
        clearReveals();
      }
    };

    // A reveal's state leaves when its animation ends or is cancelled. An
    // element whose box returns after `display: none` starts its CSS
    // animations again, so a state that stayed would play the reveal again.
    const endReveal = ({ animationName }: AnimationEvent) => {
      toggleState(innards, animationName, false);
    };
    icon.addEventListener('animationend', endReveal);
    icon.addEventListener('animationcancel', endReveal);

    use(this, {
      connected() {
        frame = requestAnimationFrame(() => {
          isDrawn = true;
        });
      },
      // A box taken out during a reveal doesn't play it again when it
      // connects again.
      disconnected() {
        cancelAnimationFrame(frame);
        isDrawn = false;
        clearReveals();
      },
    });

    useAttributes(this, {
      checked: via(Bool, () => {
        showMark();
        updateAriaChecked();
      }),
      indeterminate: via(Bool, (_, value) => {
        showMark();
        toggleState(innards, 'indeterminate', value);
        updateAriaChecked();
      }),
    });
  }
}

customElements.define('mx-checkbox', Checkbox);

declare global {
  interface HTMLElementTagNameMap {
    'mx-checkbox': Checkbox;
  }
}
