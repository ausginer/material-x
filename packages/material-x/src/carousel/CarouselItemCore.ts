import { type ControlledElement, internals } from '@ydinjs/core/element.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import elevationStyles from '../core/styles/elevation/elevation.css.ts' with { type: 'css' };
import '../core/styles/elevation/elevation.runtime.ts';
import { Holder } from '../core/utils/Holder.ts';
import { useConnectionAnnouncement } from '../core/utils/useConnectionAnnouncement.ts';
import { useCore } from '../core/utils/useCore.ts';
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

/**
 * Registers the item's part, by which its carousel places `box`, the
 * template's `.host`.
 *
 * @returns The part, to which an interactive item adds its own members.
 */
export function useCarouselItemBehavior(
  host: ControlledElement,
  box: HTMLElement,
): CarouselItemPart {
  let animation: Animation | undefined;

  const part: CarouselItemPart = {
    holder: new Holder(),
    place(placement) {
      animation?.cancel();
      animation = undefined;
      toggleState(internals(host), PINNED_STATE, !!placement?.pinned);

      for (const [name, width] of [
        ['--_content-width', placement?.largeWidth],
        ['--_label-hidden-width', placement?.smallWidth],
        ['--_label-shown-width', placement?.mediumWidth],
      ] as const) {
        box.style.setProperty(name, width == null ? null : `${width}px`);
      }

      if (placement) {
        animation = box.animate(placement.keyframes, {
          timeline: placement.timeline,
          fill: 'both',
          duration: 'auto',
        });
      }
    },
  };

  carouselItems.set(host, part);
  useConnectionAnnouncement(host);

  return part;
}
