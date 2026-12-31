import { expect } from 'vitest';
import '../../src/carousel/carousel-button-item.ts';
import '../../src/carousel/carousel-item.ts';
import '../../src/carousel/carousel-link-item.ts';
import type { CarouselLayout } from '../../src/carousel/carousel.ts';
import type Carousel from '../../src/carousel/carousel.ts';
import '../../src/carousel/carousel.ts';
import { nextFrame } from '../browser.ts';

/** The space between the carousel's edge and its first item. */
const PADDING = 16;

export type ItemTag =
  | 'mx-carousel-item'
  | 'mx-carousel-button-item'
  | 'mx-carousel-link-item';

export type CarouselOptions = Readonly<{
  layout?: CarouselLayout;
  /** The number of button items, without `tags`. */
  count?: number;
  /** The items' elements, one item each. */
  tags?: readonly ItemTag[];
  /** The carousel's inline size, in pixels. */
  width?: number;
  height?: number;
  largeMaxWidth?: number;
  dir?: 'ltr' | 'rtl';
  /** The CSS `zoom` of an element around the carousel. */
  zoom?: number;
}>;

export type CarouselFixture = Readonly<{
  carousel: Carousel;
  items: readonly HTMLElement[];
}>;

/** A box's inline start, from the inline start of the room, and its width. */
export type DrawnPlace = Readonly<{ start: number; width: number }>;

/** An item with a visual that has a color of its own, and a label. */
export function createItem(
  tag: ItemTag = 'mx-carousel-button-item',
  name = 'Place',
): HTMLElement {
  const item = document.createElement(tag);
  const visual = document.createElement('div');
  visual.style.cssText = 'block-size: 100%; background: rgb(200 220 255);';
  const label = document.createElement('span');
  label.slot = 'label';
  label.textContent = name;
  item.append(visual, label);

  if (tag === 'mx-carousel-link-item') {
    item.setAttribute('href', '#place');
  }

  return item;
}

/** A carousel in the page, after its first arrangement. */
export async function createCarousel({
  layout,
  count = 10,
  tags = Array.from({ length: count }, () => 'mx-carousel-button-item'),
  width = 412,
  height = 200,
  largeMaxWidth,
  dir,
  zoom,
}: CarouselOptions = {}): Promise<CarouselFixture> {
  const carousel = document.createElement('mx-carousel');
  carousel.setAttribute('aria-label', 'Places');
  carousel.style.cssText = `inline-size: ${width}px; block-size: ${height}px;`;

  if (layout) {
    carousel.setAttribute('layout', layout);
  }

  if (largeMaxWidth !== undefined) {
    carousel.setAttribute('largemaxwidth', String(largeMaxWidth));
  }

  if (dir) {
    carousel.dir = dir;
  }

  const items = tags.map((tag, index) => createItem(tag, `Place ${index + 1}`));
  carousel.append(...items);

  if (zoom === undefined) {
    document.body.append(carousel);
  } else {
    const frame = document.createElement('div');
    frame.style.zoom = String(zoom);
    frame.append(carousel);
    document.body.append(frame);
  }

  await arranged();

  return { carousel, items };
}

/**
 * Resolves after the carousel has read a change of its size or of its items,
 * and the browser has drawn the arrangement.
 */
export async function arranged(): Promise<void> {
  await nextFrame();
  await nextFrame();
}

/** The item's visible box, which is the native element of an interactive one. */
export function boxOf(item: Element): HTMLElement {
  return item.shadowRoot!.querySelector<HTMLElement>('.host')!;
}

/** The box around the visible one, which the carousel places. */
export function placeBoxOf(item: Element): HTMLElement {
  return item.shadowRoot!.querySelector<HTMLElement>('.place')!;
}

export function slotOf(carousel: Element): HTMLSlotElement {
  return carousel.shadowRoot!.querySelector('slot')!;
}

function isRtl(carousel: Element): boolean {
  return getComputedStyle(carousel).direction === 'rtl';
}

/** Where the item's box is drawn, in the carousel's room. */
export function drawnPlaceOf(item: Element): DrawnPlace {
  const carousel = item.closest('mx-carousel')!;
  const outer = carousel.getBoundingClientRect();
  const { left, right, width } = boxOf(item).getBoundingClientRect();

  return {
    start:
      (isRtl(carousel) ? outer.right - right : left - outer.left) - PADDING,
    width,
  };
}

/**
 * The boxes that the carousel shows, in the order of the items: each item's
 * index, and its place in the room.
 */
export function shownOf(
  carousel: Element,
): ReadonlyArray<readonly [index: number, start: number, width: number]> {
  const room = carousel.getBoundingClientRect().width - 2 * PADDING;

  return [...carousel.children].flatMap((item, index) => {
    if ((item as HTMLElement).hidden) {
      return [];
    }

    const { start, width } = drawnPlaceOf(item);

    return start + width > 0.5 && start < room - 0.5
      ? [[index, start, width] as const]
      : [];
  });
}

/** The gaps between the boxes that the carousel shows. */
export function gapsOf(carousel: Element): readonly number[] {
  const shown = shownOf(carousel);

  return shown
    .slice(1)
    .map(([, start], index) => start - shown[index]![1] - shown[index]![2]);
}

/** Matches a number of pixels to a twentieth of one. */
export function near(value: number): number {
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- an asymmetric matcher in a number's place
  return expect.closeTo(value, 1) as number;
}

/** What {@link shownOf} gives for places that a row has as whole pixels. */
export function placesNear(
  first: number,
  ...places: ReadonlyArray<readonly [start: number, width: number]>
): ReadonlyArray<readonly [number, number, number]> {
  return places.map(([start, width], offset) => [
    first + offset,
    near(start),
    near(width),
  ]);
}

/** Scrolls to a distance from the inline start at once, and draws it. */
export async function scrollInline(
  carousel: Element,
  position: number,
): Promise<void> {
  carousel.scrollTo({
    left: isRtl(carousel) ? -position : position,
    behavior: 'instant',
  });
  await arranged();
}

/** Resolves when the scroll position has been the same for twenty frames. */
export async function scrollRested(carousel: Element): Promise<void> {
  let position = carousel.scrollLeft;

  for (let still = 0; still < 20; still++) {
    // oxlint-disable-next-line no-await-in-loop -- one frame after another
    await nextFrame();

    if (carousel.scrollLeft !== position) {
      position = carousel.scrollLeft;
      still = 0;
    }
  }
}

/** The springs of the slot, which move a rearrangement. */
export function springsOf(carousel: Element): readonly Animation[] {
  return slotOf(carousel).getAnimations();
}

/** Holds the rearrangement's springs at a time, in milliseconds. */
export async function holdAt(carousel: Element, ms: number): Promise<void> {
  for (const spring of springsOf(carousel)) {
    spring.pause();
    spring.currentTime = ms;
  }

  await nextFrame();
}

/** Ends the rearrangement, and lets the carousel draw the places at rest. */
export async function finishMotion(carousel: Element): Promise<void> {
  for (const spring of springsOf(carousel)) {
    spring.finish();
  }

  await arranged();
}
