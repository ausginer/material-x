import { Bool } from '@ydinjs/core/attribute.js';
import { setOwnARIA, useARIA } from '@ydinjs/core/controllers/useARIA.js';
import { useAttributes, via } from '@ydinjs/core/controllers/useAttributes.js';
import { internals, type ControlledElement } from '@ydinjs/core/element.js';
import type { Composed } from '@ydinjs/core/traits/composition.js';
import {
  type Disableable,
  useDisableable,
  type DisableableProps,
} from '@ydinjs/core/traits/disableable.js';
import type {
  Selectable,
  SelectableProps,
} from '@ydinjs/core/traits/selectable.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import { usePress } from '../core/animations/press/press.ts';
import { useRipple } from '../core/animations/ripple/ripple.ts';
import {
  useARIAReferences,
  withoutReferences,
} from '../core/utils/useARIAReferences.ts';
import {
  type ListItemCoreTraits,
  useListItemCore,
  type ListItemCoreCSSProperties,
  type ListItemCoreProperties,
} from './ListItemCore.ts';
import interactiveBoxStyles from './styles/item/interactive-box.css.ts' with { type: 'css' };
import './press.runtime.ts';

export type ListInteractiveItemCoreProperties = ListItemCoreProperties &
  SelectableProps &
  DisableableProps;
export type ListInteractiveItemCoreCSSProperties = ListItemCoreCSSProperties;

export type ListInteractiveItemCoreTraits = readonly [
  ...ListItemCoreTraits,
  typeof Disableable,
  typeof Selectable,
];

export type ListInteractiveItemCore = InstanceType<
  Composed<typeof ControlledElement, ListInteractiveItemCoreTraits>
>;

/**
 * Gives an interactive list item its shadow root, which delegates focus.
 *
 * @returns The host's shadow root.
 */
export function useInteractiveListItemCore(
  host: ListInteractiveItemCore,
  template: HTMLTemplateElement,
): ShadowRoot {
  return useListItemCore(host, template, [interactiveBoxStyles], {
    delegatesFocus: true,
  });
}

/**
 * Attaches an interactive list item's behavior to its target, the native
 * element of its shadow tree, and to its `.ripple` element, both of which the
 * component finds and passes. `useListItemBehavior` comes first, with the
 * target as the item's box.
 *
 * The item's press, from its native element, moves the host's `--_press`,
 * which mixes the container's corners at rest and pressed (`repo:RD-164`). A
 * press on an element in `actions` isn't the item's. The press ends when the
 * item is disabled.
 *
 * A press on the space around the elements of `actions` isn't the item's either
 * (`repo:RD-220`): it moves no focus, and no listener on the item hears its
 * `click`. The item's parent gets a `click` with the same values instead. A
 * press between the native element and an element in `actions` that starts on
 * one and ends on the other gives its `click` to the parent too. A `click` that
 * a script makes on the item stays the item's.
 */
export function useInteractiveListItemBehavior(
  host: ListInteractiveItemCore,
  target: HTMLButtonElement | HTMLAnchorElement,
  ripple: HTMLElement,
  current: 'page' | 'true',
): void {
  useDisableable(host, target);
  useARIA(host, target, withoutReferences);
  useARIAReferences(host, [target], [target]);
  useRipple(host, ripple, target, target);
  const press = usePress(host, host, target, () => host.disabled);

  // An event on the space, which is the host's own box and the `actions` slot's,
  // has the host as its target, as one on the label's text has, and hasn't
  // passed through the native element.
  const isOnSpace = (event: Event) =>
    event.target === host && !event.composedPath().includes(target);

  // The host delegates focus, so a press on its own box would focus the native
  // element.
  host.addEventListener('mousedown', (event) => {
    if (isOnSpace(event)) {
      event.preventDefault();
    }
  });

  // In the capture phase, so that it also runs before the page's capture
  // listeners on the host.
  host.addEventListener(
    'click',
    (event) => {
      if (event.isTrusted && isOnSpace(event)) {
        event.stopImmediatePropagation();
        // A capture listener above the host may have removed it.
        host.parentNode?.dispatchEvent(new PointerEvent('click', event));
      }
    },
    { capture: true },
  );

  useAttributes(host, {
    selected: via(Bool, (_, newValue) => {
      toggleState(internals(host), 'selected', newValue);
      setOwnARIA(target, 'aria-current', newValue ? current : null);
    }),
    disabled: via(Bool, (_, newValue) => {
      toggleState(internals(host), 'disabled', newValue);

      if (newValue) {
        press.end();
      }
    }),
  });
}
