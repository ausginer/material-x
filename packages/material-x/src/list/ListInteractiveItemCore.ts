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
import { hasSlottedContent } from '../core/utils/hasSlottedContent.ts';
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

// What the browser disables. A disabled `<fieldset>` isn't something disabled
// here: a press on a text in it takes the focus from what had it, and one with a
// `tabindex` can take the focus itself.
const DISABLED = ':disabled:not(fieldset)';

// The elements that take the focus of a press unless they are disabled.
// `:read-write` finds an editable element.
const FOCUSABLE =
  'a[href],button,input,select,textarea,summary,[tabindex],:read-write';

/**
 * Whether an element takes the focus of a press on it. One whose shadow root
 * delegates focus does when an element in that root does. So a component that
 * its group disables doesn't, because the native element in its root is
 * disabled. The component's own `disabled` attribute doesn't say that.
 */
function takesFocus(element: Element): boolean {
  return (
    !element.matches(DISABLED) &&
    (element.matches(FOCUSABLE) ||
      (!!element.shadowRoot?.delegatesFocus &&
        [...element.shadowRoot.querySelectorAll('*')].some(takesFocus)))
  );
}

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
 * comes first, with the target as the item's box, and the two take each other's
 * result:
 *
 * ```ts given host: ListInteractiveItemCore, target: HTMLButtonElement, ripple: HTMLElement, lead: HTMLSlotElement, trail: HTMLSlotElement, actions: HTMLSlotElement, slots: Iterable<HTMLSlotElement>
 * import { useListItemBehavior } from './ListItemCore.ts';
 *
 * const updateSortable = useListItemBehavior(
 *   host, target, lead, trail, actions, slots, () => endWave(),
 * );
 * const endWave = useInteractiveListItemBehavior(
 *   host, target, ripple, actions, 'true', updateSortable,
 * );
 * ```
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
 * A press on an element in `actions` never gives the focus to the native
 * element, also when a listener on that element stops the press's events
 * (`repo:RD-234`). What takes the focus at the point of the press gets it, also
 * inside something disabled, such as a button in `trail` of a disabled
 * `mx-text-field`, and around it, such as a `<span tabindex="0">` around a
 * disabled button. A press on something disabled without such an element moves
 * no focus, and its `pointerdown` is cancelled. A button that its group
 * disables is something disabled too, and so is a disabled link, which is an
 * `<a>` with `aria-disabled="true"`, as in a disabled `mx-link-button`. A press
 * on any other place that takes no focus, such as a text or the gap of an
 * `mx-split-button`, takes the focus from what had it, as it does outside an
 * item.
 *
 * Three presses in `actions` don't follow this:
 *
 * - One on a disabled control inside a closed shadow root of a page's own
 *   element gives the focus to the native element. The item can't see that
 *   control, and hears no `mousedown` for the press.
 * - One on something disabled moves no focus when what takes focus in it or
 *   around it is something that the item can't recognize, such as a control in a
 *   closed shadow root, or an element whose root delegates focus only to such a
 *   control.
 * - A touch on something disabled gives the focus to the native element when the
 *   item finds an element there that looks focusable and takes no focus, such as
 *   a `<span>` whose `tabindex` is empty. With a mouse it doesn't.
 *
 * The native element is `inert` for a moment in a press on an element in
 * `actions`. So `focus()` on the item does nothing in a `mousedown` listener on
 * that element, nor in a `pointerdown` listener when the press is on something
 * disabled and the item finds an element there that takes focus. In a `click`
 * listener it works.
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
 *
 * @returns The function that ends the wave of the item's press. Drag takes the
 * pointer from the item, which then hears no release of a touch, and the wave
 * would stay after the drop (#1366).
 */
export function useInteractiveListItemBehavior(
  host: ListInteractiveItemCore,
  target: HTMLButtonElement | HTMLAnchorElement,
  ripple: HTMLElement,
  actions: HTMLSlotElement,
  current: 'page' | 'true',
  updateSortable: () => void,
): () => void {
  useDisableable(host, target);
  useARIA(host, target, withoutReferences);
  useARIAReferences(host, [target], [target]);
  const endWave = useRipple(host, ripple, target, target);
  const press = usePress(host, host, target, () => host.disabled);

  // An event on the space, which is the host's own box and the `actions` slot's,
  // has the host as its target, as one on the label's text has, and hasn't
  // passed through the native element. Without `actions` there is no space, also
  // where the page makes the host's box larger than the native element.
  const isOnSpace = (event: Event) =>
    event.target === host &&
    !event.composedPath().includes(target) &&
    hasSlottedContent(actions);

  // The browser moves the focus after the event, in the same task, and passes
  // over an inert element.
  const passOverTarget = () => {
    target.inert = true;
    setTimeout(() => {
      target.inert = false;
    });
  };

  // The host delegates focus, so a press on anything around the native element
  // that takes no focus would focus the native element. This listener and the
  // next one are in the capture phase, so that a listener on an element in
  // `actions` that stops the event doesn't hide it from the item.
  host.addEventListener(
    'mousedown',
    (event) => {
      if (isOnSpace(event)) {
        event.preventDefault();
      } else if (event.composedPath().includes(actions)) {
        passOverTarget();
      }
    },
    { capture: true },
  );

  // The item can hear no `mousedown` for a press on something disabled, and such
  // a press moves no focus when its `pointerdown` is cancelled. That would take
  // the focus from an element in it or around it too, so the item looks for one
  // first. The browser has no disabled link, so `aria-disabled` marks one.
  host.addEventListener(
    'pointerdown',
    (event) => {
      const path = event.composedPath();
      const elements = path
        .slice(0, Math.max(0, path.indexOf(actions)))
        .filter((node) => node instanceof Element);

      if (
        !elements.some((node) =>
          node.matches(`${DISABLED},a[aria-disabled="true"]`),
        )
      ) {
        return;
      }

      if (elements.some(takesFocus)) {
        passOverTarget();
      } else {
        event.preventDefault();
      }
    },
    { capture: true },
  );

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

      // The sortable semantics read the state that is written above.
      updateSortable();
    }),
  });

  return endWave;
}
