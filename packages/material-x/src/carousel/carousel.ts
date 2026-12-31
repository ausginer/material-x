import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import {
  ControlledElement,
  internals,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import { switchState } from '@ydinjs/core/utils/DOM.js';
import type { EmptyObject } from 'type-fest';
import { followForwardedSlots } from '../core/utils/followForwardedSlots.ts';
import { useChildren } from '../core/utils/useChildren.ts';
import { useCore } from '../core/utils/useCore.ts';
import type { CarouselLike, CarouselLikeProps } from './carousel-like.ts';
import template from './carousel.tpl.html' with { type: 'html' };
import { createPressedNeighbors } from './createPressedNeighbors.ts';
import { useArrangement } from './hooks/useArrangement.ts';
import { useItemFocus } from './hooks/useItemFocus.ts';
import defaultStyles from './styles/default/main.css.ts' with { type: 'css' };
import {
  carouselItemContext,
  type CarouselItems,
  oncePerTask,
} from './utils.ts';

export type { CarouselLayout } from './carousel-like.ts';

export type CarouselProperties = Readonly<CarouselLikeProps>;
export type CarouselEvents = EmptyObject;
export type CarouselCSSProperties = EmptyObject;

const CarouselConstructor: Composed<
  ControlledElementConstructor,
  [typeof CarouselLike]
> = compose(ControlledElement);

/**
 * The carousel is a native scroll container and a list. The page gives it a
 * block size and a name, such as an `aria-label`, and scrolls and follows it
 * with the platform's own API: `scrollTo()`, an item's `scrollIntoView()`,
 * `scroll` and `scrollend`.
 *
 * The items that take focus are one tab stop. The arrow keys move between them
 * and stop at the ends, and `Home` and `End` move to the first and the last.
 * With no such item, the carousel is a tab stop by its `tabindex`, which the
 * page's own replaces, and the browser's keys scroll it.
 *
 * Every layout but `uncontained` snaps to its items. A page's
 * `scroll-snap-type` on the carousel replaces that.
 *
 * When an item is added, removed, hidden or shown, and when another number of
 * large and smaller items fits, the items move to their new places.
 *
 * Under `prefers-reduced-motion: reduce`, every item keeps the large width, and
 * a change moves nothing.
 *
 * @tag mx-carousel
 *
 * @summary Carousels show a collection of items that can be scrolled on and
 * off the screen.
 *
 * @attr {"multi-browse"|"uncontained"|"hero"|"center-aligned-hero"|"full-screen"} layout -
 * `multi-browse` shows large items, a medium and a small one, `hero` large
 * items and a small one, and `center-aligned-hero` large items between two
 * small ones. `uncontained` shows items of the widths that the page sets, and
 * `full-screen` one item at a time, along the block axis. Without the
 * attribute, `multi-browse`.
 * @attr {number} largemaxwidth - The greatest width of a large item, in CSS
 * pixels, in `multi-browse`, `hero` and `center-aligned-hero`. Without the
 * attribute, 200 in `multi-browse` and 560 in the other two. The items always
 * fill the carousel, so they can be wider than that. With too few items for its
 * width, all of them are equally wide. With a small limit, the large items stay
 * wider than the items beside them.
 *
 * @slot - The `mx-carousel-item`, `mx-carousel-button-item` and
 * `mx-carousel-link-item` elements.
 */
export default class Carousel extends CarouselConstructor {
  constructor() {
    super();
    // Read before the root is replaced, and only where there is one to replace,
    // because it forces layout.
    const scrolled = this.shadowRoot
      ? { left: this.scrollLeft, top: this.scrollTop }
      : undefined;
    const root = useCore(this, [template], { role: 'list' }, [defaultStyles]);
    const slot = root.querySelector('slot')!;
    const innards = internals(this);

    // The items' changes in one task make one arrangement.
    const updateItems = oncePerTask(() => {
      arrangement.update(neighbors.update);
      updateFocus();
    });

    const items: CarouselItems = useChildren(this, slot, carouselItemContext, {
      update: updateItems,
      change(item) {
        if (!neighbors.followPress(item)) {
          updateItems();
        }
      },
    });

    const neighbors = createPressedNeighbors(items, slot);
    const arrangement = useArrangement(this, slot, items, scrolled);
    const updateFocus = useItemFocus(this, slot, items, arrangement.getStop);

    followForwardedSlots(slot, updateItems);

    // A layout or a greatest width changes neither which items are shown nor
    // which take focus, so the tab stop, whose choice forces style, stays.
    useAttributes(this, {
      layout: (oldValue, newValue) => {
        switchState(innards, oldValue, newValue);
        items.give({ fullScreen: newValue === 'full-screen' });
        arrangement.update();
      },
      largemaxwidth: () => {
        arrangement.update();
      },
    });
  }
}

customElements.define('mx-carousel', Carousel);

declare global {
  interface HTMLElementTagNameMap {
    'mx-carousel': Carousel;
  }
}
