import '../../src/badge/badge.ts';
import '../../src/icon/icon.ts';
import '../../src/tabs/link-tab.ts';
import '../../src/tabs/link-tabs.ts';
import '../../src/tabs/tab-panel.ts';
import '../../src/tabs/tab.ts';
import '../../src/tabs/tabs.ts';
import { type ControlledElement, internals } from '@ydinjs/core/element.js';
import { expect, onTestFinished } from 'vitest';
import { commands } from 'vitest/browser';
import {
  capture,
  nextFrame,
  nextPaint,
  settleAnimations,
  slotChanged,
  srgb,
} from '../browser.ts';
import { focusFirst } from '../focus-indicator.ts';
import { type FrameWindow, openFrame } from '../support/frame-page.ts';
import { createWrapper } from '../wrapper.fixtures.ts';

export type TabsKind = 'tabs' | 'link-tabs';

export type TabsOptions = Readonly<{
  /** `mx-tabs` or `mx-link-tabs`. */
  kind?: TabsKind;
  /** The tabs' labels, one tab each. An empty label gives an icon only. */
  labels?: readonly string[];
  /** The index of the selected tab, if any. */
  selected?: number;
  /** The number of panels of an `mx-tabs`; one per tab by default. */
  panels?: number;
  variant?: 'secondary';
  layout?: 'scrollable';
  /** The container's inline size, in pixels. */
  width?: number;
  dir?: 'ltr' | 'rtl';
  /** The element that gets the container, the body by default. */
  parent?: Element;
  /** Gives each tab an `mx-icon` with this glyph. */
  icon?: string;
}>;

export type TabsFixture = Readonly<{
  tabs: HTMLElement;
  items: readonly HTMLElement[];
  panels: readonly HTMLElement[];
}>;

export const LABELS: readonly string[] = [
  'Flights',
  'Trips',
  'Explore',
  'More',
];

/** Labels whose tabs are together wider than a bar of 300px. */
export const LONG_LABELS: readonly string[] = [
  'First destination',
  'Second destination',
  'Third destination',
  'Fourth destination',
];

/** The modules that define each container and its tab. */
const MODULES = {
  tabs: [
    new URL('../../src/tabs/tabs.ts', import.meta.url).href,
    new URL('../../src/tabs/tab.ts', import.meta.url).href,
  ],
  'link-tabs': [
    new URL('../../src/tabs/link-tabs.ts', import.meta.url).href,
    new URL('../../src/tabs/link-tab.ts', import.meta.url).href,
  ],
} satisfies Record<TabsKind, readonly string[]>;

/** An `mx-tab` or an `mx-link-tab` with `label`, and an icon of `icon`. */
export function createTab(
  kind: TabsKind,
  label: string,
  icon?: string,
): HTMLElement {
  const item = document.createElement(
    kind === 'tabs' ? 'mx-tab' : 'mx-link-tab',
  );

  if (kind === 'link-tabs') {
    item.setAttribute('href', `#${label.toLowerCase() || 'icon'}`);
  }

  if (icon) {
    const glyph = document.createElement('mx-icon');
    glyph.slot = 'icon';
    glyph.textContent = icon;
    item.append(glyph);
  }

  item.append(label);

  return item;
}

/** An `mx-tab-panel` whose content names it. */
export function createPanel(text: string): HTMLElement {
  const panel = document.createElement('mx-tab-panel');
  panel.slot = 'panel';
  panel.textContent = text;
  return panel;
}

/** Gives a tab an `mx-badge`: a small one without text, a large one with it. */
export function addBadge(item: HTMLElement, text = ''): HTMLElement {
  const badge = document.createElement('mx-badge');
  badge.slot = 'badge';
  badge.textContent = text;
  item.append(badge);
  return badge;
}

