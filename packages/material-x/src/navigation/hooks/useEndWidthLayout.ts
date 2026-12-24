import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import type { ControlledElement } from '@ydinjs/core/element.js';

/**
 * While `expanded` transitions the rail's width, gives the slot `items` the
 * width that the transition ends at, so that each frame lays the items out as
 * the last one does, and the rail clips what passes its current width.
 * Chromium, Firefox and WebKit name the transition by the physical `width`.
 */
export function useEndWidthLayout(
  host: ControlledElement,
  items: HTMLSlotElement,
): void {
  const layOutAtEndWidth = (): void => {
    // `getAnimations` computes the rail's style first, which starts the
    // transition of a change made in this task.
    const transition = host
      .getAnimations()
      .find(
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

      // The transition's own time and state, which the seek changes.
      const { currentTime, playState } = transition;
      transition.pause();
      transition.currentTime = transition.effect!.getComputedTiming().endTime!;
      end = `${Number.parseFloat(getComputedStyle(host).width) - host.offsetWidth + host.clientWidth}px`;
      transition.currentTime = currentTime;

      if (playState === 'running') {
        transition.play();
      }
    }

    items.style.inlineSize = end;
  };

  useAttributes(host, { expanded: layOutAtEndWidth });

  // Once the transition ends, the items follow the rail's width again, or
  // take the end of the transition that replaced it.
  const onTransitionEnd = ({ target }: Event): void => {
    if (target === host) {
      layOutAtEndWidth();
    }
  };

  host.addEventListener('transitionend', onTransitionEnd);
  host.addEventListener('transitioncancel', onTransitionEnd);
}
