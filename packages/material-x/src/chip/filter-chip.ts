import { Bool, setAttribute } from '@ydinjs/core/attribute.js';
import { setOwnARIA, useARIA } from '@ydinjs/core/controllers/useARIA.js';
import { useAttributes, via } from '@ydinjs/core/controllers/useAttributes.js';
import { useClickActivation } from '@ydinjs/core/controllers/useClickActivation.js';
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
import type {
  Selectable,
  SelectableProps,
} from '@ydinjs/core/traits/selectable.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import type { EmptyObject } from 'type-fest';
import { usePress } from '../core/animations/press/press.ts';
import { useRipple } from '../core/animations/ripple/ripple.ts';
import { useHasSlottedPolyfill } from '../core/polyfills/has-slotted.ts';
import elevationStyles from '../core/styles/elevation/elevation.css.ts' with { type: 'css' };
import '../core/styles/elevation/elevation.runtime.ts';
import pressTargetStyles from '../core/styles/press-target/press-target.css.ts' with { type: 'css' };
import {
  type FocusForwarding,
  useFocusForwarding,
} from '../core/traits/focus-forwarding.ts';
import {
  useARIAReferences,
  withoutReferences,
} from '../core/utils/useARIAReferences.ts';
import { useChildContext } from '../core/utils/useChildContext.ts';
import { useCore } from '../core/utils/useCore.ts';
import { chipContext } from './chipContext.ts';
import filterChipTemplate from './filter-chip.tpl.html' with { type: 'html' };
import './press.runtime.ts';
import filterStyles from './styles/filter/main.css.ts' with { type: 'css' };

@trait
export class FilterChipLike extends AnyElement {
  @attribute(Bool) accessor elevated!: boolean;
}

export type FilterChipProperties = Props<typeof FilterChipLike> &
  DisableableProps &
  SelectableProps;
export type FilterChipEvents = Readonly<{
  change: Event;
  input: Event;
}>;
export type FilterChipCSSProperties = EmptyObject;

const FilterChipConstructor: Composed<
  ControlledElementConstructor,
  [
    typeof FilterChipLike,
    typeof Disableable,
    typeof FocusForwarding,
    typeof Selectable,
  ]
> = compose(ControlledElement);

/**
 * @tag mx-filter-chip
 *
 * @summary Filter chips use tags or descriptive words to filter content.
 *
 * @description
 * A filter chip is a toggle button. It is controlled: activation fires
 * `click`, then `input` and `change`, and changes no state. The page sets
 * `selected`. A selected chip draws a checkmark in its leading icon's place.
 *
 * A press moves the chip's corners, and so does a change of `selected`. For an
 * action, a suggestion or a link, use a square `mx-button` or `mx-link-button`
 * of the size `xsmall`.
 *
 * @attr {boolean} disabled - Disables the chip.
 * @attr {boolean} elevated - Draws the chip elevated, for a chip on an image
 *   or a dynamic background. Omit it to draw the chip flat, with an outline.
 * @attr {boolean} selected - Whether the filter is on: the button is pressed.
 *   Set by the page only.
 *
 * @slot - The label.
 * @slot icon - A leading icon, which a selected chip doesn't draw.
 *
 * @csspart impl - The native toggle button: the chip's box and its focus
 * target.
 *
 * @cssstate focus-visible - The native button matches `:focus-visible`, which the
 * element itself never does.
 *
 * @event click - Fired when the chip is activated. A disabled chip fires none.
 *   A `click` aimed at the element itself, such as the page's `click()`, is
 *   replaced unless a listener has canceled it, so a capture listener above
 *   the element sees it and then its replacement.
 * @event input - Fired after `click` when the chip is activated, unless a
 *   listener prevented the `click`'s default. The chip doesn't change
 *   `selected`.
 * @event change - Fired after `input`.
 */
export default class FilterChip extends FilterChipConstructor {
  static override readonly observedAttributes: readonly string[] = ['hidden'];

  constructor() {
    super();
    const root = useCore(
      this,
      [filterChipTemplate],
      {},
      [elevationStyles, pressTargetStyles, filterStyles],
      { delegatesFocus: true },
    );
    const target = root.querySelector<HTMLButtonElement>('.host')!;
    const innards = internals(this);

    useARIA(this, target, withoutReferences);
    useARIAReferences(this, [target], [target]);
    useFocusForwarding(this, target);
    useRipple(this, root.querySelector<HTMLElement>('.ripple')!, target);
    useHasSlottedPolyfill(this, [
      root.querySelector<HTMLSlotElement>('.icon')!,
    ]);
    const press = usePress(this, target, target, () => this.disabled);

    // An unselected chip says so before `selected` first changes.
    setOwnARIA(target, 'aria-pressed', 'false');

    useAttributes(this, {
      disabled: via(Bool, (_, disabled) => {
        toggleState(innards, 'disabled', disabled);
        target.disabled = disabled;

        if (disabled) {
          press.end();
        }
      }),
      elevated: via(Bool, (_, elevated) => {
        toggleState(innards, 'elevated', elevated);
      }),
      selected: via(Bool, (_, selected) => {
        toggleState(innards, 'selected', selected);
        setOwnARIA(target, 'aria-pressed', String(selected));
      }),
    });

    // The button's command runs as its activation behaviour: after `click`
    // has finished dispatching, and only if no listener cancelled it. So
    // `input` and `change` follow `click`, as they follow it on a native
    // checkbox, and not while the chip is out of the document, where a native
    // checkbox fires neither.
    target.commandForElement = target;
    target.command = '--activate';

    target.addEventListener('command', () => {
      if (!this.isConnected) {
        return;
      }

      this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      this.dispatchEvent(new Event('change', { bubbles: true }));
    });

    useClickActivation(this, target);

    const notify = useChildContext(
      this,
      chipContext,
      {
        tabStop(value = true) {
          setAttribute(target, 'tabindex', value ? null : '-1');
        },
      },
      {
        focusLast() {
          target.focus();
        },
        hasFocus: () => !!root.activeElement,
      },
    );

    useAttributes(this, { disabled: notify, hidden: notify });
  }
}

customElements.define('mx-filter-chip', FilterChip);

declare global {
  interface HTMLElementTagNameMap {
    'mx-filter-chip': FilterChip;
  }
}
