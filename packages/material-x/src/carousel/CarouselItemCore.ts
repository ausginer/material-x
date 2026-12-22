import { type ControlledElement, internals } from '@ydinjs/core/element.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import { Spring } from '@ydinjs/core/utils/spring.js';
import elevationStyles from '../core/styles/elevation/elevation.css.ts' with { type: 'css' };
import '../core/styles/elevation/elevation.runtime.ts';
import { Holder } from '../core/utils/Holder.ts';
import { useConnectionAnnouncement } from '../core/utils/useConnectionAnnouncement.ts';
import { useCore } from '../core/utils/useCore.ts';
import './motion.runtime.ts';
import itemStyles from './styles/item/main.css.ts' with { type: 'css' };
import { carouselItems, type CarouselItemPart, PINNED_STATE } from './utils.ts';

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

/** An item's spring of a neighbour's press, and whether it is pressed. */
function createYield(host: ControlledElement, property: string) {
  const spring = new Spring(
    host,
    property,
    '--_press-stiffness',
    '--_press-damping',
  );
  let isPressed = false;

  return (value: boolean) => {
    if (value === isPressed) {
      return;
    }

    isPressed = value;

    // An item that left the document has no style to start a spring from.
    if (host.isConnected) {
      spring.to(value ? 1 : 0);
    } else {
      spring.set(value ? 1 : 0);
    }
  };
}

/**
 * Registers the item's part, by which its carousel places `box`, the
 * template's `.place` around the visible box.
 *
 * @returns The part, to which an interactive item adds its own members.
 */
export function useCarouselItemBehavior(
  host: ControlledElement,
  box: HTMLElement,
): CarouselItemPart {
  let placed: Animation | undefined;
  const yieldBefore = createYield(host, '--_yield-before');
  const yieldAfter = createYield(host, '--_yield-after');

  const part: CarouselItemPart = {
    holder: new Holder(),
    place(placement) {
      toggleState(internals(host), PINNED_STATE, !!placement);

      for (const [name, width] of [
        ['--_content-width', placement?.largeWidth],
        ['--_label-hidden-width', placement?.smallWidth],
        ['--_label-shown-width', placement?.mediumWidth],
      ] as const) {
        box.style.setProperty(name, width == null ? null : `${width}px`);
      }

      // An animation that has started takes new keyframes at once.
      if (placement && placed?.timeline === placement.timeline) {
        (placed.effect as KeyframeEffect).setKeyframes(placement.keyframes);
        return;
      }

      placed?.cancel();
      placed = undefined;

      if (!placement) {
        return;
      }

      const { keyframes, style, timeline } = placement;

      placed = box.animate(keyframes, {
        timeline,
        fill: 'both',
        duration: timeline instanceof DocumentTimeline ? 0 : 'auto',
      });

      // In WebKit, a new animation of a scroll timeline has no effect in the
      // frame that it is made in, so the styles have what it gives there.
      const clear = () => {
        for (const name of Object.keys(style)) {
          box.style.removeProperty(name);
        }
      };

      for (const [name, value] of Object.entries(style)) {
        box.style.setProperty(name, value);
      }

      placed.ready.then(clear, clear);
    },
    yieldTo(isBeforePressed, isAfterPressed) {
      yieldBefore(isBeforePressed);
      yieldAfter(isAfterPressed);
    },
  };

  carouselItems.set(host, part);
  useConnectionAnnouncement(host);

  return part;
}
