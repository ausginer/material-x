/**
 * `repo:RD-222` properties 2 to 8, 13 and 14: where the carousel draws its
 * items at each scroll position, by the rows C1 to C5, C8, C11 to C13, C21, C22,
 * C24, C33, C34 and C41 of `.plan/carousel-1/carousel-plan.md`.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { server, userEvent } from 'vitest/browser';
import type { CarouselLayout } from '../../src/carousel/carousel.ts';
import { nextFrame, setReducedMotion } from '../browser.ts';
import {
  arranged,
  boxOf,
  createCarousel,
  createItem,
  drawnPlaceOf,
  finishMotion,
  gapsOf,
  near,
  placeBoxOf,
  placesNear,
  scrollInline,
  shownOf,
} from './carousel.fixtures.ts';

type Stop = Readonly<{
  stop: number;
  /** The index of the first item shown. */
  first: number;
  places: ReadonlyArray<readonly [start: number, width: number]>;
}>;

type LayoutCase = Readonly<{
  layout: CarouselLayout;
  width: number;
  /** The scroll distance from one stop to the next. */
  pitch: number;
  stops: readonly Stop[];
}>;

function reduceMotion(): void {
  beforeEach(async () => {
    await setReducedMotion(true);
  });

  afterEach(async () => {
    await setReducedMotion(false);
  });
}

/** Ten items in each arranged layout, in a room 32px narrower than the width. */
const LAYOUTS: readonly LayoutCase[] = [
  {
    layout: 'multi-browse',
    width: 412,
    pitch: 194,
    stops: [
      {
        stop: 0,
        first: 0,
        places: [
          [0, 186],
          [194, 122],
          [324, 56],
        ],
      },
      {
        stop: 4,
        first: 4,
        places: [
          [0, 186],
          [194, 122],
          [324, 56],
        ],
      },
      {
        stop: 8,
        first: 7,
        places: [
          [0, 56],
          [64, 186],
          [258, 122],
        ],
      },
      {
        stop: 9,
        first: 7,
        places: [
          [0, 56],
          [64, 122],
          [194, 186],
        ],
      },
    ],
  },
  {
    layout: 'multi-browse',
    width: 600,
    pitch: 192,
    stops: [
      {
        stop: 0,
        first: 0,
        places: [
          [0, 184],
          [192, 184],
          [384, 120],
          [512, 56],
        ],
      },
      {
        stop: 4,
        first: 4,
        places: [
          [0, 184],
          [192, 184],
          [384, 120],
          [512, 56],
        ],
      },
      {
        stop: 7,
        first: 6,
        places: [
          [0, 56],
          [64, 184],
          [256, 184],
          [448, 120],
        ],
      },
      {
        stop: 8,
        first: 6,
        places: [
          [0, 56],
          [64, 120],
          [192, 184],
          [384, 184],
        ],
      },
    ],
  },
  {
    layout: 'hero',
    width: 412,
    pitch: 324,
    stops: [
      {
        stop: 0,
        first: 0,
        places: [
          [0, 316],
          [324, 56],
        ],
      },
      {
        stop: 8,
        first: 8,
        places: [
          [0, 316],
          [324, 56],
        ],
      },
      {
        stop: 9,
        first: 8,
        places: [
          [0, 56],
          [64, 316],
        ],
      },
    ],
  },
  {
    layout: 'hero',
    width: 1000,
    pitch: 456,
    stops: [
      {
        stop: 0,
        first: 0,
        places: [
          [0, 448],
          [456, 448],
          [912, 56],
        ],
      },
      {
        stop: 8,
        first: 7,
        places: [
          [0, 56],
          [64, 448],
          [520, 448],
        ],
      },
    ],
  },
  {
    layout: 'center-aligned-hero',
    width: 412,
    pitch: 260,
    stops: [
      {
        stop: 0,
        first: 0,
        places: [
          [0, 252],
          [260, 56],
          [324, 56],
        ],
      },
      {
        stop: 1,
        first: 0,
        places: [
          [0, 56],
          [64, 252],
          [324, 56],
        ],
      },
      {
        stop: 4,
        first: 3,
        places: [
          [0, 56],
          [64, 252],
          [324, 56],
        ],
      },
      {
        stop: 9,
        first: 7,
        places: [
          [0, 56],
          [64, 56],
          [128, 252],
        ],
      },
    ],
  },
  {
    layout: 'center-aligned-hero',
    width: 1000,
    pitch: 424,
    stops: [
      {
        stop: 0,
        first: 0,
        places: [
          [0, 416],
          [424, 416],
          [848, 56],
          [912, 56],
        ],
      },
      {
        stop: 4,
        first: 3,
        places: [
          [0, 56],
          [64, 416],
          [488, 416],
          [912, 56],
        ],
      },
      {
        stop: 8,
        first: 6,
        places: [
          [0, 56],
          [64, 56],
          [128, 416],
          [552, 416],
        ],
      },
    ],
  },
];

