import { useARIA } from '@ydinjs/core/controllers/useARIA.js';
import {
  ControlledElement,
  internals,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import { toggleState } from '@ydinjs/core/utils/DOM.js';
import type { EmptyObject } from 'type-fest';
import {
  useARIAReferences,
  withoutReferences,
} from '../core/utils/useARIAReferences.ts';
import { useChildren } from '../core/utils/useChildren.ts';
import type { TabsLike } from './tabs-like.ts';
import template from './tabs.tpl.html' with { type: 'html' };
import { type TabItem, useTabsBehavior, useTabsCore } from './TabsCore.ts';
import { type PanelPart, panelParts, SHOWN_STATE, tabParts } from './utils.ts';

export type { TabsLayout, TabsVariant } from './tabs-like.ts';
export type { TabsLikeProps as TabsProperties } from './tabs-like.ts';
export type TabsEvents = EmptyObject;
export type TabsCSSProperties = Readonly<{
  '--md-tabs-container-color'?: string;
}>;

const TabsConstructor: Composed<
  ControlledElementConstructor,
  [typeof TabsLike]
> = compose(ControlledElement);

/**
 * The tabs are one tab stop: Tab reaches the selected tab, the arrow keys move
 * focus between the tabs, and Space or Enter activates the focused one. The
 * page selects a tab in a `click` handler, and deselects the one that was
 * selected. Name the tab list with `aria-label` or `aria-labelledby`.
 *
 * @tag mx-tabs
 *
 * @summary Tabs organize content into panels and show one at a time.
 *
 * @attr {"primary"|"secondary"} variant - `primary` draws primary tabs, and
 * `secondary` secondary tabs, for a second level of tabs below primary ones.
 * Without the attribute, `primary`.
 * @attr {"fixed"|"scrollable"} layout - `fixed` gives the tabs equal shares
 * of the bar's width, and `scrollable` makes each tab as wide as its label,
 * and the bar scroll when the tabs don't fit. Without the attribute, `fixed`.
 *
 * @slot - The `mx-tab` elements.
 * @slot panel - The `mx-tab-panel` elements, in the order of their tabs.
 *
 * @csspart bar - The tab list, which draws the tabs' container and divider.
 *
 * @cssprop --md-tabs-container-color - Overrides the container color.
 */
export default class Tabs extends TabsConstructor {
  constructor() {
    super();

    const root = useTabsCore(this, template, {});
    const bar = root.querySelector<HTMLElement>('.bar')!;

    // The host's ARIA names the tab list, which the host holds with the
    // panels.
    useARIA(this, bar, withoutReferences);
    useARIAReferences(this, [bar], [bar]);

    let tabs: readonly TabItem[] = [];
    let panels: readonly ControlledElement[] = [];

    // Pairs the tabs and the panels by their order, and shows the panel of
    // each selected tab.
    const pair = () => {
      tabs.forEach((tab, index) => {
        tabParts.get(tab)!.setPanel!(panels[index] ?? null);
      });

      panels.forEach((panel, index) => {
        const tab = tabs[index];
        panelParts.get(panel)!.setTab(tab ?? null);
        toggleState(internals(panel), SHOWN_STATE, !!tab?.selected);
      });
    };

    useTabsBehavior(this, bar, root.querySelector('.bar > slot')!, tabParts, {
      update(current) {
        tabs = current;
        pair();
      },
    });

    useChildren<PanelPart>(
      this,
      root.querySelector('slot[name="panel"]')!,
      panelParts,
      {
        leave(panel, part) {
          part.setTab(null);
          toggleState(internals(panel), SHOWN_STATE, false);
        },
        update(current) {
          panels = current;
          pair();
        },
      },
    );
  }
}

customElements.define('mx-tabs', Tabs);

declare global {
  interface HTMLElementTagNameMap {
    'mx-tabs': Tabs;
  }
}
