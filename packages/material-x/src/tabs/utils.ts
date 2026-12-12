import type { Held } from '../core/utils/useChildren.ts';

/**
 * What a tabs container reaches of its tab. The container joins the tab
 * through it, as `useChildren` does, and the tab alone writes what it holds.
 *
 * @internal
 */
export type TabPart = Held & {
  /**
   * Takes the tab's native element in or out of the tab order, as its
   * container's tab stop or not. A tab outside a container is in it.
   */
  setTabStop: (isTabStop: boolean) => void;
  /**
   * Gives the tab's button the panel that it controls, or none. Only an
   * `mx-tab` has it.
   */
  setPanel?: (panel: HTMLElement | null) => void;
  /** The container's callback for each change of the tab's `selected`. */
  onSelectedChange?: (() => void) | undefined;
  /** The box of the tab's native element, in the viewport. */
  getBox: () => DOMRect;
  /** The box of the tab's active indicator, in the viewport. */
  getIndicatorBox: () => DOMRect;
  /**
   * Moves the tab's indicator into its place from `from`, the box of the
   * indicator of the item that was selected before it.
   */
  moveIndicatorFrom: (from: DOMRect) => void;
};

/**
 * What an `mx-tabs` reaches of its panel.
 *
 * @internal
 */
export type PanelPart = Held & {
  /** Gives the panel the tab that labels it, or none. */
  setTab: (tab: HTMLElement | null) => void;
};

/**
 * The `mx-tab` elements, which an `mx-tabs` finds its tabs by.
 *
 * @internal
 */
export const tabParts: WeakMap<Element, TabPart> = new WeakMap<
  Element,
  TabPart
>();

/**
 * The `mx-link-tab` elements, which an `mx-link-tabs` finds its tabs by.
 *
 * @internal
 */
export const linkTabParts: WeakMap<Element, TabPart> = new WeakMap<
  Element,
  TabPart
>();

/**
 * The `mx-tab-panel` elements, which an `mx-tabs` finds its panels by.
 *
 * @internal
 */
export const panelParts: WeakMap<Element, PanelPart> = new WeakMap<
  Element,
  PanelPart
>();

/** The custom state of a tab in a container whose `variant` is secondary. */
export const SECONDARY_STATE = 'tabs-secondary';

/** The custom state of a tab in a container whose `layout` is scrollable. */
export const SCROLLABLE_STATE = 'tabs-scrollable';

/** The custom state of a panel whose tab is selected. */
export const SHOWN_STATE = 'tab-selected';