describe.each(LAYOUTS)('$layout, $width px wide', (testCase) => {
  const { layout, width, pitch, stops } = testCase;

  describe.each(['ltr', 'rtl'] as const)('%s', (dir) => {
    it.each(stops)(
      'should draw the items at stop $stop (C1)',
      async ({ stop, first, places }) => {
        const { carousel } = await createCarousel({ layout, width, dir });
        await scrollInline(carousel, stop * pitch);

        expect(shownOf(carousel)).toEqual(placesNear(first, ...places));
      },
    );
  });

  it('should move and widen the items linearly between two stops, 8px apart (C2)', async () => {
    const { carousel, items } = await createCarousel({ layout, width });
    carousel.style.scrollSnapType = 'none';
    await scrollInline(carousel, 2 * pitch);
    const before = items.map(drawnPlaceOf);
    await scrollInline(carousel, 3 * pitch);
    const after = items.map(drawnPlaceOf);

    for (const share of [0.25, 0.5, 0.75]) {
      // oxlint-disable-next-line no-await-in-loop -- one position after another
      await scrollInline(carousel, (2 + share) * pitch);
      const present = carousel.scrollLeft / pitch - 2;
      const mix = (from: number, to: number) => from + (to - from) * present;

      expect(present).toBeCloseTo(share, 2);
      // The items that a stop or the way to it shows.
      expect(items.slice(1, 7).map(drawnPlaceOf)).toEqual(
        before.slice(1, 7).map(({ start, width: size }, index) => ({
          start: near(mix(start, after[index + 1]!.start)),
          width: near(mix(size, after[index + 1]!.width)),
        })),
      );
      expect(gapsOf(carousel)).toEqual(gapsOf(carousel).map(() => near(8)));
    }
  });
});

describe('few items (C3)', () => {
  it('should make two items equally wide in multi-browse', async () => {
    const { carousel } = await createCarousel({ count: 2 });

    expect(shownOf(carousel)).toEqual(placesNear(0, [0, 186], [194, 186]));
  });

  it('should show two items as a large and a small one in hero', async () => {
    const { carousel } = await createCarousel({ layout: 'hero', count: 2 });

    expect(shownOf(carousel)).toEqual(placesNear(0, [0, 316], [324, 56]));
  });

  it('should show three items as a large, a medium and a small one', async () => {
    const { carousel } = await createCarousel({ count: 3 });

    expect(shownOf(carousel)).toEqual(
      placesNear(0, [0, 186], [194, 122], [324, 56]),
    );
  });

  it('should arrange an item that is added', async () => {
    const { carousel, items } = await createCarousel({ count: 2 });
    items[0]!.after(createItem());
    await arranged();
    await finishMotion(carousel);

    expect(shownOf(carousel)).toEqual(
      placesNear(0, [0, 186], [194, 122], [324, 56]),
    );
  });

  it('should arrange the others when an item is removed', async () => {
    const { carousel, items } = await createCarousel({ count: 3 });
    items[1]!.remove();
    await arranged();
    await finishMotion(carousel);

    expect(shownOf(carousel)).toEqual(placesNear(0, [0, 186], [194, 186]));
  });

  it('should arrange the others when an item is hidden, and it again when it is shown', async () => {
    const { carousel, items } = await createCarousel({ count: 3 });
    items[1]!.hidden = true;
    await arranged();
    await finishMotion(carousel);
    const hidden = shownOf(carousel);
    items[1]!.hidden = false;
    await arranged();
    await finishMotion(carousel);

    expect([hidden, shownOf(carousel)]).toEqual([
      [
        [0, near(0), near(186)],
        [2, near(194), near(186)],
      ],
      placesNear(0, [0, 186], [194, 122], [324, 56]),
    ]);
  });
});

