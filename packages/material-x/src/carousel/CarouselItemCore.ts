import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import { type ControlledElement, internals } from '@ydinjs/core/element.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import { Spring } from '@ydinjs/core/utils/spring.js';
import elevationStyles from '../core/styles/elevation/elevation.css.ts' with { type: 'css' };
import '../core/styles/elevation/elevation.runtime.ts';
import {
  type ChildValueHandlers,
  useChildContext,
} from '../core/utils/useChildContext.ts';
import { useCore } from '../core/utils/useCore.ts';
import './motion.runtime.ts';
import itemStyles from './styles/item/main.css.ts' with { type: 'css' };
import {
  type CarouselItemActions,
  carouselItemContext,
  type CarouselItemValues,
  type CarouselPlacement,
  FULL_SCREEN_STATE,
  PINNED_STATE,
} from './utils.ts';

/**
 * Gives a carousel item its shadow root, with `template`, the `listitem` role
 * and the item's styles.
 *
 * @returns The host's shadow root.
 */
export function useCarouselItemCore(
  host: ControlledElement,
  template: HTMLTemplateElement,
  init?: Partial<ShadowRootInit>,
): ShadowRoot {
  return useCore(
    host,
    [template],
    { role: 'listitem' },
    [elevationStyles, itemStyles],
    init,
  );
}

/** Moves `property` of the host by a spring while a neighbor is pressed. */
function createYieldHandler(
  host: ControlledElement,
  property: string,
): (value: boolean | undefined, old: boolean | undefined) => void {
  // Most items never have a pressed neighbor, so the first press creates the
  // spring.
  let spring: Spring | undefined;

  return (value, old) => {
    if (value === undefined) {
      // An item that left its carousel is at rest at once.
      spring?.set(0);
    } else if (value || old) {
      spring ??= new Spring(
        host,
        property,
        '--_press-stiffness',
        '--_press-damping',
      );
      spring.to(value ? 1 : 0);
    }
  };
}

/**
 * Returns a function that animates `box` by `keyframes` over `timeline`, or at
 * once without one, and that ends the animation without `keyframes`.
 */
function createScrollAnimation(
  box: Element,
): (
  keyframes: Keyframe[] | undefined,
  timeline: ScrollTimeline | undefined,
) => void {
  let animation: Animation | undefined;
  let current: ScrollTimeline | undefined;

  return (keyframes, timeline) => {
    if (keyframes && animation && timeline === current) {
      // An animation that has started takes new keyframes at once.
      (animation.effect as KeyframeEffect).setKeyframes(keyframes);
      return;
    }

    animation?.cancel();
    current = timeline;
    animation =
      keyframes &&
      box.animate(keyframes, {
        timeline,
        fill: 'both',
        duration: timeline ? 'auto' : 0,
      });
  };
}

/**
 * Makes the host an item that a carousel finds, and draws `box`, the
 * template's `.place` around the visible box, where the carousel places it.
 *
 * @param setTabStop - Takes the value `tabStop`, in an interactive item.
 * @param isPressed - Whether an interactive item is pressed.
 * @returns The function that reports a change to the carousel. The item reports
 * its `hidden` itself.
 */
export function useCarouselItemBehavior(
  host: ControlledElement,
  box: HTMLElement,
  setTabStop?: ChildValueHandlers<CarouselItemValues>['tabStop'],
  isPressed: CarouselItemActions['isPressed'] = () => false,
): () => void {
  const animatePlace = createScrollAnimation(box);
  // The visible box has the numbers of a motion, which are custom properties.
  // WebKit doesn't move a box with the scroll when its own keyframes have one
  // beside its place.
  const animateShifts = createScrollAnimation(box.firstElementChild!);

  const place = (placement: CarouselPlacement | undefined) => {
    toggleState(internals(host), PINNED_STATE, !!placement);
    box.removeAttribute('style');
    animatePlace(placement?.keyframes, placement?.timeline);
    animateShifts(placement?.shifts, placement?.timeline);

    if (!placement) {
      return;
    }

    // The animations cover these. Without them, as in a declarative shadow root
    // before the upgrade, and in WebKit's first frame of a new animation of a
    // scroll timeline, the boxes have the same places.
    for (const [name, value] of Object.entries(placement.style)) {
      box.style.setProperty(name, value);
    }
  };

  const report = useChildContext(
    host,
    carouselItemContext,
    {
      placement: place,
      fullScreen(value = false) {
        toggleState(internals(host), FULL_SCREEN_STATE, value);
      },
      pressedBefore: createYieldHandler(host, '--_yield-before'),
      pressedAfter: createYieldHandler(host, '--_yield-after'),
      tabStop: setTabStop,
    },
    { isPressed },
  );

  useAttributes(host, { hidden: report });

  return report;
}
