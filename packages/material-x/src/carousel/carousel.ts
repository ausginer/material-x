import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import { useMutationObserver } from '@ydinjs/core/controllers/useMutationObserver.js';
import {
  ControlledElement,
  internals,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import { switchState, toggleState } from '@ydinjs/core/utils/DOM.js';
import type { EmptyObject } from 'type-fest';
import { useChildren } from '../core/utils/useChildren.ts';
import { useCore } from '../core/utils/useCore.ts';
import type { CarouselLike, CarouselLikeProps } from './carousel-like.ts';
import template from './carousel.tpl.html' with { type: 'html' };
import { useArrangement } from './hooks/useArrangement.ts';
import { useItemFocus } from './hooks/useItemFocus.ts';
import { usePressedNeighbours } from './hooks/usePressedNeighbours.ts';
import defaultStyles from './styles/default/main.css.ts' with { type: 'css' };
import {
  carouselItems,
  type CarouselItemHost,
  type CarouselItemPart,
  FULL_SCREEN_STATE,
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
 * attribute, 200 in `multi-browse` and 560 in the other two.
 *
 * @slot - The `mx-carousel-item`, `mx-carousel-button-item` and
 * `mx-carousel-link-item` elements.
 */
export default class Carousel extends CarouselConstructor {
  constructor() {
    super();
    const root = useCore(this, [template], { role: 'list' }, [defaultStyles]);
    const slot = root.querySelector('slot')!;
    const innards = internals(this);

    const arrangement = useArrangement(this, slot);
    const updateFocus = useItemFocus(this, arrangement.getStop);

    const writeFullScreen = (item: CarouselItemHost, value: boolean) => {
      toggleState(internals(item), FULL_SCREEN_STATE, value);
    };

    const neighbours = usePressedNeighbours(() => getItems());

    const getItems = useChildren<CarouselItemPart>(this, slot, carouselItems, {
      join: (item, part) => {
        writeFullScreen(item, this.layout === 'full-screen');
        neighbours.join(item, part);
      },
      leave(item, part) {
        writeFullScreen(item, false);
        neighbours.leave(item, part);
        part.place(null);
        part.setTabStop?.(true);
      },
      update(items) {
        arrangement.update(items);
        updateFocus(items);
        neighbours.update();
      },
    });

    // The items' own attributes that change which of them are shown or take
    // focus.
    useMutationObserver(
      this,
      () => {
        arrangement.update(getItems());
        updateFocus(getItems());
        neighbours.update();
      },
      {
        attributeFilter: ['hidden', 'disabled'],
        subtree: true,
      },
    );

    // A layout or a greatest width changes neither which items are shown nor
    // which take focus, so the tab stop, whose choice forces style, stays.
    const arrange = () => {
      arrangement.update(getItems());
    };

    useAttributes(this, {
      layout: (oldValue, newValue) => {
        switchState(innards, oldValue, newValue);

        for (const item of getItems()) {
          writeFullScreen(item, newValue === 'full-screen');
        }

        arrange();
      },
      largemaxwidth: arrange,
    });
  }
}

customElements.define('mx-carousel', Carousel);

declare global {
  interface HTMLElementTagNameMap {
    'mx-carousel': Carousel;
  }
}