/** A container with a tab per label and its panels, in the page. */
export async function createTabs({
  kind = 'tabs',
  labels = LABELS,
  selected,
  panels: panelCount = labels.length,
  variant,
  layout,
  width,
  dir,
  parent = document.body,
  icon,
}: TabsOptions = {}): Promise<TabsFixture> {
  const tabs = document.createElement(`mx-${kind}`);
  tabs.setAttribute('aria-label', 'Sections');

  if (variant) {
    tabs.setAttribute('variant', variant);
  }

  if (layout) {
    tabs.setAttribute('layout', layout);
  }

  if (width !== undefined) {
    tabs.style.inlineSize = `${width}px`;
  }

  if (dir) {
    tabs.dir = dir;
  }

  const items = labels.map((label) => createTab(kind, label, icon));

  if (selected !== undefined) {
    items[selected]!.toggleAttribute('selected', true);
  }

  const panels =
    kind === 'tabs'
      ? Array.from({ length: panelCount }, (_, index) =>
          createPanel(`Panel ${index + 1}`),
        )
      : [];

  tabs.append(...items, ...panels);
  parent.append(tabs);
  await slotChanged();
  await nextFrame();

  return { tabs, items, panels };
}

/** What {@link pressDivider} reads of a bar. */
export type DividerPresses = Readonly<{
  /** The clicks that the tab took from a press on the bar's last pixel. */
  onDivider: number;
  /** The clicks that the tab took from a press on the pixel below the bar. */
  belowBar: number;
  /** How far the bar can scroll in its block axis. */
  blockScroll: number;
}>;

/**
 * Presses at the inline center of the second tab of a new container, on the
 * last pixel of its bar and on the pixel below it.
 */
export async function pressDivider(
  options: TabsOptions,
): Promise<DividerPresses> {
  const { tabs, items } = await createTabs({
    ...options,
    selected: 0,
    width: 300,
  });
  let clicks = 0;
  items[1]!.addEventListener('click', (event) => {
    // A link tab would change the page's address.
    event.preventDefault();
    clicks += 1;
  });
  const bar = barOf(tabs);
  const { bottom } = bar.getBoundingClientRect();
  const { left, width } = implOf(items[1]!).getBoundingClientRect();
  const press = async (y: number) => {
    clicks = 0;
    await commands.pointerPress(left + width / 2, y);
    await commands.pointerRelease();
    await nextFrame();
    return clicks;
  };

  return {
    onDivider: await press(bottom - 0.5),
    belowBar: await press(bottom + 0.5),
    blockScroll: bar.scrollHeight - bar.clientHeight,
  };
}

/** Each variant and layout, whose tabs {@link pressDivider} presses. */
export const DIVIDER_OPTIONS: readonly TabsOptions[] = (
  [undefined, 'secondary'] as const
).flatMap((variant) =>
  ([undefined, 'scrollable'] as const).map((layout) => ({ variant, layout })),
);

/** Adds a page's style sheet for the row that calls it. */
export function addPageStyle(css: string): void {
  const sheet = document.createElement('style');
  sheet.textContent = css;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
}

/** The color of a pixel of `image`, without its alpha. */
export function colorAt(
  image: ImageData,
  x: number,
  y: number,
): readonly number[] {
  const index = (y * image.width + x) * 4;
  return [...image.data.slice(index, index + 3)];
}

/** The computed colors in which a page draws the two lines of a bar. */
export type LineColors = Readonly<{ divider: string; indicator: string }>;

/** What {@link readDividerAt} reads of a bar. */
type ZoomedDivider = Readonly<{
  /** The rows of pixels that the divider has at the bar's right end. */
  thickness: number;
  /** Whether the pixel above it is the indicator's, at the indicator's center. */
  isUnderIndicator: boolean;
}>;

/**
 * Draws a bar with a selected first tab under `zoom`, `offset` pixels of the
 * screen below a whole one, and reads the divider.
 */