describe('the scroll position', () => {
  it('should start with the first item large (C4)', async () => {
    const { carousel } = await createCarousel();

    expect([carousel.scrollLeft, shownOf(carousel)[0]]).toEqual([
      0,
      [0, near(0), near(186)],
    ]);
  });

  // In hero, the old position would be nearer to another item.
  it.each([
    ['multi-browse', 194, 192],
    ['hero', 324, 512],
  ] as const)(
    'should keep the first large item of %s when the carousel gets another width (C5)',
    async (layout, pitch, newPitch) => {
      const { carousel } = await createCarousel({ layout });
      await scrollInline(carousel, 4 * pitch);
      carousel.style.inlineSize = '600px';
      await arranged();
      await finishMotion(carousel);

      expect([carousel.scrollLeft, shownOf(carousel)[0]]).toEqual([
        near(4 * newPitch),
        [4, near(0), near(newPitch - 8)],
      ]);
    },
  );

  it('should keep it in the first frame of a width that keeps the numbers (C5)', async () => {
    const { carousel } = await createCarousel();
    await scrollInline(carousel, 4 * 194);
    await nextFrame();
    carousel.style.inlineSize = '420px';
    // A task after the frame reads what the frame has drawn.
    await new Promise<void>((resolve) => {
      const { port1, port2 } = new MessageChannel();
      port1.addEventListener('message', () => resolve(), { once: true });
      port1.start();
      port2.postMessage(null);
    });

    expect(shownOf(carousel)).toEqual(
      placesNear(4, [0, 192], [200, 124], [332, 56]),
    );
  });

  it.each(LAYOUTS.filter(({ width }) => width === 412))(
    'should leave the boxes still when $layout scrolls and their animations are held (C11)',
    async ({ layout, pitch }) => {
      const { carousel, items } = await createCarousel({ layout });
      carousel.style.scrollSnapType = 'none';
      await scrollInline(carousel, 2 * pitch);

      for (const item of items) {
        for (const animation of placeBoxOf(item).getAnimations()) {
          animation.pause();
        }
      }

      await arranged();
      const before = items.map(drawnPlaceOf);
      await scrollInline(carousel, 2.5 * pitch);

      expect([carousel.scrollLeft, items.map(drawnPlaceOf)]).toEqual([
        near(2.5 * pitch),
        before.map(({ start, width }) => ({
          start: near(start),
          width: near(width),
        })),
      ]);
    },
  );

  it.each([
    [0, 7],
    [9, 2],
  ])(
    'should bring an item into view by scrollIntoView(), from stop %i to item %i (C12)',
    async (stop, index) => {
      const { carousel, items } = await createCarousel();
      await scrollInline(carousel, stop * 194);
      items[index]!.scrollIntoView({
        behavior: 'instant',
        block: 'nearest',
        inline: 'start',
      });
      await arranged();

      expect(shownOf(carousel)[0]).toEqual([index, near(0), near(186)]);
    },
  );

  it.each([
    [0, 7],
    [9, 2],
  ])(
    'should bring an item into view by focus(), from stop %i to item %i (C12)',
    async (stop, index) => {
      const { carousel, items } = await createCarousel();
      await scrollInline(carousel, stop * 194);
      // After a press, focus isn't visible, and the carousel leaves the scroll
      // to the browser.
      const [shown] = shownOf(carousel);
      await userEvent.click(boxOf(items[shown![0]]!));
      items[index]!.focus();
      expect(boxOf(items[index]!).matches(':focus-visible')).toBe(false);

      await expect
        .poll(() => {
          const { start, width } = drawnPlaceOf(items[index]!);
          return start > -0.5 && start + width < 380.5;
        })
        .toBe(true);
    },
  );
});

