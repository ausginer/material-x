import type { ControlledElement } from '@ydinjs/core/element.js';
import type { Held } from '../core/utils/useChildren.ts';

/** An `mx-carousel-item` or one of its two interactive kinds. */
export type CarouselItemHost = ControlledElement;

/**
 * Where an item's box is, at each stop near the item, and the widths that its
 * content and its label need.
 */
export type CarouselPlacement = Readonly<{
  /**
   * The places and widths of the box around the visible one, from the
   * carousel's inline padding, over the carousel's whole scroll, and in a
   * motion how far the visible box is from there.
   */
  keyframes: Keyframe[];
  /** The same at the present scroll position, by the CSS names. */
  style: Readonly<Record<string, string>>;
  /** The carousel's scroll, or the document's timeline without a scroll. */
  timeline: AnimationTimeline;
  /** The width at which the item's content is laid out. */
  largeWidth: number;
  /** The width at which the label has faded out. */
  smallWidth: number;
  /** The width from which the label is opaque. */
  mediumWidth: number;
}>;

/**
 * What a carousel reaches of its item. The carousel joins the item through it,
 * as `useChildren` does, and the item alone draws what it gets.
 *
 * @internal
 */
export type CarouselItemPart = Held & {
  /** Places the item's box by the scroll position, or fills its cell. */
  place: (placement: CarouselPlacement | null) => void;
  /** Narrows the item's side that faces a pressed neighbour. */
  yieldTo: (isBeforePressed: boolean, isAfterPressed: boolean) => void;
  /**
   * Takes `true` when the item's press starts and `false` when it ends. The
   * carousel that holds the item sets it.
   */
  onPress?: ((isPressed: boolean) => void) | undefined;
  /**
   * Takes the item's native element in or out of the tab order. Only an
   * interactive item has it. An item outside a carousel is in the tab order.
   */
  setTabStop?: (isTabStop: boolean) => void;
  /** Whether the item's native element has visible focus. */
  hasVisibleFocus?: () => boolean;
};

/**
 * The items of this copy of the package, which a carousel finds its own by.
 *
 * @internal
 */
export const carouselItems: WeakMap<Element, CarouselItemPart> = new WeakMap<
  Element,
  CarouselItemPart
>();

/** The custom state of an item whose box is held still against the scroll. */
export const PINNED_STATE = 'carousel-pinned';

/** The custom state of an item whose carousel's `layout` is `full-screen`. */
export const FULL_SCREEN_STATE = 'carousel-full-screen';
