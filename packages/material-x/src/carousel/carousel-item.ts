import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import type { EmptyObject } from 'type-fest';
import template from './carousel-item.tpl.html' with { type: 'html' };
import {
  useCarouselItemBehavior,
  useCarouselItemCore,
} from './CarouselItemCore.ts';

export type CarouselItemProperties = EmptyObject;
export type CarouselItemEvents = EmptyObject;
export type CarouselItemCSSProperties = EmptyObject;

const CarouselItemConstructor: Composed<
  ControlledElementConstructor,
  readonly []
> = compose(ControlledElement);

/**
 * The element is a cell of the carousel's scroll, and the item's visible box is
 * drawn where the scroll position places it. A page styles the slotted content:
 * a `position`, a `transform` or another containing block on the element
 * moves the box. A page's `inline-size` or `aspect-ratio` on it applies in an
 * `uncontained` carousel.
 *
 * @tag mx-carousel-item
 *
 * @summary An item of an `mx-carousel` that isn't interactive.
 *
 * @slot - The item's visual, such as an image. It is laid out at the width of a
 * large item, and the item's box crops it at both sides. An `img`, a `video`
 * or a `picture` fills the item.
 * @slot label - Short text at the item's block end, inside its real width. It
 * fades out as the item gets small, and stays in the item's name. The item's
 * box is a size container, so a page changes the text by the item's width with
 * `@container`.
 */
export default class CarouselItem extends CarouselItemConstructor {
  static override readonly observedAttributes: readonly string[] = ['hidden'];

  constructor() {
    super();
    const root = useCarouselItemCore(this, template);
    useCarouselItemBehavior(this, root.querySelector<HTMLElement>('.place')!);
  }
}

customElements.define('mx-carousel-item', CarouselItem);

declare global {
  interface HTMLElementTagNameMap {
    'mx-carousel-item': CarouselItem;
  }
}