describe('largemaxwidth (C13)', () => {
  it('should follow the attribute when it is set, changed and removed', async () => {
    const { carousel } = await createCarousel();
    const widths: number[] = [];

    for (const value of ['120', '80', null]) {
      if (value === null) {
        carousel.removeAttribute('largemaxwidth');
      } else {
        carousel.setAttribute('largemaxwidth', value);
      }

      // oxlint-disable-next-line no-await-in-loop -- one change after another
      await finishMotion(carousel);
      widths.push(shownOf(carousel)[0]![2]);
    }

    expect(widths).toEqual([near(108), near(75), near(186)]);
  });

  it('should follow the property when it is set, changed and removed', async () => {
    const { carousel } = await createCarousel();
    const widths: number[] = [];

    for (const value of [120, 80, null]) {
      carousel.largemaxwidth = value;
      // oxlint-disable-next-line no-await-in-loop -- one change after another
      await finishMotion(carousel);
      widths.push(shownOf(carousel)[0]![2]);
    }

    expect(widths).toEqual([near(108), near(75), near(186)]);
  });

  it('should apply when the carousel is created with it', async () => {
    const { carousel } = await createCarousel({ largeMaxWidth: 120 });

    expect(shownOf(carousel)).toEqual(
      placesNear(0, [0, 108], [116, 108], [232, 84], [324, 56]),
    );
  });
});

describe('a small largemaxwidth (C41)', () => {
  it.each([
    { layout: 'multi-browse', smallerCount: 2 },
    { layout: 'hero', smallerCount: 1 },
    { layout: 'center-aligned-hero', smallerCount: 2 },
  ] as const)(
    'should keep the large items of $layout the widest, with their labels, and never show fewer in a wider carousel',
    async ({ layout, smallerCount }) => {
      const { carousel, items } = await createCarousel({
        layout,
        width: 400,
        largeMaxWidth: 70,
      });
      const faults: string[] = [];
      let lastCount = 0;

      for (let width = 400; width <= 440; width++) {
        carousel.style.inlineSize = `${width}px`;
        // oxlint-disable-next-line no-await-in-loop -- one width after another
        await arranged();
        // oxlint-disable-next-line no-await-in-loop -- as above
        await finishMotion(carousel);
        // At the first stop the large items come first.
        const widths = shownOf(carousel).map(([, , size]) => size);
        const largeCount = widths.length - smallerCount;
        const labels = items
          .slice(0, largeCount)
          .map((item) =>
            Number(
              getComputedStyle(item.shadowRoot!.querySelector('.label')!)
                .opacity,
            ),
          );

        if (
          largeCount < Math.max(lastCount, 1) ||
          Math.min(...widths.slice(0, largeCount)) <=
            Math.max(...widths.slice(largeCount)) ||
          labels.some((opacity) => opacity < 1)
        ) {
          faults.push(
            `${width}px: ${largeCount} large, after ${lastCount}, of ${widths.map((size) => size.toFixed(1)).join(' ')}, labels ${labels.join(' ')}`,
          );
        }

        lastCount = largeCount;
      }

      expect(faults).toEqual([]);
    },
  );
});

describe('snapping (C21)', () => {
  it.each(['multi-browse', 'hero', 'center-aligned-hero'] as const)(
    'should rest at a stop in %s',
    async (layout) => {
      const { pitch } = LAYOUTS.find((each) => each.layout === layout)!;
      const { carousel } = await createCarousel({ layout });
      await scrollInline(carousel, 2 * pitch + pitch / 4);

      expect(carousel.scrollLeft).toBeCloseTo(2 * pitch, 0);
    },
  );

  it('should rest at an item in full-screen', async () => {
    const { carousel } = await createCarousel({ layout: 'full-screen' });
    carousel.scrollTo({ top: 2 * 216 + 50, behavior: 'instant' });
    await arranged();

    expect(carousel.scrollTop).toBeCloseTo(2 * 216, 0);
  });

  it('should stay where it is in uncontained, until the page snaps it', async () => {
    const { carousel } = await createCarousel({ layout: 'uncontained' });
    await scrollInline(carousel, 250);
    const free = carousel.scrollLeft;
    carousel.style.scrollSnapType = 'inline mandatory';
    await scrollInline(carousel, 250);

    // The items are 200px less the block paddings wide, 8px apart.
    expect([free, carousel.scrollLeft]).toEqual([near(250), near(192)]);
  });

  it('should stay between two stops when the page turns the snapping off', async () => {
    const { carousel } = await createCarousel();
    carousel.style.scrollSnapType = 'none';
    await scrollInline(carousel, 50);

    expect(carousel.scrollLeft).toBeCloseTo(50, 0);
  });
});

