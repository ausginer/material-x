import { Bool, setAttribute } from '@ydinjs/core/attribute.js';
import { useARIA } from '@ydinjs/core/controllers/useARIA.js';
import { useAttributes, via } from '@ydinjs/core/controllers/useAttributes.js';
import { useConnected } from '@ydinjs/core/controllers/useConnected.js';
import { internals, type ControlledElement } from '@ydinjs/core/element.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import { useRipple } from '../core/animations/ripple/ripple.ts';
import { useHasSlottedPolyfill } from '../core/polyfills/has-slotted.ts';
import {
  type FocusForwarding,
  useFocusForwarding,
} from '../core/traits/focus-forwarding.ts';
import {
  useARIAReferences,
  withoutReferences,
} from '../core/utils/useARIAReferences.ts';
import {
  type ChildValueHandlers,
  useChildContext,
} from '../core/utils/useChildContext.ts';
import { CHILD_CONNECTED } from '../core/utils/useConnectionAnnouncement.ts';
import { useCore } from '../core/utils/useCore.ts';
import tabStyles from './styles/tab/main.css.ts' with { type: 'css' };
import {
  keepPrerenderedBar,
  type TabContext,
  type TabValues,
} from './utils.ts';

/** An `mx-tab` or an `mx-link-tab`. */
export type TabHost = ControlledElement &
  FocusForwarding &
  Readonly<{ selected: boolean }>;

/**
 * Gives a tab its shadow root, from `template`, whose root element is the
 * tab's native element: a `<button>` or an `<a>` of class `host`. The root
 * delegates focus to it. A tab that upgrades before its container first keeps
 * the place to which the visitor scrolled the container's bar.
 */
export function useTabCore(
  host: TabHost,
  template: HTMLTemplateElement,
): ShadowRoot {
  keepPrerenderedBar(host);

  return useCore(host, [template], {}, [tabStyles], { delegatesFocus: true });
}

/**
 * What a tab does with the elements of its shadow tree: `target`, its native
 * element, `indicator`, its active indicator, `ripple` and its slots. Its
 * container finds it in `context`.
 *
 * `writeSelected` writes the state of `selected` that the native element
 * reports, as `aria-selected` or `aria-current`. `onPanel` takes the panel
 * that the tab controls, for a tab that has one.
 */
export function useTabBehavior(
  host: TabHost,
  target: HTMLElement,
  indicator: HTMLElement,
  ripple: HTMLElement,
  slots: Iterable<HTMLSlotElement>,
  context: TabContext,
  writeSelected: (selected: boolean) => void,
  onPanel?: ChildValueHandlers<TabValues>['panel'],
): void {
  const innards = internals(host);
  // An upgrade runs the attributes' callbacks before the first connection, also
  // for a tab that the page adds selected, which isn't one that it selects.
  let hasConnected = false;

  useARIA(host, target, withoutReferences);
  useARIAReferences(host, [target], [target]);
  useFocusForwarding(host, target);
  useRipple(host, ripple, target);
  useHasSlottedPolyfill(host, slots);

  // A motion starts at an offset from the tab's place, which another slot
  // changes, also one of the same container. Only a selected tab shows one, and
  // the read computes the style, so no other tab pays for it.
  const endMotion = () => {
    if (host.selected) {
      for (const animation of indicator.getAnimations()) {
        animation.cancel();
      }
    }
  };

  const notify = useChildContext(
    host,
    context,
    {
      secondary(value = false) {
        toggleState(innards, 'tabs-secondary', value);
      },
      scrollable(value = false) {
        toggleState(innards, 'tabs-scrollable', value);
      },
      tabStop(value = true) {
        setAttribute(target, 'tabindex', value ? null : '-1');
      },
      panel: onPanel,
    },
    {
      getBox: () => target.getBoundingClientRect(),
      getIndicatorBox: () => indicator.getBoundingClientRect(),
      observeIndicator(observer) {
        observer.observe(indicator);
      },
      moveIndicatorFrom(from) {
        // Ends a motion that still runs, so that `to` is the indicator's own
        // place and not one on its way there. WebKit doesn't end it when one
        // style update has both this and the selection, so the first read
        // computes the style before it.
        indicator.getBoundingClientRect();
        indicator.style.transition = 'none';
        const to = indicator.getBoundingClientRect();

        // Without a drawn tab in the bar there is no box, and a hidden one has
        // none, so there is no place to move from. An indicator that isn't
        // rendered, or is in a box that skips its content, such as a closed
        // `<details>`, is drawn in its place next.
        if (
          from &&
          from.width > 0 &&
          indicator.checkVisibility({ contentVisibilityAuto: true })
        ) {
          // The shift of the inline start, and the ratio of the widths, from
          // the inline start, which is the box's left edge in either direction.
          indicator.style.transform = `translateX(${from.left - to.left}px) scaleX(${from.width / to.width})`;
          // Computes the style at `from`, which the sheet's transition starts
          // from. Nothing else keeps the motion, so an indicator that loses its
          // box loses the motion too, and none starts when the box returns.
          indicator.getBoundingClientRect();
          indicator.style.transform = '';
        }

        indicator.style.transition = '';
        // Starts the transition now. In a box that skips its content before the
        // next frame, it would otherwise start only when the box opens again.
        indicator.getBoundingClientRect();
      },
    },
    // A slot that passes the tab on can take it to another container, and the
    // tab hears of nothing else then.
    endMotion,
  );

  useConnected(host, () => {
    hasConnected = true;
  });

  useAttributes(host, {
    selected: via(Bool, (_, selected) => {
      // The page can have moved the tab, or a slot that passes it on, to another
      // container in this task, before the `slotchange`. That container holds the
      // tab from here on. The state doesn't say yet that the tab is selected, so
      // the container takes the report below for a new selection.
      if (selected && hasConnected) {
        host.dispatchEvent(new Event(CHILD_CONNECTED));
      }

      toggleState(innards, 'selected', selected);
      writeSelected(selected);
      notify();
    }),
    hidden: notify,
    slot(old, value) {
      // A tab without the attribute and one whose attribute is empty are in the
      // same slot.
      if (!old && !value) {
        return;
      }

      endMotion();
    },
  });
}
