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
import { usePress } from '../core/animations/press/press.ts';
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
 * Attaches an interactive carousel item's behavior to `box`, which the
 * carousel places, to `target`, the native element in it, and to the `.ripple`
 * element, all of which the component finds and passes. A press widens the item
 * in a carousel that arranges its items.
 *
 * `setDisabled` disables and enables `target`.
 */
export function useCarouselInteractiveItemBehavior(
  host: CarouselInteractiveItemCore,
  box: HTMLElement,
  target: HTMLAnchorElement | HTMLButtonElement,
  ripple: HTMLElement,
  setDisabled: (disabled: boolean) => void,
): void {
  let isPressed = false;
  let isTabStop = true;

  // A disabled link has no `tabindex`, or it could take focus.
  const writeTabIndex = () => {
    if (!host.disabled) {
      setAttribute(target, 'tabindex', isTabStop ? null : '-1');
    }
  };

  const report = useCarouselItemBehavior(
    host,
    box,
    (value = true) => {
      isTabStop = value;
      writeTabIndex();
    },
    () => isPressed,
  );

  useARIA(host, target, withoutReferences);
  useARIAReferences(host, [target], [target]);
  useRipple(host, ripple, target);
  const press = usePress(
    host,
    host,
    target,
    () => host.disabled,
    (value) => {
      isPressed = value;
      report();
    },
  );

  useAttributes(host, {
    disabled: via(Bool, (_, value) => {
      toggleState(internals(host), 'disabled', value);
      setDisabled(value);
      // An enabled link gets back the `tabindex` from before, and the tab stop
      // can have moved since.
      writeTabIndex();

      if (value) {
        press.end();
      }

      report();
    }),
  });
}