// No driver makes a flick. `scrollBy()` has a direction as a flick has, and the
// engines stop it at the same item.
describe('a scroll by three items (C33)', () => {
  it.each([
    ['multi-browse', 3],
    ['hero', 1],
    ['center-aligned-hero', 1],
  ] as const)('should rest in %s after %i of them', async (layout, moved) => {
    const { pitch } = LAYOUTS.find((each) => each.layout === layout)!;
    const { carousel } = await createCarousel({ layout });
    carousel.scrollBy({ left: 3 * pitch, behavior: 'instant' });
    await arranged();

    expect(carousel.scrollLeft).toBeCloseTo(moved * pitch, 0);
  });

  it('should rest in full-screen after one of them', async () => {
    const { carousel } = await createCarousel({ layout: 'full-screen' });
    carousel.scrollBy({ top: 3 * 216, behavior: 'instant' });
    await arranged();

    expect(carousel.scrollTop).toBeCloseTo(216, 0);
  });
});

describe('a scroll at the carousel’s end (C34)', () => {
  // In Firefox, Playwright's wheel passes the end of any scroller to the one
  // around it (`repo:RD-12` property 5). The next row holds the mechanism in
  // every engine.
  it.skipIf(server.browser === 'firefox').each([
    ['multi-browse', { x: 300 }],
    ['full-screen', { y: 300 }],
  ] as const)(
    'should leave the scroller around %s where it is',
    async (layout, delta) => {
      const { carousel } = await createCarousel({ layout });
      const scroller = document.createElement('div');
      scroller.style.cssText =
        'inline-size: 500px; block-size: 300px; overflow: auto;';
      const content = document.createElement('div');
      content.style.cssText = 'inline-size: 2000px; block-size: 2000px;';
      carousel.before(scroller);
      scroller.append(content);
      content.append(carousel);
      await arranged();
      carousel.scrollTo({ left: 10_000, top: 10_000, behavior: 'instant' });
      await arranged();

      for (let step = 0; step < 2; step++) {
        // oxlint-disable-next-line no-await-in-loop -- one wheel after another
        await userEvent.wheel(carousel, { delta });
        // oxlint-disable-next-line no-await-in-loop -- one wheel after another
        await arranged();
      }

      expect([scroller.scrollLeft, scroller.scrollTop]).toEqual([0, 0]);
    },
  );

  it.each([
    ['multi-browse', 'overscrollBehaviorX'],
    ['full-screen', 'overscrollBehaviorY'],
  ] as const)(
    'should be contained along the axis of %s',
    async (layout, property) => {
      const { carousel } = await createCarousel({ layout });

      expect(getComputedStyle(carousel)[property]).toBe('contain');
    },
  );
});

describe('the layouts without places (C22)', () => {
  it('should draw uncontained items at the page’s widths, 8px apart, 16px from both ends', async () => {
    const { carousel, items } = await createCarousel({
      layout: 'uncontained',
      count: 4,
    });
    items[0]!.style.inlineSize = '300px';
    items[1]!.style.aspectRatio = '1 / 2';
    await arranged();
    const places = items.map(drawnPlaceOf);
    await scrollInline(carousel, 10_000);
    const { start, width } = drawnPlaceOf(items[3]!);

    expect([places, start + width]).toEqual([
      [
        { start: near(0), width: near(300) },
        { start: near(308), width: near(92) },
        { start: near(408), width: near(184) },
        { start: near(600), width: near(184) },
      ],
      near(380),
    ]);
  });

  it('should draw one full-screen item at a time, 16px apart', async () => {
    const { carousel, items } = await createCarousel({ layout: 'full-screen' });
    const outer = carousel.getBoundingClientRect();
    const boxes = items.slice(0, 2).map((item) => {
      const { left, top, width, height } = boxOf(item).getBoundingClientRect();
      return [left - outer.left, top - outer.top, width, height];
    });

    expect(boxes).toEqual([
      [0, 0, 412, 200],
      [0, 216, 412, 200],
    ]);
  });

  it.each(['uncontained', 'full-screen'] as const)(
    'should draw as a new carousel of %s after a change from multi-browse, and back',
    async (layout) => {
      const { carousel, items } = await createCarousel();
      const arrangedPlaces = shownOf(carousel);
      const { items: reference } = await createCarousel({ layout });
      const read = (each: readonly HTMLElement[]) =>
        each.map((item) => {
          const { left, width, height } = boxOf(item).getBoundingClientRect();
          return [left, width, height];
        });
      carousel.layout = layout;
      await arranged();
      const changed = read(items);
      carousel.layout = null;
      await arranged();

      expect([changed, shownOf(carousel)]).toEqual([
        read(reference),
        arrangedPlaces,
      ]);
    },
  );
});

