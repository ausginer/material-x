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
  let placed: Animation | undefined;

  const place = (
    placement: CarouselPlacement | undefined,
    old: CarouselPlacement | undefined,
  ) => {
    toggleState(internals(host), PINNED_STATE, !!placement);
    box.removeAttribute('style');

    if (!placement) {
      placed?.cancel();
      placed = undefined;
      return;
    }

    // The animation covers these. Without it, as in a declarative shadow root
    // before the upgrade, and in WebKit's first frame of a new animation of a
    // scroll timeline, the box has the same place.
    for (const [name, value] of Object.entries(placement.style)) {
      box.style.setProperty(name, value);
    }

    if (placed && old?.timeline === placement.timeline) {
      // An animation that has started takes new keyframes at once.
      (placed.effect as KeyframeEffect).setKeyframes(placement.keyframes);
      return;
    }

    placed?.cancel();
    placed = box.animate(placement.keyframes, {
      timeline: placement.timeline,
      fill: 'both',
      duration: placement.timeline ? 'auto' : 0,
    });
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
