import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { withParts } from '@ydinjs/core/parts.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import { $ripple } from '../core/animations/ripple/ripple.ts';
import template from './button-card.tpl.html' with { type: 'html' };
import {
  type InteractiveCardCoreCSSProperties,
  type InteractiveCardCoreEvents,
  type InteractiveCardCoreProperties,
  type InteractiveCardCoreTraits,
  useInteractiveCardBehavior,
  useInteractiveCardCore,
} from './InteractiveCardCore.ts';

export type ButtonCardProperties = InteractiveCardCoreProperties;
export type ButtonCardEvents = InteractiveCardCoreEvents;
export type ButtonCardCSSProperties = InteractiveCardCoreCSSProperties;

const ButtonCardConstructor: Composed<
  ControlledElementConstructor,
  InteractiveCardCoreTraits
> = compose(ControlledElement);

/**
 * The card's native `<button>`, of type `button`, is its box and its only tab
 * stop. Enter and Space activate it, and it has the button role. The card's
 * name is its content's text. An `aria-*` attribute on the card stands.
 *
 * Put no interactive content in the card: Material places no action on an
 * actionable surface. Content that is only presentation, such as a live
 * component instance shown as an example, takes `inert`, which the page sets:
 * it is then no tab stop and no part of the card's name, and a click on it
 * activates the card.
 *
 * The element is the card's box, a block, as `mx-card` is: a page sets layout
 * declarations, such as `grid-column`, `margin` or `inline-size`, on the
 * element, and the card's look through its five CSS properties.
 *
 * Full-bleed content rounds its own corners: a direct child of the card takes
 * the card's corner with `border-radius: inherit`, or with one corner's
 * property. A horizontal `mx-divider` that is a direct child of the card
 * reaches the card's edges.
 *
 * @tag mx-button-card
 *
 * @summary A card that is one button: its whole box is the target.
 *
 * @attr {"filled"|"elevated"|"outlined"} variant - Card variant. Without the
 * attribute, `filled`.
 *
 * @slot - Card content.
 *
 * @csspart impl - Internal native button element, the card's box.
 *
 * @cssstate focus-visible - The native button matches `:focus-visible`, which the
 * element itself never does.
 *
 * @cssprop --md-card-container-color - Overrides the container color.
 * @cssprop --md-card-container-shape - Overrides the container corner radius.
 * @cssprop --md-card-outline-color - Overrides the outline color of the
 * outlined variant, in each state.
 * @cssprop --md-card-padding-block - Overrides the space between the
 * container's block edges and the content. Set both to `0` for full-bleed
 * content.
 * @cssprop --md-card-padding-inline - Overrides the space between the
 * container's inline edges and the content. Set both to `0` for full-bleed
 * content.
 *
 * @event click - Fired when the card is activated.
 */
@withParts($ripple)
export default class ButtonCard extends ButtonCardConstructor {
  constructor() {
    super();
    const root = useInteractiveCardCore(this, template);
    useInteractiveCardBehavior(
      this,
      root.querySelector<HTMLButtonElement>('.host')!,
      root.querySelector<HTMLElement>('.ripple')!,
    );
  }
}

customElements.define('mx-button-card', ButtonCard);

declare global {
  interface HTMLElementTagNameMap {
    'mx-button-card': ButtonCard;
  }
}