describe('an item’s own place (C24)', () => {
  /** Whether the shown items stay when their animations are cancelled. */
  async function readWithoutAnimations(
    carousel: HTMLElement,
    items: readonly HTMLElement[],
  ): Promise<readonly [before: unknown, after: unknown]> {
    const before = shownOf(carousel);

    for (const item of items) {
      for (const animation of placeBoxOf(item).getAnimations()) {
        animation.cancel();
      }
    }

    await arranged();

    return [
      before.map(([index, start, width]) => [index, near(start), near(width)]),
      shownOf(carousel),
    ];
  }

  function describePlace(): void {
    it('should be the same at the start without the animation', async () => {
      const { carousel, items } = await createCarousel();
      const [before, after] = await readWithoutAnimations(carousel, items);

      expect(after).toEqual(before);
    });

    it('should be the same after an arrangement at another stop', async () => {
      const { carousel, items } = await createCarousel();
      await scrollInline(carousel, 4 * 194);
      carousel.style.inlineSize = '420px';
      await arranged();
      const [before, after] = await readWithoutAnimations(carousel, items);

      expect(after).toEqual(before);
    });
  }

  describePlace();

  describe('with reduced motion', { tags: ['playwright'] }, () => {
    reduceMotion();
    describePlace();
  });

  it('should go when the carousel no longer places the item', async () => {
    const { carousel, items } = await createCarousel();
    const before = items.map((item) => placeBoxOf(item).style.length > 0);
    carousel.layout = 'uncontained';
    await arranged();

    expect([
      before,
      items.map((item) => [
        placeBoxOf(item).style.length,
        placeBoxOf(item).getAnimations().length,
      ]),
    ]).toEqual([items.map(() => true), items.map(() => [0, 0])]);
  });

  it('should go when the item is hidden', async () => {
    const { items } = await createCarousel();
    items[1]!.hidden = true;
    await arranged();

    expect(placeBoxOf(items[1]!).style.length).toBe(0);
  });
});

// WebKit applies a `zoom` twice to a container unit, so there a label that fades
// by one fails these rows. The oracle is the same carousel at `zoom: 1`.
describe('the labels in an element with a CSS zoom (#1236)', () => {
  describe.each([
    'mx-carousel-item',
    'mx-carousel-button-item',
    'mx-carousel-link-item',
  ] as const)('%s', (tag) => {
    it.each([1.25, 0.8])(
      'should have the opacity that they have at zoom 1, at zoom %d',
      async (zoom) => {
        const read = async (frameZoom?: number) => {
          const { items } = await createCarousel({
            tags: Array.from({ length: 8 }, () => tag),
            width: 360,
            zoom: frameZoom,
          });

          return items
            .slice(0, 5)
            .map((item) =>
              Number(
                getComputedStyle(item.shadowRoot!.querySelector('.label')!)
                  .opacity,
              ),
            );
        };
        const plain = await read();

        expect(plain).toEqual([1, 1, 0, 0, 1].map(near));
        expect(await read(zoom)).toEqual(plain.map(near));
      },
    );
  });
});

