import { Bool, setAttribute, Str } from '@ydinjs/core/attribute.js';
import {
  transfer,
  useAttributes,
  via,
} from '@ydinjs/core/controllers/useAttributes.js';
import {
  ControlledElement,
  internals,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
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
import { useRipple } from '../core/animations/ripple/ripple.ts';
import { useHasSlottedPolyfill } from '../core/polyfills/has-slotted.ts';
import pressTargetStyles from '../core/styles/press-target/press-target.css.ts' with { type: 'css' };
import {
  type FocusForwarding,
  useFocusForwarding,
} from '../core/traits/focus-forwarding.ts';
import { useChildContext } from '../core/utils/useChildContext.ts';
import { useCore } from '../core/utils/useCore.ts';
import { usePressParts } from '../core/utils/usePressParts.ts';
import { chipContext } from './ChipCore.ts';
import { useButtonARIA } from './hooks/useButtonARIA.ts';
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
 * A press that starts on one of the two buttons and ends on the other
 * activates neither, and the chip's parent gets a `click` for it.
 *
 * The arrow keys move between the two buttons, mirrored in right-to-left
 * text.
 *
 * An `aria-label` or `aria-labelledby` on the chip names the primary button.
 * An `aria-describedby` on it, or the text of a tooltip around it, describes
 * the primary button, or the remove button with `removeonly`.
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
 * @cssstate focus-visible - One of the two buttons matches `:focus-visible`, which
 *   the element itself never does.
 *
 * @event click - Fired when the primary button is activated, and in its
 *   place for a `click` aimed at the host, such as `click()`. The remove
 *   button fires no `click` at the host, and a remove-only chip fires none.
 * @event remove - Fired when the person asks to remove the chip. It bubbles
 *   and isn't cancelable. The chip doesn't remove itself.
 */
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

    // The chip's edge, which is its own box, is the primary button's part.
    usePressParts(this, [remove]);
    useButtonARIA(this, primary, remove);
    useFocusForwarding(this, primary);
    useRipple(this, root.querySelector<HTMLElement>('.ripple')!, this, primary);
    useHasSlottedPolyfill(this, root.querySelectorAll('slot[name]'));

    // In a set, the chip is the set's tab stop or not. The tab stop is the
    // button that had focus last, so that Shift+Tab from the remove button
    // leaves the set. Outside a set, each button is a tab stop.
    let tabStop: boolean | undefined;
    let last = primary;

    const updateTabStops = () => {
      setAttribute(
        primary,
        'tabindex',
        tabStop !== undefined && (!tabStop || last !== primary) ? '-1' : null,
      );
      setAttribute(
        remove,
        'tabindex',
        tabStop !== undefined && (!tabStop || last !== remove) ? '-1' : null,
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

    useChildContext(
      this,
      chipContext,
      {
        tabStop(value) {
          tabStop = value;
          updateTabStops();
        },
      },
      {
        focusLast() {
          remove.focus();
        },
      },
    );

    const dispatchRemove = () => {
      this.dispatchEvent(new Event('remove', { bubbles: true }));
    };

    // The remove button's `click` would reach the host retargeted, where the
    // page listens for the primary action's.
    remove.addEventListener('click', (event) => {
      event.stopPropagation();
      dispatchRemove();
    });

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

    // A `click` aimed at the host, such as the page's `click()` or a press
    // outside both buttons, is the primary button's activation. With
    // `removeonly`, it is also a press on the inert primary button, which
    // does nothing.
    this.addEventListener(
      'click',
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
    );
    this.addEventListener('keydown', onKeyDown);

    // Focus that moves between the two buttons fires no `focusin` at the
    // host, so each button reports its own focus.
    const trackFocus = (button: HTMLButtonElement) => {
      button.addEventListener('focus', () => {
        last = button;
        updateTabStops();
      });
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
