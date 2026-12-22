import { Bool, setAttribute } from '@ydinjs/core/attribute.js';
import { useARIA } from '@ydinjs/core/controllers/useARIA.js';
import { useAttributes, via } from '@ydinjs/core/controllers/useAttributes.js';
import { internals, type ControlledElement } from '@ydinjs/core/element.js';
import type { Composed } from '@ydinjs/core/traits/composition.js';
import type {
  Disableable,
  DisableableProps,
} from '@ydinjs/core/traits/disableable.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import { useRipple } from '../core/animations/ripple/ripple.ts';
import {
  useARIAReferences,
  withoutReferences,
} from '../core/utils/useARIAReferences.ts';
import {
  useCarouselItemBehavior,
  useCarouselItemCore,
} from './CarouselItemCore.ts';

export type CarouselInteractiveItemCoreProperties = Readonly<DisableableProps>;

export type CarouselInteractiveItemCoreTraits = readonly [typeof Disableable];

export type CarouselInteractiveItemCore = InstanceType<
  Composed<typeof ControlledElement, CarouselInteractiveItemCoreTraits>
>;

/**
 * Gives an interactive carousel item its shadow root, which delegates focus.
 *
 * @returns The host's shadow root.
 */
export function useCarouselInteractiveItemCore(
  host: CarouselInteractiveItemCore,
  template: HTMLTemplateElement,
): ShadowRoot {
  return useCarouselItemCore(host, template, { delegatesFocus: true });
}

/**
 * Attaches an interactive carousel item's behavior to `target`, its native
 * element and its box, and to its `.ripple` element, both of which the
 * component finds and passes. The component disables `target` itself.
 */
export function useCarouselInteractiveItemBehavior(
  host: CarouselInteractiveItemCore,
  target: HTMLAnchorElement | HTMLButtonElement,
  ripple: HTMLElement,
): void {
  const part = useCarouselItemBehavior(host, target);

  part.setTabStop = (isTabStop) => {
    // A disabled link has no `tabindex`, or it could take focus. The next
    // choice of the tab stop, after the item is enabled, writes it.
    if (!host.disabled) {
      setAttribute(target, 'tabindex', isTabStop ? null : '-1');
    }
  };
  part.hasVisibleFocus = () => target.matches(':focus-visible');

  useARIA(host, target, withoutReferences);
  useARIAReferences(host, [target], [target]);
  useRipple(host, ripple, target);
  useAttributes(host, {
    disabled: via(Bool, (_, value) => {
      toggleState(internals(host), 'disabled', value);
    }),
  });
}
