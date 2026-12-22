import { Bool, setAttribute } from '@ydinjs/core/attribute.js';
import { useARIA } from '@ydinjs/core/controllers/useARIA.js';
import { useAttributes, via } from '@ydinjs/core/controllers/useAttributes.js';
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
import { useCore } from '../core/utils/useCore.ts';
import tabStyles from './styles/tab/main.css.ts' with { type: 'css' };
import type { TabContext, TabValues } from './utils.ts';

/** An `mx-tab` or an `mx-link-tab`. */
export type TabHost = ControlledElement &
  FocusForwarding &
  Readonly<{ selected: boolean }>;

/**
 * Gives a tab its shadow root, from `template`, whose root element is the
 * tab's native element: a `<button>` or an `<a>` of class `host`. The root
 * delegates focus to it.
 */
export function useTabCore(
  host: TabHost,
  template: HTMLTemplateElement,
): ShadowRoot {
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

  useARIA(host, target, withoutReferences);
  useARIAReferences(host, [target], [target]);
  useFocusForwarding(host, target);
  useRipple(host, ripple, target);
  useHasSlottedPolyfill(host, slots);

  // The indicator's motion alternates between two animations of the same
  // keyframes, so that a motion that starts while another runs starts over.
  let motion = false;

  // A motion's state leaves when its animation ends or is cancelled. An
  // element whose box returns after `display: none` starts its CSS animations
  // again, so a state that stayed would replay the last motion, from where the
  // former tab was then, each time the container is rendered again. Each
  // state is named after its keyframes.
  const endMotion = ({ animationName }: AnimationEvent) => {
    toggleState(innards, animationName, false);
  };
  indicator.addEventListener('animationend', endMotion);
  indicator.addEventListener('animationcancel', endMotion);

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
      moveIndicatorFrom(from) {
        const to = indicator.getBoundingClientRect();

        // An indicator that isn't rendered has nowhere to move to.
        if (to.width === 0) {
          return;
        }

        // The keyframes start at `from`: the shift of the inline start, and the
        // ratio of the widths, from the inline start, which is the box's left
        // edge in either direction.
        indicator.style.setProperty('--_from-x', `${from.left - to.left}px`);
        indicator.style.setProperty(
          '--_from-scale',
          `${from.width / to.width}`,
        );
        toggleState(innards, 'indicator-motion', !motion);
        toggleState(innards, 'indicator-motion-again', motion);
        motion = !motion;
      },
    },
  );

  useAttributes(host, {
    selected: via(Bool, (_, selected) => {
      toggleState(innards, 'selected', selected);
      writeSelected(selected);
      notify();
    }),
  });
}
