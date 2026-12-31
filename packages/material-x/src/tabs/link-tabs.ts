import {
  ControlledElement,
  type ControlledElementConstructor,
} from '@ydinjs/core/element.js';
import { compose, type Composed } from '@ydinjs/core/traits/composition.js';
import type { EmptyObject } from 'type-fest';
import template from './link-tabs.tpl.html' with { type: 'html' };
import type { TabsLike } from './tabs-like.ts';
import { useTabsBehavior, useTabsCore } from './TabsCore.ts';
import { linkTabContext, readPrerenderedBar } from './utils.ts';

export type { TabsLayout, TabsVariant } from './tabs-like.ts';
export type { TabsLikeProps as LinkTabsProperties } from './tabs-like.ts';
export type LinkTabsEvents = EmptyObject;
export type LinkTabsCSSProperties = Readonly<{
  '--md-tabs-container-color'?: string;
}>;

const LinkTabsConstructor: Composed<
  ControlledElementConstructor,
  [typeof TabsLike]
> = compose(ControlledElement);

/**
 * The link tabs are a `navigation` landmark: name it with `aria-label`. They
 * are one tab stop: Tab reaches the selected tab, the arrow keys move focus
 * between the tabs, and Enter follows the focused link. The page selects the
 * tab of the current destination, such as the section in view, and deselects
 * the one that was selected.
 *
 * @tag mx-link-tabs
 *
 * @summary Link tabs lead to destinations, such as the sections of a page,
 * and mark the current one.
 *
 * @attr {"primary"|"secondary"} variant - `primary` draws primary tabs, and
 * `secondary` secondary tabs, for a second level of tabs below primary ones.
 * Without the attribute, `primary`.
 * @attr {"fixed"|"scrollable"} layout - `fixed` gives the tabs equal shares
 * of the bar's width, and `scrollable` makes each tab as wide as its label,
 * and the bar scroll when the tabs don't fit. Without the attribute, `fixed`.
 *
 * @slot - The `mx-link-tab` elements.
 *
 * @csspart bar - The tabs' container, which draws their divider.
 *
 * @cssprop --md-tabs-container-color - Overrides the container color.
 */
export default class LinkTabs extends LinkTabsConstructor {
  constructor() {
    super();

    const prerendered = readPrerenderedBar(this);
    const root = useTabsCore(this, template, { role: 'navigation' });

    useTabsBehavior(
      this,
      root.querySelector<HTMLElement>('.bar')!,
      root.querySelector('.bar > slot')!,
      linkTabContext,
      prerendered,
    );
  }
}

customElements.define('mx-link-tabs', LinkTabs);

declare global {
  interface HTMLElementTagNameMap {
    'mx-link-tabs': LinkTabs;
  }
}
