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
  giveClickToParent,
  isGivenClick,
} from '../core/utils/usePressParts.ts';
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
 * element of its shadow tree, to its `.ripple` element and to its `actions`
 * slot, all of which the component finds and passes. `useListItemBehavior`
 * comes first, with the target as the item's box.
 *
 * The item's press, from its native element, moves the host's `--_press`,
 * which mixes the container's corners at rest and pressed (`repo:RD-164`). A
 * press on an element in `actions` isn't the item's. The press ends when the
 * item is disabled.
 *
 * In an item with an element in `actions`, the item gives away the `click` of a
 * press on the space around those elements, and of a press that starts in one
 * part of the item and ends in another (`repo:RD-220`). The parts are the native
 * element, each element in `actions` and the space. The browser's `click` is
 * stopped and cancelled, and the item's parent gets one `click` with the same
 * values. A press on the space moves no focus.
 *
 * An element in `actions` can give the item the `click` of a press across its
 * own two buttons, as `mx-split-button` and `mx-input-chip` do. The item gives
 * that `click` away in the same way (`repo:RD-227`).
 *
 * A listener on the item hears a `click` that the item gives away only when the
 * page added it in the capture phase before the item's constructor ran, as it
 * can on an element that isn't upgraded yet.
 *
 * A `click` that no press made stays the item's: a page's script's, and the one
 * that the browser fires for the item's access key.
 */
export function useInteractiveListItemBehavior(
  host: ListInteractiveItemCore,
  target: HTMLButtonElement | HTMLAnchorElement,
  ripple: HTMLElement,
  actions: HTMLSlotElement,
  current: 'page' | 'true',
): void {
  useDisableable(host, target);
  useARIA(host, target, withoutReferences);
  useARIAReferences(host, [target], [target]);
  useRipple(host, ripple, target, target);
  const press = usePress(host, host, target, () => host.disabled);

  // An event on the space, which is the host's own box and the `actions` slot's,
  // has the host as its target, as one on the label's text has, and hasn't
  // passed through the native element. Without `actions` there is no space, also
  // where the page makes the host's box larger than the native element.
  const isOnSpace = (event: Event) =>
    event.target === host &&
    !event.composedPath().includes(target) &&
    actions.assignedNodes().length > 0;

  // The host delegates focus, so a press on its own box would focus the native
  // element.
  host.addEventListener('mousedown', (event) => {
    if (isOnSpace(event)) {
      event.preventDefault();
    }
  });

  // In the capture phase, so that it also runs before the page's capture
  // listeners on the host. A press's click has the number of presses as its
  // `detail`, and an access key's, which also has the host as its target, has 0.
  host.addEventListener(
    'click',
    (event) => {
      if (
        ((event.isTrusted && event.detail > 0) || isGivenClick(event)) &&
        isOnSpace(event)
      ) {
        giveClickToParent(host, event);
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
