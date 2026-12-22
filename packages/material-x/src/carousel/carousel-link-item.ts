import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { withParts } from '@ydinjs/core/parts.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import {
  type Linkable,
  type LinkableProps,
  useDisableableLinkable,
  useLinkable,
} from '@ydinjs/core/traits/linkable.js';
import type { EmptyObject, Simplify } from 'type-fest';
import { $ripple } from '../core/animations/ripple/ripple.ts';
import template from './carousel-link-item.tpl.html' with { type: 'html' };
import {
  type CarouselInteractiveItemCoreProperties,
  type CarouselInteractiveItemCoreTraits,
  useCarouselInteractiveItemBehavior,
  useCarouselInteractiveItemCore,
} from './CarouselInteractiveItemCore.ts';

export type CarouselLinkItemProperties = Simplify<
  CarouselInteractiveItemCoreProperties & Readonly<LinkableProps>
>;
export type CarouselLinkItemEvents = EmptyObject;
export type CarouselLinkItemCSSProperties = EmptyObject;

const CarouselLinkItemConstructor: Composed<
  ControlledElementConstructor,
  [...CarouselInteractiveItemCoreTraits, typeof Linkable]
> = compose(ControlledElement);

/**
 * The item's visible box is a native `<a>`, whose name is the item's content
 * and label.
 *
 * @tag mx-carousel-link-item
 *
 * @summary An item of an `mx-carousel` that is one link.
 *
 * @attr {boolean} disabled - Disables navigation and focus.
 * @attr {string} href - Link destination URL.
 * @attr {string} target - Navigation target (for example `_blank`).
 *
 * @slot - The item's visual, such as an image. It is laid out at the width of a
 * large item, and the item's box crops it at both sides. An `img`, a `video`
 * or a `picture` fills the item.
 * @slot label - Short text at the item's block end, inside its real width. It
 * fades out as the item gets small, and stays in the item's name. The item's
 * box is a size container, so a page changes the text by the item's width with
 * `@container`.
 *
 * @csspart impl - Internal native anchor element, the item's visible box.
 *
 * @event click - Fired when the item is activated.
 */
@withParts($ripple)
export default class CarouselLinkItem extends CarouselLinkItemConstructor {
  constructor() {
    super();
    const root = useCarouselInteractiveItemCore(this, template);
    const anchor = root.querySelector<HTMLAnchorElement>('.host')!;
    useCarouselInteractiveItemBehavior(
      this,
      root.querySelector<HTMLElement>('.place')!,
      anchor,
      root.querySelector<HTMLElement>('.ripple')!,
    );
    useLinkable(this, anchor);
    const setLinkDisabled = useDisableableLinkable(this, anchor);
    useAttributes(this, {
      disabled: (_, value) => setLinkDisabled(value != null),
    });
  }
}

customElements.define('mx-carousel-link-item', CarouselLinkItem);

declare global {
  interface HTMLElementTagNameMap {
    'mx-carousel-link-item': CarouselLinkItem;
  }
}