describe('the height in a label’s content (#1236)', () => {
  /** A carousel in a page's own size container, 300px high, and its labels. */
  const createLabels = async () => {
    const { carousel, items } = await createCarousel({
      tags: [
        'mx-carousel-item',
        'mx-carousel-button-item',
        'mx-carousel-link-item',
      ],
    });
    const container = document.createElement('div');
    container.style.cssText =
      'container-type: size; inline-size: 500px; block-size: 300px';
    carousel.replaceWith(container);
    container.append(carousel);

    return {
      container,
      labels: items.map((item) =>
        item.querySelector<HTMLElement>('[slot="label"]')!,
      ),
    };
  };

  it('should be the page’s container’s for a container unit', async () => {
    const { labels } = await createLabels();

    for (const label of labels) {
      label.style.fontSize = '10cqh';
    }

    await arranged();

    expect(labels.map((label) => getComputedStyle(label).fontSize)).toEqual([
      '30px',
      '30px',
      '30px',
    ]);
  });

  it('should be the page’s container’s for a `@container` rule', async () => {
    const { container, labels } = await createLabels();
    const style = document.createElement('style');
    style.textContent =
      '@container (height: 300px) { [slot="label"] { font-size: 30px } }';
    container.append(style);
    await arranged();

    expect(labels.map((label) => getComputedStyle(label).fontSize)).toEqual([
      '30px',
      '30px',
      '30px',
    ]);
  });
});

describe('the label and the cut (C23)', () => {
  it('should show the label at the large and the medium width, and not at the small one', async () => {
    const { carousel, items } = await createCarousel();
    const read = () =>
      shownOf(carousel).map(([index]) =>
        near(
          Number(
            getComputedStyle(items[index]!.shadowRoot!.querySelector('.label')!)
              .opacity,
          ),
        ),
      );
    const wide = read();
    carousel.style.inlineSize = '600px';
    await arranged();
    await finishMotion(carousel);

    expect([wide, read()]).toEqual([
      [1, 1, 0],
      [1, 1, 1, 0],
    ]);
  });

  it.each(LAYOUTS)(
    'should show no part of another item at a stop of $layout, $width px wide',
    async ({ layout, width, pitch }) => {
      const { carousel, items } = await createCarousel({ layout, width });
      await scrollInline(carousel, 3 * pitch);
      const shown = new Set(shownOf(carousel).map(([index]) => index));
      // The carousel's content is cut at its border, 11px from its edge.
      const beyond = items.filter((_, index) => {
        const { start, width: size } = drawnPlaceOf(items[index]!);

        return !shown.has(index) && start + size > -5 && start < width - 27;
      });

      expect([carousel.clientLeft, beyond]).toEqual([11, []]);
    },
  );
});

describe('reduced motion (C8)', { tags: ['playwright'] }, () => {
  reduceMotion();

  it.each(LAYOUTS.filter(({ width }) => width === 412))(
    'should keep every item of $layout at the large width on its cell along the scroll',
    async ({ layout, pitch }) => {
      const { carousel, items } = await createCarousel({ layout });
      carousel.style.scrollSnapType = 'none';

      for (const position of [0, 1.5 * pitch, 4 * pitch, 10_000]) {
        // oxlint-disable-next-line no-await-in-loop -- one position after another
        await scrollInline(carousel, position);

        // An item's host is its cell.
        for (const item of items) {
          const { left, width } = boxOf(item).getBoundingClientRect();

          expect(left).toBeCloseTo(item.getBoundingClientRect().left, 0);
          expect(width).toBeCloseTo(pitch - 8, 1);
        }
      }

      const { start, width } = drawnPlaceOf(items.at(-1)!);
      expect(start + width).toBeCloseTo(380, 0);
    },
  );

  it('should follow a change of the preference', async () => {
    const { carousel } = await createCarousel();
    const reduced = shownOf(carousel);
    await setReducedMotion(false);
    await arranged();
    const moving = shownOf(carousel);
    await setReducedMotion(true);
    await arranged();

    expect([reduced, moving, shownOf(carousel)]).toEqual([
      placesNear(0, [0, 186], [194, 186]),
      placesNear(0, [0, 186], [194, 122], [324, 56]),
      placesNear(0, [0, 186], [194, 186]),
    ]);
  });
});
