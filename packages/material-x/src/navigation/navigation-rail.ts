import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import type { EmptyObject } from 'type-fest';
import { useHasSlottedPolyfill } from '../core/polyfills/has-slotted.ts';
import type { NavigationRailLike } from './navigation-rail-like.ts';
import template from './navigation-rail.tpl.html' with { type: 'html' };
import { NavigationCore } from './NavigationCore.ts';
import railStyles from './styles/rail/main.css.ts' with { type: 'css' };

export type { NavigationRailLikeProps as NavigationRailProperties } from './navigation-rail-like.ts';
export type NavigationRailEvents = EmptyObject;
export type NavigationRailCSSProperties = Readonly<{
  '--md-navigation-rail-container-color'?: string;
}>;

const NavigationRailConstructor: Composed<
  typeof NavigationCore,
  [typeof NavigationRailLike]
> = compose(NavigationCore);

/**
 * @tag mx-navigation-rail
 *
 * @summary Navigation rails let people switch between a page's main
 * destinations in medium and larger windows.
 *
 * @description
 * The rail is a `navigation` landmark: name it with `aria-label`. It doesn't
 * position itself, so the page places it on the window's leading edge and sets
 * its block size. Its content scrolls when it is taller than the rail. The
 * page shows the rail or an `mx-navigation-bar` by its own window size class,
 * never both.
 *
 * The page expands and collapses the rail: the rail never changes `expanded`
 * itself, and writes no attribute of the elements in its slots. A page's
 * handler on the menu button sets `expanded`, and also the button's
 * `aria-expanded` and icon, and the FAB's `extended`. The rail's width changes
 * with a transition, and its items change their layout at once, at the width
 * that the transition ends at, whatever unit the page sets it in. The rail
 * clips them until it reaches it.
 *
 * Tab visits the menu button, the FAB, then each item.
 *
 * @attr {boolean} expanded - Expands the rail, with the label beside each
 * item's icon. The expanded rail is 220px wide unless the page sets its
 * `inline-size`, and never wider than 360px. Omit for the collapsed rail, with
 * the label below each icon.
 *
 * @slot - The `mx-navigation-item` elements.
 * @slot menu - The menu button, an `mx-icon-button`, which the page gives an
 * accessible name and a handler.
 * @slot fab - An `mx-fab` or an `mx-link-fab`. It rests at elevation level 0
 * unless the page sets its `--md-fab-level`.
 *
 * @cssprop --md-navigation-rail-container-color - Overrides the container
 * color.
 */
export default class NavigationRail extends NavigationRailConstructor {
  constructor() {
    super([railStyles], ['expanded', (value) => value !== null], template);
    // `NavigationCore`'s constructor gives the shadow root and can't return it.
    const root = this.shadowRoot!;
    useHasSlottedPolyfill(this, root.querySelectorAll('slot'));
    const items = root.querySelector<HTMLSlotElement>('slot:not([name])')!;

    // While `expanded` transitions the width, the items take the width that it
    // ends at, so that each frame lays them out as the last one does, and the
    // rail clips what passes its current width. Chromium, Firefox and WebKit
    // name the transition by the physical `width`.
    const layOutAtEndWidth = (): void => {
      // `getAnimations` computes the rail's style first, which starts the
      // transition of a change made in this task.
      const transition = this.getAnimations().find(
        (animation): animation is CSSTransition =>
          animation instanceof CSSTransition &&
          animation.transitionProperty === 'width',
      );
      let end = '';

      if (transition) {
        // At its end the transition no longer applies, so the rail's used
        // width is the one that it ends at, in pixels whatever unit the page
        // gives, within the maximum. The items take it less a classic
        // scrollbar's width. The seek is undone in the same task, so no frame
        // and no event sees it. WebKit starts a second transition when a
        // running one is sought to its end, and not a paused one.
        const { currentTime, playState } = transition;
        transition.pause();
        transition.currentTime =
          transition.effect!.getComputedTiming().endTime!;
        end = `${Number.parseFloat(getComputedStyle(this).width) - this.offsetWidth + this.clientWidth}px`;
        transition.currentTime = currentTime;

        if (playState === 'running') {
          transition.play();
        }
      }

      items.style.inlineSize = end;
    };

    useAttributes(this, { expanded: layOutAtEndWidth });

    // Once the transition ends, the items follow the rail's width again, or
    // take the end of the transition that replaced it.
    const onTransitionEnd = (event: Event): void => {
      if (event.target === this) {
        layOutAtEndWidth();
      }
    };

    this.addEventListener('transitionend', onTransitionEnd);
    this.addEventListener('transitioncancel', onTransitionEnd);
  }
}

customElements.define('mx-navigation-rail', NavigationRail);

declare global {
  interface HTMLElementTagNameMap {
    'mx-navigation-rail': NavigationRail;
  }
}
