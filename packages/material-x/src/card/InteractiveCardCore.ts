import { useARIA } from '@ydinjs/core/controllers/useARIA.js';
import { useAttributes } from '@ydinjs/core/controllers/useAttributes.js';
import { internals, type ControlledElement } from '@ydinjs/core/element.js';
import type { Composed } from '@ydinjs/core/traits/composition.js';
import { switchState } from '@ydinjs/core/utils/DOM.js';
import type { EmptyObject } from 'type-fest';
import { useRipple } from '../core/animations/ripple/ripple.ts';
import elevationStyles from '../core/styles/elevation/elevation.css.ts' with { type: 'css' };
import '../core/styles/elevation/elevation.runtime.ts';
import {
  useFocusForwarding,
  type FocusForwarding,
} from '../core/traits/focus-forwarding.ts';
import {
  useARIAReferences,
  withoutReferences,
} from '../core/utils/useARIAReferences.ts';
import { useCore } from '../core/utils/useCore.ts';
import type { CardLike, CardLikeProps } from './card-like.ts';
import type { CardCSSProperties } from './card.ts';
import interactiveStyles from './styles/interactive/main.css.ts' with { type: 'css' };

export type InteractiveCardCoreProperties = Readonly<CardLikeProps>;
export type InteractiveCardCoreEvents = EmptyObject;
export type InteractiveCardCoreCSSProperties = CardCSSProperties;

export type InteractiveCardCoreTraits = readonly [
  typeof CardLike,
  typeof FocusForwarding,
];

export type InteractiveCardCore = InstanceType<
  Composed<typeof ControlledElement, InteractiveCardCoreTraits>
>;

/**
 * Gives an interactive card its shadow root, which delegates focus.
 *
 * @returns The host's shadow root.
 */
export function useInteractiveCardCore(
  host: InteractiveCardCore,
  template: HTMLTemplateElement,
): ShadowRoot {
  return useCore(host, [template], {}, [elevationStyles, interactiveStyles], {
    delegatesFocus: true,
  });
}

/**
 * Attaches an interactive card's behavior to its target, the template's
 * `.host`, which is the card's box, and to its `.ripple` element, both of which
 * the component finds and passes: the host's `aria-*` attributes, its focus,
 * its ripple and its `variant`.
 */
export function useInteractiveCardBehavior(
  host: InteractiveCardCore,
  target: HTMLAnchorElement | HTMLButtonElement,
  ripple: HTMLElement,
): void {
  useARIA(host, target, withoutReferences);
  useARIAReferences(host, [target], [target]);
  useFocusForwarding(host, target);
  useRipple(host, ripple, target);

  const innards = internals(host);

  useAttributes(host, {
    variant: (oldValue, newValue) => switchState(innards, oldValue, newValue),
  });
}
