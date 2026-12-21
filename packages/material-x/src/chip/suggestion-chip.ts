import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { withParts } from '@ydinjs/core/parts.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import type { EmptyObject } from 'type-fest';
import { $ripple } from '../core/animations/ripple/ripple.ts';
import chipTemplate from './chip.tpl.html' with { type: 'html' };
import {
  type ChipCoreProps,
  type ChipCoreTraits,
  useChipBehavior,
  useChipCore,
} from './ChipCore.ts';
import suggestionStyles from './styles/suggestion/main.css.ts' with { type: 'css' };

export type SuggestionChipProperties = ChipCoreProps;
export type SuggestionChipEvents = EmptyObject;
export type SuggestionChipCSSProperties = EmptyObject;

const SuggestionChipConstructor: Composed<
  ControlledElementConstructor,
  ChipCoreTraits
> = compose(ControlledElement);

/**
 * @tag mx-suggestion-chip
 *
 * @summary Suggestion chips help narrow a user's intent by presenting dynamically generated suggestions.
 *
 * @attr {boolean} disabled - Disables the chip.
 * @attr {boolean} elevated - Draws the chip elevated, for a chip on an image
 *   or a dynamic background. Omit it to draw the chip flat, with an outline.
 *
 * @slot - The label.
 * @slot icon - A leading icon.
 *
 * @csspart impl - The native button: the chip's box and its focus target.
 *
 * @cssstate focus-visible - The native button matches `:focus-visible`, which the
 * element itself never does.
 *
 * @event click - Fired when the chip is activated.
 */
@withParts($ripple)
export default class SuggestionChip extends SuggestionChipConstructor {
  constructor() {
    super();
    const root = useChipCore(this, chipTemplate, [suggestionStyles]);
    useChipBehavior(
      this,
      root.querySelector<HTMLButtonElement>('.host')!,
      root.querySelector<HTMLElement>('.ripple')!,
    );
  }
}

customElements.define('mx-suggestion-chip', SuggestionChip);

declare global {
  interface HTMLElementTagNameMap {
    'mx-suggestion-chip': SuggestionChip;
  }
}
