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
  /**
   * Observes the size of the tab's active indicator with `observer`, which
   * reports it in the next frame that draws the indicator.
   */
  observeIndicator: (observer: ResizeObserver) => void;
  /**
   * Moves the tab's indicator into its place from `from`, the box of the
   * indicator that a frame drew last. Without one, or without a width there,
   * the indicator is drawn in its place, and a motion that it has ends.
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

/** What the visitor can have seen of a container before its upgrade. */
export type PrerenderedBar = Readonly<{
  /** Where the visitor scrolled the bar, as its `scrollLeft`. */
  scrolled: number;
  /** The element in the bar that the markup has selected, if there is one. */
  selected: Element | undefined;
}>;

/**
 * Where the visitor scrolled the bar of each container whose items upgrade in
 * this task, as its `scrollLeft`.
 */
const keptPositions = new WeakMap<Element, number>();

/**
 * Keeps the place to which the visitor scrolled the bar that holds `item`, when
 * the item upgrades before its container. The item calls it before its own root
 * replaces the declarative one.
 *
 * This works around a bug of WebKit
 * (https://bugs.webkit.org/show_bug.cgi?id=328099). In a size container, WebKit
 * lays the bar out once without the upgraded items' boxes, which moves it to
 * its start. It does so when the page's style also changes in the task of the
 * upgrade. A pointer listener that is added in that task is such a change, and
 * each item's ripple adds some.
 *
 * The first item reads the position for all of them. An item outside a
 * scrollable declarative bar reads no layout.
 */
export function keepPrerenderedBar(item: HTMLElement): void {
  let slot = item.assignedSlot;

  // An element that composes the container can pass the item on.
  while (slot?.assignedSlot) {
    slot = slot.assignedSlot;
  }

  const bar = slot?.closest('.bar');

  if (!bar) {
    return;
  }

  const { host: container } = bar.getRootNode() as ShadowRoot;

  if (
    !container.matches('[layout="scrollable"]:not(:defined)') ||
    keptPositions.has(container)
  ) {
    return;
  }

  // The bar can be at its start by the time that the microtask runs.
  const { scrollLeft } = bar;
  keptPositions.set(container, scrollLeft);

  // A container that upgrades in this task takes the position before this runs,
  // and its bar is another one then. Until a later upgrade, the visitor can
  // scroll this bar on, so its own position counts again.
  queueMicrotask(() => {
    keptPositions.delete(container);

    // A write ends a scroll that is under way, even at the bar's own position.
    if (scrollLeft !== 0 && bar.scrollLeft !== scrollLeft) {
      bar.scrollTo({ left: scrollLeft, behavior: 'instant' });
    }
  });
}

/**
 * Reads the bar of the container's declarative root. The container calls it
 * before its own root replaces that one. Without a declarative root, it reads
 * no layout, and the bar isn't scrolled and has no selected element.
 */
export function readPrerenderedBar(host: HTMLElement): PrerenderedBar {
  const bar = host.shadowRoot?.querySelector('.bar');

  return {
    scrolled: keptPositions.get(host) ?? bar?.scrollLeft ?? 0,
    // The tabs can upgrade after the container, so their attribute is read.
    selected: bar
      ?.querySelector('slot')
      ?.assignedElements({ flatten: true })
      .find((element) => element.hasAttribute('selected')),
  };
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
