import type { ChildContext } from '../core/utils/useChildContext.ts';

/** What a tabs container gives its tab. */
export type TabValues = {
  /** Whether the container's `variant` is secondary. */
  secondary: boolean;
  /** Whether the container's `layout` is scrollable. */
  scrollable: boolean;
  /**
   * Whether the tab is its container's tab stop. A tab outside a container is
   * in the tab order.
   */
  tabStop: boolean;
  /** The panel that the tab controls. Only an `mx-tab` takes it. */
  panel: HTMLElement;
};

/** What a tabs container asks of its tab. */
export type TabActions = Readonly<{
  /** The box of the tab's native element, in the viewport. */
  getBox: () => DOMRect;
  /** The box of the tab's active indicator, in the viewport. */
  getIndicatorBox: () => DOMRect;
  /** Observes the size of the tab's active indicator with `observer`. */
  observeIndicator: (observer: ResizeObserver) => void;
  /**
   * Moves the tab's indicator into its place from `from`, the box of the
   * indicator of the item that was selected before it. Without one, or without
   * a width there, the indicator is drawn in its place, and a motion that it
   * has ends.
   */
  moveIndicatorFrom: (from: DOMRect | undefined) => void;
}>;

/** What an `mx-tabs` gives its panel. */
export type PanelValues = {
  /** The tab that labels the panel. */
  tab: HTMLElement;
  /** Whether that tab is selected. */
  shown: boolean;
};

export type TabContext = ChildContext<TabValues, TabActions>;

/**
 * Reads where the visitor scrolled the bar of the container's declarative root.
 * The container calls it before its own root replaces that one. Without a
 * declarative root, it reads no layout and returns 0.
 */
export function readBarScroll({ shadowRoot }: HTMLElement): number {
  return shadowRoot?.querySelector('.bar')?.scrollLeft ?? 0;
}

/**
 * The `mx-tab` elements, which an `mx-tabs` finds its tabs by.
 *
 * @internal
 */
export const tabContext: TabContext = new WeakMap();

/**
 * The `mx-link-tab` elements, which an `mx-link-tabs` finds its tabs by.
 *
 * @internal
 */
export const linkTabContext: TabContext = new WeakMap();

/**
 * The `mx-tab-panel` elements, which an `mx-tabs` finds its panels by.
 *
 * @internal
 */
export const panelContext: ChildContext<PanelValues> = new WeakMap();