async function readDividerAt(
  zoom: number,
  offset: number,
  layout: 'scrollable' | undefined,
  colors: LineColors,
): Promise<ZoomedDivider> {
  const box = document.createElement('div');
  box.style.cssText = 'padding: 20px; inline-size: 440px';
  document.body.append(box);
  const { tabs, items } = await createTabs({
    layout,
    width: 200,
    labels: LONG_LABELS,
    selected: 0,
    panels: 0,
    parent: box,
  });
  tabs.style.zoom = `${zoom}`;
  tabs.style.marginBlockStart = `${offset / zoom}px`;
  await nextFrame();
  const image = await capture(box);
  const origin = box.getBoundingClientRect();
  const bar = barOf(tabs).getBoundingClientRect();
  const indicator = indicatorOf(items[0]!).getBoundingClientRect();
  box.remove();
  const isDrawnIn = (color: string, x: number, y: number) => {
    const channels = srgb(color);

    return colorAt(image, Math.round(x - origin.left), y).every(
      (channel, index) => channel === channels[index],
    );
  };
  // The labels end higher than these rows, at every zoom that is read.
  const bottom = Math.round(bar.bottom - origin.top);
  const rows = [-3, -2, -1, 0, 1]
    .map((row) => bottom + row)
    .filter((y) => isDrawnIn(colors.divider, bar.right - 5, y));

  return {
    thickness: rows.length,
    isUnderIndicator:
      rows.length > 0 &&
      isDrawnIn(
        colors.indicator,
        (indicator.left + indicator.right) / 2,
        rows[0]! - 1,
      ),
  };
}

/**
 * Expects the divider right below the indicator at ten positions of the bar,
 * 0.1px of the screen apart. Under a `zoom` below 1 it is one pixel thick, and
 * otherwise one or two, as the position rounds it.
 */
export async function expectDividerAtEveryPosition(
  zoom: number,
  layout: 'scrollable' | undefined,
  colors: LineColors,
): Promise<void> {
  const readings: ZoomedDivider[] = [];

  for (let step = 0; step < 10; step++) {
    // oxlint-disable-next-line no-await-in-loop -- one bar at a time is in the page
    readings.push(await readDividerAt(zoom, step / 10, layout, colors));
  }

  expect(readings).toEqual(
    readings.map(() => ({
      thickness: zoom < 1 ? 1 : expect.toBeOneOf([1, 2]),
      isUnderIndicator: true,
    })),
  );
}

/** What {@link createSlottedBars} returns. */
export type SlottedBars = Readonly<{
  /** The container of the wrapper's default slot, and its tabs. */
  first: HTMLElement;
  items: readonly HTMLElement[];
  /** What has the wrapper's slot `other`, and its tabs. */
  second: HTMLElement;
  others: readonly HTMLElement[];
}>;

/**
 * A page's own element with two containers in its shadow tree, each with a slot
 * of the element, so a tab's `slot` attribute says which one has it. The first
 * tab of each is selected, and a frame has drawn it. With `isSecondPlain`, a
 * `<div>` has the slot `other` in place of a container. With `isLastApart`, the
 * last tab of the first container has a slot of its own there, which
 * {@link SLOT_MOVES} take to the second.
 */
export async function createSlottedBars({
  kind = 'tabs',
  labels = LABELS,
  others: otherLabels = [],
  layout,
  width = 800,
  isSecondPlain = false,
  isLastApart = false,
}: Pick<TabsOptions, 'kind' | 'labels' | 'layout' | 'width'> &
  Readonly<{
    others?: readonly string[];
    isSecondPlain?: boolean;
    isLastApart?: boolean;
  }> = {}): Promise<SlottedBars> {
  const container = (tag: string, slot: string) =>
    `<${tag} ${layout ? `layout="${layout}"` : ''} style="inline-size: ${width}px">${slot}</${tag}>`;
  const { wrapper, root } = createWrapper(
    container(`mx-${kind}`, '<slot></slot><slot name="apart"></slot>') +
      container(
        isSecondPlain ? 'div' : `mx-${kind}`,
        '<slot name="other"></slot><slot name="unused"></slot>',
      ),
  );
  const items = labels.map((label) => createTab(kind, label));

  if (isLastApart) {
    items.at(-1)!.slot = 'apart';
  }

  const others = otherLabels.map((label) => {
    const item = createTab(kind, label);
    item.slot = 'other';
    return item;
  });
  const drawn = [items, others].flatMap((tabs) => tabs.slice(0, 1));

  for (const item of drawn) {
    item.toggleAttribute('selected', true);
  }

  wrapper.append(...others, ...items);
  await Promise.all(drawn.map((item) => indicatorDrawn(item)));
  const [first, second] = root.querySelectorAll<HTMLElement>(':host > *');

  return { first: first!, items, second: second!, others };
}

/**
 * The ways in which a page's own element moves the slot `apart` of
 * {@link createSlottedBars} to the second container. The tab in it keeps its
 * `slot`.
 */
