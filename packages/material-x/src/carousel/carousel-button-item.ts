import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import type { EmptyObject } from 'type-fest';
import template from './carousel-button-item.tpl.html' with { type: 'html' };
import {
  type CarouselInteractiveItemCoreProperties,
  type CarouselInteractiveItemCoreTraits,
  useCarouselInteractiveItemBehavior,
  useCarouselInteractiveItemCore,
} from './CarouselInteractiveItemCore.ts';

export type CarouselButtonItemProperties =
  CarouselInteractiveItemCoreProperties;
export type CarouselButtonItemEvents = EmptyObject;
export type CarouselButtonItemCSSProperties = EmptyObject;

const CarouselButtonItemConstructor: Composed<
  ControlledElementConstructor,
  CarouselInteractiveItemCoreTraits
> = compose(ControlledElement);

/**
 * The item's visible box is a native `<button>`, whose name is the item's
 * content and label.
 *
 * @tag mx-carousel-button-item
 *
 * @summary An item of an `mx-carousel` that is one button.
 *
 * @attr {boolean} disabled - Disables the button.
 *
 * @slot - The item's visual, such as an image. It is laid out at the width of a
 * large item, and the item's box crops it at both sides. An `img`, a `video`
 * or a `picture` fills the item.
 * @slot label - Short text at the item's block end, inside its real width. It
 * fades out as the item gets small, and stays in the item's name. The item's
 * box is a size container, so a page changes the text by the item's width with
 * `@container`.
 *
 * @csspart impl - Internal native button element, the item's visible box.
 *
 * @cssstate focus-visible - The native button matches `:focus-visible`, which the
 * element itself never does.
 *
 * @event click - Fired when the item is activated.
 */
export default class CarouselButtonItem extends CarouselButtonItemConstructor {
  static override readonly observedAttributes: readonly string[] = ['hidden'];

  constructor() {
    super();
    const root = useCarouselInteractiveItemCore(this, template);
    const button = root.querySelector<HTMLButtonElement>('.host')!;
    useCarouselInteractiveItemBehavior(
      this,
      root.querySelector<HTMLElement>('.place')!,
      button,
      root.querySelector<HTMLElement>('.ripple')!,
      (disabled) => {
        button.disabled = disabled;
      },
    );
  }
}

customElements.define('mx-carousel-button-item', CarouselButtonItem);

declare global {
  interface HTMLElementTagNameMap {
    'mx-carousel-button-item': CarouselButtonItem;
  }
}
