import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { withParts } from '@ydinjs/core/parts.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import {
  type Linkable,
  useLinkable,
  type LinkableProps,
} from '@ydinjs/core/traits/linkable.js';
import type { Simplify } from 'type-fest';
import { $ripple } from '../core/animations/ripple/ripple.ts';
import {
  type InteractiveCardCoreCSSProperties,
  type InteractiveCardCoreEvents,
  type InteractiveCardCoreProperties,
  type InteractiveCardCoreTraits,
  useInteractiveCardBehavior,
  useInteractiveCardCore,
} from './InteractiveCardCore.ts';
import template from './link-card.tpl.html' with { type: 'html' };

export type LinkCardProperties = Simplify<
  InteractiveCardCoreProperties & LinkableProps
>;
export type LinkCardEvents = InteractiveCardCoreEvents;
export type LinkCardCSSProperties = InteractiveCardCoreCSSProperties;

const LinkCardConstructor: Composed<
  ControlledElementConstructor,
  [...InteractiveCardCoreTraits, typeof Linkable]
> = compose(ControlledElement);

/**
 * The card's native `<a>` is its box and its only tab stop. Activation, a
 * middle click, a copied address and the link role are the browser's. Without
 * `href`, the card is no link and no tab stop, as an `<a>` without `href` isn't.
 * The card's name is its content's text. An `aria-*` attribute on the card
 * stands.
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
 * @tag mx-link-card
 *
 * @summary A card that is one link: its whole box is the target.
 *
 * @attr {"filled"|"elevated"|"outlined"} variant - Card variant. Without the
 * attribute, `filled`.
 * @attr {string} href - Link destination URL.
 * @attr {string} target - Navigation target (for example `_blank`).
 *
 * @slot - Card content.
 *
 * @csspart impl - Internal native anchor element, the card's box.
 *
 * @cssstate focus-visible - The native link matches `:focus-visible`, which the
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
export default class LinkCard extends LinkCardConstructor {
  constructor() {
    super();
    const root = useInteractiveCardCore(this, template);
    const anchor = root.querySelector<HTMLAnchorElement>('.host')!;
    useInteractiveCardBehavior(
      this,
      anchor,
      root.querySelector<HTMLElement>('.ripple')!,
    );
    useLinkable(this, anchor);
  }
}

customElements.define('mx-link-card', LinkCard);

declare global {
  interface HTMLElementTagNameMap {
    'mx-link-card': LinkCard;
  }
}
