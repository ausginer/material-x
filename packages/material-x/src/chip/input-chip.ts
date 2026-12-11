import { Bool, setAttribute, Str } from '@ydinjs/core/attribute.js';
import { useARIA } from '@ydinjs/core/controllers/useARIA.js';
import {
  transfer,
  useAttributes,
  via,
} from '@ydinjs/core/controllers/useAttributes.js';
import { useEvents } from '@ydinjs/core/controllers/useEvents.js';
import {
  ControlledElement,
  internals,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { withParts } from '@ydinjs/core/parts.js';
import {
  AnyElement,
  attribute,
  type Props,
} from '@ydinjs/core/traits/attribute-traits.js';
import {
  compose,
  trait,
  type Composed,
} from '@ydinjs/core/traits/composition.js';
import type {
  Disableable,
  DisableableProps,
} from '@ydinjs/core/traits/disableable.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import type { EmptyObject } from 'type-fest';
import { $ripple, useRipple } from '../core/animations/ripple/ripple.ts';
import { useHasSlottedPolyfill } from '../core/polyfills/has-slotted.ts';
import pressTargetStyles from '../core/styles/press-target/press-target.css.ts' with { type: 'css' };
import {
  type FocusForwarding,
  useFocusForwarding,
} from '../core/traits/focus-forwarding.ts';
import { useCore } from '../core/utils/useCore.ts';
import { useChipActions } from './ChipCore.ts';
import inputChipTemplate from './input-chip.tpl.html' with { type: 'html' };
import inputStyles from './styles/input/main.css.ts' with { type: 'css' };

@trait
export class InputChipLike extends AnyElement {
  @attribute(Str) accessor removelabel!: string | null;
  @attribute(Bool) accessor removeonly!: boolean;
}

export type InputChipProperties = Props<typeof InputChipLike> &
  DisableableProps;
export type InputChipEvents = Readonly<{
  remove: Event;
}>;
export type InputChipCSSProperties = EmptyObject;

const InputChipConstructor: Composed<
  ControlledElementConstructor,
  [typeof InputChipLike, typeof Disableable, typeof FocusForwarding]
> = compose(ControlledElement);

/**
 * @tag mx-input-chip
 *
 * @summary Input chips represent discrete pieces of information entered by a
 * user, such as a person in a recipients field.
 *
 * @description
 * The chip has two buttons: its primary button, whose `click` is the page's,
 * and its remove button. The page removes the chip: a press on the remove
 * button, Enter or Space on it, and Backspace or Delete on either button fire
 * `remove`, and the chip changes nothing. With `removeonly`, the remove
 * button is the chip's one action.
 *
 * The arrow keys move between the two buttons, mirrored in right-to-left
 * text.
 *
 * @attr {boolean} disabled - Disables the chip.
 * @attr {string} removelabel - The accessible name of the remove button, such
 *   as "Remove Ping Qiang", in the page's language. Required.
 * @attr {boolean} removeonly - Makes removal the chip's only action: the
 *   primary button is inert, and the remove button is the chip's one focus
 *   stop.
 *
 * @slot - The label.
 * @slot icon - A leading icon.
 * @slot avatar - A circular image, such as a person's.
 *
 * @csspart impl - The primary button.
 * @csspart remove - The remove button.
 *
 * @event click - Fired when the primary button is activated, and in its
 *   place for a `click` aimed at the host, such as `click()`. The remove
 *   button fires no `click` at the host, and a remove-only chip fires none.
 * @event remove - Fired when the person asks to remove the chip. It bubbles
 *   and isn't cancelable. The chip doesn't remove itself.
 */
@withParts($ripple)
export default class InputChip extends InputChipConstructor {
  constructor() {
    super();
    const root = useCore(
      this,
      [inputChipTemplate],
      {},
      [pressTargetStyles, inputStyles],
      { delegatesFocus: true },
    );
    const primary = root.querySelector<HTMLButtonElement>('.primary')!;
    const remove = root.querySelector<HTMLButtonElement>('.remove')!;
    const innards = internals(this);

    useARIA(this, primary);
    useFocusForwarding(this, primary);
    useRipple(this, root.querySelector<HTMLElement>('.ripple')!, this, primary);
    useHasSlottedPolyfill(this, root.querySelectorAll('slot[name]'));

    // In a set, the chip is the set's tab stop or not. The tab stop is the
    // button that had focus last, so that Shift+Tab from the remove button
    // leaves the set. Outside a set, each button is a tab stop.
    let isInSet = false;
    let isTabStop = true;
    let last = primary;

    const updateTabStops = () => {
      setAttribute(
        primary,
        'tabindex',
        isInSet && (!isTabStop || last !== primary) ? '-1' : null,
      );
      setAttribute(
        remove,
        'tabindex',
        isInSet && (!isTabStop || last !== remove) ? '-1' : null,
      );
    };

    useAttributes(this, {
      disabled: via(Bool, (_, disabled) => {
        toggleState(innards, 'disabled', disabled);
        primary.disabled = disabled;
        remove.disabled = disabled;
      }),
      removelabel: transfer(remove, 'aria-label'),
      removeonly: via(Bool, (_, removeOnly) => {
        toggleState(innards, 'removeonly', removeOnly);
        primary.inert = removeOnly;
        last = removeOnly ? remove : primary;
        useFocusForwarding(this, last);
        updateTabStops();
      }),
    });

    useChipActions(this, {
      setTabStop(value) {
        isInSet = true;
        isTabStop = value;
        updateTabStops();
      },
      focusLast() {
        remove.focus();
      },
      leave() {
        isInSet = false;
        updateTabStops();
      },
    });

    const dispatchRemove = () => {
      this.dispatchEvent(new Event('remove', { bubbles: true }));
    };

    // The remove button's `click` would reach the host retargeted, where the
    // page listens for the primary action's.
    useEvents(
      this,
      {
        click(event) {
          event.stopPropagation();
          dispatchRemove();
        },
      },
      remove,
    );

    // A key from either button: Backspace and Delete remove the chip, and the
    // inline arrows move between the buttons. A key whose default is prevented
    // here doesn't reach a chip set's arrows.
    const onKeyDown = (event: KeyboardEvent) => {
      const { key } = event;
      const [button] = event.composedPath();

      if (
        (button !== primary && button !== remove) ||
        event.defaultPrevented ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey
      ) {
        return;
      }

      if (key === 'Backspace' || key === 'Delete') {
        event.preventDefault();
        dispatchRemove();
        return;
      }

      if ((key !== 'ArrowLeft' && key !== 'ArrowRight') || this.removeonly) {
        return;
      }

      const isForward =
        (key === 'ArrowRight') !== (getComputedStyle(this).direction === 'rtl');
      const target = isForward ? remove : primary;

      if (button !== target) {
        event.preventDefault();
        target.focus();
      }
    };

    // The `focus-visible` state follows the remove button's
    // `:focus-visible`, which draws a remove-only chip's focus indicator
    // along the chip's shape.
    const updateFocusVisible = () => {
      toggleState(innards, 'focus-visible', remove.matches(':focus-visible'));
    };

    useEvents(this, {
      // A `click` aimed at the host, such as the page's `click()` or a press
      // outside both buttons, is the primary button's activation. With
      // `removeonly`, it is also a press on the inert primary button, which
      // does nothing.
      click: [
        (event) => {
          if (event.composedPath()[0] !== this) {
            return;
          }

          event.stopImmediatePropagation();

          if (!this.removeonly) {
            primary.click();
          }
        },
        { capture: true },
      ],
      keydown(event) {
        onKeyDown(event);
        updateFocusVisible();
      },
      focusin: updateFocusVisible,
      focusout: updateFocusVisible,
    });

    // Focus that moves between the two buttons fires no `focusin` at the
    // host, so each button reports its own focus.
    const trackFocus = (button: HTMLButtonElement) => {
      useEvents(
        this,
        {
          focus() {
            last = button;
            updateTabStops();
            updateFocusVisible();
          },
        },
        button,
      );
    };

    trackFocus(primary);
    trackFocus(remove);
  }
}

customElements.define('mx-input-chip', InputChip);

declare global {
  interface HTMLElementTagNameMap {
    'mx-input-chip': InputChip;
  }
}
