import { Bool } from '@ydinjs/core/attribute.js';
import { setOwnARIA } from '@ydinjs/core/controllers/useARIA.js';
import { useAttributes, via } from '@ydinjs/core/controllers/useAttributes.js';
import { useClickActivation } from '@ydinjs/core/controllers/useClickActivation.js';
import {
  ControlledElement,
  internals,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import type {
  Selectable,
  SelectableProps,
} from '@ydinjs/core/traits/selectable.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import type { EmptyObject } from 'type-fest';
import {
  type ChipCoreProps,
  type ChipCoreTraits,
  useChipBehavior,
  useChipCore,
} from './ChipCore.ts';
import filterChipTemplate from './filter-chip.tpl.html' with { type: 'html' };
import filterStyles from './styles/filter/main.css.ts' with { type: 'css' };

export type FilterChipProperties = ChipCoreProps & SelectableProps;
export type FilterChipEvents = Readonly<{
  change: Event;
  input: Event;
}>;
export type FilterChipCSSProperties = EmptyObject;

const FilterChipConstructor: Composed<
  ControlledElementConstructor,
  [...ChipCoreTraits, typeof Selectable]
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
    const root = useChipCore(this, filterChipTemplate, [filterStyles]);
    const target = root.querySelector<HTMLButtonElement>('.host')!;
    useChipBehavior(
      this,
      root,
      target,
      root.querySelector<HTMLElement>('.ripple')!,
      root.querySelector<HTMLSlotElement>('.icon')!,
    );

    const innards = internals(this);

    // An unselected chip says so before `selected` first changes.
    setOwnARIA(target, 'aria-pressed', 'false');

    useAttributes(this, {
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
  }
}

customElements.define('mx-filter-chip', FilterChip);

declare global {
  interface HTMLElementTagNameMap {
    'mx-filter-chip': FilterChip;
  }
}