export const SLOT_MOVES: ReadonlyArray<
  readonly [name: string, move: (bars: SlottedBars) => void]
> = [
  [
    'the page moves the <slot> element that passes the tab on',
    ({ first, second }) => {
      second.append(first.querySelector('slot[name="apart"]')!);
    },
  ],
  [
    'the page renames the slots that pass the tab on',
    ({ first, second }) => {
      first.querySelector<HTMLSlotElement>('slot[name="apart"]')!.name = 'left';
      second.querySelector<HTMLSlotElement>('slot[name="unused"]')!.name =
        'apart';
    },
  ],
];

/** What {@link openPrerenderedTabs} returns. */
export type PrerenderedTabs = Omit<TabsFixture, 'panels'> &
  Readonly<{
    /** Defines the container and its tabs, which upgrades them in this task. */
    upgrade: () => void;
  }>;

/**
 * A container without panels in a page of its own, with the declarative roots
 * of a prerendered page and not upgraded yet. The roots have no style sheets.
 */
export async function openPrerenderedTabs({
  kind = 'tabs',
  ...options
}: TabsOptions): Promise<PrerenderedTabs> {
  const { tabs, items } = await createTabs({ kind, ...options, panels: 0 });
  const box = document.createElement('div');
  tabs.replaceWith(box);
  box.append(tabs);
  const markup = box.getHTML({
    shadowRoots: [tabs, ...items].map((element) => element.shadowRoot!),
  });
  box.remove();
  const { frame } = await openFrame({
    markup,
    modules: MODULES[kind],
    isHeld: true,
  });
  await nextPaint();
  const page = frame.contentDocument!;

  return {
    tabs: page.querySelector<HTMLElement>(tabs.localName)!,
    items: [...page.querySelectorAll<HTMLElement>(items[0]!.localName)],
    upgrade: () => {
      // The frame's window has what its module script adds to it.
      (frame.contentWindow as FrameWindow).release();
    },
  };
}

/** A task that isn't a frame's callback, so the next frame is a new one. */
export async function nextTask(): Promise<void> {
  await new Promise((resolve) => {
    setTimeout(resolve);
  });
}

/**
 * Resolves in the first frame that draws the indicator of `item`, from the call
 * on, before that frame is drawn and after the container's observers have run.
 * WebKit can draw a tab that joined without its sheet in its first frame, and
 * so without an indicator, and a row that reads this frame doesn't depend on it.
 * WebKit can then draw no other frame until something asks for one (#1234), so
 * the call asks for each frame until the indicator is there.
 */
export async function indicatorLaidOut(item: HTMLElement): Promise<void> {
  // The container observes an item that has just joined once it has read its
  // slot, and Firefox and WebKit run the observers in the order in which each
  // began to observe, not in that of their creation.
  await slotChanged();
  await new Promise<void>((resolve) => {
    let frame = 0;
    const askForFrame = () => {
      frame = requestAnimationFrame(askForFrame);
    };
    const observer = new ResizeObserver(([entry]) => {
      if (entry!.contentRect.width > 0) {
        observer.disconnect();
        cancelAnimationFrame(frame);
        resolve();
      }
    });
    observer.observe(indicatorOf(item));
    askForFrame();
  });
}

/** Resolves in the frame after the one of {@link indicatorLaidOut}. */
export async function indicatorDrawn(item: HTMLElement): Promise<void> {
  await indicatorLaidOut(item);
  await nextFrame();
}

/** A tab's native element: its button or its anchor. */
export function implOf(item: HTMLElement): HTMLElement {
  return item.shadowRoot!.querySelector<HTMLElement>('.host')!;
}

/** A tab's active indicator. */
export function indicatorOf(item: HTMLElement): HTMLElement {
  return item.shadowRoot!.querySelector<HTMLElement>('.indicator')!;
}

/** A container's part `bar`. */
export function barOf(tabs: HTMLElement): HTMLElement {
  return tabs.shadowRoot!.querySelector<HTMLElement>('[part="bar"]')!;
}

/**
 * How much of `item` its container's bar cuts off, in whole pixels, at the left
 * and at the right. Chromium and WebKit end a scroll at a whole pixel, so the
 * last item can lose a fraction of one.
 */
