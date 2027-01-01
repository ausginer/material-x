import { Bool, Str } from '@ydinjs/core/attribute.js';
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
import { usePress } from '../core/animations/press/press.ts';
import { useRipple } from '../core/animations/ripple/ripple.ts';
import { useHasSlottedPolyfill } from '../core/polyfills/has-slotted.ts';
import elevationStyles from '../core/styles/elevation/elevation.css.ts' with { type: 'css' };
import '../core/styles/elevation/elevation.runtime.ts';
import hostBoxStyles from '../core/styles/elevation/host-box.css.ts' with { type: 'css' };
import pressTargetStyles from '../core/styles/press-target/press-target.css.ts' with { type: 'css' };
import {
  type FocusForwarding,
  useFocusForwarding,
} from '../core/traits/focus-forwarding.ts';
import { useCore } from '../core/utils/useCore.ts';
import { usePressParts } from '../core/utils/usePressParts.ts';
import { useButtonARIA } from './hooks/useButtonARIA.ts';
import { useChipActions } from './hooks/useChipActions.ts';
import { useTabStops } from './hooks/useTabStops.ts';
import inputChipTemplate from './input-chip.tpl.html' with { type: 'html' };
import './press.runtime.ts';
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
 * A press on the primary button moves the chip's corners. A press on the
 * remove button doesn't, so no press moves a remove-only chip's corners.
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
  static override readonly observedAttributes: readonly string[] = ['hidden'];

  constructor() {
    super();
    const root = useCore(
      this,
      [inputChipTemplate],
      {},
      [elevationStyles, hostBoxStyles, pressTargetStyles, inputStyles],
      { delegatesFocus: true },
    );
    const primary = root.querySelector<HTMLButtonElement>('.primary')!;
    const remove = root.querySelector<HTMLButtonElement>('.remove')!;
    const innards = internals(this);

    // The chip's edge, which is its own box, is the primary button's part.
    usePressParts(this, [remove]);
    useButtonARIA(this, primary, remove);
    useFocusForwarding(this, primary);
    useRipple(
      this,
      root.querySelector<HTMLElement>('.ripple')!,
      this,
      (event) => event.composedPath().includes(primary),
    );
    useHasSlottedPolyfill(this, root.querySelectorAll('slot[name]'));
    const press = usePress(this, this, primary, () => this.disabled);

    useAttributes(this, {
      disabled: via(Bool, (_, disabled) => {
        toggleState(innards, 'disabled', disabled);
        primary.disabled = disabled;
        remove.disabled = disabled;

        if (disabled) {
          press.end();
        }
      }),
      removelabel: transfer(remove, 'aria-label'),
      removeonly: via(Bool, (_, removeOnly) => {
        toggleState(innards, 'removeonly', removeOnly);
        primary.inert = removeOnly;
        useFocusForwarding(this, removeOnly ? remove : primary);
      }),
    });

    useTabStops(this, root, primary, remove);
    useChipActions(this, primary, remove);
  }
}

customElements.define('mx-input-chip', InputChip);

declare global {
  interface HTMLElementTagNameMap {
    'mx-input-chip': InputChip;
  }
}