export function cutOf(
  tabs: HTMLElement,
  item: HTMLElement,
): readonly [left: number, right: number] {
  const view = barOf(tabs).getBoundingClientRect();
  const { left, right } = implOf(item).getBoundingClientRect();

  return [
    Math.floor(Math.max(0, view.left - left)),
    Math.floor(Math.max(0, right - view.right)),
  ];
}

/** Selects `item` and deselects every other tab of its container, as a page. */
export function select(items: readonly HTMLElement[], item: HTMLElement): void {
  for (const each of items) {
    each.toggleAttribute('selected', each === item);
  }
}

/** Whether a panel is rendered. */
export function isRendered(panel: HTMLElement): boolean {
  return panel.getClientRects().length > 0;
}

/** An element's internals, which a row reads its role and relations from. */
export function internalsOf(element: HTMLElement): ElementInternals {
  return internals(element as ControlledElement);
}

type TreeNode = Readonly<{
  role: string;
  name: string;
  properties: Readonly<Record<string, unknown>>;
  children: readonly TreeNode[];
}>;

/**
 * The children of a node of Chromium's tree, with each unnamed `generic` node
 * replaced by its own children: a tab's host, which is `display: contents`,
 * and the boxes inside a tab, which have no role.
 */
export function meaningfulChildren(node: TreeNode): readonly TreeNode[] {
  return node.children.flatMap((child) =>
    child.role === 'generic' && child.name === ''
      ? meaningfulChildren(child)
      : [child],
  );
}

/** The first node of `role` below `node`, depth first. */
export function findRole(node: TreeNode, role: string): TreeNode | undefined {
  for (const child of node.children) {
    const found = child.role === role ? child : findRole(child, role);

    if (found) {
      return found;
    }
  }

  return undefined;
}

/** What {@link readFocusedIndicator} reads of a focused, selected tab. */
export type FocusedIndicator = Readonly<{
  /** Per row of the indicator's pixels, at its inline centre: its colour. */
  indicator: readonly boolean[];
  /** At the ring's inline-start edge, halfway down: not the container's. */
  ring: boolean;
  /**
   * On the tab's bottom row, halfway between the ring's inline-start edge and
   * the indicator's start: the ring's colour. `null` where the indicator
   * spans the tab.
   */
  ringBeside: boolean | null;
}>;

/** Whether two colours are within 2 per channel. */
function near(
  painted: readonly number[],
  expected: readonly number[],
): boolean {
  return expected
    .slice(0, 3)
    .every((channel, index) => Math.abs(painted[index]! - channel) <= 2);
}

/**
 * Focuses the selected first tab of `fixture` with Tab, settles it, and reads
 * the pixels that `capture()` takes of its native element where its focus
 * indicator and its active indicator overlap (`repo:RD-160` 531-Q2), in
 * left-to-right text.
 */
export async function readFocusedIndicator({
  tabs,
  items,
}: TabsFixture): Promise<FocusedIndicator> {
  const [item] = items;
  await focusFirst(tabs);
  await settleAnimations(item!);
  const impl = implOf(item!);
  const indicator = indicatorOf(item!);
  const box = impl.getBoundingClientRect();
  const indicatorBox = indicator.getBoundingClientRect();
  const image = await capture(impl);
  const pixel = (x: number, y: number) => {
    const index = (Math.floor(y) * image.width + Math.floor(x)) * 4;
    return [...image.data.subarray(index, index + 3)];
  };
  const indicatorColor = srgb(getComputedStyle(indicator).backgroundColor);
  const centre = indicatorBox.left + indicatorBox.width / 2 - box.left;
  const rows = Array.from(
    { length: Math.round(indicatorBox.height) },
    (_, row) => Math.round(indicatorBox.top - box.top) + row,
  );
  const ring = pixel(1, box.height / 2);
  const start = indicatorBox.left - box.left;

  return {
    indicator: rows.map((y) => near(pixel(centre, y), indicatorColor)),
    ring: !near(ring, srgb(getComputedStyle(barOf(tabs)).backgroundColor)),
    ringBeside:
      start >= 2 ? near(pixel(start / 2, box.height - 1), ring) : null,
  };
}
